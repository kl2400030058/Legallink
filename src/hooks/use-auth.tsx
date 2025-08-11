
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData } from 'firebase/firestore';
import type { UserProfile } from '@/services/user-service';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, Firestore } from 'firebase/firestore';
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

// We initialize the context with non-null values for the Firebase services
// and handle the loading state within the provider. This prevents consumers
// from having to check for null every time.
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
            console.warn("Emulator connection error (expected in production):", e);
        }
        (globalThis as any)._firebaseEmulatorsConnected = true;
    }
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    role: null,
    loading: true,
    auth,
    db,
    storage,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The onAuthStateChanged listener handles the initial auth state check.
    // It runs once when it's attached, and then again whenever the auth state changes.
    // Setting loading to false inside this callback ensures we always have the correct
    // auth state before we try to render the rest of the app.
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // If there's no user, we clear the profile and stop.
    if (!user) {
      setProfile(null);
      return;
    }

    // If there is a user, we set up a listener to their profile document in Firestore.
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
        // Handle case where user exists in Auth but not in Firestore.
        setProfile(null);
      }
    }, (error) => {
        console.error("Error fetching user profile:", error);
        setProfile(null);
    });

    // Cleanup snapshot listener on unmount or when user changes
    return () => unsubscribeSnapshot();
  }, [user]); // This effect depends only on the user object.


  const value: AuthContextType = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    auth,
    db,
    storage,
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
