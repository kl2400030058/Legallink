

import { auth, db } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  updateEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { z } from 'zod';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';


const SignUpSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  password: z.string(),
  role: z.enum(['user', 'lawyer']),
  barCouncilId: z.string().optional(),
});
export type SignUpInput = z.infer<typeof SignUpSchema>;


const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  role: z.string(),
  barCouncilId: z.string().optional(),
});
export type SignInInput = z.infer<typeof SignInSchema>;

export async function createUser(input: SignUpInput) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, input.email, input.password);
    const user = userCredential.user;

    await updateProfile(user, {
      displayName: input.name,
    });
    
    const userData: any = {
      uid: user.uid,
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      createdAt: new Date().toISOString(),
    };
    
    if (input.role === 'lawyer' && input.barCouncilId) {
        userData.barCouncilId = input.barCouncilId;
    }

    await setDoc(doc(db, "users", user.uid), userData);

    return user;
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
        throw new Error('This email address is already in use.');
    }
    throw new Error(error.message || 'Failed to create user.');
  }
}

export async function signInUser(input: SignInInput) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, input.email, input.password);
        const user = userCredential.user;

        if (input.role === 'lawyer') {
            const userDocRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);
            if (!userDoc.exists() || userDoc.data()?.role !== 'lawyer' || userDoc.data()?.barCouncilId !== input.barCouncilId) {
                await auth.signOut();
                throw new Error('Invalid Bar Council ID or user is not registered as a lawyer.');
            }
        }
        
        return user;
    } catch (error: any) {
         if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            throw new Error('Invalid email or password.');
        }
        throw new Error(error.message || 'Failed to sign in.');
    }
}

export async function signInWithGoogle(role: string) {
  const provider = new GoogleAuthProvider();
  try {
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if(role === 'lawyer') {
        // For Google Sign-In, we can't enforce Bar Council ID on login.
        // We assume if they exist as a lawyer, it's okay.
        // A more secure app might require them to link their professional ID after first Google Sign-In.
        if (userDoc.exists() && userDoc.data()?.role !== 'lawyer') {
            throw new Error('This Google account is not registered as a lawyer.');
        }
    }

    if (!userDoc.exists()) {
      await setDoc(userDocRef, {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        phone: user.phoneNumber || '',
        role: role,
        createdAt: new Date().toISOString(),
      });
    }
    return user;
  } catch (error: any) {
    if (error.code === 'auth/popup-closed-by-user') {
      return null;
    }
    throw new Error(error.message || 'Failed to sign in with Google.');
  }
}


export async function updateUserProfile(profile: { displayName?: string, photoURL?: string }) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    await updateProfile(user, profile);
}


export async function updateUserEmail(newEmail: string) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    // Note: This is a sensitive operation and might require re-authentication.
    // For simplicity, we are not handling re-authentication here.
    // In a real app, you would prompt the user for their password.
    try {
        await updateEmail(user, newEmail);
        // Also update the email in your Firestore database
        await setDoc(doc(db, "users", user.uid), { email: newEmail }, { merge: true });
    } catch (error: any) {
        if (error.code === 'auth/requires-recent-login') {
            throw new Error('This action requires a recent sign-in. Please sign out and sign back in to update your email.');
        }
        throw error;
    }
}


export async function updateUserPassword(newPassword: string) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('No user is signed in.');
    }
    try {
        await updatePassword(user, newPassword);
    } catch (error: any) {
        if (error.code === 'auth/requires-recent-login') {
            throw new Error('This action requires a recent sign-in. Please sign out and sign back in to update your password.');
        }
        throw error;
    }
}

export async function uploadProfilePicture(file: File): Promise<string> {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('You must be logged in to upload files.');
    }

    const storage = getStorage();
    const storageRef = ref(storage, `profile-pictures/${user.uid}`);
    
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);

    await updateUserProfile({ photoURL: downloadURL });
    
    return downloadURL;
}
