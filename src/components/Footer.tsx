import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto py-6 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-card-dark">
      <div className="max-w-7xl mx-auto px-6 text-center text-sm text-gray-500 dark:text-gray-400">
        © {new Date().getFullYear()} Anthony Gunardi. All rights reserved.
      </div>
    </footer>
  );
};
