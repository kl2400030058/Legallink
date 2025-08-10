

import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { uploadFiles } from './storage-service';

export interface UserProfile {
    uid: string;
    name: string | null;
    email: string | null;
    phone?: string;
    dob?: string;
    address?: string;
    secondAddress?: string;
    role: 'user' | 'lawyer' | 'server';
    barCouncilId?: string;
    guarantor?: GuarantorProfile;
    photoURL?: string | null;
}

export interface GuarantorProfile {
    name: string;
    dob: string;
    gender: string;
    aadhaarNumber: string;
    passportPhotoUrl?: string;
}

export async function updateUserData(data: Partial<UserProfile>) {
    const auth = getAuth();
    const db = getFirestore();
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, data, { merge: true });
}

export async function saveGuarantorData(data: Omit<GuarantorProfile, 'passportPhotoUrl'>, photoFile?: File) {
    const auth = getAuth();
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
