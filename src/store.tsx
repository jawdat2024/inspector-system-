import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Inspection } from './types';
import { USERS, BRANCHES } from './data';
import { collection, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp, orderBy, query } from 'firebase/firestore';
import { db } from './firebase';

interface StoreContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  inspections: Inspection[];
  isLoadingInspections: boolean;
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

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cartel_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cartel_user');
    }
  }, [currentUser]);

  useEffect(() => {
    // We want all users (OWNER, Inspector, etc.) to see all inspections.
    const q = query(collection(db, 'inspections'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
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
      console.error('Error fetching inspections from Firestore:', error);
      setIsLoadingInspections(false);
    });

    return () => unsubscribe();
  }, []);

  const addInspection = async (inspection: Inspection) => {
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
    try {
      // For update, we could update the updatedAt timestamp, or just setDoc with merge.
      // Assuming setDoc overwrites and keeps createdAt if we don't pass it, actually setDoc will overwrite completely if merge is not true.
      // Let's use merge: true to avoid overwriting serverTimestamp if we don't pass it back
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
    try {
      await deleteDoc(doc(db, 'inspections', id));
    } catch (error) {
      console.error('Error deleting inspection:', error);
      throw error;
    }
  };

  const clearHistory = async () => {
    // Note: clearHistory shouldn't typically delete from cloud unless authorized, but matching existing function:
    // To delete all, we'd iterate over `inspections` and deleteDoc.
    try {
      const deletePromises = inspections.map(i => deleteDoc(doc(db, 'inspections', i.id)));
      await Promise.all(deletePromises);
    } catch (error) {
      console.error('Error clearing history:', error);
      throw error;
    }
  };

  return (
    <StoreContext.Provider value={{ currentUser, setCurrentUser, inspections, isLoadingInspections, addInspection, updateInspection, deleteInspection, clearHistory }}>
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
