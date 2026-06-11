# BankAPI Frontend — Architecture Professionnelle

Cette application est structurée selon les standards modernes de développement React pour garantir la maintenabilité, la sécurité et l'extensibilité.

## 🏗️ Structure du Projet

- **`src/api/`** : Centralisation de la logique de communication avec le Backend (Axios client, interceptors JWT).
- **`src/context/`** : Gestion de l'état global (AuthContext) pour l'authentification et le profil utilisateur.
- **`src/components/`** : Composants UI réutilisables (Sidebar, Header, AccountCard, TransactionList, QuickActions).
- **`src/pages/`** : Pages principales de l'application (Login, Register, Dashboard).
- **`src/styles/`** : Définitions CSS globales et thémage.

## 🔒 Sécurité & Fonctionnalités (SRS Alignment)

- **RF-01 (KYC)** : Interface de validation KYC intégrée pour les agents.
- **RF-03 (Isolation)** : Gestion visuelle et fonctionnelle des comptes gelés.
- **RF-04 (Transactions)** : Modales dédiées pour les virements atomiques, dépôts et retraits.
- **RF-08 (Auth)** : Système de connexion/inscription avec Persistance JWT.

## 🚀 Installation

Si vous avez des problèmes de réseau, assurez-vous d'utiliser un miroir ou un VPN :

```bash
npm install
npm run dev
```

## 🛠️ Stack Technique
- **React 19**
- **React Router Dom 7**
- **Axios** (API Management)
- **Lucide React** (Iconographie)
- **Framer Motion** (Animations premium)
