# Prospect Scraper — Frontend

Interface React/Vite pour le scraper d'annuaires partenaires. Même stack que `tsplus-frontend`.

## Déploiement Vercel

1. Repo GitHub : `sore87/prospect-scraper-frontend`
2. Vercel → New Project → importer le repo
3. **Environment Variables** : ajouter
   - Clé : `VITE_API_URL`
   - Valeur : `https://prospect-scraper-backend.onrender.com` (ou ton URL Render)
4. Deploy

## Local

```bash
npm install
npm run dev
```

App sur http://localhost:5173 — par défaut elle pointe sur http://localhost:8000 pour le backend.

## Stack

- React 18 + Vite 5 (pas de framework UI, CSS pur)
- Polices Google Fonts : Fraunces (serif éditorial), Inter Tight (sans), JetBrains Mono (data)
- Aesthetic : papier crème · encre noire · accent crimson
