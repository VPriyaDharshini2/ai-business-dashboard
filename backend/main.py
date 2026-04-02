"""AI Business Dashboard — FastAPI Backend (Upgraded)"""

import os
import time
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import numpy as np
from sklearn.ensemble import IsolationForest
import joblib
import uuid
import datetime

GLOBAL_ALERTS = []
import pandas as pd


# ---------------- MODELS ---------------- #

class KPIData(BaseModel):
    metric_name: str
    values: list[float]
    timestamps: list[str]


class DataPoint(BaseModel):
    timestamp: str
    value: float
    is_anomaly: bool


class DashboardResponse(BaseModel):
    results: list[dict]
    total_anomalies: int
    forecast: list[float]
    analysis_timestamp: float
    insight: str = ""

def generate_insight(values, anomaly_indices, metric_name):
    if len(anomaly_indices) == 0:
        return f"No anomalies detected. {metric_name.capitalize()} is stable."

    anomaly_vals = [values[i] for i in anomaly_indices]
    
    if max(values) in anomaly_vals:
        return f"Recent spike detected in {metric_name} — possible surge in demand or positive organic event."

    if min(values) in anomaly_vals:
        return f"Critical drop detected in {metric_name} — investigate potential system outages or customer issues."

    return f"Irregular pattern detected in {metric_name} behavior. Keep an eye on sudden trend deviations."


# ---------------- APP ---------------- #

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("📊 AI Business Dashboard backend is ready")
    yield
    print("👋 Shutting down")


app = FastAPI(
    title="AI Business Dashboard",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # simplify for dev (can restrict later)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- HEALTH ---------------- #

@app.get("/health")
async def health():
    return {"status": "ok", "time": time.time()}

# ---------------- UPLOADS & WEBSOCKETS ---------------- #

@app.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(file.file)

        # Basic validation
        if df.shape[1] < 2:
            return {"success": False, "error": "CSV must have at least 2 columns"}

        # Assume first column is timestamp, second column is measure
        timestamps = df.iloc[:, 0].astype(str).tolist()
        values = df.iloc[:, 1].astype(float).values
        
        # Isolation Forest Anomaly Detection
        values_2d = values.reshape(-1, 1)
        model = IsolationForest(contamination=0.1, random_state=42)
        preds = model.fit_predict(values_2d)
        anomaly_indices = [i for i, p in enumerate(preds) if p == -1]
        total_anomalies = len(anomaly_indices)
        
        # ARIMA Forecasting
        try:
            arima_model = ARIMA(values, order=(1, 1, 0))
            model_fit = arima_model.fit()
            forecast_values = model_fit.forecast(steps=5)
            forecast = [float(x) for x in forecast_values]
        except Exception:
            # Fallback
            X = np.arange(len(values)).reshape(-1, 1)
            coeffs = np.polyfit(X.flatten(), values, 1)
            trend = np.poly1d(coeffs)
            forecast = [float(trend(len(values) + i)) for i in range(5)]
            
        insight = "Metrics are stable. No significant anomalies detected in uploaded file."
        if total_anomalies > 0:
            insight = f"Notice: {total_anomalies} anomalies detected dynamically. These unusual changes warrant immediate investigation."

        return {
            "success": True,
            "data": {
                "results": [{"anomaly_indices": anomaly_indices}],
                "forecast": forecast,
                "insight": insight,
                "total_anomalies": total_anomalies
            },
            "timestamps": timestamps,
            "values": values.tolist()
        }

    except Exception as e:
        return {"success": False, "error": str(e)}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            import random
            # Simulate real-time user stream
            live_value = {
                "metric": "live_users",
                "value": random.randint(14000, 15000),
                "timestamp": time.time()
            }
            await websocket.send_json(live_value)
            await asyncio.sleep(2)
    except Exception:
        print("WebSocket disconnected")



# ---------------- ANALYSIS ---------------- #

@app.post("/analyze", response_model=DashboardResponse)
async def analyze_kpis(data: list[KPIData]):
    overall_results = []
    total_anomalies_all = 0
    insights = []
    forecast = []
    analysis_time = time.time()

    for kpi in data:
        values = np.array(kpi.values)
        timestamps = kpi.timestamps

        if len(values) == 0:
            continue

        mean = np.mean(values)
        std = np.std(values)

        # 🔥 ML-powered anomaly detection
        values_2d = values.reshape(-1, 1)

        try:
            model = IsolationForest(contamination=0.1, random_state=42)
            preds = model.fit_predict(values_2d)
            anomaly_indices = np.where(preds == -1)[0].tolist()
        except Exception:
            # Fallback
            anomaly_indices = np.where(np.abs(values - mean) > 2 * std)[0].tolist()

        overall_results.append({
            "metric": kpi.metric_name,
            "anomaly_indices": anomaly_indices
        })
        
        total_anomalies_all += len(anomaly_indices)

        # Push to global alerts
        for idx in anomaly_indices:
            val = float(values[idx])
            severity = "high" if abs(val - mean) > 3 * std else "medium"
            GLOBAL_ALERTS.append({
                "id": str(uuid.uuid4()),
                "metric": kpi.metric_name,
                "timestamp": timestamps[idx] if idx < len(timestamps) else f"T{idx}",
                "value": val,
                "message": f"Anomaly detected in {kpi.metric_name}",
                "severity": severity,
                "time_detected": datetime.datetime.utcnow().isoformat()
            })

        insights.append(generate_insight(values, anomaly_indices, kpi.metric_name))

        # We will use the forecast of the first kpi as the main forecast for simplicity
        if not forecast:
            X = np.arange(len(values))
            y = values
            try:
                coeffs = np.polyfit(X, y, 1)
                trend = np.poly1d(coeffs)
                forecast = [float(trend(len(values) + i)) for i in range(5)]
            except Exception:
                forecast = [float(mean)] * 5

    return DashboardResponse(
        results=overall_results,
        total_anomalies=total_anomalies_all,
        forecast=forecast,
        analysis_timestamp=analysis_time,
        insight=" | ".join(insights)
    )

@app.get("/alerts")
async def get_alerts():
    # Return 50 most recent alerts
    return {"success": True, "alerts": list(reversed(GLOBAL_ALERTS))[:50]}


# ---------------- RUN ---------------- #

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", 8001)), reload=True)