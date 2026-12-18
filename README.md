# API REST Express + PostgreSQL

API REST de gestion d'utilisateurs construite avec Node.js, Express et PostgreSQL. Docker Compose orchestre l'API et la base de données, et initialise le schéma au premier démarrage.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Prérequis](#prérequis)
- [Démarrage avec Docker](#démarrage-avec-docker)
- [Démarrage en local](#démarrage-en-local)
- [Configuration](#configuration)
- [API](#api)
- [Tests](#tests)
- [Dépannage](#dépannage)
- [Structure du projet](#structure-du-projet)

## Fonctionnalités

- API HTTP JSON avec Express 5.
- Stockage PostgreSQL via `pg`, sans ORM.
- Création initiale de la table `users` par `database/init.sql`.
- Contrôle de disponibilité de l'API et de PostgreSQL avec `/health`.
- Validation des données lors de la création d'un utilisateur.
- Compose attend que PostgreSQL soit sain avant de démarrer l'API.

## Prérequis

Pour le démarrage recommandé :

- Docker Desktop démarré.
- Docker Compose v2 (`docker compose`).

Pour lancer Node.js sans Docker :

- Node.js compatible avec les dépendances du projet.
- PostgreSQL accessible depuis la machine.
- npm.

## Démarrage avec Docker

Depuis la racine du dépôt, construisez l'image de l'API et démarrez les deux services :

```powershell
docker compose up --build -d
```

Consultez l'état des conteneurs et les journaux :

```powershell
docker compose ps
docker compose logs -f api postgres
```

L'API est disponible sur `http://localhost:3000`. PostgreSQL est accessible depuis l'hôte sur `localhost:5433`; l'API utilise le port interne `5432` sur le réseau Compose.

Vérifiez que l'API et sa connexion à la base répondent :

```powershell
curl.exe http://localhost:3000/health
```

Réponse attendue :

```json
{"status":"ok","database":"connected"}
```

Arrêtez les services sans supprimer les données :

```powershell
docker compose down
```

Pour arrêter les services **et supprimer le volume de données PostgreSQL** :

```powershell
docker compose down -v
```

> Attention : `down -v` supprime les données locales de la base.

### Initialisation de la base

`database/init.sql` est monté dans le répertoire d'initialisation de PostgreSQL. PostgreSQL exécute ce script uniquement lors de l'initialisation d'un répertoire de données vide. Si le volume `postgres_data` existe déjà, modifier le script n'applique pas automatiquement les changements à cette base; utilisez une migration ou recréez explicitement le volume si les données peuvent être supprimées.

## Démarrage en local

Cette option démarre uniquement Node.js sur l'hôte. Il faut démarrer PostgreSQL séparément et lui fournir une URL de connexion accessible depuis l'hôte.

1. Installez les dépendances :

   ```powershell
   npm install
   ```

2. Créez un fichier `.env` à partir de `.env.example`, puis ajustez `DATABASE_URL` et les paramètres de connexion à votre PostgreSQL local.
3. Lancez l'API :

   ```powershell
   npm start
   ```

En développement, le mode surveillance de Node.js est disponible avec :

```powershell
npm run dev
```

Par défaut, l'API écoute sur le port `3000`. Le fichier `.env` est chargé au démarrage; ne commitez pas de secrets ni de fichier `.env`.

## Configuration

Docker Compose accepte les variables suivantes. Les valeurs par défaut conviennent au développement local uniquement; remplacez notamment le mot de passe avant tout déploiement.

| Variable | Valeur par défaut | Utilisation |
|---|---|---|
| `POSTGRES_USER` | `admin` | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | `password123` | Mot de passe PostgreSQL |
| `POSTGRES_DB` | `express_db` | Base créée par l'image PostgreSQL |
| `PORT` | `3000` | Port d'écoute de l'API |
| `DATABASE_URL` | définie par Compose pour l'API | Connexion PostgreSQL de l'application |

Compose fournit `DATABASE_URL` au conteneur API en utilisant le nom de service `postgres`. Pour une exécution Node.js sur l'hôte, l'hôte et le port de cette URL doivent plutôt viser `localhost:5433`. Vous pouvez définir ces variables dans un fichier `.env` à la racine; ne partagez pas ce fichier et ne le versionnez pas.

## API

Toutes les réponses des routes de l'API sont au format JSON. Les erreurs d'entrée renvoient un statut HTTP d'erreur avec un objet décrivant le problème.

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/` | Informations de base sur le service |
| `GET` | `/health` | Vérifie la connexion à PostgreSQL; renvoie `503` si la base est indisponible |
| `GET` | `/api/users` | Liste les utilisateurs |
| `GET` | `/api/users/:id` | Récupère un utilisateur par identifiant |
| `POST` | `/api/users` | Crée un utilisateur |
| `DELETE` | `/api/users/:id` | Supprime un utilisateur par identifiant |

### Créer un utilisateur

La requête attend un corps JSON contenant un nom et une adresse e-mail :

```powershell
curl.exe -X POST http://localhost:3000/api/users `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Alice\",\"email\":\"alice@example.com\"}'
```

### Lister les utilisateurs

```powershell
curl.exe http://localhost:3000/api/users
```

### Récupérer ou supprimer un utilisateur

Remplacez `1` par l'identifiant voulu :

```powershell
curl.exe http://localhost:3000/api/users/1
curl.exe -X DELETE http://localhost:3000/api/users/1
```

## Tests

Les tests utilisent le runner intégré de Node.js :

```powershell
npm test
```

## Dépannage

- **L'API ne démarre pas** : vérifiez `docker compose ps` et consultez `docker compose logs api`.
- **PostgreSQL n'est pas sain** : consultez `docker compose logs postgres`; vérifiez aussi que le port hôte `5433` n'est pas déjà utilisé.
- **Le port `3000` est occupé** : libérez-le ou modifiez le port publié dans `docker-compose.yaml`.
- **La table n'existe pas** : vérifiez `database/init.sql`. Le script n'est rejoué que lorsque PostgreSQL initialise un volume vide.
- **L'API ne joint pas la base en local** : vérifiez `DATABASE_URL`; depuis l'hôte, le port publié est `5433`, tandis que depuis le conteneur API l'hôte est `postgres` et le port est `5432`.

## Structure du projet

```text
.
├── database/
│   └── init.sql
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── user.controller.js
│   ├── routes/
│   │   └── user.routes.js
│   └── server.js
├── .env.example
├── docker-compose.yaml
├── Dockerfile
└── package.json
```
