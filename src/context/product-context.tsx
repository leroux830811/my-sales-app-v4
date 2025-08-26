
"use client";

import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import type { Product } from '@/lib/data';
import { products as initialProducts } from '@/lib/data';
import useLocalStorage from '@/hooks/use-local-storage';

type ProductContextType = {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
};

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useLocalStorage<Product[]>('products', initialProducts);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'products' && event.newValue) {
        setProducts(JSON.parse(event.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setProducts]);

  return (
    <ProductContext.Provider value={{ products, setProducts }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}
