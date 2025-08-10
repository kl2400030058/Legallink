
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence, connectFirestoreEmulator } from "firebase/firestore";

// Your web app's Firebase configuration
// IMPORTANT: This object is populated automatically by the AI.
// Do not replace it with your own config.
const firebaseConfig = {
  "projectId": "legallink-ai",
  "appId": "1:438802646115:web:49ca4af3e924fd63d36456",
  "storageBucket": "legallink-ai.appspot.com",
  "apiKey": "AIzaSyD8l63aVSMQcBwNo-Ze96PIGcbz9PLw7_o",
  "authDomain": "legallink-ai.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "438802646115"
};

// Initialize Firebase
let app: FirebaseApp;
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

// Connect to emulators in development
if (process.env.NODE_ENV === 'development') {
    // Check if emulators are already connected to prevent errors on hot reloads
    // @ts-ignore - _isInitialized is not in the type definition but is a reliable way to check
    if (!auth.emulatorConfig) {
        try {
            connectAuthEmulator(auth, "http://localhost:9099");
        } catch (e) {
            console.warn("Auth Emulator connection failed. It might be already connected.", e);
        }
    }
     // @ts-ignore
    if (!db._isInitialized) {
        try {
            connectFirestoreEmulator(db, 'localhost', 8080);
        } catch (e) {
            console.warn("Firestore Emulator connection failed. It might be already connected.", e);
        }
    }
}


// Enable offline persistence
try {
    enableIndexedDbPersistence(db);
} catch (err: any) {
    if (err.code == 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled in one tab at a time.
        console.warn('Firestore persistence failed: multiple tabs open.');
    } else if (err.code == 'unimplemented') {
        // The current browser does not support all of the
        // features required to enable persistence
        console.warn('Firestore persistence not available in this browser.');
    }
}
