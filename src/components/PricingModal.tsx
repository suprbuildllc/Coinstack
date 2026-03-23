import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Zap, ShieldCheck, Globe } from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: (tier: 'pro' | 'terminal') => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;

  const tiers = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      description: 'Essential behavioral insights for individuals.',
      features: ['Plaid Connection', 'Behavioral Map', 'Daily Challenges', 'Basic Stats'],
      icon: Globe,
      color: 'zinc',
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$19',
      description: 'Advanced analysis and personalized coaching.',
      features: ['All Free features', 'Recurring Payment Detection', 'AI Coaching', 'Custom Challenges'],
      icon: Zap,
      color: 'emerald',
      popular: true,
    },
    {
      id: 'terminal',
      name: 'Terminal',
      price: '$99',
      description: 'Institutional-grade market intelligence.',
      features: ['All Pro features', 'XYZ Terminal Access', 'Real-time Market Data', 'Sentiment Analysis'],
      icon: ShieldCheck,
      color: 'indigo',
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden relative"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 hover:bg-zinc-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-zinc-400" />
          </button>

          <div className="p-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-zinc-900 mb-3 tracking-tight">Upgrade Your Financial Intelligence</h2>
              <p className="text-zinc-500 max-w-lg mx-auto">Choose the plan that fits your goals and unlock the full potential of Coinstack.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {tiers.map((tier) => (
                <div 
                  key={tier.id}
                  className={`p-8 rounded-3xl border ${
                    tier.popular ? 'border-emerald-500 ring-4 ring-emerald-500/10' : 'border-zinc-100'
                  } flex flex-col relative`}
                >
                  {tier.popular && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                      Most Popular
                    </span>
                  )}
                  
                  <div className={`p-3 bg-${tier.color}-50 rounded-2xl w-fit mb-6`}>
                    <tier.icon className={`w-6 h-6 text-${tier.color}-600`} />
                  </div>

                  <h3 className="text-xl font-bold text-zinc-900 mb-1">{tier.name}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-3xl font-bold text-zinc-900">{tier.price}</span>
                    <span className="text-sm text-zinc-400">/mo</span>
                  </div>
                  <p className="text-xs text-zinc-500 mb-8 leading-relaxed">{tier.description}</p>

                  <ul className="space-y-4 mb-10 flex-1">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-xs text-zinc-600">
                        <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button 
                    onClick={() => tier.id !== 'free' && onUpgrade(tier.id as any)}
                    disabled={tier.id === 'free'}
                    className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
                      tier.id === 'free' 
                        ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                        : tier.popular 
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200'
                          : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    {tier.id === 'free' ? 'Current Plan' : 'Get Started'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
