import React, { useState } from 'react';
import { useAppStore } from '../stores/appStore';
import { ShieldAlert, Terminal, Lock, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Login() {
  const { setAuthenticated } = useAppStore();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('cyberintel');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setError('');
    
    // Simulate network delay for effect
    setTimeout(() => {
      if (username === 'admin' && password === 'cyberintel') {
        setAuthenticated(true);
      } else {
        setError('ERR_ACCESS_DENIED: Invalid credentials');
        setIsAuthenticating(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#050810] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,212,170,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,212,170,0.03)_1px,transparent_1px)] bg-[size:30px_30px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="cyber-card bg-[#0a0f1a]/80 backdrop-blur-xl border border-brand-cyan/20 p-8 shadow-[0_0_50px_rgba(0,212,170,0.1)] relative">
          
          {/* Header */}
          <div className="flex flex-col items-center justify-center mb-10 text-center">
            <div className="w-16 h-16 bg-brand-cyan/10 rounded flex items-center justify-center mb-4 border border-brand-cyan/20">
              <ShieldAlert className="w-8 h-8 text-brand-cyan" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white leading-none">CYBER<span className="text-brand-cyan">INTEL</span></h1>
            <p className="text-[10px] text-slate-500 font-mono font-bold tracking-[0.3em] mt-2 uppercase">Advanced Tactical Core</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded flex items-center gap-2">
                <Terminal className="w-4 h-4 text-red-500" />
                <span className="text-xs font-mono text-red-400">{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Terminal className="w-3 h-3" /> Operator ID
                </label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#111827] border border-slate-700 focus:border-brand-cyan/50 rounded px-4 py-3 text-sm font-mono text-white focus:outline-none transition-all placeholder:text-slate-600"
                  placeholder="Enter ID"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Lock className="w-3 h-3" /> Access Token
                </label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111827] border border-slate-700 focus:border-brand-cyan/50 rounded px-4 py-3 text-sm font-mono text-white focus:outline-none transition-all placeholder:text-slate-600"
                  placeholder="Enter Token"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3.5 bg-brand-cyan text-brand-bg rounded font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#00e6b8] transition-colors disabled:opacity-70 disabled:cursor-not-allowed group relative overflow-hidden"
            >
              <div className={cn("absolute inset-0 bg-white/20 translate-y-full transition-transform", !isAuthenticating && "group-hover:translate-y-0")} />
              <span className="relative z-10 flex items-center gap-2">
                {isAuthenticating ? "AUTHENTICATING..." : "INITIATE_HANDSHAKE"}
                {!isAuthenticating && <ChevronRight className="w-4 h-4" />}
              </span>
            </button>
          </form>

          {/* Demo Credentials Helper */}
          <div className="mt-8 pt-6 border-t border-slate-800/50 text-center">
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-2">Demo Credentials (Pre-filled)</p>
            <div className="flex justify-center gap-4 text-[10px] font-mono text-slate-400">
              <span className="bg-[#111827] px-2 py-1 rounded">ID: admin</span>
              <span className="bg-[#111827] px-2 py-1 rounded">TOKEN: cyberintel</span>
            </div>
          </div>

          {/* Decorative Corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-brand-cyan/50" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-brand-cyan/50" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-brand-cyan/50" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-brand-cyan/50" />
        </div>
      </motion.div>
    </div>
  );
}
