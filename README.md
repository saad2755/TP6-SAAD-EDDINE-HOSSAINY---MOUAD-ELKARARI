# TP6 — Saad Eddine Hossainy & Mouad Elkarari

## UM6P Events — Vote Étudiant (TP-6)

Application web développée avec **Vue.js 3** et **Firebase** (Authentication, Cloud Firestore et Firebase Hosting) permettant aux étudiants de l'UM6P de s'inscrire, de se connecter avec leur adresse e-mail universitaire et de voter **Yes** ou **No** en temps réel sur les événements proposés.

## Fonctionnalités implémentées

- **Authentification universitaire (Firebase Auth)** : inscription et connexion par e-mail universitaire (`@um6p.ma`, `@uca.ac.ma`, `@uca.ma`, configurable via `VITE_ALLOWED_EMAIL_DOMAINS`) et mot de passe.
- **Affichage temps réel des événements (`Events`)** : écoute temps réel via `onSnapshot` affichant image, titre, description, date, tarif (`isFree` / `Price`) et compteurs `yesVotes` / `noVotes`.
- **Système de vote unique atomique (`Votes`)** :
  - Chaque étudiant ne peut voter qu'une seule fois par événement grâce à un ID de vote déterministe (`{eventId}_{userId}`), une transaction Firestore (`runTransaction`) et les règles `firestore.rules`.
  - Mise à jour immédiate des compteurs en temps réel pour tous les utilisateurs connectés.
- **Interface réactive et accessible** : responsive desktop, tablette et mobile, recherche instantanée, filtres (`Tous`, `Gratuits`, `Payants`, `À voter`, `Déjà votés`), proposition de nouveaux événements et initialisation d'exemples.

## Configuration Firebase

1. Créez un projet sur la [Console Firebase](https://console.firebase.google.com/).
2. Activez **Authentication → Méthode de connexion → Adresse e-mail/Mot de passe**.
3. Créez une base **Cloud Firestore**.
4. Copiez `.env.example` vers `.env` et renseignez vos identifiants Web Firebase (`VITE_FIREBASE_*`).
5. Renseignez votre `projectId` dans `.firebaserc`.

## Commandes utiles

```bash
# Développement local
npm run dev

# Exécuter les tests unitaires
npm test

# Compiler pour la production (génère dist/)
npm run build

# Déployer sur Firebase Hosting + règles Firestore
npx firebase-tools login
npx firebase-tools deploy
```
url de site web: https://um6p-events-tp6.web.app/
