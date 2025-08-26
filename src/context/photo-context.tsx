
"use client";

import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';

export type GeneralPhoto = {
  id: string;
  imageDataUri: string;
  createdAt: string;
  description?: string;
};

type PhotoContextType = {
  photos: GeneralPhoto[];
  addPhoto: (imageDataUri: string, description?: string) => void;
  setPhotos: React.Dispatch<React.SetStateAction<GeneralPhoto[]>>;
};

const PhotoContext = createContext<PhotoContextType | undefined>(undefined);

export function PhotoProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useLocalStorage<GeneralPhoto[]>('photos', []);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'photos' && event.newValue) {
        setPhotos(JSON.parse(event.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setPhotos]);

  const addPhoto = (imageDataUri: string, description?: string) => {
    const newPhoto: GeneralPhoto = {
      id: `photo-${Date.now()}`,
      imageDataUri,
      createdAt: new Date().toISOString(),
      description,
    };
    setPhotos(prev => [newPhoto, ...prev]);
  };

  return (
    <PhotoContext.Provider value={{ photos, addPhoto, setPhotos }}>
      {children}
    </PhotoContext.Provider>
  );
}

export function usePhotos() {
  const context = useContext(PhotoContext);
  if (context === undefined) {
    throw new Error('usePhotos must be used within a PhotoProvider');
  }
  return context;
}
