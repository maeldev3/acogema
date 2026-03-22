# ACOGEMA — Gestion de l'Eau

Application web complète NuxtJS 3 + Supabase pour la gestion des abonnés, relevés et factures d'eau.

---

## Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | **NuxtJS 3** + Tailwind CSS |
| Base de données | **Supabase** (PostgreSQL) |
| Authentification | Supabase Auth |
| Sécurité données | Row Level Security (RLS) |
| PDF | jsPDF + jsPDF-AutoTable |
| Excel | SheetJS (xlsx) |
| State | Pinia |

---

## Installation rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Variables d'environnement
cp .env.example .env
# Éditer .env avec vos clés Supabase :
#   SUPABASE_URL=https://xxxxx.supabase.co
#   SUPABASE_KEY=votre-anon-key

# 3. Initialiser la base de données
# → Dashboard Supabase > SQL Editor
# → Copier-coller le contenu de : supabase/migrations/001_schema.sql
# → Exécuter

# 4. Démarrer
npm run dev
```

---

## Fonctionnalités

### 🔐 Authentification
- Connexion / Inscription / Mot de passe oublié / Réinitialisation
- **Système isomatrix** : chaque utilisateur ne voit que les données de son agence (via RLS Supabase)
- 3 rôles : `admin` | `superviseur` | `agent`

### 📍 Lieux (4 sites)
| Site | Tarif BP | Tarif BS |
|------|----------|----------|
| BEFORONA | 1 400 Ar/m³ | 1 000 Ar/m³ |
| AMBOHITSIMANOVA | 1 500 Ar/m³ | 1 200 Ar/m³ |
| AMBOHIMANAMBOLA | 1 700 Ar/m³ | 1 500 Ar/m³ |
| AMBATOMARINA | 1 500 Ar/m³ | 1 200 Ar/m³ |

### 👥 Clients
- CRUD complet + filtres multi-critères
- Export Excel
- Suppression multiple sélectionnée
- Flag **solvable** (détermine l'application des taxes)

### 📊 Relevés
- Saisie ancien/nouvel index
- **Report automatique** : le nouvel index devient l'ancien index du mois suivant (trigger Supabase)
- L'ancien index est pré-rempli automatiquement à la saisie
- Export Excel + suppression multiple

### 🧾 Factures — Formules du cahier des charges

```
A = Consommation (m³)          B = Prix unitaire (Ar/m³)
C = A × B                      ← Consommation HT
E = C × 2%                     ← Redevance renouvellement
G = C × 2%                     ← Redevance assainissement
I = C × 2%                     ← Redevance branchement social
K = C × 6%                     ← Taxe communale       (solvables)
    C × 2%                     ← Compte commun / ext.  (solvables)
L = variable (défaut 2 500 Ar) ← Location compteur
M = 20% si BP et A > 10 m³    ← Taux sur-consommation
    0%  si BS
N = (A - 10) × B               ← Surplus
O = M × N                      ← Sur-consommation
P = C + E + G + I + K + L + O ← TOTAL TTC
```

- Aperçu facture avant impression
- Export PDF (individuel ou multiple par sélection)
- Récépissé double inclus dans le PDF
- Gestion du statut inline : `émis` / `payé` / `en retard` / `annulé`
- Export Excel

### 📈 Récapitulatifs
- Synthèse mensuelle par lieu/catégorie
- Détail des taxes perçues (communales, renouvellement, etc.)
- **Sans colonne statut** (conforme au cahier des charges)
- Export Excel formaté

### 👤 Utilisateurs (admin/superviseur)
- Gestion des rôles et de l'agence de chaque utilisateur
- L'attribution d'une agence restreint automatiquement les données visibles (RLS)

---

## Structure du projet

```
acogema/
├── app.vue                      # Entrée + ToastGlobal
├── nuxt.config.ts
├── tailwind.config.js
├── .env.example
│
├── assets/css/main.css          # Design system Tailwind
│
├── types/index.ts               # Interfaces TypeScript + constantes
│
├── composables/
│   ├── useFacture.ts            # calcFacture(), fmtAr(), fmtDate()
│   └── useToast.ts              # Notifications globales
│
├── stores/
│   └── app.ts                   # Pinia : profil, rôles, lieu
│
├── middleware/
│   └── auth.ts                  # Protection routes
│
├── layouts/
│   ├── default.vue              # Sidebar + nav (avec Récapitulatifs)
│   └── auth.vue                 # Fond dégradé pour login/register
│
├── components/
│   ├── FacturePreview.vue       # Aperçu facture modal
│   └── ui/
│       └── AppToast.vue         # Toasts animés globaux
│
├── pages/
│   ├── index.vue                # → /dashboard
│   ├── login.vue
│   ├── inscription.vue
│   ├── mot-de-passe-oublie.vue
│   ├── reset-password.vue
│   ├── dashboard.vue            # KPI + activité récente
│   ├── lieux/index.vue          # CRUD lieux (cartes)
│   ├── clients/index.vue        # CRUD + export Excel + multi-delete
│   ├── releves/index.vue        # CRUD + report auto + export
│   ├── factures/
│   │   ├── index.vue            # Liste + PDF + Excel
│   │   └── generer.vue          # Calcul en temps réel + sauvegarde
│   ├── recapitulatifs/index.vue # Synthèse taxes + export Excel
│   └── utilisateurs/index.vue  # Gestion rôles/agences
│
└── supabase/migrations/
    └── 001_schema.sql           # Tables + RLS + triggers
```

---

## Sécurité RLS Supabase

```
admin       → accès total toutes agences
superviseur → lecture totale, écriture partout
agent       → voit UNIQUEMENT les données de son agence (lieu_id)
```

Le filtre isomatrix est appliqué automatiquement par PostgreSQL via les fonctions `my_lieu_id()` et `is_admin_or_supervisor()`.

---

## Licence
Propriété ACOGEMA — Usage interne uniquement.
