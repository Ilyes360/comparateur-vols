# Travail avec l’IA

## Ce qui a guidé l’IA

Le modèle de structure est le parcours React Native de Clément Grosieux, lu depuis [llms.txt](https://clement-grosieux-m2-react-native.vercel.app/llms.txt) et conservé pour la suite. Il fixe le ton en français, le découpage par écrans Expo Router, les cinq états d’un écran de données, SecureStore pour le jeton, AsyncStorage pour une préférence, et la checklist de la notion 110 pour la sécurité.

Le cahier des charges appliqué est la checklist du projet final (fichier « Projet final »). Seule la partie obligatoire a été faite. La partie bonus (page de confidentialité, module natif, TestFlight, mise à jour OTA, fonction IA dans l’app, hors-ligne synchronisé, widget, Maestro dans EAS Workflows) n’a pas été faite. La partie facultative non plus : pas de development build, pas d’intégration continue.

## Comment le travail s’est passé

1. Lecture et mémorisation du parcours, comme modèle de référence.
2. Choix d’un comparateur de prix plutôt que d’une réservation, puis première version : trois écrans, formulaire, recherche, cinq états sur les résultats, serveur local.
3. Reprise de la checklist obligatoire : comptes et règles d’accès, position, notification, mode sombre explicite, accessibilité, tests, documents.

Les prompts utiles ont été : retenir `llms.txt` comme modèle ; construire le comparateur de façon structurée ; appliquer toutes les obligations du PDF, sans le bonus, puis sans la partie facultative.

Aucun serveur MCP n’a été branché au projet. Le navigateur intégré sert à vérifier l’application web. Les outils de build Expo restent en ligne de commande.


L’IA a écrit l’application, le serveur, les tests unitaires, les tests de composant, le flux Maestro, la checklist sécurité et ce document.
