
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData, getFirestore, Firestore } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';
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
    
    firebaseRef.current = { app, auth, db, storage };
    setFirebaseReady(true);
  }, []);


  useEffect(() => {
    if (!firebaseReady || !firebaseRef.current) return;

    const { auth } = firebaseRef.current;
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
        setUser(authUser);
        if (!authUser) {
            // If no user, we are done loading.
            setLoading(false);
        }
    });

    return () => unsubscribe();
  }, [firebaseReady]);
  

  useEffect(() => {
    if (!firebaseReady || !user || !firebaseRef.current) {
      setProfile(null);
      // If we are not firebase ready, we are still loading. If we are ready but have no user, we are done loading.
      if (firebaseReady && !user) {
        setLoading(false);
      }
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
        // If the doc doesn't exist, maybe it's a new user, create a default profile object
        setProfile({
            uid: user.uid,
            name: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            role: 'user', // default role
        });
      }
      setLoading(false); // Finished loading profile
    }, (error) => {
        console.error("Error fetching user profile:", error);
        setProfile(null);
        setLoading(false); // Still finish loading on error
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
