
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, Auth } from "firebase/auth";
import { getFirestore, initializeFirestore, enableIndexedDbPersistence, connectFirestoreEmulator, Firestore } from "firebase/firestore";
import { getStorage, FirebaseStorage, connectStorageEmulator } from "firebase/storage";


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

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;


function initializeFirebase() {
    if (getApps().length === 0) {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        storage = getStorage(app);
        
        // Initialize Firestore with custom settings
        db = initializeFirestore(app, {
            experimentalForceLongPolling: true,
            useFetchStreams: false,
        });

        if (process.env.NODE_ENV === 'development') {
            // Connect to emulators
            connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
            connectFirestoreEmulator(db, 'localhost', 8080);
            connectStorageEmulator(storage, "localhost", 9199);
        }

        // Enable offline persistence
        try {
            enableIndexedDbPersistence(db);
        } catch (err: any) {
            if (err.code === 'failed-precondition') {
                console.warn('Firestore persistence failed: multiple tabs open.');
            } else if (err.code === 'unimplemented') {
                console.warn('Firestore persistence not available in this browser.');
            }
        }
    } else {
        app = getApp();
        auth = getAuth(app);
        db = getFirestore(app);
        storage = getStorage(app);
    }
}

// Call initialization
initializeFirebase();

export { app, auth, db, storage };
