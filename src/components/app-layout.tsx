
"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, LayoutGrid } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { Button } from "./ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background px-4">
        <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
        </Button>
        <Link href="/menu" passHref>
             <Button variant="outline" size="icon" className="h-9 w-9">
                <LayoutGrid className="h-4 w-4" />
                <span className="sr-only">Main Menu</span>
            </Button>
        </Link>
      </header>
      <main>
        {children}
        <Toaster />
      </main>
    </div>
  );
}
