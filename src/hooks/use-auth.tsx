
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData, getDoc } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, enableIndexedDbPersistence, connectFirestoreEmulator, Firestore } from 'firebase/firestore';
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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  const firebaseApp = useRef<FirebaseApp>();
  const authInstance = useRef<Auth>();
  const dbInstance = useRef<Firestore>();
  const storageInstance = useRef<FirebaseStorage>();

  if (!firebaseApp.current) {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);

    firebaseApp.current = app;
    authInstance.current = auth;
    dbInstance.current = db;
    storageInstance.current = storage;

    if (process.env.NODE_ENV === 'development') {
        if (!(globalThis as any)._firebaseEmulatorsConnected) {
            connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
            connectFirestoreEmulator(db, 'localhost', 8080);
            connectStorageEmulator(storage, "localhost", 9199);
            (globalThis as any)._firebaseEmulatorsConnected = true;
            console.log('Connected to Firebase Emulators');
        }
    }
    try {
      enableIndexedDbPersistence(db);
    } catch (error: any) {
      if (error.code == 'failed-precondition') {
          console.warn('Firestore persistence failed: multiple tabs open.');
      } else if (error.code == 'unimplemented') {
          console.warn('Firestore persistence not available in this environment.');
      }
    }
  }
  
  useEffect(() => {
    const auth = authInstance.current!;
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    
    const db = dbInstance.current!;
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
    });

    return () => unsubscribeSnapshot();
  }, [user]);


  const value = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    auth: authInstance.current!,
    db: dbInstance.current!,
    storage: storageInstance.current!,
  };

  return <AuthContext.Provider value={value}>{!loading ? children : <FullScreenLoader/>}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// This needs to be exported from a client component for the pages that need it.
import { FullScreenLoader } from '@/components/full-screen-loader';
