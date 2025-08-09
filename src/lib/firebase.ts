// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// IMPORTANT: This object is populated automatically by the AI.
// Do not replace it with your own config.
const firebaseConfig = {
  apiKey: "API_KEY",
  authDomain: "PROJECT_ID.firebaseapp.com",
  projectId: "PROJECT_ID",
  storageBucket: "PROJECT_ID.appspot.com",
  messagingSenderId: "MESSAGING_SENDER_ID",
  appId: "APP_ID"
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
