
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData, getFirestore, Firestore, connectFirestoreEmulator } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getStorage, connectStorageEmulator, FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: 'user' | 'lawyer' | 'server' | null;
  loading: boolean;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

// We initialize with a default dummy implementation for the context.
// The actual implementation will be provided by the AuthProvider.
const defaultAuth: Auth = {} as Auth;
const defaultDb: Firestore = {} as Firestore;
const defaultStorage: FirebaseStorage = {} as FirebaseStorage;


const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    role: null,
    loading: true,
    auth: defaultAuth,
    db: defaultDb,
    storage: defaultStorage,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseRef = useRef<{ app: FirebaseApp, auth: Auth, db: Firestore, storage: FirebaseStorage } | null>(null);
  const [firebaseReady, setFirebaseReady] = useState(false);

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
  }, []);


  useEffect(() => {
    if (!firebaseReady || !firebaseRef.current) return;

    const { auth } = firebaseRef.current;
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
        setUser(authUser);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseReady]);
  

  useEffect(() => {
    if (!firebaseReady || !user || !firebaseRef.current) {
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
  }, [user, firebaseReady]);


  const value: AuthContextType = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    auth: firebaseRef.current?.auth || defaultAuth,
    db: firebaseRef.current?.db || defaultDb,
    storage: firebaseRef.current?.storage || defaultStorage,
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
