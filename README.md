# EduMind AI

ML-powered Student Performance Prediction and Personalized Learning Platform.

## Tech Stack
- **Frontend**: Next.js 15, React 19, Tailwind CSS v4
- **Backend**: Python, FastAPI, PostgreSQL, SQLAlchemy, Alembic
- **ML Service**: Scikit-learn (Random Forest), XGBoost, PyTorch (MLP) trained on Google Colab using the UCI Student Performance dataset

## Monorepo Layout
- `frontend/` — Next.js App Router web application
- `backend/` — FastAPI REST API, database models, repositories, and services
- `ml-service/` — Data preparation, Colab notebooks, training, evaluation, and inference modules
- `database/` — Database initialization scripts and Alembic migration workspace
- `docs/` — Architecture, API, and ML documentation

## Environment Setup
Copy `.env.example` to `.env` and populate the required values before running services.
