// firebaseConfig.js
import { initializeApp, getApp, getApps } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDitTrDLx3BGlhqWSkwSpADLYuOBKbCOkI",
  authDomain: "eventapp-cbf9d.firebaseapp.com",
  projectId: "eventapp-cbf9d",
  storageBucket: "eventapp-cbf9d.appspot.com",
  messagingSenderId: "957286777175",
  appId: "1:957286777175:web:8a4622f506a77fab363e12",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
