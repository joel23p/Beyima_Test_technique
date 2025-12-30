# 🚀 Beyima Backend - API SaaS Multi-tenant

API REST pour une plateforme SaaS multi-tenant permettant la gestion d'organisations, d'utilisateurs et de projets.

## 📋 Fonctionnalités

- ✅ **Authentification JWT** - Login, Register, Profile
- ✅ **Gestion des Organisations** (tenants) - CRUD complet
- ✅ **Gestion des Utilisateurs** - CRUD avec rôles (admin, manager, user)
- ✅ **Gestion des Projets** - CRUD avec statuts
- ✅ **Isolation Multi-tenant** - Données isolées par organisation via JWT
- ✅ **Validation des entrées** - DTOs avec class-validator
- ✅ **Gestion des erreurs** - Messages clairs et codes HTTP appropriés

## 🛠️ Stack Technique

- **Framework** : NestJS v11
- **Base de données** : MongoDB (Mongoose v9)
- **Authentification** : JWT + Passport
- **Validation** : class-validator, class-transformer
- **Sécurité** : bcrypt pour hashage des mots de passe

## 📦 Installation

```bash
# Cloner le projet
git clone <repo-url>
cd beyima-backend

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos valeurs
```

## ⚙️ Configuration

Créez un fichier `.env` à partir de `.env.example` :

```env
MONGODB_URI=mongodb://localhost:27017/beyima
JWT_SECRET=votre_secret_jwt_tres_long_et_securise
JWT_EXPIRES_IN=24h
PORT=3000
FRONTEND_URL=http://localhost:5173
```

## 🚀 Démarrage

```bash
# Mode développement
npm run start:dev

# Mode production
npm run build
npm run start:prod
```

L'API sera disponible sur `http://localhost:3000/api`

## 📚 Endpoints API

### Authentification

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/auth/register` | Inscription | ❌ |
| POST | `/api/auth/login` | Connexion | ❌ |
| GET | `/api/auth/profile` | Profil utilisateur | ✅ |

### Organisations

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/organisations` | Créer une organisation | ✅ |
| GET | `/api/organisations` | Lister les organisations | ✅ |
| GET | `/api/organisations/:id` | Détail d'une organisation | ✅ |
| PATCH | `/api/organisations/:id` | Modifier une organisation | ✅ |
| DELETE | `/api/organisations/:id` | Supprimer une organisation | ✅ |

### Utilisateurs

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/utilisateurs` | Créer un utilisateur | ✅ |
| GET | `/api/utilisateurs` | Lister (de son organisation) | ✅ |
| GET | `/api/utilisateurs/:id` | Détail d'un utilisateur | ✅ |
| PATCH | `/api/utilisateurs/:id` | Modifier un utilisateur | ✅ |
| DELETE | `/api/utilisateurs/:id` | Supprimer un utilisateur | ✅ |

### Projets

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/projets` | Créer un projet | ✅ |
| GET | `/api/projets` | Lister (de son organisation) | ✅ |
| GET | `/api/projets?statut=en_cours` | Filtrer par statut | ✅ |
| GET | `/api/projets/stats` | Statistiques des projets | ✅ |
| GET | `/api/projets/:id` | Détail d'un projet | ✅ |
| PATCH | `/api/projets/:id` | Modifier un projet | ✅ |
| DELETE | `/api/projets/:id` | Supprimer un projet | ✅ |

## 🔐 Authentification

L'API utilise JWT Bearer Token. Pour les routes protégées, ajoutez le header :

```
Authorization: Bearer <votre_token_jwt>
```

### Exemple de login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@test.com", "password": "password123"}'
```

### Exemple d'inscription

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@test.com",
    "password": "password123",
    "nom": "Doe",
    "prenom": "John",
    "organisationNom": "Ma Société"
  }'
```

## 🏗️ Structure du Projet

```
src/
├── auth/                    # Module d'authentification
│   ├── dto/                 # LoginDto, RegisterDto
│   ├── guards/              # JwtAuthGuard
│   └── strategies/          # JwtStrategy
├── common/                  # Ressources partagées
│   └── decorators/          # @CurrentUser
├── organisations/           # Module Organisations
│   └── dto/                 # CreateOrganisationDto, UpdateOrganisationDto
├── utilisateurs/            # Module Utilisateurs
│   └── dto/                 # CreateUtilisateurDto, UpdateUtilisateurDto
├── projets/                 # Module Projets
│   └── dto/                 # CreateProjetDto, UpdateProjetDto
├── migrations/schemas/      # Schémas Mongoose
│   ├── organisation.schema.ts
│   ├── utilisateur.schema.ts
│   └── projet.schema.ts
├── database/                # Configuration MongoDB
├── app.module.ts            # Module principal
└── main.ts                  # Point d'entrée
```

## 🔒 Isolation Multi-tenant

Chaque utilisateur appartient à une **organisation**. L'isolation des données fonctionne ainsi :

1. À la connexion, le JWT contient l'`organisationId` de l'utilisateur
2. Chaque requête vers `/projets` ou `/utilisateurs` filtre automatiquement par `organisationId`
3. Un utilisateur ne peut jamais accéder aux données d'une autre organisation

## 🧪 Tests

```bash
# Tests unitaires
npm run test

# Tests e2e
npm run test:e2e

# Coverage
npm run test:cov
```

## 📄 Licence

MIT
