import React from 'react';
import { PlaidLink } from './PlaidLink';
import { Shield, CreditCard, Bell, Lock, CheckCircle2 } from 'lucide-react';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { exchangePublicToken } from '../services/plaidService';
import { UserProfile } from '../types';

interface SettingsProps {
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => void;
}

export const Settings: React.FC<SettingsProps> = ({ userProfile, setUserProfile }) => {
  const handlePlaidSuccess = async (publicToken: string) => {
    try {
      const { access_token } = await exchangePublicToken(publicToken);
      
      // Save access token to Firestore
      if (userProfile?.uid) {
        await updateDoc(doc(db, 'users', userProfile.uid), {
          plaidAccessToken: access_token
        });
        setUserProfile({ ...userProfile, plaidAccessToken: access_token });
      }
    } catch (error) {
      console.error('Error connecting bank:', error);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-12">
        <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Settings</h1>
        <p className="text-zinc-500">Manage your account and data connections.</p>
      </header>

      <div className="space-y-8">
        <section className="p-8 bg-white rounded-3xl border border-black/5 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <CreditCard className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold">Bank Connections</h2>
          </div>
          <div className="flex items-center justify-between p-6 bg-zinc-50 rounded-2xl border border-black/5">
            <div>
              <p className="font-semibold">Plaid Integration</p>
              <p className="text-sm text-zinc-500">Securely sync your transaction data.</p>
            </div>
            {userProfile?.plaidAccessToken ? (
              <div className="flex items-center gap-2 text-emerald-600 font-medium">
                <CheckCircle2 className="w-5 h-5" />
                <span>Connected</span>
              </div>
            ) : (
              <PlaidLink onSuccess={handlePlaidSuccess} />
            )}
          </div>
        </section>

        <section className="p-8 bg-white rounded-3xl border border-black/5 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold">Privacy & Security</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 hover:bg-zinc-50 rounded-xl transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-zinc-400" />
                <span className="text-sm font-medium">Two-Factor Authentication</span>
              </div>
              <span className="text-xs font-bold text-emerald-600 uppercase">Enabled</span>
            </div>
            <div className="flex items-center justify-between p-4 hover:bg-zinc-50 rounded-xl transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-zinc-400" />
                <span className="text-sm font-medium">Notification Preferences</span>
              </div>
              <span className="text-xs font-bold text-zinc-400 uppercase">Manage</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
