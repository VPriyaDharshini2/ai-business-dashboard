# AI Business Dashboard 🚀

A production-ready AI SaaS application for real-time anomaly detection, KPI visualization, and business intelligence. Built with a modern Next.js frontend and a FastAPI + Scikit-Learn machine learning backend.

## 🌟 Key Features

### 1. Machine Learning Anomaly Detection
- **Isolation Forest Engine:** The FastAPI backend utilizes Scikit-learn's `IsolationForest` model to securely analyze time-series KPI data and dynamically inject flags on statistical outliers within the dataset.
- **Dynamic Z-Score Fallback:** Implements pure NumPy arrays to detect standard deviations as an emergency fallback, guaranteeing continuous uptime even if the ML model fails to compile.
- **AI Insight Generation:** Dynamically assesses detected anomalies against the minimum/maximum bounds of the dataset to generate natural language explanations describing the statistical shifts (e.g., "Recent spike detected in Revenue — possible surge in demand").

### 2. CSV Data Ingestion Pipeline
- **Drag-and-Drop Parsing:** Custom UI component allows users to upload custom CSV data sets dynamically.
- **N-Dimensional Mapping:** Automatically detects an arbitrary number of numeric columns within a CSV and parses them simultaneously, rendering multiple KPI lines onto a single dual-axis chart without hardcoding variables.

### 3. Real-Time Streaming (WebSockets)
- Implements a live WebSocket connection (`ws://localhost:8001/ws`) that continuously channels simulated "Live Active User" data directly into the dashboard header overlay, demonstrating scalable real-time capabilities.

### 4. Enterprise SaaS Interface
- **Next.js App Router Architecture:** Fully decoupled, multi-page routing framework (`/analytics`, `/alerts`, `/settings`) with a persistent `Sidebar` shell layout utilizing React's client-side navigation.
- **Advanced Recharts Integration:** Features dual Y-axis mapping for multiple metrics, animated ReferenceLine markers highlighting anomaly clusters, custom dot scaling for anomalous nodes, and dedicated Area, Bar, and Pie components inside the Analytics Hub.
- **Global Toast Notifications:** Powered by `sonner`, providing immediate, elegant feedback alerts on configuration saves, successful data mapping, or critical WebSocket events.
- **Export AI Report Feature:** A one-click data serialization utility that encodes the current React component state (including backend anomaly flags) directly into a standardized `.csv` payload and initiates an automated secure download.

### 5. DevOps & Infrastructure
- **100% Dockerized Setup:**
  - `frontend/Dockerfile` targeting `node:18-alpine`
  - `backend/Dockerfile` targeting `python:3.11-slim` (optimized for SciPy/Scikit requirements)
  - `docker-compose.yml` orchestrating the monolithic dual-container execution via a single command.
- **Strict Typing Layer:** Employs precise Pydantic `BaseModel` schemas on the API combined with strictly typed Next.js Server Actions to securely proxy payloads and eliminate `422 Unprocessable Entity` crashes.

## 🛠️ Technology Stack

**Frontend:**
- Next.js 14+ (App Router)
- React
- Tailwind CSS
- Recharts (Data Visualization)
- Lucide React (Icons)
- Sonner (Toast Notifications)

**Backend:**
- FastAPI (Python)
- Scikit-Learn (IsolationForest ML)
- NumPy / Pandas
- WebSockets
- Uvicorn

## 🚀 Getting Started

### Using Docker (Recommended)
You can launch the entire application stack rapidly using Docker Compose:
```bash
docker compose up --build
```
- Frontend will run on: `http://localhost:3000`
- Backend will run on: `http://localhost:8001`

### Running Locally
**1. Start the Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

**2. Start the Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 📂 Project Structure
```
ai-business-dashboard/
├── backend/
│   ├── main.py              # FastAPI server, ML logic, WebSockets
│   ├── requirements.txt     # Python dependencies
│   └── Dockerfile
├── frontend/
│   ├── src/app/
│   │   ├── (dashboard)/     # Main app group with persistent layout
│   │   │   ├── page.tsx     # KPI charting & CSV Drag-and-drop
│   │   │   ├── analytics/   # Deep-dive charts
│   │   │   └── settings/    # SaaS config & Mock User Controls
│   │   ├── alerts/          # Historical anomaly logging UI
│   │   ├── actions.ts       # Next.js Server Actions fetching backend API
│   │   ├── layout.tsx       # Root layout + Sidebar + Sonner Toaster
│   │   └── globals.css
│   ├── tailwind.config.ts
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml       # Monolithic deployment script
```
