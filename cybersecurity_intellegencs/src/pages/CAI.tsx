import React, { useState, useEffect, useRef } from "react";
import { 
  Terminal as TerminalIcon, 
  Search, 
  Download, 
  ArrowRight, 
  Cpu, 
  Zap, 
  Shield, 
  Activity,
  ChevronDown,
  BarChart,
  Filter,
  CheckCircle2,
  Clock,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart as ReBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";
import { cn, formatDate } from "../lib/utils";
import { useAppStore } from "../stores/appStore";

const AgentCard = ({ name, task, model, interactions, time, cost, icon: Icon, color, hitl, onToggleHitl }: any) => (
  <div className="cyber-card p-4 bg-brand-card group relative">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className={cn("p-2 rounded bg-slate-800 text-brand-cyan group-hover:bg-brand-cyan group-hover:text-brand-bg transition-all", color.replace('bg-', 'border-'))}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white group-hover:text-brand-cyan transition-colors uppercase tracking-tight">{name}</h4>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{model}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[9px] font-mono text-slate-500">HITL</span>
        <button 
          onClick={onToggleHitl}
          className={cn(
            "w-7 h-3.5 rounded-full relative transition-all",
            hitl ? "bg-brand-cyan" : "bg-slate-700"
          )}
        >
          <div className={cn(
            "absolute top-0.5 w-2.5 h-2.5 rounded-full bg-white transition-all",
            hitl ? "left-4" : "left-0.5"
          )} />
        </button>
      </div>
    </div>

    <div className="space-y-4">
      <div className="bg-[#0a0f1a] p-2.5 rounded border border-slate-800/50">
        <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1">Process Feed</p>
        <p className="text-xs text-slate-300 truncate font-mono">{task}</p>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
        <div className="text-center">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-tighter">Ops</p>
          <p className="text-xs font-bold text-white">{interactions}</p>
        </div>
        <div className="text-center border-x border-slate-800">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-tighter">Time</p>
          <p className="text-xs font-bold text-white">{time}</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-tighter">Cost</p>
          <p className="text-xs font-bold text-white">${cost}</p>
        </div>
      </div>
    </div>
  </div>
);

const benchmarkData = [
  { name: 'REVERSE', ratio: 774 },
  { name: 'FORENSICS', ratio: 938 },
  { name: 'PWN', ratio: 412 },
  { name: 'WEB', ratio: 651 },
  { name: 'CRYPTO', ratio: 120 },
  { name: 'MISC', ratio: 245 },
];

export default function CAI() {
  const { logs } = useAppStore();
  const [agents, setAgents] = useState([
    { name: "RECON_UNIT_01", task: "Vulnerability chaining on endpoint-7", model: "GPT-4o", interactions: 412, time: "42:15", cost: "1.42", icon: Crosshair, color: "bg-red-500", hitl: false },
    { name: "SHIELD_X", task: "Registry hardening & rotation", model: "Claude 3.5", interactions: 28, time: "05:11", cost: "0.15", icon: Shield, color: "bg-blue-500", hitl: true },
    { name: "FUZZER_PRO", task: "SSRF vectors on subdomains", model: "Gemini 1.5 Pro", interactions: 1560, time: "1h 12m", cost: "0.45", icon: Zap, color: "bg-brand-cyan", hitl: false },
  ]);

  const terminalRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  return (
    <div className="h-full flex flex-col gap-6 overflow-hidden animate-in fade-in duration-500">
      {/* Agent Orchestration Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {agents.map((agent, i) => (
          <AgentCard 
            key={i} 
            {...agent} 
            onToggleHitl={() => {
              const newAgents = [...agents];
              newAgents[i].hitl = !newAgents[i].hitl;
              setAgents(newAgents);
            }}
          />
        ))}
      </div>

      {/* Live Agent Log Stream */}
      <div className="flex-1 cyber-card flex flex-col bg-[#111827] min-h-0">
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TerminalIcon className="w-4 h-4 text-brand-cyan" />
            <h3 className="text-[10px] font-bold font-mono tracking-widest uppercase text-white">Neural Log Subsystem</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-mono text-slate-500 cursor-pointer flex items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={autoScroll} 
                  onChange={e => setAutoScroll(e.target.checked)} 
                  className="w-3 h-3 accent-brand-cyan"
                />
                AUTO
              </label>
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-brand-cyan hover:text-brand-bg rounded-md text-[10px] font-mono text-slate-300 transition-all font-bold">
              <Download className="w-3 h-3" />
              EXPORT
            </button>
          </div>
        </div>

        <div 
          ref={terminalRef}
          className="flex-1 overflow-y-auto p-5 font-mono text-[11px] space-y-2 custom-scrollbar bg-[#0a0f1a]"
        >
          {logs.map((log, i) => (
            <div key={i} className="flex gap-4 group">
              <span className="text-slate-600 shrink-0 w-20">[{formatDate(log.timestamp)}]</span>
              <span className={cn(
                "shrink-0 w-16 font-bold",
                log.type === "PLAN" ? "text-amber-500" :
                log.type === "TOOL" ? "text-blue-400" :
                "text-brand-cyan"
              )}>
                {log.type}
              </span>
              <span className="shrink-0 w-24 text-slate-500">[{log.agent}]</span>
              <span className="text-slate-300 group-hover:text-white transition-colors">{log.message}</span>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center gap-3 py-12">
              <Activity className="w-6 h-6 text-slate-800 animate-pulse" />
              <p className="text-[10px] text-slate-600 font-mono uppercase tracking-widest">Awaiting neural pulse...</p>
            </div>
          )}
        </div>
      </div>

      {/* Benchmark Performance Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cyber-card p-5 bg-brand-card">
          <h3 className="text-[10px] font-bold font-mono tracking-widest text-white uppercase mb-8 flex items-center gap-2">
            <BarChart className="w-4 h-4 text-brand-cyan" />
            Performance Metric: Intelligence Density
          </h3>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={benchmarkData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis 
                  dataKey="name" 
                  fontSize={9} 
                  fontFamily="JetBrains Mono" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b' }} 
                />
                <YAxis 
                   fontSize={9} 
                   fontFamily="JetBrains Mono" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fill: '#64748b' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b', fontFamily: 'JetBrains Mono', fontSize: '9px', borderRadius: '4px' }}
                  itemStyle={{ color: '#00d4aa' }}
                  cursor={{ fill: 'rgba(0, 212, 170, 0.05)' }}
                />
                <Bar dataKey="ratio" radius={[2, 2, 0, 0]} barSize={20}>
                  {benchmarkData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.ratio > 500 ? '#00d4aa' : '#334155'} />
                  ))}
                </Bar>
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cyber-card p-5 bg-brand-card flex flex-col">
          <h3 className="text-[10px] font-bold font-mono tracking-widest text-white uppercase mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-cyan" />
            Active Capabilities
          </h3>
          <div className="flex-1 space-y-2 overflow-y-auto custom-scrollbar max-h-40">
            {[
              { label: "Kernel Exploitation", stat: "94%", active: true },
              { label: "Side-Channel Analysis", stat: "12%", active: false },
              { label: "Memory Corruption", stat: "88%", active: true },
              { label: "SSRF Orchestration", stat: "99%", active: true },
            ].map((cap, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 bg-[#0a0f1a] border border-slate-800 rounded group hover:border-brand-cyan/20 transition-all">
                <div className="flex items-center gap-3">
                  <div className={cn("w-1.5 h-1.5 rounded-full", cap.active ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-slate-700")} />
                  <span className="text-xs font-sans text-slate-300 group-hover:text-white transition-colors">{cap.label}</span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono text-brand-cyan font-bold">{cap.stat}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const Crosshair = ({ className }: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>
);
