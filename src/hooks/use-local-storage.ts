
"use client";

import { useState, useEffect, Dispatch, SetStateAction } from 'react';

function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      // Special handling for Maps stored as arrays of arrays
      if (item && Array.isArray(JSON.parse(item)) && JSON.parse(item).every(i => Array.isArray(i) && i.length === 2)) {
         return new Map(JSON.parse(item)) as T;
      }
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        let valueToStore = storedValue;
        // Special handling to serialize Maps
        if (storedValue instanceof Map) {
            valueToStore = Array.from(storedValue.entries()) as T;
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
