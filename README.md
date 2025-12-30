# Test Technique BEYIMA - Développeur Fullstack

Ce dépôt contient la solution complète pour le test de présélection BEYIMA. Il s'agit d'une plateforme SaaS multi-tenant simulée, composée d'une API NestJS robuste et d'un frontend Vue.js moderne.

---

## 🏗️ Partie 1 : Backend (API SaaS Multi-tenant)

Le backend est construit avec **NestJS** pour garantir une architecture modulaire, maintenable et scalable. Il expose une API REST sécurisée respectant les contraintes d'isolation de données.

### Technologies Clés
*   **Framework** : NestJS (Node.js/TypeScript)
*   **Base de Données** : MongoDB (via Mongoose)
*   **Sécurité** : Passport, JWT, Bcrypt
*   **Validation** : class-validator, class-transformer

### Implémentation Détaillée

#### 1. Authentification & Sécurité (`AuthModule`)
*   **JWT Strategy** : L'authentification est stateless. Chaque token généré contient l'`userId`, le `role` et surtout l'`organisationId`.
*   **Guards** : `JwtAuthGuard` protège toutes les routes sensibles.
*   **Decorators** : Un décorateur personnalisé `@CurrentUser()` permet d'injecter l'utilisateur courant (et sécurisé) dans les contrôleurs.

#### 2. Isolation Multi-tenant (Core Feature)
L'isolation logique est garantie par l'injection systématique de l'`organisationId` :
*   Aucun ID d'organisation n'est passé via le body des requêtes clients (flux non fiable).
*   L'ID est **extrait du token JWT** validé par le serveur.
*   **Service Layer** : Chaque méthode de service (`findAll`, `create`, `stats`) force le filtre `{ organisationId: token.orgId }`, rendant impossible l'accès aux données d'un autre tenant.

#### 3. Gestion des Modules
*   **Organisations** : Gestion des tenants (entreprises clientes).
*   **Utilisateurs** : Gestion des comptes avec rôle (Admin, User, Manager) et lien strict vers une organisation.
*   **Projets** : Entité métier de démo. Chaque projet est cloisonné.

---

## 🖥️ Partie 2 : Frontend (Interface Utilisateur)

Le frontend est une Single Page Application (SPA) réactive et performante, offrant une UX fluide.

### Technologies Clés
*   **Framework** : Vue.js 3 (Composition API)
*   **Build Tool** : Vite (Rapide et léger)
*   **Styling** : Tailwind CSS v4 (Design moderne et responsive)
*   **State Management** : Pinia (Store d'authentification réactif)
*   **HTTP Client** : Axios (avec Interceptors globaux)

### Implémentation Détaillée

#### 1. Architecture des Pages
*   **Login** : Gestion complète du formulaire avec feedback visuel (erreurs, chargement). Stockage sécurisé du token.
*   **Dashboard** : Tableau de bord dynamique affichant des statistiques temps-réel (calculées par agrégation backend).
*   **Gestion Projets** :
    *   Vue liste avec indicateurs visuels de statut (badges couleur).
    *   Filtrage côté serveur.
    *   Modale intégrée pour Création/Édition (UX fluide sans rechargement de page).

#### 2. Gestion des États & UX
*   **Interceptors** : Axios injecte automatiquement le token Bearer et gère les erreurs 401 (déconnexion auto).
*   **Navigation guards** : Protection des routes via Vue Router (redirection vers Login si non authentifié).
*   **Feedback** : Spinners de chargement, messages d'erreurs contextuels et états vides (Empty states).

---


##  Installation et Démarrage

### Pré-requis
*   Node.js (v18+)
*   MongoDB (local ou URL cloud)

### 1. Démarrer le Backend
```bash
cd beyima-backend
npm install
npm run start:dev
# Le serveur démarrera sur http://localhost:3000
```
*Note : Un script `npm run seed` (via `ts-node src/seed.ts`) a été exécuté pour créer les données de démo.*

### 2. Démarrer le Frontend
```bash
cd beyima-frontend
npm install
npm run dev
# L'application sera accessible sur http://localhost:5173 
```

###  Identifiants de Démo
*   Email : **admin@beyima.com**
*   Password : **password123**

---

