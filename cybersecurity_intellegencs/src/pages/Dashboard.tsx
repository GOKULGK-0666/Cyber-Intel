import React from "react";
import { TrendingUp, Users, Zap, Trophy, History, Play } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { useAppStore } from "../stores/appStore";

const MetricCard = ({ label, value, icon: Icon, trend }: any) => (
  <div className="cyber-card p-4 bg-brand-card shadow-lg hover:border-brand-cyan/30 group">
    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">{label}</p>
    <div className="flex items-end justify-between">
      <h3 className="text-2xl font-bold text-white group-hover:text-brand-cyan transition-colors">{value}</h3>
      <Icon className="w-4 h-4 text-slate-600 group-hover:text-brand-cyan transition-colors mb-1" />
    </div>
    <p className="text-[10px] text-emerald-500 mt-2 font-mono">{trend} vs last mo</p>
  </div>
);

const ModuleCard = ({ title, description, status, lastSession, successRate, onClick, color = "emerald" }: any) => (
  <div className="cyber-card p-5 flex flex-col relative group overflow-hidden hover:border-brand-cyan/40" onClick={onClick}>
    <div className={`absolute top-0 right-0 p-3 bg-${color}-500/10 text-${color}-400 text-[9px] font-mono tracking-widest`}>STATUS: {status}</div>
    
    <div className="flex justify-between items-start mb-4">
      <div className="pr-20">
        <h3 className="text-lg font-bold text-white flex items-center group-hover:text-brand-cyan transition-colors">
          <span className={cn(
            "w-2 h-2 rounded-full mr-3",
            status === "RUNNING" ? "bg-emerald-500 animate-pulse" : 
            status === "IDLE" ? "bg-slate-600" : "bg-amber-500"
          )}></span>
          {title}
        </h3>
        <p className="text-sm text-slate-500 mt-1 leading-relaxed">{description}</p>
      </div>
    </div>

    <div className="grid grid-cols-3 gap-6 mt-4 pt-4 border-t border-slate-800">
      <div>
        <p className="text-[9px] font-mono text-slate-500 uppercase tracking-tight mb-1">Success Rate</p>
        <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
          <div className="h-full bg-brand-cyan" style={{ width: `${successRate}%` }}></div>
        </div>
      </div>
      <div>
        <p className="text-[9px] font-mono text-slate-500 uppercase tracking-tight mb-1">Time Profile</p>
        <p className="text-xs text-slate-300 font-mono">{lastSession}</p>
      </div>
      <div className="flex justify-end items-end">
        <button className="px-4 py-2 bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[10px] font-bold rounded-md hover:bg-brand-cyan hover:text-brand-bg transition-all">LAUNCH</button>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const { setActiveModule } = useAppStore();

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Sessions" value="2,481" icon={History} trend="+12.5%" />
        <MetricCard label="Avg Speed vs Human" value="856.4x" icon={Zap} trend="+8.2%" />
        <MetricCard label="Cost Saved (Est.)" value="$142,905" icon={Users} trend="+14.1%" />
        <MetricCard label="CTF Success Rate" value="94.2%" icon={Trophy} trend="+1.2%" />
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 gap-4">
        <ModuleCard 
          title="PentestGPT"
          description="AI-guided human penetration testing orchestrator with autonomous task decomposition and command generation."
          status="IDLE"
          lastSession="2.4m avg loop"
          successRate="89.4"
          onClick={() => setActiveModule("pentestgpt")}
          color="emerald"
        />
        <ModuleCard 
          title="CAI Agent Hub"
          description="Expert-level AI agents for autonomous red/blue teaming. Full log transparency and inter-agent handoff orchestration."
          status="RUNNING"
          lastSession="1.8m avg loop"
          successRate="97.2"
          onClick={() => setActiveModule("cai")}
          color="emerald"
        />
        <ModuleCard 
          title="G-CTR Strategic Console"
          description="Game-theoretic AI for optimal defense path selection and Nash equilibrium computation in graph topologies."
          status="STABLE"
          lastSession="5.2s compute"
          successRate="100"
          onClick={() => setActiveModule("gctr")}
          color="amber"
        />
      </div>

      {/* Recent High-Priority Sessions Table */}
      <div className="cyber-card bg-[#111827]">
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/30 flex items-center justify-between">
          <h3 className="text-[10px] font-bold font-mono tracking-widest text-[#e5e7eb] uppercase">Strategic Incidents Feed</h3>
          <button className="text-[10px] text-slate-500 hover:text-brand-cyan transition-colors uppercase font-mono">Archive Access [0x14]</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono">
            <thead>
              <tr className="text-slate-500 uppercase text-[9px] tracking-widest border-b border-slate-800">
                <th className="px-6 py-4 font-bold">UID</th>
                <th className="px-6 py-4 font-bold">Vector_Target</th>
                <th className="px-6 py-4 font-bold">Module_INTEL</th>
                <th className="px-6 py-4 font-bold">Temporal</th>
                <th className="px-6 py-4 font-bold">Cost</th>
                <th className="px-6 py-4 font-bold text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {[
                { id: "S-5041", target: "Bank of Tokyo Kernal", module: "CAI SWARM", duration: "1h 42m", cost: "$14.20", rank: "SUCCESS", color: "text-brand-cyan" },
                { id: "S-4982", target: "Defense Grid Alpha", module: "G-CTR_UNIT", duration: "12m 04s", cost: "$2.15", rank: "SUCCESS", color: "text-brand-cyan" },
                { id: "S-4821", target: "Neurogrid Mainframe", module: "PT-GPT_GEN", duration: "6h 11m", cost: "$41.80", rank: "PARTIAL", color: "text-slate-400" },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4 text-[10px] text-slate-500 font-bold">{row.id}</td>
                  <td className="px-6 py-4 text-xs font-sans text-slate-100">{row.target}</td>
                  <td className="px-6 py-4 text-[10px] text-slate-400">{row.module}</td>
                  <td className="px-6 py-4 text-[10px] text-slate-500">{row.duration}</td>
                  <td className="px-6 py-4 text-[10px] text-slate-500">{row.cost}</td>
                  <td className={`px-6 py-4 text-[10px] text-right font-bold ${row.color}`}>{row.rank}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
