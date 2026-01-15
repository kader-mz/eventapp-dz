# Guide de Deploiement des Regles Firestore

## Erreur corrigee

L erreur **Missing or insufficient permissions** a ete corrigee en creant des regles de securite Firestore completes.

## Instructions de deploiement

### Methode 1: Via la Console Firebase (Recommandee)

1. Allez sur https://console.firebase.google.com/
2. Selectionnez votre projet
3. Dans le menu de gauche, cliquez sur **Firestore Database**
4. Cliquez sur l onglet **Regles** (Rules)
5. Copiez tout le contenu du fichier irestore.rules
6. Collez-le dans l editeur de regles
7. Cliquez sur **Publier** (Publish)

### Methode 2: Via Firebase CLI

1. Installez Firebase CLI si ce n est pas deja fait:
`ash
npm install -g firebase-tools
`

2. Connectez-vous a Firebase:
`ash
firebase login
`

3. Initialisez Firebase dans votre projet (si pas deja fait):
`ash
firebase init firestore
`

4. Deployez les regles:
`ash
firebase deploy --only firestore:rules
`

## Collections protegees

Les regles couvrent les collections suivantes:

- **reservations**: Lecture/ecriture pour les reservations de l utilisateur connecte
- **favorites**: Lecture/ecriture pour les favoris de l utilisateur connecte
- **userFavorites**: Structure alternative pour les favoris
- **reviews**: Lecture publique, ecriture pour l utilisateur connecte
- **reportedReviews**: Pour signaler des avis inappropries
- **notifications**: Notifications personnelles de l utilisateur
- **hotels**: Lecture publique (ecriture admin uniquement)
- **restaurants**: Lecture publique (ecriture admin uniquement)
- **events**: Lecture publique (ecriture admin uniquement)

## Test des regles

1. Apres le deploiement, testez dans la console Firebase:
   - Cliquez sur **Simulateur de regles** dans l onglet Regles
   - Testez differents scenarios avec/sans authentification

2. Testez dans votre application:
   - Connectez-vous avec un utilisateur
   - Essayez de creer une reservation
   - Verifiez qu il n y a plus d erreur de permission

## Notes importantes

- Les utilisateurs doivent etre **authentifies** pour creer des reservations
- Chaque utilisateur ne peut lire/modifier que ses propres donnees
- Les collections hotels/restaurants/events sont en lecture seule cote client
- Pour plus de securite, activez App Check dans Firebase
