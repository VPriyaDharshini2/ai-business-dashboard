"""AI Business Dashboard — FastAPI Backend (Upgraded)"""

import os
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import numpy as np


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
    results: list[DataPoint]
    total_anomalies: int
    forecast: list[float]
    analysis_timestamp: float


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


# ---------------- ANALYSIS ---------------- #

@app.post("/analyze", response_model=DashboardResponse)
async def analyze_kpis(data: list[KPIData]):

    kpi = data[0]  # use first KPI for now

    values = np.array(kpi.values)
    timestamps = kpi.timestamps

    mean = np.mean(values)
    std = np.std(values)

    # 🔥 anomaly detection
    anomaly_mask = np.abs(values - mean) > 2 * std

    results = []
    total_anomalies = 0

    for i, val in enumerate(values):
        is_anomaly = bool(anomaly_mask[i])

        if is_anomaly:
            total_anomalies += 1

        results.append(
            DataPoint(
                timestamp=timestamps[i] if i < len(timestamps) else f"T{i}",
                value=float(val),
                is_anomaly=is_anomaly,
            )
        )

    # 🔥 forecasting (simple linear regression)
    X = np.arange(len(values)).reshape(-1, 1)
    y = values

    coeffs = np.polyfit(X.flatten(), y, 1)
    trend = np.poly1d(coeffs)

    forecast = [float(trend(len(values) + i)) for i in range(5)]

    return DashboardResponse(
        results=results,
        total_anomalies=total_anomalies,
        forecast=forecast,
        analysis_timestamp=time.time(),
    )


# ---------------- RUN ---------------- #

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", 8001)), reload=True)