
'use server';

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore, FieldValue } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

let db: Firestore | null = null;
let firebaseAdminInitialized = false;

if (!firebaseAdminInitialized) {
    try {
        let app: App;
        if (getApps().length === 0) {
            const serviceAccountPath = path.join(process.cwd(), 'serviceAccountKey.json');
            if (fs.existsSync(serviceAccountPath)) {
                const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
                app = initializeApp({
                    credential: cert(serviceAccount),
                });
                db = getFirestore(app);
            } else {
                console.warn("Service account key not found. Server-side Firebase features will be limited to local JSON fallbacks.");
            }
        } else {
            app = getApps()[0];
            db = getFirestore(app);
        }
    } catch (error) {
        console.error("Failed to initialize Firebase Admin SDK:", error);
    }
    firebaseAdminInitialized = true;
}


interface CaseData {
    case_name: string;
    year: number;
    court: string;
    jurisdiction: string;
    outcome: string;
    summary: string;
    full_text: string;
    relevant_sections: string[];
    tags: string[];
    citations: string[];
}

export async function getCaseById(caseId: string): Promise<CaseData | null> {
  if (db) {
    try {
        const docRef = db.collection('case_law').doc(caseId);
        const snap = await docRef.get();
        
        if (snap.exists) {
            return snap.data() as CaseData;
        }
    } catch (error) {
        console.warn("Could not connect to Firestore to get case by ID. Falling back to local JSON.", error);
    }
  }

  // Fallback to local JSON if not found in Firestore or if Firestore fails
  const caseLawData = await import('@/../case_law.json');
  const caseItem = caseLawData.default.find(c => c.case_id === caseId);
  return caseItem || null;
}


export async function updateCaseAnalysis(caseId: string, analysis: string) {
    if (!db) {
        console.warn("Firestore is not available. Skipping update for case analysis.");
        return;
    }
    const docRef = db.collection('case_law').doc(caseId);
    try {
        await docRef.update({
            ai_analysis: analysis,
            ai_analyzedAt: FieldValue.serverTimestamp(),
        });
    } catch (error) {
        console.warn(`Could not update case ${caseId} in Firestore. It may not exist yet or client is offline. Error: ${error}`)
    }
}
