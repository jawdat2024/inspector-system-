import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { USERS } from '../data';

export default function Login() {
  const { setCurrentUser } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const from = location.state?.from || '/';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password === 'Cartel469') {
      const user = USERS.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
      if (user) {
        setCurrentUser(user);
        navigate(from);
        return;
      }
    }
    
    setError('Invalid email or password.');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 text-white font-sans">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-12">
          <img src="/logo.png" alt="Cartel Coffee Roasters" className="h-12 object-contain invert mix-blend-screen opacity-90" />
        </div>

        <form onSubmit={handleLogin} className="bg-[#111111] border border-white/5 rounded-[20px] p-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 block mb-2 text-center">Email Address</label>
              <input 
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-sm text-white focus:outline-none focus:border-white transition-colors"
                required
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 block mb-2 text-center">Password</label>
              <input 
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-sm text-white focus:outline-none focus:border-white transition-colors"
                required
                placeholder="Enter password"
              />
            </div>
            
            {error && (
              <div className="text-red-500 text-xs text-center mt-2 font-medium">
                {error}
              </div>
            )}
          </div>

          <button 
            type="submit"
            className="w-full bg-white text-black py-4 rounded-[20px] text-xs uppercase tracking-[0.2em] font-bold hover:bg-zinc-200 transition-colors mt-8"
          >
            Authenticate
          </button>
        </form>
      </div>
    </div>
  );
}
