import React from 'react';
import { useStore } from '../store';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { BRANCHES } from '../data';

export default function Analytics() {
  const { inspections } = useStore();

  const branchScores = BRANCHES.map(branch => {
    const branchInspections = inspections.filter(i => i.branchId === branch.id && i.overallScore !== undefined);
    const avgScore = branchInspections.length > 0
      ? Math.round(branchInspections.reduce((sum, i) => sum + (i.overallScore || 0), 0) / branchInspections.length)
      : 0;
    return {
      name: branch.name,
      score: avgScore,
      inspections: branchInspections.length
    };
  }).filter(b => b.inspections > 0).sort((a, b) => b.score - a.score);

  const bestBranch = branchScores.length > 0 ? branchScores[0] : null;
  const lowestBranch = branchScores.length > 0 ? branchScores[branchScores.length - 1] : null;

  // Mock trend data
  const trendData = [
    { month: 'Jan', score: 82 },
    { month: 'Feb', score: 85 },
    { month: 'Mar', score: 84 },
    { month: 'Apr', score: 88 },
    { month: 'May', score: 91 },
    { month: 'Jun', score: branchScores.length > 0 ? Math.round(branchScores.reduce((s, b) => s + b.score, 0) / branchScores.length) : 92 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mb-2 block">System Metrics</span>
        <h1 className="text-4xl font-light tracking-tighter">Analytics & Performance</h1>
        <p className="text-zinc-500 text-sm mt-1">Executive overview of branch performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8 flex flex-col justify-between h-40">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">Network Average</span>
          <p className="text-4xl font-light tracking-tighter">
            {branchScores.length > 0 
              ? Math.round(branchScores.reduce((sum, b) => sum + b.score, 0) / branchScores.length) 
              : 0}<span className="text-xl text-zinc-500">%</span>
          </p>
        </div>
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8 flex flex-col justify-between h-40">
          <span className="text-[10px] uppercase tracking-widest text-green-500/80">Top Performing</span>
          <div>
            <p className="text-2xl font-light tracking-tight">{bestBranch?.name || 'N/A'}</p>
            <p className="text-sm font-mono text-zinc-400 mt-1">{bestBranch?.score}% Avg</p>
          </div>
        </div>
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8 flex flex-col justify-between h-40">
          <span className="text-[10px] uppercase tracking-widest text-orange-500/80">Needs Attention</span>
          <div>
            <p className="text-2xl font-light tracking-tight">{lowestBranch?.name || 'N/A'}</p>
            <p className="text-sm font-mono text-zinc-400 mt-1">{lowestBranch?.score}% Avg</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8">
          <h2 className="text-sm uppercase tracking-widest text-zinc-500 mb-8">Branch Leaderboard</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchScores} layout="vertical" margin={{ top: 0, right: 0, left: 40, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} stroke="#cfcfcf" tick={{fill: '#71717a', fontSize: 10}} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#cfcfcf" tick={{fill: '#a1a1aa', fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#000000', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="score" fill="#ffffff" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#111111] border border-white/5 rounded-[20px] p-8">
          <h2 className="text-sm uppercase tracking-widest text-zinc-500 mb-8">Performance Trend (YTD)</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#cfcfcf" tick={{fill: '#71717a', fontSize: 10}} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} stroke="#cfcfcf" tick={{fill: '#71717a', fontSize: 10}} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#000000', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="score" stroke="#ffffff" strokeWidth={2} dot={{ fill: '#000000', stroke: '#ffffff', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
