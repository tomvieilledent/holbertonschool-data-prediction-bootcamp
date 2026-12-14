"""API Jurassic Wait : expose le pipeline entraîné à la tâche 3."""
import logging
import math
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated, Literal

import joblib
import pandas as pd
from dotenv import find_dotenv, load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from pymongo import MongoClient
from pymongo.errors import PyMongoError

load_dotenv(find_dotenv(usecwd=True))

logger = logging.getLogger("jurassic_wait")

MODEL_PATH = Path(__file__).resolve().parent / "assets" / "jurassic_model.joblib"
ATTRACTIONS = ("t_rex_escape", "raptor_river", "jurassic_safari")
DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017"  # local ; sous Docker : MONGO_URI=mongodb://mongo:27017
DAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
WEATHERS = ("Sunny", "Cloudy", "Rainy", "Storm")
HOURS = tuple(range(9, 21))
ARTEFACT_KEYS = {"pipeline", "feature_columns", "model_name", "model_version"}


def load_artifact(path: Path) -> dict | None:
    """Charge l'artefact ; retourne None s'il est absent ou invalide."""
    try:
        # joblib.load peut exécuter du code : uniquement l'artefact produit par notre notebook
        artifact = joblib.load(path)
        if not ARTEFACT_KEYS.issubset(artifact):
            raise ValueError("clés manquantes dans l'artefact")
        return artifact
    except Exception:
        logger.exception("Chargement du modèle impossible : %s", path)
        return None


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.artifact = load_artifact(MODEL_PATH)  # une seule fois, réutilisé ensuite
    # Connexion paresseuse : une base arrêtée n'empêche pas le démarrage de l'API
    client = MongoClient(os.getenv("MONGO_URI", DEFAULT_MONGO_URI), serverSelectionTimeoutMS=2000)
    app.state.mongo = client
    app.state.prediction_logs = client[os.getenv("MONGO_DB", "jurassic_park")]["prediction_logs"]
    yield
    client.close()


app = FastAPI(title="Jurassic Wait API", version="1.0.0", lifespan=lifespan)

# Origines explicites (Vite en local) ; jamais "*". Sous Docker, Nginx sert l'API sur la même origine.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        o.strip()
        for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
        if o.strip()
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class VisitConditions(BaseModel):
    """Conditions de visite communes aux trois attractions."""

    model_config = ConfigDict(extra="forbid", strict=True)

    day_of_week: Literal["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    hour: Annotated[int, Field(strict=True, ge=9, le=20)]
    weather: Literal["Sunny", "Cloudy", "Rainy", "Storm"]
    is_school_holiday: Annotated[int, Field(strict=True, ge=0, le=1)]


class AttractionPrediction(BaseModel):
    attraction_id: str
    predicted_wait_time: float


class PredictionResponse(BaseModel):
    predictions: list[AttractionPrediction]
    model_name: str
    model_version: str


class BestMoment(BaseModel):
    conditions: VisitConditions
    average_wait_time: float
    predictions: list[AttractionPrediction]


class BestMomentResponse(BaseModel):
    moments: list[BestMoment]
    model_name: str
    model_version: str


class HealthResponse(BaseModel):
    status: str
    model_version: str | None = None


def compute_best_moments(artifact: dict, top: int = 3) -> list[dict]:
    """Teste toutes les combinaisons de conditions et garde celles à l'attente moyenne la plus basse."""
    conditions = ["day_of_week", "hour", "weather", "is_school_holiday"]
    lignes = [
        {"attraction_id": a, "day_of_week": d, "hour": h, "weather": w, "is_school_holiday": v}
        for d in DAYS for h in HOURS for w in WEATHERS for v in (0, 1) for a in ATTRACTIONS
    ]
    donnees = pd.DataFrame(lignes, columns=list(artifact["feature_columns"]))
    donnees["wait"] = artifact["pipeline"].predict(donnees)
    tableau = donnees.pivot_table(index=conditions, columns="attraction_id", values="wait")
    tableau["moyenne"] = tableau[list(ATTRACTIONS)].mean(axis=1)
    meilleurs = tableau.sort_values("moyenne", kind="stable").head(top)
    return [
        {
            "conditions": dict(zip(conditions, (int(x) if isinstance(x, (int, float)) else x for x in index))),
            "average_wait_time": float(ligne["moyenne"]),
            "predictions": [
                {"attraction_id": a, "predicted_wait_time": float(ligne[a])} for a in ATTRACTIONS
            ],
        }
        for index, ligne in meilleurs.iterrows()
    ]


def _unavailable() -> JSONResponse:
    return JSONResponse(status_code=503, content={"detail": "Modèle indisponible"})


@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Erreur non gérée sur %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Erreur interne"})


@app.get("/health", response_model=HealthResponse)
def health(request: Request):
    artifact = request.app.state.artifact
    if artifact is None:
        return JSONResponse(status_code=503, content={"status": "unavailable", "model_version": None})
    return {"status": "ok", "model_version": artifact["model_version"]}


@app.get("/best-moment", response_model=BestMomentResponse)
def best_moment(request: Request):
    """Meilleures conditions de visite selon le modèle. Calcul unique, mis en cache, non journalisé."""
    artifact = request.app.state.artifact
    if artifact is None:
        return _unavailable()
    if getattr(request.app.state, "best_moments", None) is None:
        request.app.state.best_moments = compute_best_moments(artifact)
    return {
        "moments": request.app.state.best_moments,
        "model_name": artifact["model_name"],
        "model_version": artifact["model_version"],
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(conditions: VisitConditions, request: Request):
    # La validation Pydantic a déjà eu lieu : une entrée invalide n'arrive jamais ici
    artifact = request.app.state.artifact
    if artifact is None:
        return _unavailable()

    lignes = [{"attraction_id": a, **conditions.model_dump()} for a in ATTRACTIONS]
    donnees = pd.DataFrame(lignes, columns=list(artifact["feature_columns"]))
    valeurs = [float(v) for v in artifact["pipeline"].predict(donnees)]
    if not all(math.isfinite(v) and v >= 0 for v in valeurs):
        logger.error("Prédiction invalide : %s", valeurs)
        return JSONResponse(status_code=500, content={"detail": "Erreur interne"})

    reponse = {
        "predictions": [
            {"attraction_id": a, "predicted_wait_time": v} for a, v in zip(ATTRACTIONS, valeurs)
        ],
        "model_name": artifact["model_name"],
        "model_version": artifact["model_version"],
    }

    # Un document par requête valide : conditions, estimations, version du modèle. Aucune donnée personnelle.
    document = {
        "input": conditions.model_dump(),
        "predictions": [dict(p) for p in reponse["predictions"]],
        "model_name": reponse["model_name"],
        "model_version": reponse["model_version"],
        "timestamp_utc": datetime.now(timezone.utc),  # date BSON
    }
    try:
        request.app.state.prediction_logs.insert_one(document)
    except PyMongoError as erreur:
        # Détail côté serveur uniquement ; le client ne reçoit aucune réussite ni détail technique
        logger.error("Journalisation impossible (%s) : %s", type(erreur).__name__, erreur)
        return JSONResponse(
            status_code=503,
            content={"detail": "Journalisation indisponible : prédiction non confirmée, réessayez plus tard"},
        )
    return reponse
