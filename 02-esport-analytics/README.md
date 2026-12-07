# E-Sport Analytics

Analyse des performances de joueurs d'E-sport (pandas, Matplotlib, Seaborn).

## Installation

Prérequis : Python 3.10 à 3.13 (testé avec 3.12), VS Code avec les extensions Python et Jupyter.

```bash
cd 02-esport-analytics
python3.12 -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
python -m pip install -r requirements.txt
python -m pip check
```

## Lancement

- VS Code : ouvrir `notebooks/02_esport_analysis.ipynb`, sélectionner le noyau `.venv`, puis **Restart** et **Run All**.
- JupyterLab : `jupyter lab notebooks/02_esport_analysis.ipynb`

## Données

| Fichier | Contenu |
|---|---|
| `data/esport_players.csv` | Répertoire des 50 joueurs |
| `data/esport_matches.csv` | 800 performances individuelles |
| `data/dictionnaire_donnees.md` | Signification des champs et limites des observations |

Limites :

- Une ligne de `esport_matches.csv` décrit la performance d'un joueur dans un match, pas un match collectif complet. Un joueur peut apparaître plusieurs fois.
- `salary_usd` est le salaire du joueur, pas du match. Sa période (mensuelle ou annuelle) n'est pas précisée.

Les fichiers sources ne doivent pas être modifiés.

## Versions

Les plages autorisées sont définies dans `requirements.txt`. Les versions installées sont affichées dans la section 0 du notebook.
