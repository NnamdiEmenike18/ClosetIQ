import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, loginWithGoogle, logout, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      unsubscribeProfile?.();
      unsubscribeProfile = null;
      setProfile(null);
      setLoading(Boolean(firebaseUser));
      setUser(firebaseUser);
      if (firebaseUser) {
        // Listen to profile for real-time count updates
        const path = `users/${firebaseUser.uid}`;
        const userDoc = doc(db, 'users', firebaseUser.uid);
        unsubscribeProfile = onSnapshot(userDoc, async (snap) => {
          try {
            if (snap.exists()) {
              setProfile({ uid: snap.id, ...snap.data() } as UserProfile);
            } else {
              const newProfile: UserProfile = {
                uid: firebaseUser.uid,
                name: firebaseUser.displayName || 'Fashionista',
                email: firebaseUser.email || '',
                bio: 'Vibe curator.',
                avatarSeed: firebaseUser.uid,
                followersCount: 0,
                followingCount: 0,
                saveCount: 0,
                createdAt: serverTimestamp(),
                stylePreferences: {
                  styles: [],
                  colors: [],
                  occasions: []
                }
              };
              await setDoc(userDoc, newProfile);
              setProfile(newProfile);
            }
          } catch (err) {
            console.error("Profile initialization failed", err);
          }
          setLoading(false);
        }, (error) => {
          console.error("Profile subscription failed", error);
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const userDoc = doc(db, 'users', user.uid);
    await setDoc(userDoc, { ...data, updatedAt: serverTimestamp() }, { merge: true });
    // Keep auth profile in sync if name changes
    if (data.name) {
      await updateProfile(user, { displayName: data.name });
    }
  };

  return { 
    user, 
    profile, 
    loading, 
    loginWithGoogle, 
    logout,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    updateProfileData
  };
}
