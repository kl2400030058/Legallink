
'use client';

import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, enableIndexedDbPersistence, connectFirestoreEmulator, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage, connectStorageEmulator } from 'firebase/storage';

const firebaseConfig = {
    "projectId": "legallink-ai",
    "appId": "1:438802646115:web:49ca4af3e924fd63d36456",
    "storageBucket": "legallink-ai.appspot.com",
    "apiKey": "AIzaSyD8l63aVSMQcBwNo-Ze96PIGcbz9PLw7_o",
    "authDomain": "legallink-ai.firebaseapp.com",
    "measurementId": "",
    "messagingSenderId": "438802646115"
};

// Initialize Firebase for SSR and client side
let app: FirebaseApp;
if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);

// Initialize Firestore with settings only on the client
if (typeof window !== 'undefined') {
  try {
    // We are initializing on the client, so we can enable persistence.
    initializeFirestore(app, {
      experimentalForceLongPolling: true,
    });
    enableIndexedDbPersistence(db);
  } catch (error: any) {
    if (error.code === 'failed-precondition') {
      // This means persistence is already enabled in another tab.
      console.warn('Firestore persistence failed: multiple tabs open.');
    } else if (error.code !== 'already-exists') {
        // We can ignore 'already-exists' as it means Firestore is already initialized.
        console.error('Firestore initialization error:', error);
    }
  }

  // Connect to emulators in development
  if (process.env.NODE_ENV === 'development') {
    if (!(globalThis as any)._firebaseEmulatorsConnected) {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
      connectFirestoreEmulator(db, 'localhost', 8080);
      connectStorageEmulator(storage, "localhost", 9199);
      (globalThis as any)._firebaseEmulatorsConnected = true;
      console.log('Connected to Firebase Emulators');
    }
  }
}

export { app, auth, db, storage };
