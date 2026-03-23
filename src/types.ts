export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  streak: number;
  lastChallengeDate: string | null;
  behavioralProfile: {
    impulseSpending: number;
    savingsRate: number;
    debtAwareness: number;
  };
  plaidAccessToken?: string;
  subscription?: SubscriptionStatus;
}

export interface SubscriptionStatus {
  tier: 'free' | 'pro' | 'terminal';
  renewalDate?: string;
}

export interface TreasuryData {
  cashReserves: number;
  btcReserves: number; // in BTC
  btcPrice: number; // current price in USD
  monthlyBurn: number;
  lastUpdated: string;
}

export interface ShelfRegistration {
  status: 'pending' | 'eligible' | 'active';
  raisedAmount: number;
  targetAmount: number;
}

export interface XYZTerminalData {
  marketCap: number;
  volume24h: number;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  topAssets: { symbol: string; price: number; change24h: number }[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: 'spending' | 'saving' | 'debt';
  points: number;
  completed: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  date: string;
  name: string;
  category: string[];
}

export interface RecurringPayment {
  name: string;
  amount: number;
  frequency: 'monthly' | 'weekly' | 'yearly' | 'unknown';
  lastDate: string;
  count: number;
}
