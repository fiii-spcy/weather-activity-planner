import { initializeApp, getApps, getApp } from "firebase/app";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  // @ts-ignore
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAbEjHHeenTwJhMFBz11S_R4YunsR5Gu0M",
  authDomain: "weatherapp-526f5.firebaseapp.com",
  projectId: "weatherapp-526f5",
  storageBucket: "weatherapp-526f5.firebasestorage.app",
  messagingSenderId: "182851299293",
  appId: "1:182851299293:web:f0a94733137009a28e7834",
};

// Pastikan hanya ada satu instance Firebase App
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Inisialisasi Auth dengan proteksi Singleton untuk Expo/Hermes
export const auth = (() => {
  try {
    return initializeAuth(app, {
      // @ts-ignore
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    return getAuth(app);
  }
})();

export const db = getFirestore(app);
