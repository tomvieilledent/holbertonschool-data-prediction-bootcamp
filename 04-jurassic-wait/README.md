# Jurassic Wait

## Structure

```text
04-jurassic-wait/
├── model_pipeline/     # préparation des données et Machine Learning
│   ├── notebook_pipeline.ipynb
│   └── requirements.txt
├── data/
│   ├── raw/            # trois CSV bruts, jamais modifiés
│   └── dictionnaire_donnees.md
├── backend/            # API FastAPI, modèle Joblib, tests
├── frontend/           # React, Vite, Tailwind, Nginx
├── docker-compose.yml  # MongoDB
└── .env.example        # variables attendues
```

## Prérequis

- Git
- Python 3.10 ou plus récent
- Docker avec Docker Compose
- VS Code avec les extensions Python et Jupyter (ou JupyterLab)

## Installation

Toutes les commandes partent de `04-jurassic-wait/`.

```bash
cp .env.example .env

python3 -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
python -m pip install -r model_pipeline/requirements.txt
python -m pip check
```

## MongoDB

```bash
docker compose up -d mongo
docker compose ps
python -c "from pymongo import MongoClient; print(MongoClient('mongodb://127.0.0.1:27017', serverSelectionTimeoutMS=3000).admin.command('ping'))"
```

Une réponse contenant `ok: 1` confirme la connexion. Le port n'est publié que sur `127.0.0.1`.
Les données sont conservées dans le volume `mongo_data` : `docker compose down` les garde,
`docker compose down -v` les supprime.

Si le port 27017 est déjà pris, arrêter l'autre instance MongoDB avant de démarrer.

## Notebook

Ouvrir `model_pipeline/notebook_pipeline.ipynb` dans VS Code, choisir le noyau `.venv`
(`04-jurassic-wait/.venv`), puis **Run All**. Sans VS Code : `jupyter lab`.

## API (FastAPI)

```bash
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --port 8000    # MongoDB doit être démarré
python -m pytest -q                               # tests backend
```

Documentation interactive : http://127.0.0.1:8000/docs

| Route | Rôle |
|---|---|
| `GET /health` | `{"status": "ok", "model_version": ...}` si le modèle est chargé, sinon 503 |
| `GET /best-moment` | 3 meilleures combinaisons jour/heure/météo/vacances (attente moyenne la plus basse), non journalisé |
| `POST /predict` | corps `day_of_week`, `hour` (9-20), `weather`, `is_school_holiday` (0/1) ; renvoie 3 estimations |

Le modèle (`backend/assets/jurassic_model.joblib`) est chargé une fois au démarrage. Aucun entraînement dans l'API.

**Journalisation** : chaque réponse 200 crée un document dans `jurassic_park.prediction_logs`
(`input`, `predictions`, `model_name`, `model_version`, `timestamp_utc` en date BSON UTC).
Aucune donnée personnelle n'est stockée. Une requête invalide (422) n'est pas journalisée.
**Panne MongoDB** : si l'écriture échoue, l'API répond 503 sans prédiction ; le détail technique reste dans les logs serveur.
Les logs permettent de retracer ce qui a été prédit, quand et avec quelle version ; ils ne permettent pas de mesurer
la précision réelle (pas de temps d'attente observé après coup, donc pas de MAE en production).

Variables : `MONGO_URI`, `MONGO_DB` (défaut `jurassic_park`), `CORS_ORIGINS` (voir `.env.example`).

## Frontend (React, Vite, Tailwind)

```bash
cd frontend
npm ci
npm run dev      # http://localhost:5173, /api relayé vers FastAPI sur le port 8000
npm run build
```

L'URL de l'API est `VITE_API_URL` (défaut `/api`, voir `frontend/.env.example`). Ne jamais y mettre de secret.

## Plateforme complète (Docker Compose)

Préparation initiale (installation neuve, une seule fois) :

1. Créer le `.venv` et installer `model_pipeline/requirements.txt` (voir plus haut), démarrer `docker compose up -d mongo`.
2. Exécuter `model_pipeline/notebook_pipeline.ipynb` (Run All) : il charge `historical_waits` dans MongoDB et
   génère `backend/assets/jurassic_model.joblib` (déjà versionné dans ce dépôt).

Lancement :

```bash
docker compose up --build -d
docker compose ps          # mongo, backend et frontend doivent être healthy
```

Application : http://localhost:8090 (le navigateur appelle `/api/...`, relayé par Nginx vers `backend:8000`).
MongoDB n'est publié que sur `127.0.0.1:27017`. La stack ne lance ni ETL ni entraînement.

## Recette de bout en bout

Résultats observés sur la stack Compose :

| Scénario | Commande | Résultat |
|---|---|---|
| Stack prête | `docker compose ps` | 3 services `healthy` |
| Santé via le frontend | `curl localhost:8090/api/health` | 200, `status: ok`, version `1.0.0` |
| Interface | ouvrir http://localhost:8090 | page avec les trois attractions |
| Profil valide | `POST /api/predict` | 200, 3 estimations, +1 document dans `prediction_logs` |
| Saisie invalide | `hour: 99` ou champs manquants | 422, 0 document ajouté |
| Panne MongoDB | `docker compose stop mongo` puis demande valide | 503, message affiché dans l'interface |
| Reprise | `docker compose start mongo` | 200, journalisation rétablie |
| Persistance | `docker compose down` puis `up -d` (sans `-v`) | `historical_waits` (26 280) et `prediction_logs` conservés |

Ne jamais utiliser `down -v` pour cette recette : il supprime le volume MongoDB.

## Intégration continue

`.github/workflows/jurassic-wait-ci.yml` (à la racine du dépôt, seul emplacement lu par GitHub) s'exécute sur
chaque Pull Request vers `develop`, `preprod` ou `main` : tests backend (avec un MongoDB jetable) et build du frontend.
Aucun secret n'est nécessaire.

## Workflow Git

| Branche | Rôle |
|---|---|
| `main` | production |
| `preprod` | recette |
| `develop` | intégration |
| `feature/*` | une fonctionnalité, créée depuis `develop` |

```bash
git switch develop && git pull
git switch -c feature/ma-fonctionnalite
git push -u origin feature/ma-fonctionnalite
```

Puis ouvrir une Pull Request `feature/*` → `develop`. La promotion
`develop` → `preprod` → `main` se fera par Pull Request dans les étapes suivantes.
