
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { onAuthStateChanged, User, getRedirectResult } from 'firebase/auth';
import { doc, onSnapshot, DocumentData, getFirestore, connectFirestoreEmulator, Firestore, setDoc, getDoc } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getStorage, connectStorageEmulator, FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from '@/lib/firebase';
import { useToast } from './use-toast';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: 'user' | 'lawyer' | 'server' | null;
  loading: boolean;
  auth: Auth | null;
  db: Firestore | null;
  storage: FirebaseStorage | null;
  firebaseReady: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    role: null,
    loading: true,
    auth: null,
    db: null,
    storage: null,
    firebaseReady: false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const firebaseRef = useRef<{ app: FirebaseApp, auth: Auth, db: Firestore, storage: FirebaseStorage } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (firebaseRef.current) return;

    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);

    if (process.env.NODE_ENV === 'development') {
        if (!(globalThis as any)._firebaseEmulatorsConnected) {
            try {
                connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
                connectFirestoreEmulator(db, 'localhost', 8080);
                connectStorageEmulator(storage, "localhost", 9199);
            } catch (e) {
                console.warn("Emulator connection error (expected on reload):", e);
            }
            (globalThis as any)._firebaseEmulatorsConnected = true;
        }
    }
    
    firebaseRef.current = { app, auth, db, storage };
    setFirebaseReady(true);
    
    // Handle redirect result from Google Sign-In
    getRedirectResult(auth)
      .then(async (result) => {
        if (result) {
            const user = result.user;
            const role = sessionStorage.getItem('google_auth_role');
            sessionStorage.removeItem('google_auth_role'); // Clean up

            if (user && role) {
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);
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
                 toast({ title: "Signed In", description: `Welcome back, ${user.displayName}!`});
            }
        }
      })
      .catch((error) => {
        console.error("Google sign-in redirect error:", error);
        toast({ title: "Sign-in Error", description: error.message, variant: "destructive" });
      })
      .finally(() => {
         const unsubscribe = onAuthStateChanged(auth, (authUser) => {
            setUser(authUser);
            setLoading(false);
        });

        return () => unsubscribe();
      });

  }, [toast]);

  useEffect(() => {
    if (!user || !firebaseRef.current) {
      setProfile(null);
      return;
    }

    const { db } = firebaseRef.current;
    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribeSnapshot = onSnapshot(userDocRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const data = docSnapshot.data() as DocumentData;
        const userProfile: UserProfile = {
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
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
    }, (error) => {
        console.error("Error fetching user profile:", error);
        setProfile(null);
    });

    return () => unsubscribeSnapshot();
  }, [user]);


  const value: AuthContextType = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    auth: firebaseRef.current?.auth || null,
    db: firebaseRef.current?.db || null,
    storage: firebaseRef.current?.storage || null,
    firebaseReady,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
