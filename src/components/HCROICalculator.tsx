import React, { useState } from 'react';
import { Calculator, TrendingUp, Info } from 'lucide-react';

export const HCROICalculator: React.FC = () => {
  const [employees, setEmployees] = useState(100);
  const [avgHourlyRate, setAvgHourlyRate] = useState(35);
  const [stressedPercentage, setStressedPercentage] = useState(40);

  const lostHoursPerWeek = 3;
  const stressedEmployees = Math.round((employees * stressedPercentage) / 100);
  const weeklyLostProductivity = stressedEmployees * lostHoursPerWeek * avgHourlyRate;
  const annualLostProductivity = weeklyLostProductivity * 52;

  const appCostPerUser = 5; // $5/user/month
  const annualAppCost = employees * appCostPerUser * 12;
  const projectedSavings = annualLostProductivity * 0.25; // Assume 25% reduction in stress-related loss
  const roi = (projectedSavings / annualAppCost).toFixed(1);

  return (
    <div className="p-8 bg-white rounded-3xl border border-black/5 shadow-sm">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-2 bg-blue-50 rounded-lg">
          <Calculator className="w-5 h-5 text-blue-600" />
        </div>
        <h2 className="text-xl font-bold">HCROI Calculator</h2>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase">Total Employees</label>
            <input
              type="number"
              value={employees}
              onChange={(e) => setEmployees(Number(e.target.value))}
              className="w-full p-3 bg-zinc-50 border border-black/5 rounded-xl text-sm font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase">Avg. Hourly Rate</label>
            <input
              type="number"
              value={avgHourlyRate}
              onChange={(e) => setAvgHourlyRate(Number(e.target.value))}
              className="w-full p-3 bg-zinc-50 border border-black/5 rounded-xl text-sm font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase">% Stressed</label>
            <input
              type="number"
              value={stressedPercentage}
              onChange={(e) => setStressedPercentage(Number(e.target.value))}
              className="w-full p-3 bg-zinc-50 border border-black/5 rounded-xl text-sm font-bold"
            />
          </div>
        </div>

        <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span className="text-sm font-bold text-emerald-800">Projected Annual Savings</span>
            </div>
            <span className="text-2xl font-black text-emerald-900">${projectedSavings.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-700">Human Capital ROI</span>
            <span className="text-lg font-black text-emerald-900">{roi}x</span>
          </div>
        </div>

        <div className="p-4 bg-zinc-50 rounded-xl flex gap-3 items-start">
          <Info className="w-4 h-4 text-zinc-400 mt-0.5" />
          <p className="text-xs text-zinc-500 leading-relaxed">
            Based on industry average of 3 hours lost productivity per week for financially stressed employees. 
            Coinstack targets a 25% reduction in behavioral stress triggers within 12 months.
          </p>
        </div>
      </div>
    </div>
  );
};
