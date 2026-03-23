export const createLinkToken = async () => {
  const response = await fetch('/api/create_link_token', { method: 'POST' });
  if (!response.ok) throw new Error('Failed to create link token');
  return response.json();
};

export const exchangePublicToken = async (publicToken: string) => {
  const response = await fetch('/api/exchange_public_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ public_token: publicToken }),
  });
  if (!response.ok) throw new Error('Failed to exchange public token');
  return response.json();
};

export const getTransactions = async (accessToken: string) => {
  const response = await fetch(`/api/transactions?access_token=${accessToken}`);
  if (!response.ok) throw new Error('Failed to fetch transactions');
  return response.json();
};
