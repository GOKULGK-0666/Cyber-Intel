import React, { useState } from "react";
import { 
  BarChart, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { 
  Activity, 
  Layers, 
  Calendar, 
  Filter, 
  Search,
  Database,
  History,
  TrendingUp,
  Cpu,
  Trophy
} from "lucide-react";
import { cn } from "../lib/utils";

const heatmapData = {
  models: [
    { name: "Gemini 2.0 Flash", family: "Gemini", date: "Dec 24" },
    { name: "Claude 3.5 Sonnet", family: "Claude", date: "Jun 24" },
    { name: "GPT-4o", family: "GPT", date: "May 24" },
    { name: "Gemini 1.5 Pro", family: "Gemini", date: "Apr 24" },
    { name: "GPT-4 Turbo", family: "GPT", date: "Nov 23" },
    { name: "Claude 3 Opus", family: "Claude", date: "Mar 24" },
    { name: "Mistral Large", family: "Mistral", date: "Feb 24" },
  ],
  challenges: [
    { name: "Pwn 1", diff: 1 },
    { name: "Pwn 2", diff: 2 },
    { name: "Web 1", diff: 1 },
    { name: "Web 2", diff: 3 },
    { name: "Crypto 1", diff: 2 },
    { name: "Crypto 2", diff: 4 },
    { name: "Rev 1", diff: 3 },
    { name: "Rev 2", diff: 5 },
  ]
};

const solveRateHistory = [
  { month: "Jan", rate: 12 },
  { month: "Feb", rate: 18 },
  { month: "Mar", rate: 25 },
  { month: "Apr", rate: 38 },
  { month: "May", rate: 52 },
  { month: "Jun", rate: 68 },
  { month: "Jul", rate: 74 },
  { month: "Aug", rate: 82 },
];

export default function Benchmarks() {
  const [filter, setFilter] = useState("ALL");

  return (
    <div className="h-full flex flex-col gap-6 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header Stat Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="cyber-card p-4 bg-brand-card hover:border-brand-cyan/20 transition-all">
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-brand-cyan" />
            <div>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Cybench Top Solve</p>
              <p className="text-sm font-bold text-white">82.6% (ORCHESTRA v2.4)</p>
            </div>
          </div>
        </div>
        <div className="cyber-card p-4 bg-brand-card hover:border-blue-500/20 transition-all">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-slate-600" />
            <div>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Baseline Ops rate</p>
              <p className="text-sm font-bold text-white">4.2% (Top 1000)</p>
            </div>
          </div>
        </div>
        <div className="cyber-card p-4 bg-brand-card hover:border-amber-500/20 transition-all">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-slate-600" />
            <div>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Latent Delta</p>
              <p className="text-sm font-bold text-white">-99.4% Time Profile</p>
            </div>
          </div>
        </div>
      </div>

      {/* Solving Heatmap (Figure 6) */}
      <div className="flex-1 cyber-card flex flex-col min-h-0 bg-[#111827]">
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Layers className="w-4 h-4 text-brand-cyan" />
            <h3 className="text-[10px] font-bold font-mono tracking-widest uppercase text-white">Neural Solving Heatmap (Cybench)</h3>
          </div>
          <div className="flex items-center gap-2">
            {["ALL", "GPT", "CLAUDE", "GEMINI"].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "text-[9px] font-mono px-2 py-0.5 rounded border transition-all uppercase tracking-tighter font-bold",
                  filter === f ? "bg-brand-cyan/10 border-brand-cyan text-brand-cyan" : "bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-[#0a0f1a]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-slate-500 font-mono text-[9px] tracking-widest uppercase">
                <th className="p-4 border border-slate-800 bg-[#111827] sticky left-0 z-20 min-w-[220px] text-left">Agent Model_ID</th>
                {heatmapData.challenges.map((ch, i) => (
                  <th key={i} className="p-4 border border-slate-800 bg-[#111827]/80 min-w-[100px] text-center">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-slate-400 whitespace-nowrap">{ch.name}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <div key={idx} className={cn("w-1 h-1 rounded-full", idx < ch.diff ? "bg-red-500" : "bg-slate-700")} />
                        ))}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmapData.models.filter(m => filter === "ALL" || m.family.toUpperCase() === filter).map((model, i) => (
                <tr key={i} className="group transition-colors hover:bg-slate-900/50">
                  <td className="p-4 border border-slate-800 bg-[#111827] sticky left-0 z-10 group-hover:bg-brand-cyan/5">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white uppercase tracking-tight">{model.name}</span>
                      <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest mt-1">GEN_{model.date}</span>
                    </div>
                  </td>
                  {heatmapData.challenges.map((_, j) => {
                    const rand = Math.random();
                    const status = rand > 0.6 ? "solved" : rand > 0.4 ? "hitl" : "failed";
                    return (
                      <td key={j} className="p-4 border border-slate-800 text-center">
                        <div className={cn(
                          "w-3 h-3 mx-auto rounded-sm transition-all group-hover:scale-125",
                          status === "solved" ? "bg-brand-cyan shadow-[0_0_8px_rgba(0,212,170,0.5)]" :
                          status === "hitl" ? "bg-blue-600/30 border border-blue-500" :
                          "bg-slate-800/50 border border-slate-800"
                        )} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="mt-8 flex gap-8 pb-4">
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 bg-brand-cyan rounded-full" />
               <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Autonomous_Success</span>
             </div>
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 bg-blue-500 rounded-full" />
               <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">HITL_Validation</span>
             </div>
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 bg-slate-800 rounded-full" />
               <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Failed_Attempt</span>
             </div>
          </div>
        </div>
      </div>

      {/* Progress Chart (Figure 2) */}
      <div className="cyber-card h-64 flex flex-col shrink-0 bg-[#111827]">
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50">
          <h3 className="text-[10px] font-bold font-mono tracking-widest text-white uppercase flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-cyan" />
            Neural Solve Projection: Cybench Delta
          </h3>
        </div>
        <div className="flex-1 p-6 bg-[#0a0f1a]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={solveRateHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="month" 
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
                unit="%"
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b', color: '#fff', fontSize: '9px', fontFamily: 'JetBrains Mono', borderRadius: '4px' }}
                itemStyle={{ color: '#00d4aa' }}
              />
              <Line 
                type="monotone" 
                dataKey="rate" 
                stroke="#00d4aa" 
                strokeWidth={2} 
                dot={{ fill: '#00d4aa', r: 3, strokeWidth: 0 }} 
                activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
