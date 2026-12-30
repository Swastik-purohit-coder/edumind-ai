# EduMind AI — Main Application Backend

FastAPI backend service for user authentication, student profiles, prediction history persistence (Neon PostgreSQL), and integration with the deployed EduMind AI ML Inference Service.

## Architecture

- **Framework**: FastAPI + Pydantic v2
- **Database**: Neon PostgreSQL via SQLAlchemy 2 + `psycopg` + Alembic
- **Authentication**: `bcrypt` password hashing + `python-jose` JWT Bearer tokens
- **ML Integration**: `httpx` async client calling `POST https://edumind-ai-ml-service.onrender.com/api/v1/predictions`

## Local Setup

1. Create and activate a Python 3.12 virtual environment inside `backend/`:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Configure environment variables:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your **Neon PostgreSQL** `DATABASE_URL` (`?sslmode=require`) and a strong `JWT_SECRET_KEY`. Never commit `.env` to Git.

4. Run Alembic database migrations against Neon:

```powershell
alembic upgrade head
```

5. Start the FastAPI server locally:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

6. Open interactive API docs at `http://127.0.0.1:8000/docs`.

## Running Tests

```powershell
python -m unittest discover -s tests -p "test_*.py" -v
```

## Phase 1 Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Service and database health check (`healthy` or `degraded`) |
| `POST` | `/api/v1/auth/register` | Register a new student or educator account |
| `POST` | `/api/v1/auth/login` | Authenticate and receive a JWT access token |
| `GET` | `/api/v1/auth/me` | Get the currently authenticated user |
| `GET` | `/api/v1/students/me` | Get the authenticated student's profile |
| `PATCH` | `/api/v1/students/me` | Update the authenticated student's profile |
| `POST` | `/api/v1/predictions` | Request a G3 prediction from the ML service and persist it |
| `GET` | `/api/v1/predictions` | List saved predictions for the authenticated user |
