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
├── backend/            # API (à venir)
├── frontend/           # interface (à venir)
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
