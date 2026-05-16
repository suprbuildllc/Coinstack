import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });

const PLAID_CLIENT_ID = process.env.PLAID_CLIENT_ID;
const PLAID_SECRET = process.env.PLAID_SECRET;
const PLAID_ENV = process.env.PLAID_ENV || 'sandbox';

const configuration = new Configuration({
  basePath: PlaidEnvironments[PLAID_ENV],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': PLAID_CLIENT_ID,
      'PLAID-SECRET': PLAID_SECRET,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Plaid API Routes
  app.post('/api/create_link_token', async (req, res) => {
    try {
      // Sanitize products input to avoid INVALID_PRODUCT errors (e.g. if env contains 'WWW')
      const validProducts = ['auth', 'transactions', 'identity', 'assets', 'investments', 'liabilities'];
      const rawProducts = (process.env.PLAID_PRODUCTS || 'auth,transactions').split(',');
      const products = rawProducts
        .map(p => p.trim().toLowerCase())
        .filter(p => validProducts.includes(p)) as Products[];

      const configs = {
        user: { client_user_id: 'user-id' }, // In real app, use actual user ID
        client_name: 'Coinstack',
        products: products.length > 0 ? products : ['auth', 'transactions'] as Products[],
        country_codes: (process.env.PLAID_COUNTRY_CODES || 'US,CA').split(',') as CountryCode[],
        language: 'en',
      };
      const createTokenResponse = await plaidClient.linkTokenCreate(configs);
      res.json(createTokenResponse.data);
    } catch (error: any) {
      console.error('Plaid Link Token Error:', error.response?.data || error.message);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/exchange_public_token', async (req, res) => {
    const { public_token } = req.body;
    try {
      const response = await plaidClient.itemPublicTokenExchange({ public_token });
      const accessToken = response.data.access_token;
      const itemID = response.data.item_id;
      // In real app, store accessToken securely in database linked to user
      res.json({ access_token: accessToken, item_id: itemID });
    } catch (error: any) {
      console.error('Plaid Token Exchange Error:', error.response?.data || error.message);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/transactions', async (req, res) => {
    const { access_token } = req.query;
    if (!access_token) return res.status(400).json({ error: 'Missing access token' });

    try {
      const response = await plaidClient.transactionsGet({
        access_token: access_token as string,
        start_date: '2024-01-01',
        end_date: '2024-12-31',
      });
      res.json(response.data);
    } catch (error: any) {
      console.error('Plaid Transactions Error:', error.response?.data || error.message);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/generate_challenges', async (req, res) => {
    const { transactions } = req.body;

    const prompt = `You are a financial behavioral psychologist. Analyze these user transactions: ${JSON.stringify((transactions || []).slice(0, 20))}.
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
        model: "gemini-1.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      let text = response.text;
      if (!text) return res.status(500).json({ error: 'No response from Gemini' });

      // Basic JSON cleanup if LLM includes markdown
      text = text.replace(/```json\n?/, '').replace(/```/, '').trim();

      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error('Gemini Challenge Generation Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
