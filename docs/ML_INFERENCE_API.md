# EduMind AI — ML Inference API Documentation

## 1. Architecture Overview

The `ml-service` package exposes a FastAPI REST service for predicting student final grades (`G3`, scale `0–20`) using the trained **Random Forest Regressor** and **ColumnTransformer** preprocessing pipeline exported from Google Colab.

```text
Client Request (32 UCI Features, JSON)
  │
  ▼
FastAPI Endpoint (POST /api/v1/predictions)
  │  Validates payload via Pydantic (StudentPredictionInput, extra="forbid")
  ▼
Prediction Service (src/inference/prediction_service.py)
  │  Builds single-row Pandas DataFrame ordered per models/metadata.json
  │  Rejects any payload containing target G3 or missing features
  ▼
Model Loader (src/inference/model_loader.py)
  │  Loads & caches (lru_cache) models/preprocessor.joblib,
  │  models/random_forest_model.joblib, and models/metadata.json
  ▼
Preprocessor.transform(df) ──► RandomForest.predict(X) ──► StudentPredictionResponse
```

## 2. Model Loading & Caching

- Implemented in `src/inference/model_loader.py`.
- Resolves artifact paths relative to the `ml-service` project root (`Path(__file__).resolve().parents[2] / "models"`), independent of the terminal working directory.
- Validates `models/metadata.json` against the 32 expected UCI Student Performance input features and ensures `G3` is never listed as an input feature.
- Caches loaded artifacts in memory via `@lru_cache(maxsize=1)` so `preprocessor.joblib` and `random_forest_model.joblib` are not reloaded on every request.
- Attempts startup warmup in FastAPI `lifespan`; if native DLL loading fails on Windows, the service logs the diagnostic error and remains available for `/`, `/health`, `/api/v1/model-info`, and `/docs`.

## 3. Preprocessing & Prediction Workflow

Implemented in `src/inference/prediction_service.py`:
1. Accepts a validated `StudentPredictionInput` model or mapping.
2. Constructs a 1-row `pandas.DataFrame` with columns ordered strictly according to `metadata["input_features"]`.
3. Applies the saved `preprocessor.joblib` (`transform` only — never refits or creates a new scaler/encoder).
4. Runs `predict()` on the saved `random_forest_model.joblib`.
5. Clamps the continuous output to `[0.0, 20.0]`, rounds to 2 decimal places, and returns `predicted_grade`, `model_name`, `target`, and `message`.

## 4. API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Returns project and API overview |
| `GET` | `/health` | Returns service health (`healthy` or `degraded`) and `model_loaded` status |
| `GET` | `/api/v1/model-info` | Returns active model name, target (`G3`), prediction scenario, feature count (`32`), dataset, and record count (`395`) |
| `POST` | `/api/v1/predictions` | Validates all 32 input features and returns the predicted `G3` grade |

### Example Request (`POST /api/v1/predictions`)

```json
{
  "school": "GP",
  "sex": "F",
  "age": 17,
  "address": "U",
  "famsize": "GT3",
  "Pstatus": "T",
  "Medu": 4,
  "Fedu": 3,
  "Mjob": "teacher",
  "Fjob": "services",
  "reason": "course",
  "guardian": "mother",
  "traveltime": 1,
  "studytime": 3,
  "failures": 0,
  "schoolsup": "no",
  "famsup": "yes",
  "paid": "no",
  "activities": "yes",
  "nursery": "yes",
  "higher": "yes",
  "internet": "yes",
  "romantic": "no",
  "famrel": 4,
  "freetime": 3,
  "goout": 2,
  "Dalc": 1,
  "Walc": 1,
  "health": 5,
  "absences": 2,
  "G1": 15,
  "G2": 16
}
```

### Example Response (`200 OK`)

```json
{
  "predicted_grade": 15.42,
  "model_name": "Random Forest",
  "target": "G3",
  "message": "Final grade (G3) predicted successfully."
}
```

*(Note: Actual numeric output depends on the loaded `random_forest_model.joblib` on Linux/unblocked environments.)*

## 5. Local Execution & Testing

From `ml-service/`:

```bash
# Run FastAPI with hot reload
python -m uvicorn api.main:app --reload --host 127.0.0.1 --port 8000

# Swagger UI
# Open http://127.0.0.1:8000/docs

# Run unit & integration tests
python -m unittest discover -s tests -p "test_*.py" -v
```

- `tests/test_api_and_prediction_unit.py`: Validates schemas, missing/invalid fields, `G3` rejection, exact metadata feature ordering, mocked prediction service, and FastAPI endpoints.
- `tests/test_real_model_integration.py`: Attempts to load the real `.joblib` artifacts and run inference; cleanly skips if the OS blocks scikit-learn native DLLs.

## 6. Known Windows DLL Limitation

On Windows hosts with Application Control policies enabled, loading `scikit-learn` triggers:

```text
ImportError: DLL load failed while importing _libsvm: An Application Control policy has blocked this file.
```

- Do **not** disable Windows security policies or bypass Application Control.
- On Windows, `/`, `/health` (`"status": "degraded", "model_loaded": false`), `/api/v1/model-info`, `/docs`, and all mocked unit tests continue to work.
- Full real-model inference runs on **Linux** (such as Render) where Windows Application Control does not apply.

## 7. Linux Deployment on Render

Use `ml-service/requirements.txt` (which pins `scikit-learn==1.6.1` to match `models/metadata.json`) and `ml-service/render.yaml`:

- **Root Directory**: `ml-service`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn api.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path**: `/health`
- **Training Versions Reference**: `ml-service/requirements-training.txt` (`scikit-learn==1.6.1`, `xgboost==3.4.1`, `torch==2.14.1+cpu`).
