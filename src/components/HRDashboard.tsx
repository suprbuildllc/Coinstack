import React, { useState } from 'react';
import { TrendingUp, Users, DollarSign, Activity, BarChart as BarChartIcon, Download, Clock, Award, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { HCROICalculator } from './HCROICalculator';
import { SuccessMetrics } from './SuccessMetrics';
import { motion, AnimatePresence } from 'motion/react';
import { getHRStats, getAdoptionData, getProficiencyData, getQuarterlyReportData } from '../services/companyService';

export const HRDashboard: React.FC = () => {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const hrStats = getHRStats();
  const stats = [
    { label: 'Adoption Rate', value: hrStats.adoptionRate, icon: Users, trend: hrStats.adoptionTrend },
    { label: 'Avg. HCROI', value: hrStats.avgHCROI, icon: TrendingUp, trend: hrStats.hcroiTrend },
    { label: 'Stress Reduction', value: hrStats.stressReduction, icon: Activity, trend: hrStats.stressTrend },
    { label: 'Collective Savings', value: hrStats.collectiveSavings, icon: DollarSign, trend: hrStats.savingsTrend },
  ];

  const adoptionData = getAdoptionData();
  const proficiencyData = getProficiencyData();
  const reportData = getQuarterlyReportData();

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">Employer Wellness Portal</h1>
            <p className="text-zinc-500">Quarterly Workforce Behavioral Insights</p>
          </div>
          <button 
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold hover:bg-zinc-800 transition-all"
          >
            <Download className="w-4 h-4" />
            Generate Quarterly Report
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat) => (
            <div key={stat.label} className="p-6 bg-white rounded-2xl border border-black/5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <stat.icon className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-xs font-bold text-emerald-600">{stat.trend}</span>
              </div>
              <p className="text-sm text-zinc-500 mb-1">{stat.label}</p>
              <h3 className="text-2xl font-bold text-zinc-900">{stat.value}</h3>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 p-8 bg-white rounded-3xl border border-black/5 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold">Adoption Rate Momentum</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                  <span className="text-xs text-zinc-500">Active Users</span>
                </div>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adoptionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="rate" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-8 bg-white rounded-3xl border border-black/5 shadow-sm">
            <h2 className="text-xl font-bold mb-6">Proficiency Levels</h2>
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={proficiencyData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {proficiencyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-zinc-900">80%</span>
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Proficient</span>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {proficiencyData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-zinc-500">{item.name}</span>
                  </div>
                  <span className="text-xs font-bold text-zinc-900">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SuccessMetrics />
          <HCROICalculator />
        </div>
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {isReportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-zinc-100 rounded-xl">
                      <FileText className="w-6 h-6 text-zinc-900" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{reportData.quarter} Behavioral Report</h2>
                      <p className="text-xs text-zinc-500">Aggregate Workforce Insights</p>
                    </div>
                  </div>
                  <button onClick={() => setIsReportModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-full">
                    <X className="w-5 h-5 text-zinc-400" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-50 rounded-2xl">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Top Behavioral Shift</p>
                      <p className="text-sm font-bold text-zinc-900">{reportData.topBehavioralShift}</p>
                      <p className="text-xs text-emerald-600 font-medium mt-1">{reportData.shiftValue}</p>
                    </div>
                    <div className="p-4 bg-zinc-50 rounded-2xl">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Time-to-Adoption</p>
                      <p className="text-sm font-bold text-zinc-900">{reportData.timeToAdoption}</p>
                      <p className="text-xs text-emerald-600 font-medium mt-1">{reportData.adoptionStatus}</p>
                    </div>
                  </div>

                  <div className="p-6 border border-zinc-100 rounded-2xl">
                    <h3 className="text-sm font-bold mb-4">Workforce Proficiency Distribution</h3>
                    <div className="space-y-4">
                      {reportData.proficiencyDistribution.map((level) => (
                        <div key={level.label}>
                          <div className="flex justify-between text-[10px] font-bold mb-1">
                            <span>{level.label}</span>
                            <span>{level.value}%</span>
                          </div>
                          <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                            <div className={`${level.color} h-full`} style={{ width: `${level.value}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button className="flex-1 py-3 bg-zinc-900 text-white text-sm font-bold rounded-xl hover:bg-zinc-800 transition-all flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                  <button className="flex-1 py-3 bg-zinc-100 text-zinc-900 text-sm font-bold rounded-xl hover:bg-zinc-200 transition-all">
                    Share with Stakeholders
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const X = ({ className, ...props }: any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);



