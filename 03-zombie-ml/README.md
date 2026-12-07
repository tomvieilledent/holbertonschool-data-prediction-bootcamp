# Survie à l'Apocalypse Zombie

## Objectif

Construire un premier modèle de classification (régression logistique, arbre de décision) prédisant l'étiquette `survived` d'un profil fictif, et le comparer à une baseline.

## Prérequis

Python 3.10 à 3.13 (testé avec 3.12), VS Code avec les extensions Python et Jupyter.

## Installation

```bash
cd 03-zombie-ml
python3.12 -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
python -m pip install -r requirements.txt
python -m pip check
```

## Lancement

- VS Code : ouvrir `notebooks/03_machine_learning.ipynb`, sélectionner le noyau `.venv`, puis **Restart** et **Run All**.
- JupyterLab : `jupyter lab notebooks/03_machine_learning.ipynb`

## Données

`data/zombie_survival.csv` : 1 000 observations. Champs décrits dans `data/dictionnaire_donnees.md`. Le CSV initial ne doit pas être modifié.

## Limites du modèle

- Les données et le scénario sont entièrement fictifs.
- Une prédiction de classe n'est pas une probabilité réelle de survie.
- Un bon score sur ces données ne prouve pas que le modèle fonctionnerait dans la réalité.
- Les associations observées ne démontrent aucune causalité.
- Aucune décision concernant de vraies personnes ne doit s'appuyer sur ce modèle.

## Versions

Les plages autorisées sont définies dans `requirements.txt`. Les versions installées sont affichées dans la section 0 du notebook.
