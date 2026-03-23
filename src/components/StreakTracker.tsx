import React from 'react';
import { Flame } from 'lucide-react';

interface StreakTrackerProps {
  streak: number;
}

export const StreakTracker: React.FC<StreakTrackerProps> = ({ streak }) => {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-100 rounded-full">
      <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
      <span className="text-xs font-bold text-orange-700">{streak} Day Streak</span>
    </div>
  );
};
