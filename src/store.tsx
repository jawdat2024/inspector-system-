import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Inspection } from './types';
import { USERS, BRANCHES } from './data';

interface StoreContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  inspections: Inspection[];
  addInspection: (inspection: Inspection) => void;
  updateInspection: (inspection: Inspection) => void;
  deleteInspection: (id: string) => void;
  clearHistory: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cartel_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [inspections, setInspections] = useState<Inspection[]>(() => {
    const saved = localStorage.getItem('cartel_inspections');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cartel_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cartel_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('cartel_inspections', JSON.stringify(inspections));
  }, [inspections]);

  const addInspection = (inspection: Inspection) => setInspections(prev => [...prev, inspection]);
  
  const updateInspection = (updated: Inspection) => {
    setInspections(prev => prev.map(i => i.id === updated.id ? updated : i));
  };

  const deleteInspection = (id: string) => {
    setInspections(prev => prev.filter(i => i.id !== id));
  };

  const clearHistory = () => {
    setInspections([]);
  };

  return (
    <StoreContext.Provider value={{ currentUser, setCurrentUser, inspections, addInspection, updateInspection, deleteInspection, clearHistory }}>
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
