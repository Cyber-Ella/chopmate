# ChopMate 🍲
A mobile-first food companion for students. This repository starts with the interactive React demo and adds the first Firebase backend foundation.

## Stack
- React + Vite
- Firebase Authentication (email/password)
- Cloud Firestore
- Lucide React

## Current functionality
- Email/password sign-up, login, logout and password reset.
- A private user profile document is created on sign-up.
- My Kitchen inventory is stored in Firestore and syncs live across signed-in sessions.
- Firestore security rules restrict private profile and pantry data to its owner.
- Existing meal ideas, mood selection, Foodies and Food SOS screens remain demo/simulated features.

## Prerequisites
- Node.js 20.19+ or 22.12+ recommended for current Vite releases.
- A Google account for Firebase.
- Git and a GitHub account.

## 1. Install
```bash
npm install
```

## 2. Create a Firebase project
1. Open https://console.firebase.google.com/
2. Create a project named `ChopMate` (or another name you prefer).
3. In Project settings, add a **Web app**.
4. Copy the web app configuration values.
5. In Firebase Authentication > Sign-in method, enable **Email/Password**.
6. In Firestore Database, create a database. Start in production mode.
7. In Project settings > General, add your local development domain later if Firebase requests it.

## 3. Configure environment variables
Copy `.env.example` to `.env.local` and replace the placeholder values with the Firebase Web App config.

```bash
cp .env.example .env.local
```
On Windows PowerShell:
```powershell
Copy-Item .env.example .env.local
```

Never commit `.env.local`. The `.gitignore` file excludes it.

## 4. Deploy Firestore security rules
Install Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules
```
Choose your ChopMate Firebase project when prompted.

## 5. Run locally
```bash
npm run dev
```
Open the local URL printed by Vite.

## 6. Build check
```bash
npm run build
```

## GitHub setup
Create an empty GitHub repository named `chopmate` (do not add a README, .gitignore or license because this project already contains them). Then run these commands from this project folder:

```bash
git init
git add .
git commit -m "chore: initialize ChopMate with Firebase foundation"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/chopmate.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your GitHub username.

## Firestore data model
```text
users/{uid}
  displayName
  email
  university
  favouriteFoods[]
  allergies[]
  foodsToAvoid[]
  createdAt
  updatedAt

users/{uid}/pantry/{itemId}
  name
  amount
  category
  low
  createdAt
  updatedAt
```

## Important: what is not connected yet
- Meal plan and meal history persistence.
- Food budget persistence.
- Foodies discovery, connection requests and chat.
- Food SOS requests/offers.
- Scheduled notifications and push notifications.
- Image uploads.
- Moderation, reporting, blocking and social privacy controls.

Do not enable public student discovery or real Food SOS until the privacy model, consent, moderation and Firestore rules have been designed and tested.

## Suggested next milestones
1. Persist profile preferences and meal history.
2. Build real meal plans from the student's pantry and preferences.
3. Add shopping list persistence.
4. Design secure Foodies connection and messaging collections.
5. Design private, consent-based Food SOS workflows.
6. Add Cloud Functions and scheduled notifications only when the core data flows are stable.
