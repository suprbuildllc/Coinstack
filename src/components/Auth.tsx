import React from 'react';
import { Wallet } from 'lucide-react';

interface AuthProps {
  onSignIn: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onSignIn }) => {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full p-12 bg-white rounded-3xl border border-black/5 shadow-xl text-center">
        <div className="flex justify-center mb-8">
          <div className="p-4 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200">
            <Wallet className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-2 tracking-tight">Coinstack</h1>
        <p className="text-zinc-500 mb-12">Shift your behavioral momentum.</p>

        <button
          onClick={onSignIn}
          className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-3"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Sign in with Google
        </button>

        <p className="mt-8 text-xs text-zinc-400">
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};
