import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { Challenge } from '../types';
import { motion } from 'motion/react';

interface ChallengeCardProps {
  challenge: Challenge;
  onComplete: (id: string) => void;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, onComplete }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="p-4 bg-white border border-black/5 rounded-xl shadow-sm flex items-start gap-3"
    >
      <button
        onClick={() => onComplete(challenge.id)}
        className="mt-0.5 text-emerald-600 hover:text-emerald-700 transition-colors"
      >
        {challenge.completed ? (
          <CheckCircle2 className="w-5 h-5" />
        ) : (
          <Circle className="w-5 h-5" />
        )}
      </button>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-0.5">
          <h3 className="text-sm font-bold text-zinc-900">{challenge.title}</h3>
          <span className="text-[9px] font-mono px-1.5 py-0.5 bg-zinc-100 rounded-full text-zinc-500 uppercase tracking-wider">
            {challenge.category}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-zinc-500 mb-3">{challenge.description}</p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-600">+{challenge.points} XP</span>
        </div>
      </div>
    </motion.div>
  );
};
