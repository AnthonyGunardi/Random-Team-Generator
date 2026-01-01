import React, { useEffect, useRef } from 'react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Close on click outside
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      data-testid="modal-backdrop"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white dark:bg-card-dark rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">menu_book</span>
            User Guide
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">

          {/* Step 1 */}
          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="flex items-center justify-center size-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">1</span>
              Upload Data
            </h3>
            <p className="text-gray-600 dark:text-gray-300 ml-8 text-sm leading-relaxed">
              Upload an <strong>Excel (.xls, .xlsx)</strong> or <strong>CSV</strong> file containing your participants.
              The file must have headers. We automatically detect columns like
              <code className="mx-1 px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 font-mono text-xs">Name</code>,
              <code className="mx-1 px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 font-mono text-xs">Gender</code>, and
              <code className="mx-1 px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 font-mono text-xs">Division</code>.
            </p>
          </section>

          {/* Step 2 */}
          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="flex items-center justify-center size-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">2</span>
              Configure
            </h3>
            <p className="text-gray-600 dark:text-gray-300 ml-8 text-sm leading-relaxed">
              Set the desired <strong>Number of Teams</strong>. The system will calculate the estimated members per team.
              You can also connect a public Google Sheet URL directly.
            </p>
          </section>

          {/* Step 3 */}
          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="flex items-center justify-center size-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">3</span>
              Generate & Balance
            </h3>
            <p className="text-gray-600 dark:text-gray-300 ml-8 text-sm leading-relaxed">
              Click <strong>Generate Teams</strong>. Our algorithm randomizes participants while actively trying to balance
              <strong> Gender</strong> and <strong>Division</strong> distributions across all teams to ensure fairness.
            </p>
          </section>

          {/* Step 4 */}
          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="flex items-center justify-center size-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">4</span>
              Export Results
            </h3>
            <p className="text-gray-600 dark:text-gray-300 ml-8 text-sm leading-relaxed">
              Once satisfied, you can download the results as an Excel file by clicking the <strong>Export</strong> button.
              Use <strong>Re-roll</strong> to try a different random combination.
            </p>
          </section>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-end rounded-b-xl">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-semibold rounded-lg shadow-sm transition-colors"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
};
