# Aileo

Aileo compare des prix de vol, enregistre une alerte sur un compte, puis ouvre le vendeur pour réserver. L’application ne vend pas de billets.

Expo SDK 58, Expo Router. Cinq écrans : connexion, accueil, résultats, détail d’une offre, compte.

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

Le serveur écoute sur toutes les interfaces, port 8787. Sur un téléphone, Aileo reprend l’adresse déjà utilisée par Expo et appelle ce port. Le téléphone et l’ordinateur doivent être sur le même Wi-Fi. Le pare-feu Windows doit autoriser le port 8787, une seule fois, dans un terminal ouvert en administrateur :

```bash
netsh advfirewall firewall add rule name="Aileo API 8787" dir=in action=allow protocol=TCP localport=8787 profile=private
```

Expo utilise aussi le port 8081. S’il est bloqué, autorisez-le de la même façon.

Sur l’émulateur Android, définissez `EXPO_PUBLIC_API_URL=http://10.0.2.2:8787`.

L’ordinateur doit rester allumé, avec les deux commandes en cours. Si l’une s’arrête, le téléphone ne peut plus charger les vols.

### Un autre téléphone

1. Installez Expo Go.
2. Connectez-le au même Wi-Fi que l’ordinateur.
3. Scannez le QR code affiché par `npm start`.
4. Créez un compte. Les alertes de ce compte restent séparées des autres.

## Mode d’utilisation

### Ouvrir l’application

Aileo s’ouvre sur la connexion. Le nom Aileo est affiché au-dessus du formulaire, puis sur l’accueil.

Deux choix :

- **J’ai un compte** : e-mail et mot de passe.
- **Créer un compte** : un nom, un e-mail et un mot de passe d’au moins 8 caractères. Le nom sert au message de bienvenue, par exemple « Bienvenue, Ilyes ». La connexion suivante se fait avec l’e-mail, pas avec le nom.

Après la connexion, l’accueil salue la personne avec ce nom. Quitter Aileo soi-même, ou rester trois minutes sans toucher l’écran, déconnecte le compte. Ouvrir une offre sur Google Flights ne déconnecte pas : le délai de trois minutes repart au retour dans Aileo.

**Clair** et **Sombre** règlent l’apparence. Le choix est mémorisé sur l’appareil. Il n’y a pas de mode qui suit le réglage du téléphone.

### Chercher un vol

Le trajet Paris → New York est déjà rempli, en aller-retour, avec des dates à venir.

- **Départ** et **Arrivée** ouvrent la liste des aéroports. On cherche une ville, un nom d’aéroport ou un code, par exemple Moroni ou HAH. La liste couvre la France, l’Europe et les longues distances.
- **Aéroport le plus proche** utilise la position, uniquement pendant que l’application est ouverte. Si l’accès vient d’être autorisé, la recherche est relancée avant d’afficher quoi que ce soit. Une fenêtre confirme ensuite le succès, avec la ville retenue, ou l’échec, par exemple si la localisation est refusée.
- **Inverser** échange le départ et l’arrivée.
- **Départ** et **Retour**, sous les aéroports, ouvrent un calendrier. Un jour déjà passé est grisé. En aller-retour, le retour ne peut pas précéder le départ. Choisir un jour ferme le calendrier.
- **Aller simple** retire la date de retour.
- Les passagers vont de 1 à 9. La cabine se choisit parmi Éco, Premium, Affaires et Première.

**Comparer les prix** lance la recherche. Elle interroge Google Flights et peut prendre une vingtaine de secondes pour un aller-retour.

### Lire les résultats

L’écran rappelle la ville, les dates, les passagers et la cabine. Les offres se trient par **Prix** ou par **Durée**. **Direct** ne garde que les vols sans escale.

Chaque carte mène au détail : compagnie, prix, horaires, escales. **Ouvrir cette offre** ouvre cette offre sur Google Flights, avec les mêmes vols. Retour, ou la fermeture de la fenêtre, ramène à Aileo.

### Enregistrer une alerte

**Créer une alerte**, en bas des résultats, enregistre le trajet sur le compte connecté : aéroports, dates, passagers et cabine. Une notification locale est envoyée si le téléphone l’autorise.

Le même trajet ne peut pas être enregistré deux fois sur le même compte. Le message est « Cette alerte existe déjà sur votre compte. » Un autre compte peut avoir ce trajet. Un compte garde au plus 20 alertes.

L’écran Compte liste les alertes. **Supprimer** retire une alerte.

La section **Informations** modifie le nom, l’e-mail et, si le champ est rempli, le mot de passe. Le mot de passe actuel est obligatoire pour enregistrer. Le message de bienvenue reprend le nouveau nom. Un mot de passe actuel faux est refusé. Une adresse déjà utilisée par un autre compte aussi.

**Se déconnecter** ferme la session. **Supprimer mon compte** demande une confirmation, puis efface le compte, la session et les alertes.

## Comptes de démonstration

Le serveur crée deux comptes au démarrage, chacun avec une alerte différente. Redémarrer `npm run server` les recrée s’ils ont été supprimés.

| Compte | E-mail | Mot de passe | Nom affiché | Alerte |
| --- | --- | --- | --- | --- |
| Alice | alice@demo.comparateur | Alice-2026 | Alice | Paris → New York |
| Bruno | bruno@demo.comparateur | Bruno-2026 | Bruno | Lyon → Barcelone |

Alice ne voit pas l’alerte de Bruno, et l’inverse.

## Architecture

- `src/app` — connexion, accueil, résultats, offre, compte
- `src/features/search` — formulaire, calendrier déclenché par les dates, localisation
- `src/features/auth` — session, déconnexion après inactivité ou sortie, message de bienvenue
- `src/features/theme` — clair ou sombre
- `src/components` — champs, cartes, fenêtre de résultat, états, error boundary
- `src/data/airports.ts` — villes et aéroports proposés dans le formulaire
- `src/lib` — API, adresse du serveur, jeton, position, notification
- `shared` — validation des recherches, aéroport le plus proche
- `server` — API locale : vols Google Flights, comptes, alertes

La recherche de vols est publique. Les alertes sont privées : chaque requête vérifie le jeton et ne renvoie que les alertes de ce compte.

Un écran de données a cinq états : contenu, chargement, vide, erreur, hors-ligne. Ils sont sur les résultats, le détail d’une offre et la liste d’alertes.

## Choix techniques

- Backend perso en Node : la recherche Google Flights et les comptes tiennent dans le même serveur. L’application ne parle pas directement à Google. Aucune clé n’est nécessaire.
- Le nom choisi à l’inscription est enregistré avec le compte et renvoyé à la connexion. Il n’est pas un secret.
- Mots de passe hashés avec scrypt. Le jeton vit dans SecureStore sur le téléphone, et dans `sessionStorage` sur le web. Il est effacé quand on quitte Aileo, ou après trois minutes sans action. La page Google Flights d’une offre et la fenêtre d’autorisation de la position ne comptent pas comme une sortie. Le serveur oublie aussi un jeton au bout de sept jours.
- Modifier le compte passe par `PATCH /api/auth/account`. Le serveur redemande le mot de passe actuel avant de changer le nom, l’e-mail ou le mot de passe.
- Préférence d’apparence dans AsyncStorage. Ce n’est pas un secret.
- Position : permission « lorsque l’app est utilisée », pour proposer l’aéroport de départ le plus proche. Pas de suivi en arrière-plan. Le résultat s’affiche dans une fenêtre.
- Notification locale une seconde après l’enregistrement d’une alerte. Pas de notification push. Sur Android avec Expo Go, un échec du canal de notification n’annule pas l’alerte déjà enregistrée.
- Le bouton « Ouvrir cette offre » ouvre la page Google Flights de ces vols.

## Build installable

Le profil `preview` d’`eas.json` produit un APK Android installable, sans publication sur un store.

Au moment du build, l’URL du serveur est figée. Indiquez l’adresse que le téléphone peut joindre :

```bash
npx eas-cli login
$env:EXPO_PUBLIC_API_URL="http://192.168.1.10:8787"
npx eas-cli build --platform android --profile preview
```

Le lien de téléchargement s’ouvre sur un autre téléphone Android. Le serveur doit tourner sur la machine, et les deux appareils être sur le même réseau.

## Organisation

- `src/` — application : écrans, composants, recherche, compte, thème
- `server/` — API et comptes
- `shared/` — règles communes à l’application et au serveur
- `tests/unit` — règles (dates, aéroports, bienvenue, contrat)
- `tests/server` — comptes, alertes, offres
- `tests/components` — boutons et fenêtres
- `tests/e2e` — parcours sur l’application installée

## Vérifier

```bash
npm test
npm run test:components
npm run typecheck
```

`npm test` lance les tests de `tests/unit` (durée, validation, calendrier, aéroports, message de bienvenue, adresse du serveur, déconnexion, lien externe, autorisation de la position) et de `tests/server` (deux comptes, nom enregistré, modification du compte, alerte en double refusée, offre Google Flights).

`npm run test:components` lance les tests de `tests/components` : le bouton principal, le message d’état, et la fenêtre de succès ou d’échec.

Le parcours de bout en bout est `tests/e2e/recherche.yaml`. Il se lance sur l’application installée, avec le serveur joignable :

```bash
npm run test:e2e
```

## Documents

- [SECURITE.md](SECURITE.md) — checklist sécurité remplie
- [AGENTS.md](AGENTS.md) — comment l’IA a été guidée
