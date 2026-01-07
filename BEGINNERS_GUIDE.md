# 🎓 GUIDE POUR LES DÉBUTANTS

Vous êtes nouveau dans le projet? Ce guide est pour vous! 👋

---

## 🤔 Qu'est-ce que c'est?

C'est une **application mobile React Native** pour réserver des événements, hôtels, et restaurants en Algérie. Nous la transformons en **startup virale** avec paiements, notifications et plus.

**Technologie**: React Native + Firebase + Expo

---

## 🎯 Ce qui fonctionne déjà

✅ **Login/Signup** - Les utilisateurs peuvent créer un compte  
✅ **Voir événements** - Lister les événements, hôtels, restaurants  
✅ **Favoris** - Sauvegarder ce qu'on aime  
✅ **Panier** - Ajouter des articles au panier  
✅ **Dashboard** - Voir mes réservations  
✅ **Notifications** - Recevoir des alerts  

---

## 🚀 Ce qui doit être fait

🔄 **Paiements** - Intégrer Stripe pour les transactions  
🔄 **Réserver** - Finaliser la commande et payer  
🔄 **Reviews** - Les utilisateurs peuvent évaluer  
🔄 **Admin** - Panel pour gérer les données  

---

## 💻 Comment Commencer?

### Étape 1: Installer les Dépendances
```bash
cd conn-main
npm install
```

### Étape 2: Configurer les Clés
Copier `.env.example` → `.env.local` et ajouter les clés Firebase

### Étape 3: Lancer l'App
```bash
npm run start
```

Puis appuyer sur:
- `i` pour iOS
- `a` pour Android
- `w` pour Web

---

## 🗂️ Où trouver Quoi?

### 📱 Les écrans (ce que l'utilisateur voit)
```
screens/
├── LoginScreen.js          - Login
├── SignupScreen.js         - Signup
├── HomeScreen.js           - Lister les événements
├── DashboardScreen.js      - Mon compte
├── BookingCartScreen.js    - Mon panier
└── ...
```

### 🔧 La logique (le code qui fonctionne)
```
context/          - État global (Auth, Réservations, Favoris)
hooks/            - Logique réutilisable
services/         - API calls (Stripe, Notifications, etc)
```

### 💾 La base de données
Firebase Firestore - Tous les événements, réservations, utilisateurs, etc.

---

## 🎯 Premières Tâches Easy

### Tâche 1: Ajouter un bouton
Allez dans `screens/HomeScreen.js` et trouvez où on affiche les événements. Ajouter un bouton "Aimer" qui appelle `useFavorites().addFavorite()`.

**Difficulté**: Facile ⭐  
**Temps**: 30 min

### Tâche 2: Améliorer un écran
Allez dans `screens/DashboardScreen.js` et ajouter une section "Statistiques" avec plus d'infos.

**Difficulté**: Facile ⭐  
**Temps**: 1 heure

### Tâche 3: Bug: Notifications ne s'affichent pas
Les notifications en local ne marchent pas correctement. Aider à fixer en `services/notificationService.js`.

**Difficulté**: Moyen ⭐⭐  
**Temps**: 2 heures

---

## 📚 Lire la Documentation

### Pour comprendre l'architecture
```
📖 Lire PROJECT_STRUCTURE.md
└─ Explique tous les fichiers et où aller
```

### Pour implémenter une feature
```
📖 Lire IMPLEMENTATION_PLAN.md
└─ Instructions étape par étape
```

### Pour comprendre le business
```
📖 Lire EXECUTIVE_SUMMARY.md
└─ Pitch et modèle économique
```

### Pour commencer rapidement
```
📖 Lire QUICK_START.md
└─ Les prochaines 2 semaines en détail
```

---

## 🆘 Besoin d'aide?

### L'app crash au démarrage
```bash
# Effacer le cache
npm cache clean --force
rm -rf node_modules
npm install
npm run start
```

### Je ne comprends pas le code
→ Demander à un développeur expérimenté ou poser une question à ChatGPT

### Comment utiliser `useBooking()`?
```javascript
// Dans un composant
import { useBooking } from '../context/BookingContext';

function MyComponent() {
  const { cart, addToCart } = useBooking();
  
  const handleAdd = () => {
    addToCart({ id: '1', type: 'event', price: 50 });
  };
}
```

### Où ajouter une nouvelle feature?
1. Créer un nouvel écran dans `screens/NewScreen.js`
2. Ajouter la route dans `App.js`
3. Si besoin d'état global → créer un context
4. Si besoin d'API → créer un service
5. Si besoin de logique réutilisable → créer un hook

---

## 🎓 Apprentissage Pas à Pas

### Semaine 1: Comprendre la Structure
- [ ] Lire `PROJECT_STRUCTURE.md`
- [ ] Ouvrir quelques fichiers et les lire
- [ ] Lancer l'app et cliquer partout

### Semaine 2: Modifier du Code Simple
- [ ] Modifier un texte dans un écran
- [ ] Ajouter un bouton simple
- [ ] Changer une couleur

### Semaine 3: Ajouter une Feature Simple
- [ ] Ajouter un nouveau bouton qui fait quelque chose
- [ ] Utiliser un hook existant
- [ ] Ajouter une notification

### Semaine 4: Tâche Plus Complexe
- [ ] Créer un nouvel écran
- [ ] Connecter à une context
- [ ] Implémenter une logique métier

---

## 🚀 Prochains Pas

### Si vous êtes développeur
1. Installer Stripe SDK
2. Créer l'écran PaymentScreen
3. Intégrer les paiements

### Si vous êtes product manager
1. Lire STARTUP_ROADMAP.md
2. Planifier la beta
3. Recruter des testeurs

### Si vous êtes designer
1. Revoir les écrans existants
2. Proposer des améliorations UX
3. Créer des prototypes pour les nouveaux écrans

---

## 🎯 Questions Fréquentes

**Q: Comment faire une modification?**  
A: Modifier le code → `npm run start` → appuyer "r" pour recharger

**Q: Comment voir mes changements?**  
A: L'app recharge automatiquement (hot reload)

**Q: Où sont les clés Firebase?**  
A: Dans `.env.local` (ne pas commiter!)

**Q: Comment ajouter une dépendance?**  
A: `npm install nom-du-package` puis redémarrer

**Q: Qui contacter si je suis bloqué?**  
A: Demander en message ou consul `README_DOCUMENTATION.md`

---

## 💪 Vous êtes Prêt!

Vous avez maintenant tout ce qu'il faut pour contribuer. N'hésitez pas à:
- Poser des questions
- Faire des erreurs (c'est normal!)
- Proposer des améliorations
- Apprendre en codant

**L'important c'est de commencer et d'itérer rapidement.**

---

## 📞 Ressources

- 📖 [React Native Docs](https://reactnative.dev/docs/getting-started)
- 🔥 [Firebase Docs](https://firebase.google.com/docs)
- 🚀 [Expo Docs](https://docs.expo.dev/)
- 💬 [Stack Overflow](https://stackoverflow.com/questions/tagged/react-native)

---

**Bienvenue dans l'équipe!** 🎉

*Good luck, go build something amazing!* 🚀
