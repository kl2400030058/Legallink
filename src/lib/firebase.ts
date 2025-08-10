
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage } from "firebase/storage";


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
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Connect to emulators in development
if (process.env.NODE_ENV === 'development') {
    // Check if emulators are already connected to prevent errors on hot reloads
    if (!auth.emulatorConfig) {
        connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    }
    // @ts-ignore
    if (!db.toJSON().settings.host) {
         connectFirestoreEmulator(db, 'localhost', 8080);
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
