// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// IMPORTANT: This object is populated automatically by the AI.
// Do not replace it with your own config.
const firebaseConfig = {
  "projectId": "legallink-ai",
  "appId": "1:438802646115:web:49ca4af3e924fd63d36456",
  "storageBucket": "legallink-ai.firebasestorage.app",
  "apiKey": "AIzaSyD8l63aVSMQcBwNo-Ze96PIGcbz9PLw7_o",
  "authDomain": "legallink-ai.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "438802646115"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  if (firebaseConfig.apiKey === 'YOUR_API_KEY' || firebaseConfig.apiKey === 'API_KEY') {
    console.error("Firebase config is not set. Please get your firebase config from the Firebase console.");
  }
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}


export const auth = getAuth(app);
export const db = getFirestore(app);
