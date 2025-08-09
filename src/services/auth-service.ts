import { auth, db } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { z } from 'zod';

const SignUpSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  password: z.string(),
});
export type SignUpInput = z.infer<typeof SignUpSchema>;


const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
export type SignInInput = z.infer<typeof SignInSchema>;

export async function createUser(input: SignUpInput) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, input.email, input.password);
    const user = userCredential.user;

    await updateProfile(user, {
      displayName: input.name,
    });
    
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      name: input.name,
      email: input.email,
      phone: input.phone,
      createdAt: new Date().toISOString(),
    });

    return user;
  } catch (error: any) {
    // Handle Firebase errors (e.g., email-already-in-use)
    if (error.code === 'auth/email-already-in-use') {
        throw new Error('This email address is already in use.');
    }
    throw new Error(error.message || 'Failed to create user.');
  }
}

export async function signInUser(input: SignInInput) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, input.email, input.password);
        return userCredential.user;
    } catch (error: any) {
         if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            throw new Error('Invalid email or password.');
        }
        throw new Error(error.message || 'Failed to sign in.');
    }
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  try {
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    // Check if the user already exists in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      // User is new, create a document in Firestore
      await setDoc(userDocRef, {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        phone: user.phoneNumber || '', // Google may not provide a phone number
        createdAt: new Date().toISOString(),
      });
    }
    return user;
  } catch (error: any) {
    // Handle errors here
    if (error.code === 'auth/popup-closed-by-user') {
      // Silently fail if user closes popup
      return null;
    }
    throw new Error(error.message || 'Failed to sign in with Google.');
  }
}
