
"use client";

import * as React from "react";
import { Toaster } from "@/components/ui/toaster";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <main>
      {children}
      <Toaster />
    </main>
  );
}
