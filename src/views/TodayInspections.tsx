import React from 'react';
import { useStore } from '../store';
import { format } from 'date-fns';
import { getScoreRating } from '../utils';
import { FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TodayInspections() {
  const { currentUser, inspections } = useStore();
  const navigate = useNavigate();
  const today = format(new Date(), 'yyyy-MM-dd');

  let filtered = inspections.filter(i => i.date === today);

  if (currentUser?.role === 'Branch Supervisor') {
    filtered = filtered.filter(i => i.branchId === currentUser.branchId);
  } else if (currentUser?.role === 'Inspector') {
    filtered = filtered.filter(i => i.inspectorId === currentUser.id);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mb-2 block">Today's Activity</span>
        <h1 className="text-4xl font-light tracking-tighter">Inspections</h1>
        <p className="text-zinc-500 text-sm mt-1">{format(new Date(), 'EEEE, d MMM yyyy')}</p>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-[20px] p-12 flex flex-col items-center justify-center text-center">
            <FileText className="w-12 h-12 text-zinc-600 mb-4" />
            <h3 className="text-lg font-light text-white mb-2">No inspections today</h3>
            <p className="text-zinc-500 text-sm">Check back later or start a new inspection.</p>
          </div>
        ) : (
          filtered.map(inspection => {
            const rating = getScoreRating(inspection.overallScore || 0);
            return (
              <div 
                key={inspection.id} 
                onClick={() => navigate(`/history?id=${inspection.id}`)}
                className="bg-[#111111] border border-white/5 rounded-[20px] p-6 flex flex-col md:flex-row items-center justify-between hover:bg-white/5 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-6 mb-4 md:mb-0 w-full md:w-auto">
                  <div className={`w-14 h-14 shrink-0 rounded-full border border-white/10 flex items-center justify-center bg-black ${rating.color}`}>
                    <span className="font-mono text-lg">{inspection.overallScore}%</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-medium">{inspection.branchName}</h3>
                    <div className="flex gap-4 mt-1 text-xs text-zinc-500">
                      <span className="font-mono">{inspection.time}</span>
                      <span>•</span>
                      <span>Inspector: {inspection.inspectorName}</span>
                      <span>•</span>
                      <span>Supervisor: {inspection.supervisorName}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-right">
                    <div className={`text-[10px] uppercase tracking-widest ${rating.color}`}>
                      {rating.text}
                    </div>
                    <p className="text-[10px] text-zinc-600 mt-2 uppercase tracking-widest">{inspection.status}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
