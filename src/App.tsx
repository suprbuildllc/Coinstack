/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { HRDashboard } from './components/HRDashboard';
import { Settings } from './components/Settings';
import { ChallengesLibrary } from './components/ChallengesLibrary';
import { Auth } from './components/Auth';
import { auth, signInWithGoogle, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch or create user profile in Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || '',
            streak: 0,
            lastChallengeDate: null,
            behavioralProfile: {
              impulseSpending: 30,
              savingsRate: 45,
              debtAwareness: 65,
            },
          };
          await setDoc(userDocRef, newProfile);
          setUserProfile(newProfile);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl" />
          <div className="h-4 w-24 bg-zinc-200 rounded" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onSignIn={handleSignIn} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userProfile={userProfile} setUserProfile={setUserProfile} />;
      case 'hr':
        return <HRDashboard />;
      case 'challenges':
        return <ChallengesLibrary userProfile={userProfile} />;
      case 'settings':
        return <Settings userProfile={userProfile} setUserProfile={setUserProfile} />;
      default:
        return <Dashboard userProfile={userProfile} setUserProfile={setUserProfile} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} userProfile={userProfile}>
      {renderContent()}
    </Layout>
  );
}

