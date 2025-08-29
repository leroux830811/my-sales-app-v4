
import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/context/app-provider';
import AppClientLayout from '@/components/app-client-layout';

export const metadata: Metadata = {
  title: 'BB Sales Pro',
  description: 'CRM for sales representatives',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-body antialiased">
        <AppProvider>
            <AppClientLayout>
                {children}
            </AppClientLayout>
        </AppProvider>
      </body>
    </html>
  );
}
