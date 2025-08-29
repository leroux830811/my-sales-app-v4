
"use client";

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/app-layout';

export default function AppClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null; 
  }

  return (
      <AppLayout>
          {children}
      </AppLayout>
  );
}
