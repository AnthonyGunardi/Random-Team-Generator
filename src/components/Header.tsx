import React, { useState } from 'react';
import { GuideModal } from './GuideModal';

export const Header: React.FC = () => {
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-card-dark/80 backdrop-blur-md px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-blue-500/20">
            <span className="material-symbols-outlined text-[28px]">groups</span>
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-gray-900 dark:text-white">Random Team Generator</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Smart Balancing System</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsGuideOpen(true)}
            className="hidden sm:flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">help</span>
            <span>Guide</span>
          </button>
        </div>
      </header>

      <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </>
  );
};
