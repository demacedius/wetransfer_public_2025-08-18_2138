# Documentation Technique — CRM EMX Groupe

## Table des matières
1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture générale](#2-architecture-générale)
3. [Backend — Symfony API Platform](#3-backend--symfony-api-platform)
4. [Frontend — Vue.js](#4-frontend--vuejs)
5. [Authentification & Sécurité](#5-authentification--sécurité)
6. [Modifications récentes](#6-modifications-récentes)
7. [Installation & Lancement local](#7-installation--lancement-local)
8. [Déploiement production](#8-déploiement-production)

---

## 1. Vue d'ensemble

Le CRM EMX Groupe est une application de gestion commerciale dédiée à la vente dans le secteur de la rénovation de l'habitat. Elle permet de gérer :

- Les **ventes** (création, suivi, statuts, PDF devis)
- Les **clients** (fiches, synchronisation statut)
- Les **prospects / rendez-vous** (prise en charge, statuts, rapport)
- Les **statistiques** (dashboard CA, classement commerciaux)
- Les **utilisateurs** (rôles, secteurs, photos)

### Repos GitHub

| Composant | Repo |
|-----------|------|
| Backend (Symfony) | `github.com/demacedius/api.groupe-emc.com` |
| Frontend (Vue.js) | `github.com/demacedius/wetransfer_public_2025-08-18_2138` |

---

## 2. Architecture générale

```
┌─────────────────────────────────────────────┐
│              Frontend Vue.js                 │
│         (Netlify — app.groupe-emc.com)       │
│                                              │
│  Vue Router + Vuex + BootstrapVue + Axios   │
└────────────────────┬────────────────────────┘
                     │ HTTPS / JWT
                     │
┌────────────────────▼────────────────────────┐
│           Backend Symfony 5.4                │
│         (Railway — api.groupe-emc.com)       │
│                                              │
│  API Platform + Lexik JWT + Doctrine ORM    │
└────────────────────┬────────────────────────┘
                     │ Doctrine / MySQL
                     │
┌────────────────────▼────────────────────────┐
│         Base de données MySQL                │
│              (PlanetScale)                   │
└─────────────────────────────────────────────┘
```

### Variables d'environnement

**Backend** (`.env`) :
```
DATABASE_URL=mysql://...
JWT_SECRET_KEY=%kernel.project_dir%/config/jwt/private.pem
JWT_PUBLIC_KEY=%kernel.project_dir%/config/jwt/public.pem
CORS_ALLOW_ORIGIN=^https?://...
```

**Frontend** (`.env`) :
```
VUE_APP_API_URL=https://api.groupe-emc.com
VUE_APP_AUTH_URL=https://api.groupe-emc.com
```

---

## 3. Backend — Symfony API Platform

### Structure des dossiers

```
api.groupe-emc.com/
├── src/
│   ├── Controller/      # Points d'entrée HTTP (logique métier)
│   ├── Entity/          # Modèles de données (Doctrine ORM)
│   ├── Repository/      # Requêtes base de données
│   ├── Service/         # Services réutilisables
│   ├── DataProvider/    # Fournisseurs de données API Platform
│   └── Security/        # Voters (droits d'accès)
├── config/
│   ├── packages/        # Configuration Symfony (security, CORS, JWT…)
│   └── jwt/             # Clés RSA pour JWT (ne pas versionner)
├── migrations/          # Migrations Doctrine
├── templates/           # Templates Twig (PDF)
├── public/              # Point d'entrée web + uploads
├── Dockerfile           # Image Docker pour Railway
└── Procfile             # Commande de démarrage Railway
```

### Entités principales

#### `Sell` — Vente
| Champ | Type | Description |
|-------|------|-------------|
| `status` | string | Statut de la vente (voir liste ci-dessous) |
| `saleType` | string | Type : `R1`, `REF`, `VA` |
| `total` | decimal | Montant HT |
| `paymentType` | string | `Comptant` / `Financement` |
| `fdrDate` | datetime | Date FDR (auto : création + 15 jours) |
| `user` | User | Commercial principal |
| `additionnalSeller` | User | Commercial binôme (R1 binôme) |
| `customer` | Customer | Client lié |
| `discountAmount` | string | Montant de la remise |

**Statuts vente :**
```
En attente FDR → Dossier incomplet → VENTE A REVOIR
→ En attente pose → En attente paiement → Encaissée
                                        → Annulée
                                        → Impayé
                                        → Black List
```

#### `Appointment` — Prospect / RDV
| Champ | Type | Description |
|-------|------|-------------|
| `status` | string | Statut du prospect |
| `appointmentDate` | datetime | Date du rendez-vous |
| `teleoperatorName` | string | Nom du téléopérateur |
| `replacementDate` | datetime | Date de remplacement |

**Statuts prospect :**
```
A venir / ABS/NRP / RDC / Entrée sans suite / Vente
/ HORS CIBLE / PARTIEL / A REPLACER / HORS SECTEUR
/ EN RDV / REF AUTRE société
```

#### `User` — Utilisateur
| Rôle | Accès |
|------|-------|
| `ROLE_SUPER_ADMIN` | Accès total (Profil A+) |
| `ROLE_ADMIN` | Administration |
| `ROLE_SUPER_SALES` | Responsable commercial |
| `ROLE_SALES` | Commercial terrain |
| `ROLE_PROFIL_B` | Accès limité (lecture) |

#### `Customer` — Client
- `clientCode` : identifiant unique client
- Statut synchronisé automatiquement depuis les ventes (Encaissé / Impayé / Black List)

### Controllers principaux

| Controller | Route | Rôle |
|-----------|-------|------|
| `StatisticsController` | `GET /api/stats` | Dashboard CA, taux, panier moyen |
| `UsersStatisticsController` | `GET /api/users-statistics` | Classement commerciaux |
| `ProfilBStatisticsController` | `GET /api/profil-b-stats` | Stats pour Profil B |
| `SellPdfController` | `GET /sell/{id}/pdf` | Génération PDF devis |
| `PdfGenerationController` | `POST /api/pdf/generate` | PDF documents divers |
| `ProspectReportController` | `GET /api/prospect-report` | Rapport PDF prospects |
| `ForgotPasswordController` | `POST /api/account/forgot-password` | Réinitialisation MDP |
| `GeocodingController` | `GET /api/geocode` | Géocodage adresse |
| `FusionCustomersController` | `POST /api/customers/fusion` | Fusion de fiches clients |

### Services

| Service | Rôle |
|---------|------|
| `DocumentPdfService` | Génération PDF via Dompdf |
| `FdrStatusUpdater` | Mise à jour automatique statut FDR |
| `SellEditValidationService` | Validation modification vente en cours |
| `CancellationNotificationService` | Notification annulation vente |
| `GeocodingService` | Appel API de géocodage |
| `NumberToWordsService` | Conversion montant en lettres (documents) |

---

## 4. Frontend — Vue.js

### Structure des dossiers

```
wetransfer_public_2025-08-18_2138/
├── src/
│   ├── views/pages/     # Pages principales
│   ├── forms/           # Formulaires (création / édition)
│   ├── components/      # Composants réutilisables
│   │   ├── pdf/         # Composants PDF (vue-html2pdf)
│   │   └── widgets/     # Widgets dashboard
│   ├── api/             # Clients HTTP (Axios)
│   ├── state/           # Store Vuex
│   ├── router/          # Vue Router
│   └── assets/scss/     # Styles (Bootstrap custom)
├── public/              # index.html, favicons
├── vue.config.js        # Config webpack
└── netlify.toml         # Config déploiement Netlify
```

### Pages principales

| Page | Fichier | Description |
|------|---------|-------------|
| Dashboard | `views/pages/dashboard/` | Statistiques CA, top commerciaux |
| Ventes | `views/pages/sales.vue` | Liste et gestion des ventes |
| Détail vente | `views/pages/sell-detail.vue` | Fiche vente complète |
| PDF devis | `views/pages/sell-pdf.vue` | Aperçu et impression PDF |
| Prospects | `views/pages/prospects.vue` | Gestion des RDV / prospects |
| Clients | `views/pages/customers.vue` | Liste clients |
| Fiche client | `views/pages/customer.vue` | Détail client |
| Utilisateurs | `views/pages/users.vue` | Gestion des comptes |

### Formulaires

| Formulaire | Fichier | Description |
|-----------|---------|-------------|
| Nouvelle vente | `forms/sell/steps-wizard.vue` | Assistant multi-étapes |
| Étape services | `forms/sell/steps/services-step.vue` | Sélection prestations |
| Étape remise | `forms/sell/steps/discount-step.vue` | Application remises |
| Étape paiement | `forms/sell/steps/payment-step.vue` | Mode de paiement |
| Nouveau client | `forms/add-customer.vue` | Création fiche client |
| Édition client | `forms/edit-customer.vue` | Modification fiche client |
| Édition prospect | `forms/edit-prospect.vue` | Modification RDV |

### Composants PDF

| Composant | Description |
|-----------|-------------|
| `pdf/quotation-pdf.vue` | PDF devis vente |
| `pdf/complete-documents-pdf.vue` | Documents complets (contrat, fiche technique) |
| `pdf/prospects-report-pdf.vue` | Rapport mensuel prospects |

### Communication API

Tout passe par `src/api/api.js` (Axios) avec :
- **Base URL** : `VUE_APP_API_URL/api`
- **JWT** : injecté automatiquement dans chaque requête via intercepteur
- **Refresh** : redirection vers `/login` si token expiré (401)

---

## 5. Authentification & Sécurité

### Flux JWT

```
1. POST /token  → { username, password }
2. API retourne { token: "eyJ..." }
3. Token stocké dans localStorage (clé "user")
4. Chaque requête API : Authorization: Bearer <token>
```

### Règles d'accès par rôle

| Fonctionnalité | SA | Admin | Super Sales | Sales | Profil B |
|---------------|:--:|:-----:|:-----------:|:-----:|:--------:|
| Dashboard complet | ✓ | ✓ | ✓ | — | — |
| Toutes les ventes | ✓ | ✓ | ✓ | Propres | Lecture |
| Gestion utilisateurs | ✓ | ✓ | — | — | — |
| Statistiques complètes | ✓ | ✓ | ✓ | — | Limitées |
| Génération PDF | ✓ | ✓ | ✓ | ✓ | ✓ |
| Annulation vente | ✓ | ✓ | — | — | — |

---

## 6. Modifications récentes

### 6.1 Statistiques & Dashboard

**Fichiers modifiés :**
- `src/Controller/StatisticsController.php`
- `src/Controller/UsersStatisticsController.php`
- `src/Controller/ProfilBStatisticsController.php`

**Changements :**
- Classement commercial calculé sur **CA R1 + CA REF** (CA VA exclu)
- R1 binôme (commercial additionnel) compte pour **0.5** dans les stats
- Formules de taux :
  - **Taux d'entrée** = (entrées sans suite / prospects du jour) × 100
  - **Transformation** = (signatures / prospects du jour) × 100
  - **Annulation** = (ventes annulées / ventes réalisées) × 100
- Panier moyen calculé uniquement sur R1 + REF
- Nombre nouveaux clients = R1 uniquement
- Tous les utilisateurs activés apparaissent dans le classement

### 6.2 Ventes

**Fichiers modifiés :**
- `src/Entity/Sell.php`
- `src/Controller/SellPdfController.php`
- `src/Service/DocumentPdfService.php`
- `src/views/pages/sales.vue`
- `src/views/pages/sell-detail.vue`
- `src/views/pages/sell-pdf.vue`

**Changements :**
- Nouveaux statuts ajoutés : **VENTE A REVOIR** (jaune), **Impayé** (orange), **Black List** (noir)
- Date FDR automatiquement fixée à **J+15** à la création
- Affichage du type de paiement (Comptant / Financement)
- Vente annulée visible 1 mois pour les commerciaux
- Génération PDF devis améliorée (montant en lettres, remises)
- Assistant de création vente : nouvelles étapes (services, remise, paiement)

### 6.3 Prospects

**Fichiers modifiés :**
- `src/Entity/Appointment.php`
- `src/Repository/AppointmentRepository.php`
- `src/views/pages/prospects.vue`
- `src/components/pdf/prospects-report-pdf.vue`

**Changements :**
- Statuts **ABS** et **NRP** fusionnés en un seul : **ABS/NRP**
- Nouveaux statuts : HORS CIBLE, PARTIEL, A REPLACER, HORS SECTEUR, EN RDV, REF AUTRE société
- Tri par défaut : date de création décroissante (prospects récents en premier)
- Colonne "Téléopérateur" ajoutée dans la liste
- Nouveau rapport PDF mensuel des prospects

### 6.4 Clients

**Fichiers modifiés :**
- `src/views/pages/customers.vue`
- `src/views/pages/customer.vue`
- `src/forms/edit-customer.vue`
- `src/Repository/CustomerRepository.php`

**Changements :**
- Colonne "Code client" ajoutée dans la liste
- Statuts synchronisés automatiquement depuis les ventes :
  - Vente **Encaissée** → client **Encaissé** (vert)
  - Vente **Impayé** → client **Impayé** (orange)
  - Vente **Black List** → client **Black List** (noir)

### 6.5 Migrations base de données

| Migration | Description |
|-----------|-------------|
| `Version20251128220857.php` | Ajout champs ventes (remise, paiement, FDR) |
| `Version20251228170223.php` | Nouveaux statuts prospects et ventes |

---

## 7. Installation & Lancement local

### Prérequis
- PHP 8.1+
- Composer
- Node.js 16+ & npm/yarn
- MySQL 8+
- ngrok (pour exposer le backend en local)

### Backend

```bash
cd api.groupe-emc.com

# Installer les dépendances
composer install

# Copier et configurer l'environnement
cp .env.example .env
# → Remplir DATABASE_URL avec vos identifiants MySQL

# Générer les clés JWT
php bin/console lexik:jwt:generate-keypair

# Créer la base et exécuter les migrations
php bin/console doctrine:database:create
php bin/console doctrine:migrations:migrate

# Lancer le serveur
php -S 127.0.0.1:8000 -t public
```

### Frontend

```bash
cd wetransfer_public_2025-08-18_2138

# Installer les dépendances
npm install

# Configurer l'URL de l'API
cp .env .env.local
# → VUE_APP_API_URL=http://127.0.0.1:8000
# → VUE_APP_AUTH_URL=http://127.0.0.1:8000

# Lancer le serveur de développement
npm run serve
```

### Exposition avec ngrok (développement)

Le projet inclut des fichiers de config ngrok prêts à l'emploi :

```bash
# Backend (domaine fixe emc-testing.ngrok.app)
ngrok start --all --config ngrok.yml

# Frontend
ngrok start --all --config ngrok_frontend.yml
```

---

## 8. Déploiement production

| Composant | Plateforme | URL |
|-----------|-----------|-----|
| Backend | Railway | `api.groupe-emc.com` |
| Frontend | Netlify | `app.groupe-emc.com` |
| Base de données | PlanetScale | (voir `.env` production) |

### Déployer le backend (Railway)

```bash
# Via Git push (déploiement automatique sur push main)
git push origin main

# Exécuter les migrations en production
railway run php bin/console doctrine:migrations:migrate
```

### Déployer le frontend (Netlify)

```bash
cd wetransfer_public_2025-08-18_2138

# Build production
npm run build

# Déploiement automatique via Netlify sur push main
git push origin main
```

### Variables d'environnement à configurer en production

**Backend (Railway) :**
```
APP_ENV=prod
APP_SECRET=<secret_aléatoire>
DATABASE_URL=mysql://<user>:<pass>@<host>/<db>
JWT_SECRET_KEY=<contenu_private.pem>
JWT_PUBLIC_KEY=<contenu_public.pem>
JWT_PASSPHRASE=<passphrase>
CORS_ALLOW_ORIGIN=^https://app\.groupe-emc\.com$
```

**Frontend (Netlify) :**
```
VUE_APP_API_URL=https://api.groupe-emc.com
VUE_APP_AUTH_URL=https://api.groupe-emc.com
```

---

*Documentation générée le 25/06/2026 — CRM EMX Groupe*
