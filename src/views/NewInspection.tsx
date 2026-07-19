import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BRANCHES, DEFAULT_SECTIONS, USERS } from '../data';
import { Inspection, InspectionStatus, InspectionSection } from '../types';
import { calculateScore, getScoreRating } from '../utils';
import { format } from 'date-fns';
import { CheckCircle2, ChevronRight, Save, X, Search, Building2, Lock, ChevronDown, User as UserIcon, Upload, ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// UUID generation
const generateId = () => `insp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Custom Searchable Dropdown Component
function SearchableDropdown({ 
  options, value, onChange, placeholder, icon: Icon, disabled 
}: { 
  options: { id: string, label: string }[], 
  value: string, 
  onChange: (val: string) => void, 
  placeholder: string,
  icon: any,
  disabled?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const filtered = useMemo(() => {
    return options.filter(o => o.label.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [options, searchTerm]);

  const selected = options.find(o => o.id === value);

  return (
    <div className="relative">
      <button
        disabled={disabled}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-4 text-sm text-white focus:outline-none transition-colors flex items-center justify-between ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-white/30'}`}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-4 h-4 text-zinc-500" />
          <span className={selected ? 'text-white' : 'text-zinc-500'}>
            {selected ? selected.label : placeholder}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-[#111111] border border-white/10 rounded-xl overflow-hidden shadow-2xl"
          >
            <div className="p-2 border-b border-white/5">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-white/30 transition-colors"
                />
              </div>
            </div>
            <div className="max-h-60 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="p-3 text-sm text-zinc-500 text-center">No results found</div>
              ) : (
                filtered.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChange(opt.id);
                      setIsOpen(false);
                      setSearchTerm('');
                    }}
                    className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                      value === opt.id ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function NewInspection() {
  const { currentUser, addInspection, updateInspection } = useStore();
  const navigate = useNavigate();
  const sectionTopRef = React.useRef<HTMLDivElement>(null);
  
  // Initialization State
  const [isInitialized, setIsInitialized] = useState(false);
  const [initId, setInitId] = useState('');
  const [initDate, setInitDate] = useState('');
  const [initTime, setInitTime] = useState('');
  const [initDevice, setInitDevice] = useState('Fetching...');
  
  // Form Selections
  const [selectedInspectorId, setSelectedInspectorId] = useState(currentUser?.id || '');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  
  // Derived
  const selectedBranch = BRANCHES.find(b => b.id === selectedBranchId);
  const selectedInspector = USERS.find(u => u.id === selectedInspectorId);

  // Inspection Data State
  const [sections, setSections] = useState<InspectionSection[]>(JSON.parse(JSON.stringify(DEFAULT_SECTIONS)));
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);

  useEffect(() => {
    if (!['Inspector', 'CEO', 'Head of Operations', 'Customer Relations Manager'].includes(currentUser?.role || '')) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  // On Mount, setup system metadata
  useEffect(() => {
    if (!isInitialized) {
      setInitId(generateId());
      const now = new Date();
      setInitDate(format(now, 'yyyy-MM-dd'));
      setInitTime(format(now, 'HH:mm:ss'));
      
      // Mock telemetry capture
      const getTelemetry = async () => {
        const device = navigator.userAgent.split(') ')[0].split('(')[1] || 'Unknown Device';
        let geo = 'Locating...';
        try {
          // Add a small delay to simulate async telemetry lock
          await new Promise(r => setTimeout(r, 600));
          geo = `LAT: ${(Math.random() * 90).toFixed(4)}, LNG: ${(Math.random() * 180).toFixed(4)}`;
        } catch(e) {}
        setInitDevice(`${device} | ${geo}`);
      };
      getTelemetry();
    }
  }, [isInitialized]);

  useEffect(() => {
    if (isInitialized && sectionTopRef.current) {
      const y = sectionTopRef.current.getBoundingClientRect().top + window.scrollY - 150;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, [activeSectionIdx, isInitialized]);

  const handleRatingChange = (sectionId: string, itemId: string, value: number) => {
    setSections(prev => prev.map(s => {
      if (s.id !== sectionId) return s;
      return {
        ...s,
        items: s.items.map(i => i.id === itemId ? { ...i, rating: value } : i)
      };
    }));
  };

  const handleCommentChange = (sectionId: string, itemId: string, comment: string) => {
    setSections(prev => prev.map(s => {
      if (s.id !== sectionId) return s;
      return {
        ...s,
        items: s.items.map(i => i.id === itemId ? { ...i, comment } : i)
      };
    }));
  };

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleContinue = async () => {
    if (!selectedBranch || !selectedInspector) return;
    
    setIsSaving(true);
    setSaveError(null);

    // Atomicity: Create the record in DB immediately upon passing initialization
    const score = calculateScore(sections);
    const newInspection: Inspection = {
      id: initId,
      date: initDate,
      time: initTime,
      inspectorId: selectedInspector.id,
      inspectorName: selectedInspector.name,
      branchId: selectedBranch.id,
      branchName: selectedBranch.name,
      supervisorName: selectedBranch.supervisorName,
      status: 'Draft',
      sections,
      deviceTelemetry: initDevice,
      overallScore: score,
      ratingText: getScoreRating(score).text
    };

    try {
      await addInspection(newInspection);
      setIsInitialized(true);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save inspection draft. Check your connection.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (status: InspectionStatus) => {
    if (!selectedBranch || !selectedInspector) return;

    setIsSaving(true);
    setSaveError(null);

    const score = calculateScore(sections);
    const ratingText = getScoreRating(score).text;

    const updatedInspection: Inspection = {
      id: initId,
      date: initDate,
      time: initTime,
      inspectorId: selectedInspector.id,
      inspectorName: selectedInspector.name,
      branchId: selectedBranch.id,
      branchName: selectedBranch.name,
      supervisorName: selectedBranch.supervisorName,
      status,
      sections,
      deviceTelemetry: initDevice,
      overallScore: score,
      ratingText
    };

    try {
      await updateInspection(updatedInspection);
      setSaveSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save inspection. Check your connection.');
      setIsSaving(false);
    }
  };

  if (!isInitialized) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0a0a0a] border border-white/10 rounded-[24px] p-8 md:p-12 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-zinc-800 via-white to-zinc-800 opacity-20"></div>

          <div className="mb-10 text-center">
            <h1 className="text-3xl md:text-4xl font-light tracking-tighter mb-3">Create New Inspection</h1>
            <p className="text-zinc-400 text-sm">Select the inspector and the branch before starting the inspection.</p>
          </div>

          <div className="space-y-8">
            <div className="space-y-6">
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-3 pl-1">Inspector</label>
                <SearchableDropdown 
                  options={USERS.map(u => ({ id: u.id, label: `${u.name} (${u.role})` }))}
                  value={selectedInspectorId}
                  onChange={setSelectedInspectorId}
                  placeholder="Select Inspector..."
                  icon={UserIcon}
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-3 pl-1">Branch</label>
                <SearchableDropdown 
                  options={BRANCHES.map(b => ({ id: b.id, label: b.name }))}
                  value={selectedBranchId}
                  onChange={setSelectedBranchId}
                  placeholder="Select Branch..."
                  icon={Building2}
                />
              </div>

              <AnimatePresence>
                {selectedBranch && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pt-2 overflow-hidden"
                  >
                    <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-3 pl-1">Assigned Supervisor</label>
                    <div className="w-full bg-black/50 border border-white/5 rounded-xl px-4 py-4 text-sm text-zinc-400 flex items-center gap-3">
                      <Lock className="w-4 h-4 text-zinc-600" />
                      <span>{selectedBranch.supervisorName}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="bg-[#111111] rounded-xl p-5 border border-white/5 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">Inspection ID</span>
                <span className="font-mono text-zinc-300">{initId.split('_')[1]}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">Timestamp</span>
                <span className="font-mono text-zinc-300">{initDate} {initTime}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">Initial Status</span>
                <span className="uppercase tracking-widest text-[10px] bg-white/10 px-2 py-1 rounded text-white font-medium">Draft</span>
              </div>
            </div>

            {saveError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm mb-4">
                {saveError}
              </div>
            )}
            
            <button
              onClick={handleContinue}
              disabled={!selectedInspectorId || !selectedBranchId || isSaving}
              className="w-full py-5 bg-white text-black text-xs uppercase tracking-[0.2em] font-bold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-4 flex items-center justify-center gap-2"
            >
              {isSaving ? 'Initializing...' : 'Continue Inspection'}
              {!isSaving && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentSection = sections[activeSectionIdx];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto pb-24"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mb-2 block">Active Inspection</span>
          <h1 className="text-4xl font-light tracking-tighter">Inspection Form</h1>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => navigate('/')}
            className="p-4 bg-[#111111] border border-white/5 text-white rounded-[20px] hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Sticky Professional Summary Card */}
      <div className="sticky top-4 z-40 bg-[#0a0a0a]/90 backdrop-blur-xl border border-white/10 rounded-[20px] p-6 mb-8 shadow-2xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-1">Inspector</span>
            <span className="text-sm font-medium text-white">{selectedInspector?.name}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-1">Branch</span>
            <span className="text-sm font-medium text-white">{selectedBranch?.name}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-1">Supervisor</span>
            <span className="text-sm font-medium text-white">{selectedBranch?.supervisorName}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 block mb-1">Inspection ID</span>
            <span className="text-xs font-mono text-zinc-400">{initId.split('_')[1]}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="w-1/3 hidden md:block">
          <div className="bg-[#111111] border border-white/5 rounded-[20px] p-4 sticky top-40 space-y-2">
            {sections.map((s, idx) => {
              const isComplete = s.items.every(i => i.rating !== undefined);
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSectionIdx(idx)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl text-left transition-colors text-sm ${
                    idx === activeSectionIdx 
                      ? 'bg-white text-black font-medium' 
                      : 'hover:bg-white/5 text-zinc-400'
                  }`}
                >
                  <span className="truncate pr-2">{s.title}</span>
                  {isComplete && <CheckCircle2 className={`w-4 h-4 ${idx === activeSectionIdx ? 'text-black' : 'text-zinc-600'}`} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full md:w-2/3 space-y-6" ref={sectionTopRef}>
          <div className="bg-[#111111] border border-white/5 rounded-[20px] p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-8 pb-4 border-b border-white/5 gap-4">
              <h2 className="text-2xl font-light tracking-tight">{currentSection.title}</h2>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  id={`image-upload-${currentSection.id}`}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setSections(prev => prev.map(s => s.id === currentSection.id ? { ...s, imageUrl: reader.result as string } : s));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <label 
                  htmlFor={`image-upload-${currentSection.id}`}
                  className="cursor-pointer flex items-center justify-center gap-2 px-4 py-2 bg-[#222222] border border-white/10 rounded-lg hover:bg-white/10 transition-colors text-xs text-white uppercase tracking-widest shrink-0"
                >
                  <Upload className="w-3 h-3" />
                  {currentSection.imageUrl ? 'Change Image' : 'Upload Image'}
                </label>
              </div>
            </div>

            {currentSection.imageUrl && (
              <div className="mb-8 relative rounded-xl overflow-hidden border border-white/10 group bg-black max-w-sm">
                <img src={currentSection.imageUrl} alt={`${currentSection.title} photo`} className="w-full h-48 object-cover opacity-90" />
                <button 
                  onClick={() => setSections(prev => prev.map(s => s.id === currentSection.id ? { ...s, imageUrl: undefined } : s))}
                  className="absolute top-2 right-2 p-2 bg-black/70 hover:bg-red-500/80 text-white rounded-full transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            
            <div className="space-y-10">
              {currentSection.items.map(item => (
                <div key={item.id} className="pb-8 last:pb-0 border-b border-white/5 last:border-0">
                  <h3 className="text-lg font-medium mb-6">{item.name}</h3>
                  <div className="flex gap-2 md:gap-3 mb-6">
                    {[1, 2, 3, 4, 5].map(val => (
                      <button
                        key={val}
                        onClick={() => handleRatingChange(currentSection.id, item.id, val)}
                        className={`w-12 h-12 md:w-14 md:h-14 rounded-full text-lg font-medium transition-all font-mono shrink-0 ${
                          item.rating === val 
                            ? 'bg-white text-black scale-110 shadow-[0_0_20px_rgba(255,255,255,0.2)]' 
                            : 'bg-black border border-white/10 text-zinc-500 hover:bg-white/10 hover:border-white/30'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                  <textarea 
                    placeholder="Add comment or corrective action..."
                    value={item.comment || ''}
                    onChange={(e) => handleCommentChange(currentSection.id, item.id, e.target.value)}
                    className="w-full h-24 bg-black border border-white/10 rounded-xl px-4 py-4 text-sm text-white focus:outline-none focus:border-white transition-colors resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {saveError && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm">
              {saveError}
            </div>
          )}
          
          {saveSuccess && (
            <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 text-green-500 rounded-xl text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Inspection saved successfully!
            </div>
          )}

          <div className="flex justify-between mt-8">
            <button
              disabled={isSaving}
              onClick={() => handleSubmit('Draft')}
              className="flex items-center gap-2 px-6 py-4 bg-[#111111] border border-white/5 rounded-[20px] hover:bg-white/10 transition-colors text-zinc-400 text-xs uppercase tracking-[0.2em] font-bold disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Save Draft
            </button>
            <button
              disabled={isSaving}
              onClick={() => {
                if (activeSectionIdx < sections.length - 1) {
                  setActiveSectionIdx(prev => prev + 1);
                } else {
                  handleSubmit('Completed');
                }
              }}
              className="flex items-center gap-2 px-8 py-4 bg-white text-black text-xs uppercase tracking-[0.2em] font-bold rounded-[20px] hover:bg-zinc-200 transition-colors disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : activeSectionIdx < sections.length - 1 ? (
                <>Next Section <ChevronRight className="w-4 h-4" /></>
              ) : (
                'Submit Final Report'
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
