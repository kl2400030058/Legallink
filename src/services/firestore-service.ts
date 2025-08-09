
'use server';

import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

const serviceAccountPath = path.join(process.cwd(), 'serviceAccountKey.json');

if (getApps().length === 0) {
    if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        initializeApp({
            credential: cert(serviceAccount),
        });
    } else {
        console.warn("Service account key not found. Server-side Firebase features will be limited.");
        initializeApp();
    }
}

const db = getFirestore();

interface CaseData {
    case_name: string;
    year: number;
    court: string;
    jurisdiction: string;
    outcome: string;
    summary: string;
    full_text: string;
    tags: string[];
    citations: string[];
}

export async function getCaseById(caseId: string): Promise<CaseData | null> {
  const docRef = db.collection('case_law').doc(caseId);
  const snap = await docRef.get();
  
  if (!snap.exists) {
    // Fallback to local JSON if not found in Firestore
    const caseLawData = await import('@/../case_law.json');
    const caseItem = caseLawData.default.find(c => c.case_id === caseId);
    return caseItem || null;
  }
  
  return snap.data() as CaseData;
}


export async function updateCaseAnalysis(caseId: string, analysis: string) {
    const docRef = db.collection('case_law').doc(caseId);
    try {
        await docRef.update({
            ai_analysis: analysis,
            ai_analyzedAt: FieldValue.serverTimestamp(),
        });
    } catch (error) {
        console.warn(`Could not update case ${caseId} in Firestore. It may not exist yet.`)
    }
}
