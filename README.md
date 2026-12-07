# Comparateur de vols

Application mobile pour comparer des prix de vol, enregistrer une alerte, puis ouvrir un vendeur pour réserver. Elle ne vend pas de billets.

Expo SDK 58, Expo Router. Cinq écrans : accueil, résultats, détail d’une offre, connexion, compte.

## Installation

```bash
npm install
```

Dans un terminal, l’API :

```bash
npm run server
```

Dans un autre, l’application :

```bash
npm start
```

Le trajet Paris → New York est déjà rempli. « Comparer les prix » affiche cinq offres de démonstration tant que le serveur n’a pas de clés Amadeus.

Sur un téléphone, remplacez `localhost` dans `.env` par l’adresse de la machine (`EXPO_PUBLIC_API_URL`), puis relancez Expo. Le serveur écoute sur toutes les interfaces, port 8787. Sur l’émulateur Android : `http://10.0.2.2:8787`.

## Comptes de démonstration

Le serveur crée deux comptes au démarrage, chacun avec une alerte différente. Redémarrer `npm run server` les recrée s’ils ont été supprimés.

| Compte | E-mail | Mot de passe | Alerte |
| --- | --- | --- | --- |
| Alice | alice@demo.comparateur | Alice-2026 | Paris → New York |
| Bruno | bruno@demo.comparateur | Bruno-2026 | Lyon → Barcelone |

Alice ne voit pas l’alerte de Bruno, et l’inverse. La suppression du compte retire le compte, sa session et ses alertes. On peut aussi créer un compte depuis l’écran Connexion, puis le supprimer depuis Compte.

## Prix réels

Sans clés, le serveur répond en mode démonstration.

Pour interroger Amadeus, copiez `server/.env.example` vers `server/.env` :

```bash
AMADEUS_CLIENT_ID=...
AMADEUS_CLIENT_SECRET=...
AMADEUS_HOST=test
```

Les clés restent dans `server/.env`, jamais dans l’application. L’environnement `test` renvoie des offres d’exemple Amadeus.

## Architecture

- `src/app` — accueil, résultats, offre, connexion, compte
- `src/features/search` — formulaire contrôlé
- `src/features/auth` — session
- `src/features/theme` — clair, sombre, ou réglage du téléphone
- `src/components` — champs, cartes, états, error boundary
- `src/lib` — API, jeton dans SecureStore, position, notification
- `shared` — validation des recherches, offres de démonstration, aéroport le plus proche
- `server` — API locale : vols, comptes, alertes

La recherche de vols est publique. Les alertes sont privées : chaque requête vérifie le jeton et ne renvoie que les alertes de ce compte.

Un écran de données a cinq états : contenu, chargement, vide, erreur, hors-ligne. Ils sont sur les résultats, le détail d’une offre et la liste d’alertes.

## Choix techniques

- Backend perso en Node, plutôt qu’un service hébergé : la recherche Amadeus et les comptes tiennent dans le même serveur, et les clés ne quittent pas la machine.
- Mots de passe hashés avec scrypt. Le jeton de session dure sept jours et vit dans SecureStore sur le téléphone. Sur le web de développement, SecureStore n’existe pas : le jeton reste dans `sessionStorage`.
- Préférence d’apparence dans AsyncStorage. Ce n’est pas un secret.
- Position : permission « lorsque l’app est utilisée », pour remplir l’aéroport de départ le plus proche. Pas de suivi en arrière-plan.
- Notification locale une seconde après l’enregistrement d’une alerte. Pas de notification push.
- Le bouton « Comparer pour réserver » ouvre Kayak avec le même trajet.

## Build installable

Le profil `preview` d’`eas.json` produit un APK Android installable, sans publication sur un store.

Au moment du build, l’URL du serveur est figée. Indiquez l’adresse que le téléphone peut joindre :

```bash
npx eas-cli login
$env:EXPO_PUBLIC_API_URL="http://192.168.1.10:8787"
npx eas-cli build --platform android --profile preview
```

Le lien de téléchargement s’ouvre sur un autre téléphone Android. Le serveur doit tourner sur la machine, et les deux appareils être sur le même réseau.

## Vérifier

```bash
npm test
npm run test:components
npm run typecheck
```

`npm test` lance les tests unitaires (durée, validation, aéroport le plus proche) et les règles d’accès avec deux comptes.

`npm run test:components` lance deux tests de composant : le bouton principal et le message d’état.

Le test de bout en bout est `.maestro/recherche.yaml`. Il se lance sur l’application installée, avec le serveur joignable :

```bash
npm run test:e2e
```

## Documents

- [SECURITE.md](SECURITE.md) — checklist sécurité remplie
- [AGENTS.md](AGENTS.md) — comment l’IA a été guidée
