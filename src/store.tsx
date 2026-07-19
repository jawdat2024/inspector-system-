import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Inspection } from './types';
import { USERS, BRANCHES } from './data';
import { collection, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp, orderBy, query } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

interface StoreContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  inspections: Inspection[];
  isLoadingInspections: boolean;
  firebaseError: string | null;
  addInspection: (inspection: Inspection) => Promise<void>;
  updateInspection: (inspection: Inspection) => Promise<void>;
  deleteInspection: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cartel_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [isLoadingInspections, setIsLoadingInspections] = useState<boolean>(true);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cartel_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cartel_user');
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setFirebaseError('Firebase configuration missing');
      setIsLoadingInspections(false);
      return;
    }

    let timeoutId: any;

    if (isLoadingInspections) {
      timeoutId = setTimeout(() => {
        if (isLoadingInspections) {
          setFirebaseError('Cannot connect to database — check your internet or Firebase setup');
          setIsLoadingInspections(false);
        }
      }, 10000);
    }

    const q = query(collection(db, 'inspections'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      clearTimeout(timeoutId);
      setFirebaseError(null);
      const fetchedInspections: Inspection[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
        } as Inspection;
      });
      setInspections(fetchedInspections);
      setIsLoadingInspections(false);
    }, (error) => {
      clearTimeout(timeoutId);
      console.error('Error fetching inspections from Firestore:', error);
      setFirebaseError(error.message || 'Failed to connect to Firestore');
      setIsLoadingInspections(false);
    });

    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, []);

  const addInspection = async (inspection: Inspection) => {
    if (!db) throw new Error('Firebase configuration missing');
    try {
      await setDoc(doc(db, 'inspections', inspection.id), {
        ...inspection,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error adding inspection:', error);
      throw error;
    }
  };
  
  const updateInspection = async (updated: Inspection) => {
    if (!db) throw new Error('Firebase configuration missing');
    try {
      await setDoc(doc(db, 'inspections', updated.id), {
        ...updated,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.error('Error updating inspection:', error);
      throw error;
    }
  };

  const deleteInspection = async (id: string) => {
    if (!db) throw new Error('Firebase configuration missing');
    try {
      await deleteDoc(doc(db, 'inspections', id));
    } catch (error) {
      console.error('Error deleting inspection:', error);
      throw error;
    }
  };

  const clearHistory = async () => {
    if (!db) throw new Error('Firebase configuration missing');
    try {
      const deletePromises = inspections.map(i => deleteDoc(doc(db, 'inspections', i.id)));
      await Promise.all(deletePromises);
    } catch (error) {
      console.error('Error clearing history:', error);
      throw error;
    }
  };

  return (
    <StoreContext.Provider value={{ currentUser, setCurrentUser, inspections, isLoadingInspections, firebaseError, addInspection, updateInspection, deleteInspection, clearHistory }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
