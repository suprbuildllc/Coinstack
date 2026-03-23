import React, { useState, useEffect } from 'react';
import { StreakTracker } from './StreakTracker';
import { BehavioralMap } from './BehavioralMap';
import { ChallengeCard } from './ChallengeCard';
import { PlaidLink } from './PlaidLink';
import { RunwayTreasury } from './RunwayTreasury';
import { XYZTerminal } from './XYZTerminal';
import { PricingModal } from './PricingModal';
import { RulesEngine } from './RulesEngine';
import { Challenge, UserProfile, Transaction, RecurringPayment, TreasuryData, ShelfRegistration, XYZTerminalData } from '../types';
import { motion } from 'motion/react';
import { ArrowUpRight, TrendingDown, Target, Calendar, RefreshCw, Zap, ShieldCheck, AlertCircle, BrainCircuit } from 'lucide-react';
import { exchangePublicToken, getTransactions } from '../services/plaidService';
import { analyzeTransactions, detectRecurringPayments } from '../services/behavioralEngine';
import { generateChallenges } from '../services/geminiService';
import { subscribeToTreasury, subscribeToShelf, getXYZTerminalData } from '../services/companyService';
import { db } from '../firebase';
import { doc, updateDoc, collection, onSnapshot, setDoc, query, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../services/errorService';
import { ErrorBoundary } from './ErrorBoundary';

interface DashboardProps {
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ userProfile, setUserProfile }) => {
  const [isBankConnected, setIsBankConnected] = useState(!!userProfile?.plaidAccessToken);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringPayments, setRecurringPayments] = useState<RecurringPayment[]>([]);
  const [behavioralData, setBehavioralData] = useState([
    { subject: 'Spending', A: userProfile?.behavioralProfile?.impulseSpending ? 100 - userProfile.behavioralProfile.impulseSpending : 85, fullMark: 100 },
    { subject: 'Saving', A: userProfile?.behavioralProfile?.savingsRate || 45, fullMark: 100 },
    { subject: 'Debt', A: userProfile?.behavioralProfile?.debtAwareness || 65, fullMark: 100 },
    { subject: 'Awareness', A: 90, fullMark: 100 },
    { subject: 'Impulse', A: userProfile?.behavioralProfile?.impulseSpending || 30, fullMark: 100 },
  ]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  
  // Treasury & Company Stats
  const [treasury, setTreasury] = useState<TreasuryData | null>(null);
  const [shelf, setShelf] = useState<ShelfRegistration | null>(null);
  const [terminalData, setTerminalData] = useState<XYZTerminalData>(getXYZTerminalData());
  
  // UI State
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const isAdmin = userProfile?.email === 'suprbuildllc@gmail.com';

  useEffect(() => {
    if (!userProfile?.uid) return;

    const challengesRef = collection(db, 'users', userProfile.uid, 'challenges');
    const q = query(challengesRef, orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedChallenges = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Challenge));
      if (fetchedChallenges.length > 0) {
        setChallenges(fetchedChallenges);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${userProfile.uid}/challenges`);
    });

    return () => unsubscribe();
  }, [userProfile?.uid]);

  useEffect(() => {
    if (!userProfile) return;

    // Subscribe to company-wide data
    const unsubTreasury = subscribeToTreasury(setTreasury);
    const unsubShelf = subscribeToShelf(setShelf);
    
    return () => {
      unsubTreasury();
      unsubShelf();
    };
  }, [userProfile]);

  useEffect(() => {
    if (userProfile?.plaidAccessToken) {
      fetchTransactions(userProfile.plaidAccessToken);
    }
  }, [userProfile?.plaidAccessToken]);

  const fetchTransactions = async (token: string) => {
    try {
      const transactionsData = await getTransactions(token);
      const txs = transactionsData.transactions as Transaction[];
      setTransactions(txs);
      
      const recurring = detectRecurringPayments(txs);
      setRecurringPayments(recurring);

      const analysis = analyzeTransactions(txs);
      const updatedProfile = {
        ...userProfile!,
        behavioralProfile: {
          impulseSpending: analysis.impulseSpending || 30,
          savingsRate: analysis.savingsRate || 45,
          debtAwareness: analysis.debtAwareness || 65,
        }
      };
      
      const userRef = doc(db, 'users', userProfile!.uid);
      try {
        await updateDoc(userRef, {
          behavioralProfile: updatedProfile.behavioralProfile
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${userProfile!.uid}`);
      }
      
      setUserProfile(updatedProfile);
      
      setBehavioralData([
        { subject: 'Spending', A: 100 - (analysis.impulseSpending || 0), fullMark: 100 },
        { subject: 'Saving', A: analysis.savingsRate || 45, fullMark: 100 },
        { subject: 'Debt', A: analysis.debtAwareness || 65, fullMark: 100 },
        { subject: 'Awareness', A: 90, fullMark: 100 },
        { subject: 'Impulse', A: analysis.impulseSpending || 30, fullMark: 100 },
      ]);

      if (challenges.length === 0) {
        const aiChallenges = await generateChallenges(txs);
        if (aiChallenges && aiChallenges.length > 0) {
          for (const challenge of aiChallenges) {
            const challengeRef = doc(collection(db, 'users', userProfile!.uid, 'challenges'));
            try {
              await setDoc(challengeRef, {
                ...challenge,
                uid: userProfile!.uid,
                createdAt: new Date().toISOString(),
                completed: false
              });
            } catch (error) {
              handleFirestoreError(error, OperationType.CREATE, `users/${userProfile!.uid}/challenges`);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handlePlaidSuccess = async (publicToken: string) => {
    try {
      const { access_token } = await exchangePublicToken(publicToken);
      const userRef = doc(db, 'users', userProfile!.uid);
      try {
        await updateDoc(userRef, {
          plaidAccessToken: access_token
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${userProfile!.uid}`);
      }
      setUserProfile({ ...userProfile!, plaidAccessToken: access_token });
      setIsBankConnected(true);
      fetchTransactions(access_token);
    } catch (error) {
      console.error('Error connecting bank:', error);
    }
  };

  const handleUpgrade = async (tier: 'pro' | 'terminal') => {
    if (!userProfile?.uid) return;
    try {
      const userRef = doc(db, 'users', userProfile.uid);
      try {
        await updateDoc(userRef, {
          'subscription.tier': tier,
          'subscription.renewalDate': new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${userProfile.uid}`);
      }
      setUserProfile({
        ...userProfile,
        subscription: {
          tier,
          renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      });
      setIsPricingOpen(false);
    } catch (error) {
      console.error('Error upgrading subscription:', error);
    }
  };

  const seedCompanyData = async () => {
    if (!isAdmin) return;
    setIsSeeding(true);
    try {
      // Seed Treasury
      try {
        await setDoc(doc(db, 'company', 'treasury'), {
          cashReserves: 4200000,
          btcReserves: 12.5,
          btcPrice: 68500,
          monthlyBurn: 350000,
          lastUpdated: new Date().toISOString()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'company/treasury');
      }

      // Seed Shelf Registration
      try {
        await setDoc(doc(db, 'company', 'shelf'), {
          status: 'active',
          raisedAmount: 1200000,
          targetAmount: 5000000
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'company/shelf');
      }

      alert('Company data seeded successfully!');
    } catch (error) {
      console.error('Error seeding data:', error);
      alert('Failed to seed data. Check console.');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleComplete = async (id: string) => {
    if (!userProfile?.uid) return;
    const challenge = challenges.find(c => c.id === id);
    if (!challenge) return;
    const challengeRef = doc(db, 'users', userProfile.uid, 'challenges', id);
    try {
      await updateDoc(challengeRef, { completed: !challenge.completed });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userProfile.uid}/challenges/${id}`);
    }
  };

  const isPro = userProfile?.subscription?.tier === 'pro' || userProfile?.subscription?.tier === 'terminal';

  return (
    <ErrorBoundary>
      <div className="p-6 max-w-7xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Your Big Picture</h1>
          <p className="text-sm text-zinc-500">Momentum is building, {userProfile?.displayName || 'John'}.</p>
        </div>
        <div className="flex items-center gap-4">
          {isAdmin && (
            <button 
              onClick={seedCompanyData}
              disabled={isSeeding}
              className="text-[10px] font-bold text-zinc-400 hover:text-zinc-600 transition-colors uppercase tracking-widest"
            >
              {isSeeding ? 'Seeding...' : 'Seed Stats'}
            </button>
          )}
          <button 
            onClick={() => setIsPricingOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-full text-xs font-bold hover:bg-zinc-800 transition-all"
          >
            <Zap className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
            {userProfile?.subscription?.tier === 'free' ? 'Upgrade to Pro' : `Tier: ${userProfile?.subscription?.tier}`}
          </button>
          <StreakTracker streak={userProfile?.streak || 0} />
        </div>
      </header>

      {!isBankConnected ? (
        <div className="p-10 bg-white border border-dashed border-zinc-200 rounded-2xl text-center mb-8">
          <div className="max-w-md mx-auto">
            <h2 className="text-lg font-bold mb-3">Connect your data to sharpen your profile</h2>
            <p className="text-sm text-zinc-500 mb-6">
              We use Plaid to securely analyze your transactions and generate personalized challenges.
            </p>
            <PlaidLink onSuccess={handlePlaidSuccess} />
          </div>
        </div>
      ) : (
        <>
          {/* Conversion Engine Banner */}
          {userProfile?.subscription?.tier === 'free' && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-4 bg-zinc-900 rounded-2xl border border-white/10 flex items-center justify-between overflow-hidden relative"
            >
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-emerald-500/10 to-transparent pointer-events-none" />
              <div className="flex items-center gap-4 relative">
                <div className="p-2 bg-emerald-500 rounded-xl">
                  <Zap className="w-5 h-5 text-zinc-900 fill-zinc-900" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Unlock Institutional Intelligence</h3>
                  <p className="text-xs text-zinc-400">Upgrade to Pro to access XYZ Terminal, advanced metrics, and custom strategies.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsPricingOpen(true)}
                className="px-6 py-2 bg-emerald-500 text-zinc-900 text-xs font-bold rounded-xl hover:bg-emerald-400 transition-all relative"
              >
                Upgrade Now
              </button>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 bg-white rounded-2xl border border-black/5 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold">Behavioral Map</h2>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                      <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Current</span>
                    </div>
                  </div>
                </div>
                <BehavioralMap data={behavioralData} />
              </div>

              {/* XYZ Terminal Preview */}
              <XYZTerminal 
                data={terminalData} 
                isPro={userProfile?.subscription?.tier === 'terminal'} 
                onUpgrade={() => setIsPricingOpen(true)}
              />
            </div>

            {/* Sidebar Column */}
            <div className="space-y-4">
              {/* Behavioral Profiling Engine Status */}
              <div className="p-5 bg-zinc-900 rounded-2xl border border-white/10 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 blur-2xl rounded-full -mr-12 -mt-12" />
                <div className="flex items-center gap-3 mb-4 relative">
                  <div className="p-1.5 bg-emerald-500 rounded-lg">
                    <BrainCircuit className="w-4 h-4 text-zinc-900" />
                  </div>
                  <h4 className="text-xs font-bold text-white tracking-tight">Behavioral Engine</h4>
                </div>
                <div className="flex items-baseline gap-2 mb-2 relative">
                  <span className="text-2xl font-bold text-white">92%</span>
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Sharpened</span>
                </div>
                <p className="text-[10px] text-zinc-400 leading-relaxed relative">
                  Mapping spending habits in real-time. Accuracy increases with every challenge completion.
                </p>
                <div className="mt-4 flex gap-1 relative">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full ${i <= 4 ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
                  ))}
                </div>
              </div>

              {/* Automated Rules Engine */}
              <RulesEngine />

              {/* Runway & Treasury (Survival Dashboard) */}
              <RunwayTreasury treasury={treasury} shelf={shelf} />

              <div className="p-5 bg-emerald-600 rounded-2xl text-white shadow-md shadow-emerald-100">
                <p className="text-xs font-medium opacity-80 mb-0.5">Weekly Savings Potential</p>
                <h3 className="text-2xl font-bold mb-3">$124.50</h3>
                <div className="flex items-center gap-1.5 text-[10px] font-bold bg-white/20 w-fit px-2 py-0.5 rounded-full">
                  <TrendingDown className="w-2.5 h-2.5" />
                  -12% Spending
                </div>
              </div>
              
              {/* Recurring Payments Section */}
              <div className="p-5 bg-white rounded-2xl border border-black/5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Recurring Payments</h4>
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                </div>
                <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
                  {recurringPayments.length > 0 ? (
                    recurringPayments.map((payment, idx) => (
                      <div key={idx} className="flex justify-between items-center p-1.5 hover:bg-zinc-50 rounded-lg transition-colors">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-zinc-800 truncate max-w-[110px]">{payment.name}</span>
                          <span className="text-[9px] text-zinc-400 flex items-center gap-1 uppercase tracking-tighter">
                            <RefreshCw className="w-2 h-2" /> {payment.frequency}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600">${payment.amount.toFixed(2)}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-zinc-400 italic">No recurring payments detected yet.</p>
                  )}
                </div>
              </div>

              <div className="p-5 bg-white rounded-2xl border border-black/5 shadow-sm">
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Quick Stats</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-zinc-500">Impulse Score</span>
                    <span className="text-xs font-bold text-orange-600">
                      {userProfile?.behavioralProfile?.impulseSpending && userProfile.behavioralProfile.impulseSpending > 50 ? 'High' : 'Moderate'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-zinc-500">Debt Velocity</span>
                    <span className="text-xs font-bold text-emerald-600">Accelerating</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Daily Challenges</h2>
              <span className="text-xs font-medium text-zinc-400">
                {challenges.filter(c => !c.completed).length} of {challenges.length} remaining
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {challenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  onComplete={handleComplete}
                />
              ))}
            </div>
          </section>
        </>
      )}

      <PricingModal 
        isOpen={isPricingOpen} 
        onClose={() => setIsPricingOpen(false)} 
        onUpgrade={handleUpgrade}
      />
    </div>
    </ErrorBoundary>
  );
};
