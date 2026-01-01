import React from 'react';
import type { Team } from '../types';

interface TeamCardProps {
  team: Team;
}

// Helper to determine role/gender badge colors
const getBadgeStyles = (type: 'gender' | 'division', value?: string) => {
  const v = value?.toLowerCase() || '';
  if (type === 'gender') {
    if (v === 'm' || v === 'male') return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    if (v === 'f' || v === 'female') return "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300 border-pink-200 dark:border-pink-800";
    return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600";
  }
  // Division - generic random colors could be better, but sticking to safe defaults for now
  return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800";
};

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
};

// Deterministic color for avatar based on name
const getAvatarColor = (name: string) => {
  const colors = [
    "bg-indigo-100 text-indigo-600",
    "bg-orange-100 text-orange-600",
    "bg-teal-100 text-teal-600",
    "bg-rose-100 text-rose-600",
    "bg-cyan-100 text-cyan-600",
    "bg-lime-100 text-lime-600",
  ];
  const index = name.length % colors.length;
  return colors[index];
};

export const TeamCard: React.FC<TeamCardProps> = ({ team }) => {
  return (
    <div className="flex flex-col rounded-xl border border-gray-200 dark:border-gray-700 bg-card-light dark:bg-card-dark shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
      <div className="bg-primary px-5 py-3 flex items-center justify-between">
        <h4 className="text-white font-bold text-lg">{team.name}</h4>
        <span className="bg-white/20 text-white text-xs px-2 py-1 rounded font-medium">{team.members.length} Members</span>
      </div>
      <div className="flex-1 divide-y divide-gray-100 dark:divide-gray-800">
        {team.members.map((member) => (
          <div key={member.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className={`size-8 rounded-full flex items-center justify-center text-xs font-bold ${getAvatarColor(member.name)}`}>
                {getInitials(member.name)}
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{member.name}</span>
            </div>
            <div className="flex gap-1.5">
              {member.gender && (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getBadgeStyles('gender', member.gender)}`}>
                  {member.gender.toUpperCase().slice(0, 1)}
                </span>
              )}
              {member.division && (
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getBadgeStyles('division', member.division)}`}>
                  {member.division.toUpperCase()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
