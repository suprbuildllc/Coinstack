import React from 'react';
import { ChallengeCard } from './ChallengeCard';
import { Challenge, UserProfile } from '../types';
import { Search, Filter } from 'lucide-react';

import { db } from '../firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

interface ChallengesLibraryProps {
  userProfile: UserProfile | null;
}

export const ChallengesLibrary: React.FC<ChallengesLibraryProps> = ({ userProfile }) => {
  const allChallenges: Challenge[] = [
    { id: '1', title: 'Impulse Buy Audit', description: 'Review your last 3 Amazon purchases.', category: 'spending', points: 150, completed: false },
    { id: '2', title: 'Coffee Streak', description: 'Skip tomorrow to save $6.', category: 'saving', points: 100, completed: false },
    { id: '3', title: 'Interest Awareness', description: 'Calculate daily interest on credit card.', category: 'debt', points: 200, completed: false },
    { id: '4', title: 'Subscription Purge', description: 'Cancel one unused subscription.', category: 'spending', points: 300, completed: false },
    { id: '5', title: 'Emergency Fund Kickstart', description: 'Move $10 to your savings account.', category: 'saving', points: 100, completed: false },
    { id: '6', title: 'Debt Snowball Plan', description: 'List all debts from smallest to largest.', category: 'debt', points: 250, completed: false },
    { id: '7', title: 'Grocery List Challenge', description: 'Stick to a list for your next shop.', category: 'spending', points: 150, completed: false },
    { id: '8', title: 'No-Spend Weekend', description: 'Spend $0 on non-essentials this weekend.', category: 'spending', points: 500, completed: false },
    { id: '9', title: 'Round-Up Savings', description: 'Enable round-ups on your primary card.', category: 'saving', points: 150, completed: false },
    { id: '10', title: 'Credit Score Check', description: 'Check your current credit score.', category: 'debt', points: 100, completed: false },
    { id: '11', title: 'Meal Prep Sunday', description: 'Prep 3 lunches to avoid takeout.', category: 'spending', points: 200, completed: false },
    { id: '12', title: 'Auto-Save Setup', description: 'Set up a recurring $25 transfer.', category: 'saving', points: 300, completed: false },
    { id: '13', title: 'High-Interest Target', description: 'Pay $20 extra towards highest interest debt.', category: 'debt', points: 200, completed: false },
    { id: '14', title: 'Brand Swap', description: 'Buy generic instead of brand name.', category: 'spending', points: 100, completed: false },
    { id: '15', title: 'Spare Change Jar', description: 'Collect physical change for a week.', category: 'saving', points: 100, completed: false },
    { id: '16', title: 'Credit Limit Audit', description: 'Review your total available credit.', category: 'debt', points: 100, completed: false },
    { id: '17', title: 'Entertainment Budget', description: 'Set a $50 limit for the week.', category: 'spending', points: 200, completed: false },
    { id: '18', title: 'Dividend Reinvestment', description: 'Enable DRIP on one investment.', category: 'saving', points: 250, completed: false },
    { id: '19', title: 'APR Negotiation', description: 'Call one lender to ask for lower APR.', category: 'debt', points: 500, completed: false },
    { id: '20', title: 'Financial Goal Setting', description: 'Write down 3 goals for the next year.', category: 'saving', points: 150, completed: false },
  ];

  const handleAddChallenge = async (challenge: Challenge) => {
    if (!userProfile?.uid) return;
    
    try {
      const challengeRef = doc(collection(db, 'users', userProfile.uid, 'challenges'));
      await setDoc(challengeRef, {
        ...challenge,
        uid: userProfile.uid,
        createdAt: new Date().toISOString(),
        completed: false
      });
      alert('Challenge added to your dashboard!');
    } catch (error) {
      console.error('Error adding challenge:', error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-12">
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Challenges Library</h1>
        <p className="text-zinc-500">20 ways to shift your behavioral momentum.</p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search challenges..."
            className="w-full pl-11 pr-4 py-3 bg-white border border-black/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-3 bg-white border border-black/5 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-50 transition-all">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allChallenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            onComplete={() => handleAddChallenge(challenge)}
          />
        ))}
      </div>
    </div>
  );
};
