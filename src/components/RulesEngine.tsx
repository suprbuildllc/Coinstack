import React, { useState } from 'react';
import { Zap, Shield, ArrowRight, Plus, Trash2, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Rule {
  id: string;
  trigger: string;
  action: string;
  amount: number;
  active: boolean;
}

export const RulesEngine: React.FC = () => {
  const [rules, setRules] = useState<Rule[]>([
    { id: '1', trigger: 'Impulse Buy > $50', action: 'Transfer to BTC Reserve', amount: 10, active: true },
    { id: '2', trigger: 'Salary Received', action: 'Auto-Invest in S&P 500', amount: 500, active: true },
    { id: '3', trigger: 'Coffee Purchase', action: 'Round-up to Savings', amount: 0.5, active: false },
  ]);

  const [isAdding, setIsAdding] = useState(false);

  const toggleRule = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  return (
    <div className="p-6 bg-white rounded-2xl border border-black/5 shadow-sm">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-50 rounded-lg">
            <Zap className="w-4 h-4 text-emerald-600" />
          </div>
          <h2 className="text-lg font-bold text-zinc-900 tracking-tight">Automated Rules</h2>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="p-2 hover:bg-zinc-50 rounded-full transition-colors"
        >
          <Plus className="w-4 h-4 text-zinc-400" />
        </button>
      </header>

      <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
        Set automated investment rules to reduce trend-chasing behavior. These rules run in the background while you focus on manual behavioral shifts.
      </p>

      <div className="space-y-3">
        {rules.map((rule) => (
          <motion.div 
            key={rule.id}
            layout
            className={`p-4 rounded-xl border transition-all ${
              rule.active ? 'bg-emerald-50/30 border-emerald-100' : 'bg-zinc-50/50 border-zinc-100 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Trigger</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => toggleRule(rule.id)}
                  className={`w-8 h-4 rounded-full relative transition-colors ${
                    rule.active ? 'bg-emerald-500' : 'bg-zinc-300'
                  }`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${
                    rule.active ? 'left-4.5' : 'left-0.5'
                  }`} />
                </button>
                <button onClick={() => deleteRule(rule.id)}>
                  <Trash2 className="w-3.5 h-3.5 text-zinc-300 hover:text-orange-500 transition-colors" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-sm font-bold text-zinc-800 flex-1">{rule.trigger}</p>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-300" />
              <div className="text-right">
                <p className="text-xs font-bold text-emerald-600">{rule.action}</p>
                <p className="text-[10px] text-zinc-400">${rule.amount}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <button className="w-full mt-6 py-2.5 bg-zinc-900 text-white text-xs font-bold rounded-xl hover:bg-zinc-800 transition-all flex items-center justify-center gap-2">
        <Shield className="w-3.5 h-3.5" />
        Secure with PKCE Authorization
      </button>
    </div>
  );
};
