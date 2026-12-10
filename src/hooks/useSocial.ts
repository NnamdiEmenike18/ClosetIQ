import { doc, runTransaction, serverTimestamp, collection, getDocs, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useState, useEffect } from 'react';

export function useSocial(currentUserId?: string) {
  const [followingList, setFollowingList] = useState<string[]>([]);
  const [savedWardrobes, setSavedWardrobes] = useState<string[]>([]);

  useEffect(() => {
    if (!currentUserId) return;

    const fetchSocial = async () => {
      try {
        const followingSnap = await getDocs(collection(db, 'users', currentUserId, 'following'));
        setFollowingList(followingSnap.docs.map(doc => doc.id));

        const savedSnap = await getDocs(collection(db, 'users', currentUserId, 'savedWardrobes'));
        setSavedWardrobes(savedSnap.docs.map(doc => doc.id));
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${currentUserId}/social`);
      }
    };

    fetchSocial();
  }, [currentUserId]);

  const followUser = async (targetUserId: string) => {
    if (!currentUserId || currentUserId === targetUserId) return;

    try {
      await runTransaction(db, async (transaction) => {
        const currentUserDoc = doc(db, 'users', currentUserId);
        const targetUserDoc = doc(db, 'users', targetUserId);
        const followingDoc = doc(db, 'users', currentUserId, 'following', targetUserId);
        const followerDoc = doc(db, 'users', targetUserId, 'followers', currentUserId);

        const targetSnap = await transaction.get(targetUserDoc);
        const currentSnap = await transaction.get(currentUserDoc);

        if (!targetSnap.exists() || !currentSnap.exists()) return;

        const currentFollowing = (currentSnap.data()?.followingCount || 0) + 1;
        const targetFollowers = (targetSnap.data()?.followersCount || 0) + 1;

        transaction.update(currentUserDoc, { followingCount: currentFollowing });
        transaction.update(targetUserDoc, { followersCount: targetFollowers });
        transaction.set(followingDoc, { createdAt: serverTimestamp() });
        transaction.set(followerDoc, { createdAt: serverTimestamp() });
      });

      setFollowingList(prev => [...prev, targetUserId]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUserId}/following/${targetUserId}`);
    }
  };

  const unfollowUser = async (targetUserId: string) => {
    if (!currentUserId) return;

    await runTransaction(db, async (transaction) => {
      const currentUserDoc = doc(db, 'users', currentUserId);
      const targetUserDoc = doc(db, 'users', targetUserId);
      const followingDoc = doc(db, 'users', currentUserId, 'following', targetUserId);
      const followerDoc = doc(db, 'users', targetUserId, 'followers', currentUserId);

      const targetSnap = await transaction.get(targetUserDoc);
      const currentSnap = await transaction.get(currentUserDoc);

      const currentFollowing = Math.max(0, (currentSnap.data()?.followingCount || 0) - 1);
      const targetFollowers = Math.max(0, (targetSnap.data()?.followersCount || 0) - 1);

      transaction.update(currentUserDoc, { followingCount: currentFollowing });
      transaction.update(targetUserDoc, { followersCount: targetFollowers });
      transaction.delete(followingDoc);
      transaction.delete(followerDoc);
    });

    setFollowingList(prev => prev.filter(id => id !== targetUserId));
  };

  const saveWardrobe = async (targetUserId: string) => {
    if (!currentUserId) return;

    await runTransaction(db, async (transaction) => {
      const targetUserDoc = doc(db, 'users', targetUserId);
      const savedDoc = doc(db, 'users', currentUserId, 'savedWardrobes', targetUserId);

      const targetSnap = await transaction.get(targetUserDoc);
      if (!targetSnap.exists()) return;

      const currentSaves = (targetSnap.data()?.saveCount || 0) + 1;

      transaction.update(targetUserDoc, { saveCount: currentSaves });
      transaction.set(savedDoc, { createdAt: serverTimestamp() });
    });

    setSavedWardrobes(prev => [...prev, targetUserId]);
  };

  const unsaveWardrobe = async (targetUserId: string) => {
    if (!currentUserId) return;

    await runTransaction(db, async (transaction) => {
      const targetUserDoc = doc(db, 'users', targetUserId);
      const savedDoc = doc(db, 'users', currentUserId, 'savedWardrobes', targetUserId);

      const targetSnap = await transaction.get(targetUserDoc);
      const currentSaves = Math.max(0, (targetSnap.data()?.saveCount || 0) - 1);

      transaction.update(targetUserDoc, { saveCount: currentSaves });
      transaction.delete(savedDoc);
    });

    setSavedWardrobes(prev => prev.filter(id => id !== targetUserId));
  };

  return { 
    followingList, 
    savedWardrobes, 
    followUser, 
    unfollowUser, 
    saveWardrobe, 
    unsaveWardrobe 
  };
}
