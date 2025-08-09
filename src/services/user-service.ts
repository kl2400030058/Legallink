
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface UserProfile {
    name: string;
    phone?: string;
    dob?: string;
    address?: string;
    secondAddress?: string;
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
        }
    }
    return { name: user.displayName || 'New User' };
}

export async function updateUserData(data: UserProfile) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, data, { merge: true });
}
