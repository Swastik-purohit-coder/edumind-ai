# EduMind AI

**EduMind AI** is a full-stack, ML-powered Student Performance Prediction and Personalized Learning Platform. It estimates a student's final period grade (`G3` on a `0–20` scale) after the second grading period (`G1` and `G2` available) and provides transparent, rule-based study recommendations alongside persisted prediction history.

---

## System Architecture

EduMind AI uses a three-service architecture so the browser never communicates directly with the ML inference container or database:

```text
Next.js 16 Frontend (Vercel)
  │  https://edumind-ai-psi.vercel.app
  │  HTTPS + Bearer JWT (NEXT_PUBLIC_API_URL)
  ▼
FastAPI Main Backend (Render) ◄──► Neon PostgreSQL (SQLAlchemy 2 + Alembic)
  │  https://edumind-ai-backend-fckd.onrender.com
  │  Server-to-server HTTP (httpx)
  ▼
FastAPI ML Inference Service (Render / Northflank Docker)
     https://edumind-ai-ml-service.onrender.com
     Loads preprocessor.joblib + random_forest_model.joblib + metadata.json
```

---

## 1. Dataset Collection & Exploration (Jupyter)

- **Source**: [UCI Student Performance Dataset](https://archive.ics.uci.edu/dataset/320/student+performance) (`student-mat.csv`, Portuguese secondary-school mathematics records).
- **Records**: `395` student records.
- **Target**: `G3` — Final period grade (`0` to `20`).
- **Input Features**: `32` features (`G3` strictly excluded from inputs):
  - **Basic Information**: `school`, `sex`, `age`, `address`, `famsize`, `Pstatus`
  - **Family Background**: `Medu`, `Fedu`, `Mjob`, `Fjob`, `guardian`
  - **Academic Information**: `reason`, `traveltime`, `studytime`, `failures`, `schoolsup`, `famsup`, `paid`, `higher`
  - **Lifestyle & Attendance**: `activities`, `nursery`, `internet`, `romantic`, `famrel`, `freetime`, `goout`, `Dalc`, `Walc`, `health`, `absences`
  - **Prior Period Grades**: `G1`, `G2`
- **Local EDA**: Explored and cleaned in Jupyter (`ml-service/notebooks/01_eda_and_data_cleaning.ipynb`) with raw data stored under `ml-service/data/raw/` (gitignored).

> **Model Scope Disclosure**: The model is a research/prototype model trained on Portuguese secondary-school student records and has not been calibrated for other regional curricula. Predictions are statistical estimates, not guaranteed examination outcomes.

---

## 2. Model Training & Evaluation (Google Colab)

Model experimentation and training were executed on **Google Colab** using:
- `scikit-learn==1.6.1`
- `xgboost==3.4.1`
- `torch==2.14.1+cpu`

Three model families were trained against the same `G3` regression target using a shared preprocessing pipeline (`ml-service/models/preprocessor.joblib`). Recorded evaluation metrics from `ml-service/models/model_comparison.csv`:

| Model | MAE | RMSE | $R^2$ Score | Artifact |
|---|---:|---:|---:|---|
| **Random Forest** *(Selected)* | `1.1861` | `1.9799` | `0.8088` | `ml-service/models/random_forest_model.joblib` |
| XGBoost | `1.1898` | `2.0222` | `0.8006` | `ml-service/models/xgboost_model.joblib` |
| PyTorch Neural Network | `1.7569` | `2.4900` | `0.6976` | `ml-service/models/student_nn.pth` |

All exported artifacts and feature metadata (`ml-service/models/metadata.json`) are committed for Linux inference deployment.

---

## 3. Repository Structure

```text
edumind-ai/
├── render.yaml                  # Render Blueprint for ml-service
├── .gitignore
├── README.md
├── docs/
│   └── ML_INFERENCE_API.md      # ML service API & deployment documentation
├── ml-service/                  # ML Inference API (FastAPI + Scikit-learn)
│   ├── api/                     # FastAPI entrypoint (api.main:app) & schemas
│   ├── src/inference/           # Cached artifact loader & prediction service
│   ├── models/                  # preprocessor.joblib, random_forest_model.joblib, metadata.json
│   ├── notebooks/               # Jupyter EDA notebook
│   ├── tests/                   # Unit & real-model integration tests
│   ├── Dockerfile               # Linux container for Northflank deployment
│   ├── .dockerignore
│   ├── requirements.txt         # Pinned Linux inference dependencies
│   └── requirements-training.txt
├── backend/                     # Main Application Backend (FastAPI + Neon PostgreSQL)
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, /health
│   │   ├── core/                # Env config, bcrypt hashing, JWT security
│   │   ├── db/                  # SQLAlchemy 2.0 engine & session management
│   │   ├── models/              # User, StudentProfile, Prediction ORM models
│   │   ├── schemas/             # Pydantic v2 contracts
│   │   ├── routers/             # /api/v1/auth, /students, /predictions
│   │   └── services/            # Auth, httpx ML client, prediction orchestration
│   ├── migrations/              # Alembic migrations (0001_initial_schema)
│   ├── tests/                   # Auth, CORS, DB config, ML client tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/                    # Web Application (Next.js 16 + React 19 + Tailwind v4)
│   ├── public/                  # Brand logo & static assets
│   ├── src/
│   │   ├── app/                 # Public pages, /login, /register, /dashboard/*
│   │   ├── components/          # Reusable UI, layout shell, wizard, Recharts
│   │   ├── features/            # Auth context & rule-based study recommendations
│   │   ├── lib/                 # Central API client & Zod validation schemas
│   │   └── types/               # TypeScript API contracts
│   ├── .env.example
│   └── package.json
└── database/                    # Database initialization & migration workspace
```

---

## 4. Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, React Hook Form, Zod, Recharts, Lucide React, Framer Motion
- **Main Backend**: Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic, Neon PostgreSQL (`psycopg` v3), `bcrypt`, `python-jose`, `httpx`
- **ML Service**: Python 3.12, FastAPI, Uvicorn, Scikit-learn (`1.6.1`), Pandas, NumPy, Joblib

---

## 5. Local Execution

### A. ML Inference Service (`ml-service/`)
```powershell
cd ml-service
.\.venv\Scripts\Activate.ps1
python -m unittest discover -s tests -p "test_*.py" -v
python -m uvicorn api.main:app --reload --host 127.0.0.1 --port 8000
```
> **Windows Note**: On Windows hosts with Application Control policies blocking `sklearn.svm._libsvm`, real `.joblib` loading is skipped locally (`GET /health` reports `degraded`, `POST /api/v1/predictions` returns `503`), while all unit tests and Linux deployments run normally.

### B. Main Backend (`backend/`)
```powershell
cd backend
Copy-Item .env.example .env
# Set DATABASE_URL (Neon PostgreSQL with ?sslmode=require) and JWT_SECRET_KEY in .env
.\.venv\Scripts\Activate.ps1
alembic upgrade head
python -m unittest discover -s tests -p "test_*.py" -v
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### C. Frontend (`frontend/`)
```powershell
cd frontend
Copy-Item .env.example .env.local
# NEXT_PUBLIC_API_URL=https://edumind-ai-backend-fckd.onrender.com (or http://127.0.0.1:8000 for local backend)
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

---

## 6. Production Deployment

1. **ML Inference Service (Render or Northflank)**:
   - **Render**: Blueprint via `render.yaml` (`rootDir: ml-service`, `pip install -r requirements.txt`, `uvicorn api.main:app --host 0.0.0.0 --port $PORT`, health check `/health`).
   - **Northflank**: Docker build using `ml-service/Dockerfile` (`python:3.12.10-slim`, port `8000`, `api.main:app`).
2. **Main Backend (Render + Neon PostgreSQL)**:
   - Root directory: `backend`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Required env vars: `DATABASE_URL` (Neon), `JWT_SECRET_KEY`, `ML_SERVICE_URL=https://edumind-ai-ml-service.onrender.com`, `FRONTEND_ORIGINS=https://edumind-ai-psi.vercel.app,http://localhost:3000`, and optional `CORS_ORIGIN_REGEX=^https://edumind-ai-.*\.vercel\.app$`.
3. **Frontend (Vercel)**:
   - Root directory: `frontend`
   - Required env var: `NEXT_PUBLIC_API_URL=https://edumind-ai-backend-fckd.onrender.com`
