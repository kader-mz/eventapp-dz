Instructions — ajouter une règle pour `userFavorites` (option compatible avec le document unique)

Copiez-collez ce bloc dans votre console Firebase → Firestore → Rules (à l'intérieur de `service cloud.firestore { ... }` si nécessaire).

---

match /userFavorites/{userId} {
  // Autorise seulement le propriétaire connecté à lire/écrire son document
  allow read, write: if request.auth != null && request.auth.uid == userId;
}

---

Remarques:
- Cette règle est utile si vous gardez la structure `userFavorites/{userId}` où chaque document contient un tableau `items`.
- Si vous migrez vers des documents individuels dans `favorites/{favId}`, vos règles actuelles pour `/favorites/{favId}` (déjà présentes) couvrent ce modèle.
- N'oubliez pas de tester avec un utilisateur connecté dans l'onglet "Rules" (Simulateur) et d'éviter `allow read, write: if true;` en production.
