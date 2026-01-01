import React, { useCallback, useRef } from 'react';
import { parseFile } from '../utils/dataParsers';
import type { Participant } from '../types';

interface FileUploadProps {
  onDataLoaded: (participants: Participant[]) => void;
  onError: (error: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, onError }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error("File size exceeds 10MB");
      const data = await parseFile(file);
      onDataLoaded(data);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to parse file");
    }
  }, [onDataLoaded, onError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <span className="material-symbols-outlined text-[18px]">upload_file</span>
        Upload Excel / CSV
      </label>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
        className="flex-1 group relative flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 hover:bg-blue-50 dark:hover:bg-gray-800 hover:border-primary transition-all cursor-pointer px-6 py-10"
      >
        <div className="size-12 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center shadow-sm text-primary group-hover:scale-110 transition-transform">
          <span className="material-symbols-outlined">cloud_upload</span>
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-bold text-gray-900 dark:text-white">Click to upload or drag and drop</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">XLS, XLSX or CSV (MAX. 10MB)</p>
        </div>
        <input
          data-testid="file-upload-input"
          ref={fileInputRef}
          accept=".csv, .xlsx, .xls"
          className="hidden"
          type="file"
          onChange={handleChange}
        />
      </div>
    </div>
  );
};
