
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc, onSnapshot, DocumentData } from 'firebase/firestore';
import { uploadFiles } from './storage-service';
import type { User } from 'firebase/auth';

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

/**
 * Listens for real-time updates to the user's profile document.
 * @param {function(UserProfile | null)} onUpdate - Callback function that receives the user profile.
 * @returns {function} An unsubscribe function to stop listening for updates.
 */
export const onUserProfileUpdate = (onUpdate: (profile: UserProfile | null) => void): (() => void) => {
    const unsubscribeAuth = auth.onAuthStateChanged(user => {
        if (user) {
            const userDocRef = doc(db, 'users', user.uid);
            const unsubscribeSnapshot = onSnapshot(userDocRef, (docSnapshot) => {
                if (docSnapshot.exists()) {
                    const data = docSnapshot.data() as DocumentData;
                    const profile: UserProfile = {
                        uid: user.uid,
                        name: data.name || user.displayName,
                        email: data.email || user.email,
                        photoURL: user.photoURL,
                        role: data.role || 'user',
                        phone: data.phone,
                        dob: data.dob,
                        address: data.address,
                        secondAddress: data.secondAddress,
                        barCouncilId: data.barCouncilId,
                        guarantor: data.guarantor,
                    };
                    onUpdate(profile);
                } else {
                    const defaultProfile: UserProfile = {
                         uid: user.uid,
                         name: user.displayName,
                         email: user.email,
                         photoURL: user.photoURL,
                         role: 'user',
                    };
                    setDoc(userDocRef, defaultProfile, { merge: true });
                    onUpdate(defaultProfile);
                }
            }, (error) => {
                console.error("Error listening to user profile:", error);
                onUpdate(null);
            });
            // Return the snapshot listener's unsubscribe function
            return () => unsubscribeSnapshot();
        } else {
            onUpdate(null);
        }
    });

    return unsubscribeAuth;
};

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
