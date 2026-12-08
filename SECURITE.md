# Checklist sécurité

Référence : notion 110 du parcours, « Sécurité de l’application mobile ». Chaque ligne dit où c’est fait dans ce projet.

| Contrôle | Fait | Où |
| --- | --- | --- |
| Tout ce qui est dans l’application est public. Les clés payantes restent sur le serveur. | Oui | La recherche Google Flights part du serveur. L’application ne contient pas de clé. |
| `EXPO_PUBLIC_` ne contient qu’une valeur publique. | Oui | Seule `EXPO_PUBLIC_API_URL` est exposée. C’est l’adresse du backend, pas un secret. |
| Jeton de session dans SecureStore, jamais dans AsyncStorage. | Oui | `src/lib/session.ts`. La déconnexion et la suppression du compte appellent `clearToken`. |
| Préférence non sensible dans AsyncStorage. | Oui | Le choix clair / sombre est dans AsyncStorage (`src/features/theme/theme-preference.tsx`). |
| Le serveur décide de l’accès. Cacher un bouton ne suffit pas. | Oui | `GET` et `DELETE` des alertes vérifient le jeton. L’alerte d’un autre compte répond 404. Une alerte identique sur le même compte répond 409. Test : `tests/server/access.test.mjs`. |
| Deux comptes ne voient pas les données l’un de l’autre. | Oui | Alice (`alice@demo.comparateur`) a Paris → New York. Bruno (`bruno@demo.comparateur`) a Lyon → Barcelone. Le test HTTP crée deux comptes et vérifie l’isolation. |
| Suppression du compte depuis l’application. | Oui | `DELETE /api/auth/account` retire l’utilisateur, ses sessions et ses alertes. L’écran Compte demande une confirmation. |
| Déconnexion : jeton effacé et cache vidé. | Oui | `logout` dans `src/features/auth/auth-context.tsx` vide SecureStore et le cache TanStack Query. L’application le fait aussi quand on quitte Aileo, et après trois minutes sans action. La page Google Flights d’une offre et la demande d’accès à la position ne ferment pas la session. |
| Modifier le compte exige le mot de passe actuel. | Oui | `PATCH /api/auth/account` vérifie le mot de passe avant de changer le nom, l’e-mail ou le mot de passe. Une adresse déjà prise répond 409. Test : `tests/server/access.test.mjs`. |
| Mots de passe jamais stockés en clair. | Oui | scrypt dans `server/accounts.mjs`. Le fichier `server/data/accounts.json` est ignoré par Git. Le nom affiché dans « Bienvenue » est enregistré à côté du compte. Ce n’est pas un secret. |
| Même message si l’e-mail ou le mot de passe est faux. | Oui | « E-mail ou mot de passe incorrect. » Un e-mail inconnu passe aussi par scrypt, pour ne pas répondre plus vite. |
| Entrées externes validées avant usage. | Oui | `validateSearch` pour la recherche et pour la création d’une alerte. Paramètres d’URL refusés sur les écrans résultats et offre. |
| Permissions au strict nécessaire. | Oui | Localisation seulement quand l’app est ouverte. Notification locale, sans push et sans localisation en arrière-plan. |
| Pas de secret dans le dépôt. | Oui | `.env`, `server/.env` et `server/data/` sont ignorés. |
| HTTPS | Partiel | Le serveur est en HTTP sur le réseau local, pour l’installation de test. Un déploiement public doit être servi en HTTPS. Le téléphone ne parle qu’à ce serveur. |

Les trois oublis cités par le parcours pour un projet étudiant sont couverts : pas de clé dans le code (M1), les alertes ont une règle d’accès (M3), le jeton n’est pas en clair sur le téléphone (M9).
