import React from 'react';
import { CheckCircle, Clock, Target } from 'lucide-react';

export const SuccessMetrics: React.FC = () => {
  const metrics = [
    { label: 'Behavioral Change (30d)', value: '72%', icon: Target, description: 'Users who changed spending after 3 challenges' },
    { label: 'Adoption Rate', value: '68%', icon: CheckCircle, description: 'Active users / target base' },
    { label: 'Time-to-Adoption', value: '4.2 days', icon: Clock, description: 'Avg. time to complete first 3 challenges' },
  ];

  return (
    <div className="p-8 bg-white rounded-3xl border border-black/5 shadow-sm">
      <h2 className="text-xl font-bold mb-8">MVP Success Metrics</h2>
      <div className="space-y-6">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex items-start gap-4">
            <div className="p-2 bg-zinc-50 rounded-lg">
              <metric.icon className="w-5 h-5 text-zinc-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-zinc-900">{metric.value}</span>
                <span className="text-xs font-medium text-zinc-500">{metric.label}</span>
              </div>
              <p className="text-xs text-zinc-400">{metric.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
