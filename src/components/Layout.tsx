import React from 'react';
import { Wallet, LayoutDashboard, Target, Users, Settings } from 'lucide-react';
import { UserProfile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userProfile: UserProfile | null;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, userProfile }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'challenges', label: 'Challenges', icon: Target },
    { id: 'hr', label: 'HR Portal', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-zinc-50 font-sans">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-black/5 p-5 flex flex-col">
        <div className="flex items-center gap-2 mb-8">
          <div className="p-1.5 bg-emerald-600 rounded-lg">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-zinc-900">Coinstack</h1>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === item.id
                  ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-3 bg-zinc-50 rounded-xl border border-black/5">
          <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">Account</p>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-[10px] uppercase">
              {userProfile?.displayName?.slice(0, 2) || '??'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{userProfile?.displayName || 'User'}</p>
              <p className="text-[10px] text-zinc-500 truncate">{userProfile?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
