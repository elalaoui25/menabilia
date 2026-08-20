# Menabilia — Plateforme interne

Plateforme web pour l'entreprise Menabilia, organisée en 5 rubriques : **Usine**, **Dépôt**, **Client**, **Administration**, **SAV**.

Chaque utilisateur a un ou plusieurs rôles, et chaque rôle donne accès (lecture / modification) à une ou plusieurs rubriques. Le module **Administration** (utilisateurs, rôles, permissions) est le socle actuellement fonctionnel ; les autres rubriques sont en place comme pages à construire ensuite.

## Stack

- **Frontend** : React + Vite, React Router
- **Backend** : Node.js + Express, Prisma ORM
- **Base de données** : PostgreSQL
- **Auth** : JWT, mots de passe hashés (bcrypt)

## Prérequis

- Node.js 18+
- Une base PostgreSQL accessible (locale ou via Docker)

## 1. Démarrer PostgreSQL

Avec Docker (recommandé) :

```bash
docker compose up -d
```

Sans Docker (déjà en place sur cette machine via Homebrew) :

```bash
brew services start postgresql@16
/opt/homebrew/opt/postgresql@16/bin/psql -d postgres -c "CREATE USER menabilia WITH PASSWORD 'menabilia' CREATEDB;"
/opt/homebrew/opt/postgresql@16/bin/psql -d postgres -c "CREATE DATABASE menabilia OWNER menabilia;"
```

## 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:migrate   # crée les tables
npm run seed              # crée les 5 rôles de base + un compte admin
npm run dev                # démarre l'API sur http://localhost:4000
```

Le compte admin créé par le seed :
- email : `admin@menabilia.com`
- mot de passe : `Admin1234!`

(modifiable via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` dans `.env` avant de lancer `npm run seed`)

## 3. Frontend

Dans un autre terminal :

```bash
cd frontend
cp .env.example .env
npm install
npm run dev   # http://localhost:5173
```

## Structure

```
backend/
  prisma/schema.prisma   # modèles User, Role, UserRole, RoleModuleAccess
  prisma/seed.js         # rôles de base + compte admin
  src/
    middleware/auth.js   # authenticate + authorize(module, action)
    routes/               # auth, users, roles
frontend/
  src/
    modules.js            # liste des 5 rubriques + helpers d'accès
    context/AuthContext.jsx
    layouts/DashboardLayout.jsx   # sidebar filtrée selon les droits
    pages/administration/         # gestion utilisateurs & rôles
```

## Authentification

- Connexion (`/login`), inscription libre (`/register`), mot de passe oublié (`/forgot-password`) et réinitialisation (`/reset-password?token=...`).
- Un compte créé via l'inscription n'a **aucun accès** tant qu'un administrateur ne lui a pas attribué un rôle depuis Administration > Utilisateurs.
- Aucun service d'email n'est branché : le lien de réinitialisation est loggé côté serveur (console du backend) et, hors production (`NODE_ENV !== "production"`), renvoyé aussi à l'écran pour faciliter les tests.

## Modèle de permissions

- Un **rôle** peut être marqué `isAdmin` → accès total à toutes les rubriques.
- Sinon, un rôle a une liste de `RoleModuleAccess` (module + `canView` + `canEdit`).
- Un utilisateur peut avoir plusieurs rôles ; ses droits sont l'union de ceux de ses rôles.

## Prochaines étapes suggérées

- Construire les modules Usine, Dépôt, Client, SAV (actuellement des pages "bientôt disponible").
- Ajouter la modification/suppression de rôles existants côté UI (l'API le supporte déjà : `PATCH`/`DELETE /api/roles/:id`).
- Ajouter des tests et un pipeline CI.
