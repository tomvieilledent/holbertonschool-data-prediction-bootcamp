# Opération Glitch

Pipeline ETL de restauration du catalogue de jeux rétro de Retro-Glitch Corp.

## Prérequis

Python 3.10 à 3.13, VS Code avec les extensions Python et Jupyter.

## Installation

Depuis le dossier `01-operation-glitch`.

macOS / Linux :

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Windows (PowerShell) :

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Sur macOS, vérifier que `python3 --version` affiche bien une version entre 3.10 et 3.13.

## Ouvrir le notebook

- VS Code : `code .`, ouvrir `notebooks/01_data_cleaning.ipynb`, puis **Select Kernel > Python Environments > .venv**.
- Navigateur : `jupyter notebook notebooks/01_data_cleaning.ipynb`

## MongoDB (tâche 8)

Docker doit être lancé. Depuis le dossier `01-operation-glitch` :

```bash
docker compose up -d
docker compose ps
```

Exécuter ensuite tout le notebook. Dans MongoDB Compass, se connecter à `mongodb://localhost:27017`, puis ouvrir `retro_games` > `clean_games`.

Pour arrêter : `docker compose down`.

Le port 27017 doit être libre. Avec un MongoDB installé par Homebrew : `brew services stop mongodb-community`.
