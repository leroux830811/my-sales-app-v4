
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { StockReturn } from '@/lib/data';
import { stockReturns as initialStockReturns } from '@/lib/data';
import useLocalStorage from '@/hooks/use-local-storage';

type StockReturnContextType = {
  stockReturns: StockReturn[];
  addStockReturn: (stockReturn: Omit<StockReturn, 'id' | 'date'>) => void;
  setStockReturns: React.Dispatch<React.SetStateAction<StockReturn[]>>;
};

const StockReturnContext = createContext<StockReturnContextType | undefined>(undefined);

export function StockReturnProvider({ children }: { children: ReactNode }) {
  const [stockReturns, setStockReturns] = useLocalStorage<StockReturn[]>('stockReturns', initialStockReturns.map(sr => ({...sr, items: new Map(sr.items)})));

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'stockReturns' && event.newValue) {
        const parsed = JSON.parse(event.newValue).map((sr: any) => ({ ...sr, items: new Map(sr.items)}));
        setStockReturns(parsed);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setStockReturns]);


  const addStockReturn = (stockReturn: Omit<StockReturn, 'id' | 'date'>) => {
    const newStockReturn: StockReturn = {
      ...stockReturn,
      id: `return-${Date.now()}`,
      date: new Date().toISOString(),
    };
    setStockReturns(prev => [newStockReturn, ...prev]);
  };

  return (
    <StockReturnContext.Provider value={{ stockReturns, addStockReturn, setStockReturns }}>
      {children}
    </StockReturnContext.Provider>
  );
}

export function useStockReturns() {
  const context = useContext(StockReturnContext);
  if (context === undefined) {
    throw new Error('useStockReturns must be used within a StockReturnProvider');
  }
  return context;
}
