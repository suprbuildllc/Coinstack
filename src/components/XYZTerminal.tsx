import React from 'react';
import { XYZTerminalData } from '../types';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Activity, Zap, ShieldCheck } from 'lucide-react';

interface XYZTerminalProps {
  data: XYZTerminalData;
  isPro: boolean;
  onUpgrade: () => void;
}

export const XYZTerminal: React.FC<XYZTerminalProps> = ({ data, isPro, onUpgrade }) => {
  return (
    <div className="p-6 bg-zinc-900 rounded-2xl border border-white/10 shadow-xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
      
      <div className="flex items-center justify-between mb-6 relative">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-emerald-500 rounded-lg">
            <Zap className="w-4 h-4 text-zinc-900 fill-zinc-900" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">XYZ Terminal <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest ml-2">v3.1 Beta</span></h2>
        </div>
        {!isPro && (
          <button 
            onClick={onUpgrade}
            className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest border border-emerald-500/30 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition-colors"
          >
            Upgrade to Pro
          </button>
        )}
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${!isPro ? 'blur-sm pointer-events-none' : ''}`}>
        {/* Market Stats */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-zinc-400">Total Market Cap</span>
            <span className="text-xs font-bold text-white">${(data.marketCap / 1000000000000).toFixed(2)}T</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-zinc-400">24h Volume</span>
            <span className="text-xs font-bold text-white">${(data.volume24h / 1000000000).toFixed(1)}B</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-zinc-400">Market Sentiment</span>
            <span className={`text-xs font-bold uppercase tracking-widest ${
              data.sentiment === 'bullish' ? 'text-emerald-500' : 'text-orange-500'
            }`}>
              {data.sentiment}
            </span>
          </div>
        </div>

        {/* Top Assets */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Top Assets</h4>
          <div className="space-y-2">
            {data.topAssets.map((asset) => (
              <div key={asset.symbol} className="flex justify-between items-center p-2 bg-white/5 rounded-xl border border-white/5">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-white">{asset.symbol}</span>
                  <span className="text-[10px] text-zinc-400">${asset.price.toLocaleString()}</span>
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-bold ${
                  asset.change24h > 0 ? 'text-emerald-500' : 'text-orange-500'
                }`}>
                  {asset.change24h > 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                  {Math.abs(asset.change24h)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {!isPro && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/40 backdrop-blur-sm">
          <div className="text-center p-6 bg-zinc-800 rounded-2xl border border-white/10 shadow-2xl max-w-xs">
            <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-sm font-bold text-white mb-2">Unlock Institutional Intelligence</h3>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              Get real-time market data, institutional flow tracking, and sentiment analysis with XYZ Terminal Pro.
            </p>
            <button 
              onClick={onUpgrade}
              className="w-full py-2.5 bg-emerald-500 text-zinc-900 text-xs font-bold rounded-xl hover:bg-emerald-400 transition-colors"
            >
              Start 7-Day Free Trial
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
