
'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { FirebaseStorage } from 'firebase/storage';

export const firebaseConfig = {
    "projectId": "legallink-ai",
    "appId": "1:438802646115:web:49ca4af3e924fd63d36456",
    "storageBucket": "legallink-ai.appspot.com",
    "apiKey": "AIzaSyD8l63aVSMQcBwNo-Ze96PIGcbz9PLw7_o",
    "authDomain": "legallink-ai.firebaseapp.com",
    "measurementId": "",
    "messagingSenderId": "438802646115"
};

// This will be initialized in the AuthProvider
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

export { app, auth, db, storage };
