import React from 'react';
import type { Team, FairnessMetrics } from '../types';
import { TeamCard } from './TeamCard';

interface TeamListProps {
  teams: Team[];
  metrics: FairnessMetrics | null;
}

export const TeamList: React.FC<TeamListProps> = ({ teams, metrics }) => {
  if (teams.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          Generated Results
          <span className="rounded-full bg-gray-200 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-300">
            {teams.length} Teams
          </span>
        </h3>
        {metrics && (
          <div className="flex gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Score: <span className="text-green-600 font-bold">{Math.round((metrics.sizeBalanceScore * 0.5 + 0.5) * 100)}% Balanced</span>
            </span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        {teams.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </div>
    </div>
  );
};
