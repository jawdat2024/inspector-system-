import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { getScoreRating } from '../utils';
import { Search, Filter, FileText, ChevronDown } from 'lucide-react';

export default function History() {
  const { inspections, currentUser, isLoadingInspections } = useStore();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterScore, setFilterScore] = useState('All');

  let filtered = [...inspections].sort((a, b) => 
    new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime()
  );

  if (currentUser?.role === 'Branch Supervisor') {
    filtered = filtered.filter(i => i.branchId === currentUser.branchId);
  }

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(i => 
      i.branchName.toLowerCase().includes(term) ||
      i.inspectorName.toLowerCase().includes(term) ||
      i.supervisorName.toLowerCase().includes(term) ||
      i.id.toLowerCase().includes(term)
    );
  }

  if (filterStatus !== 'All') {
    filtered = filtered.filter(i => i.status === filterStatus);
  }

  if (filterScore !== 'All') {
    if (filterScore === 'Excellent') filtered = filtered.filter(i => (i.overallScore || 0) >= 90);
    else if (filterScore === 'Good') filtered = filtered.filter(i => (i.overallScore || 0) >= 80 && (i.overallScore || 0) < 90);
    else if (filterScore === 'Needs Improvement') filtered = filtered.filter(i => (i.overallScore || 0) < 80);
  }

  if (isLoadingInspections) {
    return (
      <div className="flex flex-col gap-8 h-full max-w-7xl mx-auto w-full items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
        <div className="text-zinc-500 text-xs uppercase tracking-widest mt-4">Loading History...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mb-2 block">System Logs</span>
          <h1 className="text-4xl font-light tracking-tighter">Inspection History</h1>
          <p className="text-zinc-500 text-sm mt-1">View and filter past inspections.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search ID, Branch, People..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-[#111111] border border-white/5 rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-white transition-colors w-64 text-sm"
            />
          </div>
          
          <div className="relative">
            <select 
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="appearance-none bg-[#111111] border border-white/5 rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:border-white transition-colors text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Draft">Draft</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              value={filterScore}
              onChange={e => setFilterScore(e.target.value)}
              className="appearance-none bg-[#111111] border border-white/5 rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:border-white transition-colors text-sm"
            >
              <option value="All">All Scores</option>
              <option value="Excellent">Excellent (90-100%)</option>
              <option value="Good">Good (80-89%)</option>
              <option value="Needs Improvement">Needs Improvement (&lt;80%)</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="bg-[#111111] border border-white/5 rounded-[20px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-black/20">
                <th className="p-6 font-medium text-zinc-500 uppercase tracking-widest text-[10px]">Date</th>
                <th className="p-6 font-medium text-zinc-500 uppercase tracking-widest text-[10px]">Branch</th>
                <th className="p-6 font-medium text-zinc-500 uppercase tracking-widest text-[10px]">Inspector</th>
                <th className="p-6 font-medium text-zinc-500 uppercase tracking-widest text-[10px]">Score</th>
                <th className="p-6 font-medium text-zinc-500 uppercase tracking-widest text-[10px]">Status</th>
                <th className="p-6 font-medium text-zinc-500 uppercase tracking-widest text-[10px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-zinc-500 text-sm">
                    No inspections found.
                  </td>
                </tr>
              ) : (
                filtered.map(inspection => {
                  const rating = getScoreRating(inspection.overallScore || 0);
                  return (
                    <tr key={inspection.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer" onClick={() => navigate(`/report/${inspection.id}`)}>
                      <td className="p-6">
                        <div className="font-medium text-white text-sm">{inspection.date}</div>
                        <div className="text-[10px] text-zinc-500 font-mono mt-1">{inspection.time}</div>
                      </td>
                      <td className="p-6">
                        <div className="font-medium text-white text-sm">{inspection.branchName}</div>
                        <div className="text-[10px] text-zinc-500 mt-1">Sup: {inspection.supervisorName}</div>
                      </td>
                      <td className="p-6 text-zinc-400 text-sm">{inspection.inspectorName}</td>
                      <td className="p-6">
                        <div className="flex items-center gap-2">
                          <span className={`font-mono ${rating.color}`}>{inspection.overallScore}%</span>
                          <span className={`text-[9px] uppercase tracking-widest ${rating.color}`}>({rating.text})</span>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 border border-white/10 px-3 py-1 rounded-full">
                          {inspection.status}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        <button 
                          className="p-2 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white inline-flex items-center"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
