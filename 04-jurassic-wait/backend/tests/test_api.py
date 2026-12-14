import math
import os
from datetime import datetime, timezone

import joblib
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from pymongo import MongoClient
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError

from backend import main

CONDITIONS = {"day_of_week": "Saturday", "hour": 14, "weather": "Sunny", "is_school_holiday": 1}
ATTRACTIONS = {"t_rex_escape", "raptor_river", "jurassic_safari"}


@pytest.fixture(scope="module")
def artefact():
    return joblib.load(main.MODEL_PATH)


class FakeLogs:
    """Collection factice : les tests ne dépendent pas de MongoDB ni de ses données."""

    def __init__(self):
        self.documents = []

    def insert_one(self, document):
        self.documents.append(document)


@pytest.fixture()
def client():
    with TestClient(main.app) as c:
        c.app.state.prediction_logs = FakeLogs()
        yield c


@pytest.fixture()
def mongo_client(monkeypatch):
    """Vraie base, mais isolée (jurassic_park_test) : prediction_logs de développement intacte."""
    uri = os.getenv("TEST_MONGO_URI", "mongodb://127.0.0.1:27017")
    bd = MongoClient(uri, serverSelectionTimeoutMS=1500)
    try:
        bd.admin.command("ping")
    except PyMongoError:
        pytest.skip("MongoDB indisponible")
    monkeypatch.setenv("MONGO_URI", uri)
    monkeypatch.setenv("MONGO_DB", "jurassic_park_test")
    bd.drop_database("jurassic_park_test")
    with TestClient(main.app) as c:
        yield c, bd["jurassic_park_test"]["prediction_logs"]
    bd.drop_database("jurassic_park_test")


def test_health_ok(client, artefact):
    reponse = client.get("/health")
    assert reponse.status_code == 200
    assert reponse.json() == {"status": "ok", "model_version": artefact["model_version"]}


def test_predict_valid_uses_real_artifact(client, artefact):
    reponse = client.post("/predict", json=CONDITIONS)
    assert reponse.status_code == 200
    corps = reponse.json()
    assert set(corps) == {"predictions", "model_name", "model_version"}
    assert corps["model_name"] == artefact["model_name"]
    assert corps["model_version"] == artefact["model_version"]
    assert {p["attraction_id"] for p in corps["predictions"]} == ATTRACTIONS
    assert len(corps["predictions"]) == 3

    lignes = [{"attraction_id": p["attraction_id"], **CONDITIONS} for p in corps["predictions"]]
    attendu = artefact["pipeline"].predict(pd.DataFrame(lignes, columns=artefact["feature_columns"]))
    for p, valeur in zip(corps["predictions"], attendu):
        assert set(p) == {"attraction_id", "predicted_wait_time"}
        assert math.isfinite(p["predicted_wait_time"]) and p["predicted_wait_time"] >= 0
        assert math.isclose(p["predicted_wait_time"], float(valeur), rel_tol=1e-6, abs_tol=0.01)


def test_all_valid_categories_accepted(client):
    for jour in ("Monday", "Sunday"):
        for meteo in ("Sunny", "Cloudy", "Rainy", "Storm"):
            for heure in (9, 20):
                payload = {**CONDITIONS, "day_of_week": jour, "weather": meteo, "hour": heure}
                assert client.post("/predict", json=payload).status_code == 200


@pytest.mark.parametrize(
    "payload",
    [
        {**CONDITIONS, "hour": 99},
        {**CONDITIONS, "hour": 8},
        {**CONDITIONS, "hour": 14.5},
        {**CONDITIONS, "hour": "14"},
        {**CONDITIONS, "weather": "Snowy"},
        {**CONDITIONS, "day_of_week": "Funday"},
        {**CONDITIONS, "is_school_holiday": 2},
        {**CONDITIONS, "is_school_holiday": True},
        {**CONDITIONS, "unused_field": "unexpected"},
        {"hour": 14, "weather": "Sunny", "is_school_holiday": 1},
        {},
    ],
)
def test_invalid_input_returns_422_without_calling_model(client, monkeypatch, payload):
    def interdit(*args, **kwargs):
        raise AssertionError("le modèle ne doit pas être appelé")

    monkeypatch.setattr(client.app.state.artifact["pipeline"], "predict", interdit)
    assert client.post("/predict", json=payload).status_code == 422


def test_model_unavailable_is_not_reported_ok(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "MODEL_PATH", tmp_path / "absent.joblib")
    with TestClient(main.app) as c:
        sante = c.get("/health")
        assert sante.status_code == 503
        assert sante.json()["status"] != "ok"
        reponse = c.post("/predict", json=CONDITIONS)
        assert reponse.status_code == 503
        assert "Traceback" not in reponse.text


def test_unexpected_error_hides_trace(client, monkeypatch):
    def casse(*args, **kwargs):
        raise RuntimeError("secret interne")

    monkeypatch.setattr(client.app.state.artifact["pipeline"], "predict", casse)
    with TestClient(main.app, raise_server_exceptions=False) as c:
        monkeypatch.setattr(c.app.state.artifact["pipeline"], "predict", casse)
        reponse = c.post("/predict", json=CONDITIONS)
    assert reponse.status_code == 500
    assert "secret" not in reponse.text and "Traceback" not in reponse.text


def test_valid_request_is_logged_once(client):
    reponse = client.post("/predict", json=CONDITIONS)
    documents = client.app.state.prediction_logs.documents
    assert len(documents) == 1
    document = documents[0]
    assert document["input"] == CONDITIONS
    assert document["predictions"] == reponse.json()["predictions"]
    assert document["model_name"] == reponse.json()["model_name"]
    assert document["model_version"] == reponse.json()["model_version"]
    assert document["timestamp_utc"].tzinfo is timezone.utc


def test_invalid_request_is_not_logged(client):
    assert client.post("/predict", json={**CONDITIONS, "hour": 99}).status_code == 422
    assert client.app.state.prediction_logs.documents == []


def test_mongo_failure_returns_503_without_leaking(client, monkeypatch):
    def panne(document):
        raise ServerSelectionTimeoutError("mongodb://utilisateur:secret@hote:27017 injoignable")

    monkeypatch.setattr(client.app.state.prediction_logs, "insert_one", panne)
    reponse = client.post("/predict", json=CONDITIONS)
    assert reponse.status_code == 503
    assert "predictions" not in reponse.json()
    assert "secret" not in reponse.text and "mongodb://" not in reponse.text


def test_real_mongo_document_and_recovery(mongo_client):
    client, logs = mongo_client
    reponse = client.post("/predict", json=CONDITIONS)
    assert reponse.status_code == 200
    assert client.post("/predict", json={**CONDITIONS, "hour": 99}).status_code == 422
    assert logs.count_documents({}) == 1
    document = logs.find_one()
    assert isinstance(document["timestamp_utc"], datetime)
    assert document["input"] == CONDITIONS
    assert document["predictions"] == reponse.json()["predictions"]


def test_best_moment_returns_lowest_average_waits(client, artefact):
    reponse = client.get("/best-moment")
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["model_version"] == artefact["model_version"]
    moments = corps["moments"]
    assert len(moments) == 3
    moyennes = [m["average_wait_time"] for m in moments]
    assert moyennes == sorted(moyennes)
    meilleur = moments[0]
    assert {p["attraction_id"] for p in meilleur["predictions"]} == ATTRACTIONS
    assert math.isclose(sum(p["predicted_wait_time"] for p in meilleur["predictions"]) / 3, meilleur["average_wait_time"])
    # Aucune combinaison ne fait mieux : on compare à une demande /predict classique
    autre = client.post("/predict", json={**CONDITIONS}).json()["predictions"]
    assert meilleur["average_wait_time"] <= sum(p["predicted_wait_time"] for p in autre) / 3
    assert len(client.app.state.prediction_logs.documents) == 1  # seul le POST a été journalisé


def test_best_moment_unavailable_without_model(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "MODEL_PATH", tmp_path / "absent.joblib")
    with TestClient(main.app) as c:
        assert c.get("/best-moment").status_code == 503
