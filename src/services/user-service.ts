

import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface UserProfile {
    name: string;
    phone?: string;
    dob?: string;
    address?: string;
    secondAddress?: string;
    role: 'user' | 'lawyer';
    barCouncilId?: string;
    guarantor?: GuarantorProfile;
}

export interface GuarantorProfile {
    name: string;
    dob: string;
    gender: string;
    aadhaarUrl?: string;
    passportUrl?: string;
    faceImageUrl?: string;
}

export async function getUserData(): Promise<UserProfile | null> {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    const userDocRef = doc(db, 'users', user.uid);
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
        }
    }
    return { name: user.displayName || 'New User', role: 'user' };
}

export async function updateUserData(data: Partial<UserProfile>) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, data, { merge: true });
}
