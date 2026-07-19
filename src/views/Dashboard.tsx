import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { getScoreRating } from '../utils';
import { format } from 'date-fns';
import { BRANCHES } from '../data';
import { ChevronDown } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser, inspections, clearHistory, isLoadingInspections } = useStore();

  const [filterBranch, setFilterBranch] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const canCreateInspection = ['Inspector', 'CEO', 'Head of Operations', 'Customer Relations Manager'].includes(currentUser?.role || '');

  let filteredInspections = inspections;
  if (currentUser?.role === 'Branch Supervisor') {
    filteredInspections = filteredInspections.filter(i => i.branchId === currentUser.branchId);
  } else if (filterBranch !== 'All') {
    filteredInspections = filteredInspections.filter(i => i.branchId === filterBranch);
  }

  if (filterStatus !== 'All') {
    filteredInspections = filteredInspections.filter(i => i.status === filterStatus);
  }

  const recentInspections = [...filteredInspections].sort((a, b) => 
    new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime()
  ).slice(0, 5);

  const avgScore = filteredInspections.length > 0 
    ? (filteredInspections.reduce((sum, i) => sum + (i.overallScore || 0), 0) / filteredInspections.length).toFixed(1)
    : "0.0";

  if (isLoadingInspections) {
    return (
      <div className="flex flex-col gap-8 h-full max-w-7xl mx-auto w-full items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
        <div className="text-zinc-500 text-xs uppercase tracking-widest mt-4">Syncing with Firestore...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 h-full max-w-7xl mx-auto w-full">
      {/* Dashboard Global Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-end print:hidden">
        <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mr-2">Dashboard Filters:</span>
        {currentUser?.role !== 'Branch Supervisor' && (
          <div className="relative">
            <select 
              value={filterBranch}
              onChange={e => setFilterBranch(e.target.value)}
              className="appearance-none bg-[#111111] border border-white/5 rounded-xl pl-4 pr-10 py-2 text-white focus:outline-none focus:border-white transition-colors text-xs"
            >
              <option value="All">All Branches</option>
              {BRANCHES.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>
        )}
        <div className="relative">
          <select 
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="appearance-none bg-[#111111] border border-white/5 rounded-xl pl-4 pr-10 py-2 text-white focus:outline-none focus:border-white transition-colors text-xs"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Draft">Draft</option>
          </select>
          <ChevronDown className="w-3 h-3 absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Operations Overview */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mb-2">Real-time Performance</span>
            <h2 className="text-5xl font-light tracking-tighter">{avgScore}<span className="text-xl">%</span></h2>
            <p className="text-zinc-500 text-sm mt-1">Overall Network Quality Score</p>
          </div>

          <div className="flex flex-col gap-4">
            {recentInspections.slice(0, 4).map(i => (
              <div key={i.id} className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-xs text-zinc-400">{i.branchName} ({i.supervisorName})</span>
                <span className="text-xs font-mono">{i.overallScore}%</span>
              </div>
            ))}
          </div>

          {canCreateInspection && (
            <button 
              onClick={() => navigate('/inspection/new')}
              className="mt-auto bg-white text-black py-5 rounded-[20px] text-xs uppercase tracking-[0.2em] font-bold hover:bg-zinc-200 transition-colors w-full"
            >
              Start New Inspection
            </button>
          )}
        </div>

        {/* Right Column: Dashboard Visualization */}
        <div className="col-span-1 lg:col-span-8 flex flex-col gap-6">
          {/* Top Bento Row */}
          <div className="grid grid-cols-3 gap-6 h-40">
            <div className="bg-[#111111] border border-white/5 rounded-[20px] p-6 flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">Total Inspections</span>
              <div className="text-2xl">{filteredInspections.length}</div>
              <div className="w-full bg-white/10 h-0.5 mt-2"><div className="bg-white h-full" style={{ width: '100%' }}></div></div>
            </div>
            <div className="bg-[#111111] border border-white/5 rounded-[20px] p-6 flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">Action Required</span>
              <div className="text-2xl text-orange-400">{filteredInspections.filter(i => (i.overallScore || 0) < 80).length}</div>
              <div className="w-full bg-white/10 h-0.5 mt-2"><div className="bg-orange-400 h-full" style={{ width: '20%' }}></div></div>
            </div>
            <div className="bg-[#111111] border border-white/5 rounded-[20px] p-6 flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">System Status</span>
              <div className="text-2xl text-zinc-300">Optimal</div>
              <div className="w-full bg-white/10 h-0.5 mt-2"><div className="bg-white h-full w-full"></div></div>
            </div>
          </div>

          {/* Main Activity Feed */}
          <div className="flex-1 bg-[#111111] border border-white/5 rounded-[20px] p-8 flex flex-col min-h-[400px]">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-sm uppercase tracking-widest">Recent Inspections</h3>
              <span className="text-[10px] text-zinc-500">{format(new Date(), 'd MMM yyyy')}</span>
            </div>
            
            <div className="space-y-6">
              {recentInspections.length === 0 ? (
                <p className="text-zinc-500 text-sm">No inspections found.</p>
              ) : (
                recentInspections.map(inspection => {
                  const rating = getScoreRating(inspection.overallScore || 0);
                  return (
                    <div key={inspection.id} onClick={() => navigate(`/history?id=${inspection.id}`)} className="flex items-center gap-6 group cursor-pointer hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors">
                      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-[10px] text-zinc-500 shrink-0">
                        {inspection.time}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{inspection.branchName} Branch</div>
                        <div className="text-xs text-zinc-500">Inspector: {inspection.inspectorName} • Supervisor: {inspection.supervisorName}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-mono">{inspection.overallScore}%</div>
                        <div className={`text-[9px] uppercase ${rating.color}`}>{rating.text}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-auto pt-6 border-t border-white/5 flex justify-between items-center text-[10px] uppercase tracking-widest text-zinc-600">
              <div className="flex gap-4 items-center">
                <span>System Status: Optimal</span>
                <button onClick={() => clearHistory()} className="text-white border-b border-white/30 hover:border-red-500 hover:text-red-500 transition-colors">Clear History</button>
              </div>
              <div className="flex gap-4">
                <button onClick={() => navigate('/history')} className="text-white border-b border-white/30 hover:border-white transition-colors">View Complete History</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
