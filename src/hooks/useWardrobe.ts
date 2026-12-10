import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, addDoc, serverTimestamp, deleteDoc, doc, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ClothingItem } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export function useWardrobe(userId: string | undefined) {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setItems([]);
    setLoading(Boolean(userId));
    if (!userId) return;

    const path = `users/${userId}/clothingItems`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const clothingItems = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as ClothingItem[];
        setItems(clothingItems);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        console.error("Wardrobe subscription failed", error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  const addItem = async (item: Omit<ClothingItem, 'id' | 'createdAt'>) => {
    if (!userId) return;
    const itemName = (item.name || `${item.color || 'Classic'} ${item.category}`).trim().slice(0, 120);
    const normalizedItem = {
      ...item,
      name: itemName,
      nameLower: itemName.toLowerCase(),
    };

    try {
      const userItemsPath = `users/${userId}/clothingItems`;
      const docRef = await addDoc(collection(db, userItemsPath), {
        ...normalizedItem,
        createdAt: serverTimestamp(),
      });

      if (normalizedItem.visibility === 'public') {
        const catalogPath = 'catalogItems';
        try {
          await addDoc(collection(db, catalogPath), {
            ...normalizedItem,
            originalId: docRef.id,
            userId,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, catalogPath);
        }
      }
    } catch (error) {
      const userItemsPath = `users/${userId}/clothingItems`;
      handleFirestoreError(error, OperationType.CREATE, userItemsPath);
    }
  };

  const deleteItem = async (itemId: string) => {
    if (!userId) return;
    const path = `users/${userId}/clothingItems/${itemId}`;
    try {
      await deleteDoc(doc(db, path));
      const catalogQuery = query(
        collection(db, 'catalogItems'),
        where('userId', '==', userId),
        where('originalId', '==', itemId)
      );
      const catalogSnap = await getDocs(catalogQuery);
      await Promise.all(catalogSnap.docs.map((d) => deleteDoc(doc(db, 'catalogItems', d.id))));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return { items, loading, addItem, deleteItem };
}
