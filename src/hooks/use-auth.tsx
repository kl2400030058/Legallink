
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';

// Firebase imports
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

  useEffect(() => {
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
    
    const unsubscribe = onAuthStateChanged(authInstance.current!, (authUser) => {
      if (authUser) {
        setUser(authUser);
        const userDocRef = doc(dbInstance.current!, 'users', authUser.uid);
        const unsubscribeSnapshot = onSnapshot(userDocRef, (docSnapshot) => {
          if (docSnapshot.exists()) {
            const data = docSnapshot.data() as DocumentData;
            const userProfile: UserProfile = {
              uid: authUser.uid,
              name: data.name || authUser.displayName,
              email: data.email || authUser.email,
              photoURL: authUser.photoURL,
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
          setLoading(false);
        }, (error) => {
            console.error("Error fetching user profile:", error);
            setLoading(false);
        });
        return () => unsubscribeSnapshot();
      } else {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    auth: authInstance.current!,
    db: dbInstance.current!,
    storage: storageInstance.current!,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
