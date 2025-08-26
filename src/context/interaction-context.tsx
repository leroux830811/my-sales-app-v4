
"use client";

import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import type { Interaction } from '@/lib/data';
import { interactions as initialInteractions } from '@/lib/data';
import useLocalStorage from '@/hooks/use-local-storage';

type InteractionContextType = {
  interactions: Interaction[];
  setInteractions: React.Dispatch<React.SetStateAction<Interaction[]>>;
  addInteraction: (interaction: Omit<Interaction, 'id' | 'date'>) => void;
};

const InteractionContext = createContext<InteractionContextType | undefined>(undefined);

export function InteractionProvider({ children }: { children: ReactNode }) {
  const [interactions, setInteractions] = useLocalStorage<Interaction[]>('interactions', initialInteractions);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'interactions' && event.newValue) {
        setInteractions(JSON.parse(event.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setInteractions]);

  const addInteraction = (interaction: Omit<Interaction, 'id' | 'date'>) => {
    const newInteraction: Interaction = {
      ...interaction,
      id: `interaction-${Date.now()}`,
      date: new Date().toISOString(),
    };
    setInteractions(prev => [newInteraction, ...prev]);
  };

  return (
    <InteractionContext.Provider value={{ interactions, setInteractions, addInteraction }}>
      {children}
    </InteractionContext.Provider>
  );
}

export function useInteractions() {
  const context = useContext(InteractionContext);
  if (context === undefined) {
    throw new Error('useInteractions must be used within an InteractionProvider');
  }
  return context;
}
