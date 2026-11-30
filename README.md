# Mini-projet DevOps — MaPara

Application Web de type boutique (CRUD produits) conteneurisée avec Docker Compose. Projet pédagogique de DevOps — 2026/2027.

## Architecture
- **Frontend** : HTML/CSS/JavaScript servi par Nginx (port hôte `8081`). Nginx proxy `/api/` vers le Backend.
- **Backend** : Node.js + Express REST API (port hôte `3000`), CRUD produits, endpoint santé et métriques Prometheus.
- **Base de données** : PostgreSQL 16 (volume persistant `pgdata`).
- **Observabilité (bonus)** : Prometheus (`9090`), Alertmanager (`9093`), Grafana (`3001`).
- **CI (bonus)** : GitHub Actions — tests Node, construction Docker, démarrage de la stack et vérifications.

## Prérequis (WSL2 Ubuntu)
1. Installer/activer WSL2 et Ubuntu.
2. Installer Git, Node.js 22/npm et Docker Desktop (intégration WSL activée).
3. Vérifier les outils : `git --version`, `node --version`, `npm --version`, `docker --version`, `docker compose version`.

## Lancer toute la stack
À la racine du dépôt (dossier contenant `docker-compose.yml`):

```bash
cp .env.example .env
# En environnement réel, remplacer les mots de passe d'exemple dans .env
docker compose up -d --build
```

URLs locales :
- Boutique : http://localhost:8081
- Backend API : http://localhost:3000/api/products
- Health : http://localhost:3000/api/health
- Métriques Backend : http://localhost:3000/metrics
- Prometheus : http://localhost:9090
- Alertmanager : http://localhost:9093
- Grafana : http://localhost:3001 (identifiants par défaut de TP : `admin` / valeur `GRAFANA_PASSWORD`)

Arrêter la stack : `docker compose down`. Garder les données PostgreSQL : ne pas utiliser `-v`. Pour effacer les volumes et réinitialiser les données : `docker compose down -v` (destructif).

## CRUD REST
| Méthode | Route | Description |
|---|---|---|
| GET | `/api/products` | Liste tous les produits |
| GET | `/api/products/:id` | Détail d'un produit |
| POST | `/api/products` | Ajouter un produit (JSON) |
| PUT | `/api/products/:id` | Modifier un produit (JSON) |
| DELETE | `/api/products/:id` | Supprimer un produit |
| GET | `/api/health` | Santé API + connexion DB |
| GET | `/metrics` | Métriques Prometheus |

Exemple JSON produit :
```json
{
  "name": "Produit démo",
  "description": "Description courte",
  "price": 12.5,
  "quantity": 6,
  "category": "Visage",
  "brand": "Marque",
  "image_url": "",
  "old_price": null
}
```

## Tests
Les tests unitaires sont sans dépendance à PostgreSQL et peuvent être exécutés depuis `backend/` :
```bash
npm install
npm run test:unit
```
Tests API et smoke (nécessitent PostgreSQL disponible et configuré avec les variables DB) :
```bash
npm run test:integration
npm run test:smoke
npm test
```

## CI GitHub Actions
Le workflow `.github/workflows/ci.yml` se déclenche sur push vers `main`, Pull Request vers `main` et déclenchement manuel. Il lance les tests unitaires, API, smoke, produit un rapport JUnit, construit les images Docker, démarre la stack et exécute `scripts/verifier-stack.sh`.

## Monitoring / démo
- Grafana : tableaux de bord provisionnés, datasource Prometheus configurée automatiquement.
- Prometheus : métriques du backend, disponibilité DB, volume de requêtes et latence.
- Alertes définies dans `observability/prometheus/rules/alerts.yml`.
- Générer un trafic de démo : `bash scripts/trafic.sh http://localhost:8081 60`.
- Vérifier la stack : `bash scripts/verifier-stack.sh`.

## Workflow Git collaboratif (binôme)
```bash
git clone https://github.com/USERNAME/REPOSITORY.git
cd REPOSITORY
git checkout -b feature/nom-fonctionnalite
# modifications...
git add .
git commit -m "feat: description"
git push -u origin feature/nom-fonctionnalite
```
Créer une Pull Request sur GitHub, faire relire par l'autre membre, puis merger vers `main`. Les deux membres doivent effectuer des commits personnels visibles sur GitHub.

## Dépôt public et livrables
Repository GitHub à créer en **Public**. Ajouter le binôme comme collaborateur, partager le lien du dépôt et joindre la présentation PowerPoint (20 slides maximum). Ne pas versionner les secrets réels : garder `.env` local et committer uniquement `.env.example`.
## Amélioration

Projet MaPara développé avec Docker, Node.js, PostgreSQL et GitHub Actions.
