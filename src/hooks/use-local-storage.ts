
"use client";

import { useState, useEffect, Dispatch, SetStateAction } from 'react';

function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;

      const parsed = JSON.parse(item);

      // Handle Maps stored as arrays of [key, value] pairs
      if (key.includes('orders') || key.includes('stockReturns')) {
        return (parsed.map((entry: any) => ({ ...entry, items: new Map(entry.items) })) || []) as T;
      }
      
      return parsed;

    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        let valueToStore = storedValue;
        
        // Handle Maps by converting them to arrays for serialization
        if (Array.isArray(valueToStore) && valueToStore.some(item => item?.items instanceof Map)) {
            valueToStore = valueToStore.map(item => {
                if (item?.items instanceof Map) {
                    return { ...item, items: Array.from(item.items.entries()) };
                }
                return item;
            }) as T;
        }

        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export default useLocalStorage;
