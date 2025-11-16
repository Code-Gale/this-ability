import './globals.css';
import { ReactQueryProvider } from '../lib/ReactQueryProvider';
import type { ReactNode } from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import { ToastProvider } from '../components/ToastProvider';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'This-Ability-of-Mine',
  description: 'Empowering Every Story, Celebrating Every Strength.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="min-h-full">
      <body className={`${inter.className} bg-abilitySoft text-gray-900 flex flex-col min-h-screen`}>
        <ReactQueryProvider>
          <ToastProvider>
            <NavBar />
            <main role="main" className="flex-1" aria-label="Main content area">{children}</main>
            <Footer />
          </ToastProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
