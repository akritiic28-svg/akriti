import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { UserProfileRecord } from '../types/healthslot';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  updatePatientProfile: (updates: {
    displayName: string;
    phone: string;
    locality: string;
  }) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && firebaseUser.email) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setProfile(snap.data() as UserProfileRecord);
          } else {
            const safeName = (firebaseUser.displayName || 'Patient').trim().slice(0, 100);
            const initialProfile = {
              uid: firebaseUser.uid,
              displayName: safeName,
              email: firebaseUser.email,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, initialProfile);
            setProfile({
              uid: firebaseUser.uid,
              displayName: safeName,
              email: firebaseUser.email,
            });
          }
        } catch (err) {
          console.error('Error syncing patient profile:', err);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in was cancelled before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Please allow popups in your browser to sign in with Google.');
      } else {
        setAuthError('Unable to sign in with Google right now. Please try again.');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const updatePatientProfile = async ({
    displayName,
    phone,
    locality,
  }: {
    displayName: string;
    phone: string;
    locality: string;
  }) => {
    if (!user) return;
    const cleanName = displayName.trim().slice(0, 100);
    const cleanPhone = phone.replace(/[^0-9+\-\s]/g, '').trim().slice(0, 20);
    const cleanLocality = locality.trim().slice(0, 80);

    if (cleanName.length < 1) {
      throw new Error('Please enter your name.');
    }

    const userRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userRef, {
        displayName: cleanName,
        phone: cleanPhone,
        locality: cleanLocality,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: cleanName,
              phone: cleanPhone,
              locality: cleanLocality,
            }
          : null
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        signingIn,
        authError,
        signInWithGoogle,
        signOutUser,
        updatePatientProfile,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
