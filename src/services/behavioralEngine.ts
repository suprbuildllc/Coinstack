import { Transaction, UserProfile, RecurringPayment } from '../types';

export const analyzeTransactions = (transactions: Transaction[]): Partial<UserProfile['behavioralProfile']> => {
  // Simple behavioral analysis logic
  const impulseKeywords = ['amazon', 'uber', 'doordash', 'starbucks', 'target', 'netflix', 'spotify', 'apple.com', 'google', 'steam', 'playstation', 'xbox'];
  const impulseTransactions = transactions.filter(t => 
    impulseKeywords.some(k => t.name.toLowerCase().includes(k))
  );

  const totalSpent = transactions.reduce((acc, t) => acc + t.amount, 0);
  const impulseSpent = impulseTransactions.reduce((acc, t) => acc + t.amount, 0);

  const impulseScore = totalSpent > 0 ? (impulseSpent / totalSpent) * 100 : 30;
  
  // Estimate savings rate based on income vs spending (mocked for now)
  const incomeTransactions = transactions.filter(t => t.amount < 0);
  const totalIncome = Math.abs(incomeTransactions.reduce((acc, t) => acc + t.amount, 0));
  const savingsRate = totalIncome > 0 ? Math.max(0, Math.min(100, ((totalIncome - totalSpent) / totalIncome) * 100)) : 45;

  return {
    impulseSpending: Math.min(100, Math.round(impulseScore * 1.5)), // Scale for visualization
    savingsRate: Math.round(savingsRate),
    debtAwareness: 65, // Placeholder
  };
};

export const detectRecurringPayments = (transactions: Transaction[]): RecurringPayment[] => {
  const groups: { [key: string]: Transaction[] } = {};
  
  // Group by name (simplified)
  transactions.forEach(t => {
    const name = t.name.toLowerCase().replace(/[0-9]/g, '').trim();
    if (!groups[name]) groups[name] = [];
    groups[name].push(t);
  });

  const recurring: RecurringPayment[] = [];

  Object.entries(groups).forEach(([name, txs]) => {
    if (txs.length < 2) return;

    // Sort by date
    txs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Check for consistent amounts (within 5% margin)
    const amounts = txs.map(t => t.amount);
    const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const consistentAmount = amounts.every(a => Math.abs(a - avgAmount) / avgAmount < 0.05);

    if (consistentAmount && avgAmount > 0) {
      // Calculate average interval in days
      let totalDays = 0;
      for (let i = 1; i < txs.length; i++) {
        const d1 = new Date(txs[i - 1].date);
        const d2 = new Date(txs[i].date);
        totalDays += (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24);
      }
      const avgInterval = totalDays / (txs.length - 1);

      let frequency: RecurringPayment['frequency'] = 'unknown';
      if (avgInterval >= 25 && avgInterval <= 35) frequency = 'monthly';
      else if (avgInterval >= 6 && avgInterval <= 8) frequency = 'weekly';
      else if (avgInterval >= 360 && avgInterval <= 370) frequency = 'yearly';

      if (frequency !== 'unknown' || txs.length >= 3) {
        recurring.push({
          name: txs[0].name,
          amount: avgAmount,
          frequency,
          lastDate: txs[txs.length - 1].date,
          count: txs.length
        });
      }
    }
  });

  return recurring;
};
