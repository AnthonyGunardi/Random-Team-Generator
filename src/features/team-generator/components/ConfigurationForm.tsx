import React, { useState } from 'react';
import { parseGoogleSheet } from '../utils/dataParsers';
import type { Participant } from '../types';

interface ConfigurationFormProps {
  teamCount: number;
  setTeamCount: (count: number) => void;
  onDataLoaded: (participants: Participant[]) => void;
  onError: (error: string) => void;
  participantCount: number;
}

export const ConfigurationForm: React.FC<ConfigurationFormProps> = ({
  teamCount,
  setTeamCount,
  onDataLoaded,
  onError,
  participantCount
}) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const data = await parseGoogleSheet(url);
      onDataLoaded(data);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to load Google Sheet");
    } finally {
      setLoading(false);
    }
  };

  const handleIncrement = () => {
    if (participantCount > 0 && teamCount >= participantCount) return;
    setTeamCount(teamCount + 1);
  };

  const handleDecrement = () => {
    if (teamCount <= 1) return;
    setTeamCount(teamCount - 1);
  };

  const estimatedSize = teamCount > 0 ? Math.floor(participantCount / teamCount) : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Google Sheets Input */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">link</span>
          Google Sheets URL
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow text-gray-900 dark:text-white placeholder:text-gray-400"
            placeholder="https://docs.google.com/spreadsheets/d/..."
          />
          <button
            onClick={handleConnect}
            disabled={loading || !url}
            className="hidden sm:flex items-center justify-center px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            {loading ? 'Connecting...' : 'Connect'}
          </button>
        </div>
      </div>

      <div className="h-px bg-gray-200 dark:bg-gray-700 w-full"></div>

      {/* Team Count Stepper */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">dialpad</span>
          Number of Teams
        </label>
        <div className="flex items-center gap-4">
          <div className="flex items-center rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-1">
            <button
              onClick={handleDecrement}
              className="size-10 flex items-center justify-center rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">remove</span>
            </button>
            <input
              type="text"
              value={teamCount}
              readOnly
              className="w-16 text-center bg-transparent border-none text-xl font-bold text-gray-900 dark:text-white focus:ring-0 p-0"
            />
            <button
              onClick={handleIncrement}
              className="size-10 flex items-center justify-center rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
            </button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Estimated members per team: <span className="font-bold text-primary">
              {participantCount > 0 ? `${estimatedSize}-${estimatedSize + 1}` : '-'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
