
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';

// Firebase imports
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, initializeFirestore, enableIndexedDbPersistence, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { firebaseConfig } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: 'user' | 'lawyer' | 'server' | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  role: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // --- Start Firebase Initialization ---
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);

    // Initialize Firestore with settings only on the client
    if (typeof window !== 'undefined') {
        try {
            initializeFirestore(app, { experimentalForceLongPolling: true });
            enableIndexedDbPersistence(db);
        } catch (error: any) {
            if (error.code === 'failed-precondition') {
                console.warn('Firestore persistence failed: multiple tabs open.');
            } else if (error.code !== 'already-exists') {
                console.error('Firestore initialization error:', error);
            }
        }

        // Connect to emulators in development
        if (process.env.NODE_ENV === 'development') {
            if (!(globalThis as any)._firebaseEmulatorsConnected) {
                connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
                connectFirestoreEmulator(db, 'localhost', 8080);
                connectStorageEmulator(storage, "localhost", 9199);
                (globalThis as any)._firebaseEmulatorsConnected = true;
                console.log('Connected to Firebase Emulators');
            }
        }
    }
    // --- End Firebase Initialization ---


    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setLoading(true);
      if (authUser) {
        setUser(authUser);
        const userDocRef = doc(db, 'users', authUser.uid);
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
