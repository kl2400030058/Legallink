
'use server';

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore, FieldValue } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

let db: Firestore;

if (!getApps().length) {
  try {
    const serviceAccountPath = path.join(process.cwd(), 'serviceAccountKey.json');
    if (fs.existsSync(serviceAccountPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      initializeApp({
        credential: cert(serviceAccount),
      });
    } else {
      // In App Hosting, default credentials will be used.
      initializeApp();
    }
     db = getFirestore();
  } catch (e) {
    console.error("Firebase Admin SDK initialization failed", e);
  }
} else {
    db = getFirestore();
}
