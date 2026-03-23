import { GoogleGenAI } from "@google/genai";
import { Transaction, Challenge } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const generateChallenges = async (transactions: Transaction[]): Promise<Challenge[]> => {
  const prompt = `You are a financial behavioral psychologist. Analyze these user transactions: ${JSON.stringify(transactions.slice(0, 20))}.
  Identify patterns of impulse spending, subscription fatigue, or missed savings opportunities.
  Generate 3 highly personalized, actionable, and gamified daily challenges.
  
  Return a JSON array of objects with these fields:
  - id: a unique string
  - title: short, catchy name
  - description: clear, motivating instruction
  - category: one of "spending", "saving", "debt"
  - points: number between 50 and 250 based on difficulty
  
  Focus on behavioral change, not just math.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error('Gemini Challenge Generation Error:', error);
    return [];
  }
};
