import React, { type ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-text-main dark:text-white transition-colors duration-200">
      <Header />
      <main className="flex-1 px-4 md:px-8 py-8 md:py-10 max-w-7xl mx-auto w-full flex flex-col gap-8">
        {children}
      </main>
      <Footer />
    </div>
  );
};
