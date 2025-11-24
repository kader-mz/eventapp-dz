// firebaseConfig.js
import { initializeApp, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// === TA VRAIE CONFIG (copiée depuis Firebase Console) ===
const firebaseConfig = {
  apiKey: "AIzaSyDitTrDLx3BGlhqWSkwSpADLYuOBKbCOkI",
  authDomain: "eventapp-cbf9d.firebaseapp.com",
  projectId: "eventapp-cbf9d",
  storageBucket: "eventapp-cbf9d.firebasestorage.app",
  messagingSenderId: "957286777175",
  appId: "1:957286777175:web:8a4622f506a77fab363e12",
  measurementId: "G-5ZFS63DRCY"
};

// Évite l'erreur "duplicate-app"
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  if (error.code === "app/duplicate-app") {
    app = getApp();
  } else {
    throw error;
  }
}

// Exporte auth et db
export const auth = getAuth(app);
export const db = getFirestore(app);