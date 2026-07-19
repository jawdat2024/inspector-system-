import React from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '../store';
import { LogOut } from 'lucide-react';
import { cn } from '../utils';

export default function Header() {
  const { currentUser, setCurrentUser } = useStore();

  const leftNavItems = [
    { name: 'Dashboard', path: '/' },
    { name: 'Today', path: '/today' },
    { name: 'History', path: '/history' },
    { name: 'Branches', path: '/branches' },
  ];

  const rightNavItems = [
    { name: 'Analytics', path: '/analytics' },
  ];

  return (
    <header className="h-20 border-b border-white/10 flex items-center px-10 relative bg-black/80 backdrop-blur-lg z-50">
      <nav className="flex-1 flex gap-6 text-[11px] uppercase tracking-[0.2em] font-medium text-zinc-400">
        {leftNavItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "hover:text-white transition-colors pb-1",
              isActive ? "text-white border-b border-white" : ""
            )}
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
        <img src="/logo.png" alt="Cartel Coffee Roasters" className="h-8 object-contain mix-blend-screen invert opacity-90" />
      </div>

      <nav className="flex-1 flex justify-end gap-6 text-[11px] uppercase tracking-[0.2em] font-medium text-zinc-400 items-center">
        {rightNavItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "hover:text-white transition-colors pb-1",
              isActive ? "text-white border-b border-white" : ""
            )}
          >
            {item.name}
          </NavLink>
        ))}
        <div className="flex items-center gap-3 ml-4">
          <div className="text-right">
            <div className="text-[11px] font-medium text-white">{currentUser?.name}</div>
            <div className="text-[9px] text-zinc-500 uppercase tracking-widest">{currentUser?.role}</div>
          </div>
          <button 
            onClick={() => setCurrentUser(null)}
            className="w-8 h-8 rounded-full border border-white/20 bg-zinc-900 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-3 h-3 text-zinc-400" />
          </button>
        </div>
      </nav>
    </header>
  );
}
