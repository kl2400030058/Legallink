

import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { uploadFiles } from './storage-service';

export interface UserProfile {
    name: string;
    phone?: string;
    dob?: string;
    address?: string;
    secondAddress?: string;
    role: 'user' | 'lawyer' | 'server';
    barCouncilId?: string;
    guarantor?: GuarantorProfile;
}

export interface GuarantorProfile {
    name: string;
    dob: string;
    gender: string;
    aadhaarNumber: string;
    passportPhotoUrl?: string;
}


// Helper function to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));


/**
 * Fetches user data from Firestore with integrated network check and retry logic.
 * @param {number} retries - The number of times to retry fetching the document.
 * @param {number} delayMs - The initial delay between retries in milliseconds.
 * @returns {Promise<UserProfile | null>} The user's profile data or null if not found.
 */
export async function getUserDataWithRetry(retries = 3, delayMs = 100): Promise<UserProfile | null> {
    // 1. Check network status first
    if (typeof window !== 'undefined' && !window.navigator.onLine) {
        console.warn("Offline: Attempting to read from cache.");
        // When offline, Firestore's getDoc will automatically try to serve from cache.
        // We can proceed, but with the expectation that it might fail if not cached.
    }

    // 2. Get current user
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }

    const userDocRef = doc(db, 'users', user.uid);
    
    // 3. Attempt to fetch with retry logic
    for (let i = 0; i < retries; i++) {
        try {
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                const data = userDoc.data();
                return {
                    name: data.name || user.displayName,
                    phone: data.phone,
                    dob: data.dob,
                    address: data.address,
                    secondAddress: data.secondAddress,
                    role: data.role || 'user',
                    barCouncilId: data.barCouncilId,
                    guarantor: data.guarantor,
                };
            }
            // If the document doesn't exist, return a default profile without retrying.
            return { name: user.displayName || 'New User', role: 'user' };

        } catch (error: any) {
            // If it's the last retry, throw the error
            if (i === retries - 1) {
                console.error("Firestore fetch failed after multiple retries:", error);
                throw new Error("Failed to fetch user data. The client might be offline or experiencing network issues.");
            }
            console.warn(`Attempt ${i + 1} failed. Retrying in ${delayMs}ms...`);
            await delay(delayMs);
            // Exponential backoff
            delayMs *= 2;
        }
    }
    
    return null; // Should be unreachable if logic is correct
}


export async function getUserData(): Promise<UserProfile | null> {
    // Use the new robust function for fetching data.
    return getUserDataWithRetry();
}

export async function updateUserData(data: Partial<UserProfile>) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, data, { merge: true });
}

export async function saveGuarantorData(data: Omit<GuarantorProfile, 'passportPhotoUrl'>, photoFile?: File) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    
    let passportPhotoUrl: string | undefined = undefined;
    if (photoFile) {
        const [url] = await uploadFiles([photoFile], 'guarantor-photos');
        passportPhotoUrl = url;
    }

    const guarantorData: GuarantorProfile = {
        ...data,
        passportPhotoUrl: passportPhotoUrl
    };

    await updateUserData({ guarantor: guarantorData });
    return guarantorData;
}
