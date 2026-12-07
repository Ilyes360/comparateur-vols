# Comparateur de vols

Application mobile pour comparer des prix de vol, puis ouvrir un vendeur pour réserver. Elle ne vend pas de billets.

Le découpage suit le parcours React Native : Expo Router pour les écrans, un formulaire contrôlé, TanStack Query pour les offres, les cinq états d’un écran de données (chargement, vide, erreur, hors-ligne, contenu), et les secrets d’API tenus hors du téléphone.

## Lancer

Dans un terminal, l’API de recherche :

```bash
npm install
npm run server
```

Dans un autre, l’application :

```bash
npm run web
```

Le trajet Paris → New York est déjà rempli. « Comparer les prix » affiche cinq offres de démonstration.

Sur un téléphone, Expo Go ouvre le projet avec `npm start`. Remplacez `localhost` dans `.env` par l’adresse de votre machine (`EXPO_PUBLIC_API_URL`), puis relancez Expo. Sur l’émulateur Android : `http://10.0.2.2:8787`.

## Prix réels

Sans clés, le serveur répond en mode démonstration : des offres cohérentes, pas le marché.

Pour interroger Amadeus, copiez `server/.env.example` vers `server/.env` et renseignez une application [Self-Service](https://developers.amadeus.com/) :

```bash
AMADEUS_CLIENT_ID=...
AMADEUS_CLIENT_SECRET=...
AMADEUS_HOST=test
```

L’environnement `test` renvoie des offres d’exemple Amadeus. `production` demande l’accès production. Les clés restent dans `server/.env`, jamais dans l’application.

Le bouton « Comparer pour réserver » ouvre Kayak sur le même trajet.

## Structure

- `src/app` — accueil, résultats, détail d’une offre
- `src/features/search` — formulaire contrôlé
- `src/components` — champs, cartes, états, error boundary
- `src/data/airports.ts` — aéroports proposés à la saisie
- `shared/contract.mjs` — validation, durée, offres de démonstration, normalisation Amadeus
- `server` — API locale qui appelle Amadeus ou le mode démonstration

## Vérifier

```bash
npm test
npm run typecheck
```
