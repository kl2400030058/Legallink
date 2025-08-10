

import { Auth } from 'firebase/auth';
import { Firestore, doc, setDoc } from 'firebase/firestore';
import { uploadFiles } from './storage-service';
import { FirebaseStorage } from 'firebase/storage';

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

export async function updateUserData(auth: Auth, db: Firestore, data: Partial<UserProfile>) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, data, { merge: true });
}

export async function saveGuarantorData(auth: Auth, db: Firestore, storage: FirebaseStorage, data: Omit<GuarantorProfile, 'passportPhotoUrl'>, photoFile?: File) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    
    let passportPhotoUrl: string | undefined = undefined;
    if (photoFile) {
        const [url] = await uploadFiles(auth, storage, [photoFile], 'guarantor-photos');
        passportPhotoUrl = url;
    }

    const guarantorData: GuarantorProfile = {
        ...data,
        passportPhotoUrl: passportPhotoUrl
    };

    await updateUserData(auth, db, { guarantor: guarantorData });
    return guarantorData;
}
