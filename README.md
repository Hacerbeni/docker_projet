# API Express + PostgreSQL avec Docker

Une API REST simple en Node.js/Express qui permet de gérer des utilisateurs dans PostgreSQL.

## Fonctionnalités

- API Express
- PostgreSQL sans ORM
- Conteneurisation Docker Compose
- Initialisation automatique de la table `users`
- Endpoint de vérification de santé
- Validation des données utilisateur

## Prérequis

- Docker Desktop
- Docker Compose (inclus avec Docker Desktop)

## Démarrage

À la racine du projet :

```powershell
docker compose up --build
```

L'API est disponible sur `http://localhost:3000`.
PostgreSQL est publié sur `localhost:5433`; les conteneurs communiquent entre eux sur le port interne `5432`.

Pour arrêter les conteneurs :

```powershell
docker compose down
```

Pour supprimer aussi les données PostgreSQL :

```powershell
docker compose down -v
```

## Endpoints

| Méthode | URL | Description |
|---|---|---|
| `GET` | `/` | Informations de base de l'API |
| `GET` | `/health` | Vérifie la connexion à PostgreSQL |
| `GET` | `/api/users` | Liste tous les utilisateurs |
| `GET` | `/api/users/:id` | Récupère un utilisateur |
| `POST` | `/api/users` | Crée un utilisateur |
| `DELETE` | `/api/users/:id` | Supprime un utilisateur |

## Exemples

Créer un utilisateur :

```powershell
curl.exe -X POST http://localhost:3000/api/users -H "Content-Type: application/json" -d '{\"name\":\"Alice\",\"email\":\"alice@example.com\"}'
```

Lister les utilisateurs :

```powershell
curl.exe http://localhost:3000/api/users
```

Vérifier l'état :

```powershell
curl.exe http://localhost:3000/health
```

## Configuration

Les variables suivantes sont utilisées par Docker Compose :

| Variable | Valeur par défaut | Description |
|---|---|---|
| `POSTGRES_USER` | `admin` | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | `password123` | Mot de passe PostgreSQL |
| `POSTGRES_DB` | `express_db` | Nom de la base |
| `PORT` | `3000` | Port de l'API |

## Structure du projet

```text
.
├── src/
│   ├── config/database.js
│   ├── controllers/user.controller.js
│   ├── routes/user.routes.js
│   └── server.js
├── database/init.sql
├── docker-compose.yaml
├── Dockerfile
└── package.json
```
