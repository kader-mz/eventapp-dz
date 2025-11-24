## Quick context

- Expo React Native app (Expo SDK ~54, React Native 0.81.5). Entry: `index.js` -> `App.js`.
- Navigation: stack navigator in `App.js` (routes: `Signup`, `Login`, `MainTabs`). `MainTabs.js` builds a bottom tab navigator with `Home`, `Profile`, `Favor`.
- Firebase is used for Auth and Firestore. Config and exports are in `firebaseConfig.js` (exports `auth` and `db`). Auth persistence uses `@react-native-async-storage/async-storage`.
- UI strings are primarily in French (keep copy/UX consistent).

## What to know before editing

- Startup: use the existing npm scripts in `package.json`:
  - `npm run start` (runs `expo start`)
  - `npm run android` / `npm run ios` / `npm run web` — all are `expo start` shortcuts
- There are no test scripts or CI files detectable in the repo. Expect manual local testing with Expo.

## Key integration patterns (copyable examples)

- Firebase init and exports (single source):

  ```js
  // firebaseConfig.js
  import { initializeApp } from 'firebase/app';
  import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
  import { getFirestore } from 'firebase/firestore';
  import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

  // exports: auth, db
  ```

- Auth usage example (Signup flow):

  ```js
  import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
  import { auth } from '../firebaseConfig';

  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(userCredential.user, { displayName: name });
  ```

- Firestore usage example (Profile screen):

  ```js
  import { doc, setDoc, getDoc } from 'firebase/firestore';
  import { db, auth } from '../firebaseConfig';

  const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
  await setDoc(doc(db, 'users', auth.currentUser.uid), { bio, phone }, { merge: true });
  ```

## Navigation and screen conventions

- Add screens under `/screens`. Files follow default React component exports (e.g., `SignupScreen.js`, `LoginScreen.js`).
- Navigation names are literal strings used across the repo: `Signup`, `Login`, `MainTabs`, and tab screens `Home`, `Profile`, `Favor`. Use these names when navigating (e.g., `navigation.replace('MainTabs')`).

## Developer workflows & debugging tips

- To run the app locally:
  1. Run `npm install` once.
  2. Start with `npm run start` (or `expo start`).
  3. Use the Expo DevTools (browser) to launch Android/iOS simulators or physical devices.
- Debugging: the app uses plain console logging and Alerts in screens. For JS debugging, use Expo's JS debugger or VS Code React Native/Expo debug attachments.

## Project-specific conventions and gotchas

- Firebase config is checked in to `firebaseConfig.js` (keys present). If moving to env-based secrets, update imports where `auth`/`db` are used.
- Text/UI is French — keep translations and labels consistent when adding UI.
- Styling: screens use inline StyleSheet objects per-file (no global theme file detected). Reuse colors found in existing files (e.g., `#007bff`, `#e6ac55ff`) for consistent look.

## Where to look for changes

- Entry and navigation: `index.js`, `App.js`, `screens/MainTabs.js`.
- Auth & DB: `firebaseConfig.js`, `screens/SignupScreen.js`, `screens/ProfileScreen.js`.
- UI components and icons: `@expo/vector-icons`, `react-native-paper` present as dependency (look for usages when building new components).

## If you need to modify or extend

- Add new screens to `/screens`, export default the component, then register route in `App.js` (stack) or `MainTabs.js` (tabs).
- When interacting with user data, follow the established pattern: use `auth.currentUser` for authentication state and Firestore `doc/getDoc/setDoc` for saved profile fields.

---
If anything here is unclear or you'd like me to include more examples (e.g., a small checklist for adding a new screen or a sample Profile update unit test), tell me which part to expand.
