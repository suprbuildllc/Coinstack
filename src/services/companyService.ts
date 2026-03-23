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
