import { Transaction, Challenge } from '../types';

export const generateChallenges = async (transactions: Transaction[]): Promise<Challenge[]> => {
  try {
    const response = await fetch('/api/generate_challenges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions }),
    });

    if (!response.ok) throw new Error('Failed to generate challenges');
    return response.json();
  } catch (error) {
    console.error('Gemini Challenge Generation Error:', error);
    return [];
  }
};
