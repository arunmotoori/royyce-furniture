import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, AUTHORIZED_ADMIN_EMAILS, db, googleProvider } from '../lib/firebase';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminChecking: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAdminChecking(false);
        setAuthReady(true);
        return;
      }

      setAdminChecking(true);
      try {
        const emailLower = (nextUser.email || '').toLowerCase();
        const isBootstrapEmail =
          nextUser.emailVerified && AUTHORIZED_ADMIN_EMAILS.includes(emailLower);

        let adminRecordExists = false;
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          adminRecordExists = adminDoc.exists();
        } catch {
          adminRecordExists = false;
        }

        const authorized = isBootstrapEmail || (nextUser.emailVerified && adminRecordExists);
        setIsAdmin(authorized);

        // Ensure authorized bootstrap owner has an /admins/{uid} record in Firestore
        if (isBootstrapEmail && !adminRecordExists) {
          try {
            await setDoc(doc(db, 'admins', nextUser.uid), {
              uid: nextUser.uid,
              email: nextUser.email || '',
              displayName: nextUser.displayName || 'Royyce Showroom Owner',
              role: 'owner',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch {
            // Non-fatal if doc already created concurrently
          }
        }
      } finally {
        setAdminChecking(false);
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        adminChecking,
        signInWithGoogle,
        signInWithEmail,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
