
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

// Initialize Firebase for SSR
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);

// Initialize Firestore with settings only on the client
if (typeof window !== 'undefined') {
  try {
    // These settings must be applied before any other Firestore operations.
    // They are wrapped in a try-catch to prevent errors on hot-reloads in development.
    initializeFirestore(app, {
      experimentalForceLongPolling: true,
      useFetchStreams: false,
    });
    enableIndexedDbPersistence(db);
  } catch (error: any) {
    if (error.code === 'failed-precondition') {
      console.warn('Firestore persistence failed: multiple tabs open.');
    } else if (error.code === 'unimplemented') {
      console.warn('Firestore persistence not available in this browser.');
    }
  }

  // Connect to emulators in development
  if (process.env.NODE_ENV === 'development') {
    // Check for a custom flag to prevent re-connecting the emulators, which throws an error.
    if (!(globalThis as any)._firebaseEmulatorsConnected) {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
      connectFirestoreEmulator(db, 'localhost', 8080);
      connectStorageEmulator(storage, "localhost", 9199);
      (globalThis as any)._firebaseEmulatorsConnected = true;
    }
  }
}

export { app, auth, db, storage };
