import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { TreasuryData, ShelfRegistration, XYZTerminalData } from '../types';
import { handleFirestoreError, OperationType } from './errorService';

export const getTreasuryData = async (): Promise<TreasuryData | null> => {
  const path = 'company/treasury';
  try {
    const docRef = doc(db, 'company', 'treasury');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as TreasuryData;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

export const getShelfRegistration = async (): Promise<ShelfRegistration | null> => {
  const path = 'company/shelf';
  try {
    const docRef = doc(db, 'company', 'shelf');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as ShelfRegistration;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

export const subscribeToTreasury = (callback: (data: TreasuryData) => void) => {
  const path = 'company/treasury';
  return onSnapshot(doc(db, 'company', 'treasury'), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as TreasuryData);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

export const subscribeToShelf = (callback: (data: ShelfRegistration) => void) => {
  const path = 'company/shelf';
  return onSnapshot(doc(db, 'company', 'shelf'), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as ShelfRegistration);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
};

// Mock XYZ Terminal Data for now, but in a real app this would come from an API or Firestore
export const getXYZTerminalData = (): XYZTerminalData => {
  return {
    marketCap: 2450000000000,
    volume24h: 85000000000,
    sentiment: 'bullish',
    topAssets: [
      { symbol: 'BTC', price: 68500, change24h: 2.4 },
      { symbol: 'ETH', price: 3800, change24h: 1.8 },
      { symbol: 'SOL', price: 145, change24h: -0.5 },
    ]
  };
};

export interface HRStats {
  adoptionRate: string;
  avgHCROI: string;
  stressReduction: string;
  collectiveSavings: string;
  adoptionTrend: string;
  hcroiTrend: string;
  stressTrend: string;
  savingsTrend: string;
}

export interface AdoptionData {
  month: string;
  rate: number;
}

export interface ProficiencyLevel {
  name: string;
  value: number;
  color: string;
}

export const getHRStats = (): HRStats => ({
  adoptionRate: '68%',
  avgHCROI: '3.2x',
  stressReduction: '24%',
  collectiveSavings: '$142k',
  adoptionTrend: '+12%',
  hcroiTrend: '+0.4x',
  stressTrend: '+5%',
  savingsTrend: '+$12k',
});

export const getAdoptionData = (): AdoptionData[] => [
  { month: 'Jan', rate: 45 },
  { month: 'Feb', rate: 52 },
  { month: 'Mar', rate: 68 },
];

export const getProficiencyData = (): ProficiencyLevel[] => [
  { name: 'Novice', value: 35, color: '#94a3b8' },
  { name: 'Competent', value: 45, color: '#10b981' },
  { name: 'Expert', value: 20, color: '#059669' },
];

export const getQuarterlyReportData = () => ({
  quarter: 'Q1 2026',
  topBehavioralShift: 'Impulse Spending Reduction',
  shiftValue: '-18% across cohort',
  timeToAdoption: '4.2 Days Avg.',
  adoptionStatus: 'Faster than Q4',
  proficiencyDistribution: [
    { label: 'EXPERT (FINANCIAL MASTERY)', value: 20, color: 'bg-emerald-600' },
    { label: 'COMPETENT (BEHAVIORAL STABILITY)', value: 45, color: 'bg-emerald-500' },
    { label: 'NOVICE (AWARENESS BUILDING)', value: 35, color: 'bg-zinc-300' },
  ]
});
