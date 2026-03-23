import React from 'react';
import { TreasuryData, ShelfRegistration } from '../types';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Wallet, BarChart3, AlertCircle } from 'lucide-react';

interface RunwayTreasuryProps {
  treasury: TreasuryData | null;
  shelf: ShelfRegistration | null;
}

export const RunwayTreasury: React.FC<RunwayTreasuryProps> = ({ treasury, shelf }) => {
  if (!treasury || !shelf) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-black/5 shadow-sm animate-pulse">
        <div className="h-4 w-32 bg-zinc-100 rounded mb-4" />
        <div className="h-8 w-48 bg-zinc-100 rounded mb-6" />
        <div className="space-y-3">
          <div className="h-3 w-full bg-zinc-100 rounded" />
          <div className="h-3 w-full bg-zinc-100 rounded" />
        </div>
      </div>
    );
  }

  const totalReservesUSD = treasury.cashReserves + (treasury.btcReserves * treasury.btcPrice);
  const runwayMonths = totalReservesUSD / treasury.monthlyBurn;
  const btcRatio = (treasury.btcReserves * treasury.btcPrice) / totalReservesUSD;

  return (
    <div className="space-y-4">
      {/* Runway Card */}
      <div className="p-5 bg-white rounded-2xl border border-black/5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Survival Runway</h4>
          <AlertCircle className={`w-3.5 h-3.5 ${runwayMonths < 6 ? 'text-orange-500' : 'text-emerald-500'}`} />
        </div>
        
        <div className="flex items-baseline gap-2 mb-1">
          <h3 className="text-2xl font-bold text-zinc-900">{runwayMonths.toFixed(1)}</h3>
          <span className="text-xs font-medium text-zinc-500 uppercase tracking-tight">Months Remaining</span>
        </div>
        
        <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden mb-4">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((runwayMonths / 12) * 100, 100)}%` }}
            className={`h-full ${runwayMonths < 6 ? 'bg-orange-500' : 'bg-emerald-500'}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] text-zinc-400 uppercase font-bold mb-1">Cash</p>
            <p className="text-sm font-bold text-zinc-800">${(treasury.cashReserves / 1000000).toFixed(1)}M</p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 uppercase font-bold mb-1">BTC Reserve</p>
            <p className="text-sm font-bold text-emerald-600">${((treasury.btcReserves * treasury.btcPrice) / 1000000).toFixed(1)}M</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-zinc-50">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">BTC/Cash Ratio</span>
            <span className="text-[10px] font-bold text-zinc-900">{(btcRatio * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-zinc-100 h-1 rounded-full overflow-hidden flex">
            <div 
              style={{ width: `${(1 - btcRatio) * 100}%` }}
              className="h-full bg-zinc-300"
            />
            <div 
              style={{ width: `${btcRatio * 100}%` }}
              className="h-full bg-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Shelf Registration Card */}
      <div className="p-5 bg-white rounded-2xl border border-black/5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Shelf Registration</h4>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
            shelf.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'
          }`}>
            {shelf.status}
          </span>
        </div>

        <div className="flex items-baseline gap-2 mb-3">
          <h3 className="text-lg font-bold text-zinc-900">${(shelf.raisedAmount / 1000000).toFixed(1)}M</h3>
          <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-tight">of ${(shelf.targetAmount / 1000000).toFixed(1)}M Target</span>
        </div>

        <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(shelf.raisedAmount / shelf.targetAmount) * 100}%` }}
            className="h-full bg-emerald-600"
          />
        </div>
      </div>
    </div>
  );
};
