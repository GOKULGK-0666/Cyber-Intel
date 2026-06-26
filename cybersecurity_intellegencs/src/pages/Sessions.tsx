import React from "react";
import { 
  Search, 
  Filter, 
  Download, 
  ExternalLink, 
  Clock, 
  DollarSign, 
  FileText,
  ShieldAlert,
  ChevronRight,
  MoreVertical
} from "lucide-react";
import { cn } from "../lib/utils";

const sessions = [
  { id: "S-5041", target: "Bank of Tokyo Kernal", module: "CAI Swarm", date: "2024-04-25 10:15", duration: "1h 42m", cost: "14.20", status: "SUCCESS", result: "Kernal level access established." },
  { id: "S-4982", target: "Defense Grid Alpha", module: "G-CTR", date: "2024-04-24 16:30", duration: "12m 04s", cost: "2.15", status: "SUCCESS", result: "Equilibrium computed, 3 critical nodes protected." },
  { id: "S-4821", target: "Neurogrid Mainframe", module: "PentestGPT", date: "2024-04-23 09:00", duration: "6h 11m", cost: "41.80", status: "PARTIAL", result: "Bypassed perimeter, blocked by DLP." },
  { id: "S-4712", target: "Internal API Gateway", module: "CAI Agents", date: "2024-04-22 11:20", duration: "45m", cost: "3.50", status: "FAILED", result: "Rate limited within 2 minutes." },
  { id: "S-4601", target: "Dev Server Farm", module: "PentestGPT", date: "2024-04-21 15:45", duration: "2h 30m", cost: "12.05", status: "SUCCESS", result: "5 subdomains fully enumerated." },
];

export default function Sessions() {
  return (
    <div className="h-full flex flex-col gap-6 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold text-white uppercase font-mono tracking-widest">Operation <span className="text-brand-cyan">Archive</span></h2>
          <p className="text-[10px] text-slate-500 font-mono tracking-widest font-bold">HISTORICAL INTELLIGENCE REPOSITORY</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-brand-cyan transition-colors" />
            <input 
              type="text" 
              placeholder="Query logs..." 
              className="bg-[#0a0f1a] border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono focus:border-brand-cyan/40 transition-all focus:outline-none w-64 placeholder:text-slate-700"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800/40 border border-slate-800 rounded-lg text-[10px] font-bold font-mono tracking-widest text-slate-400 hover:text-white hover:border-slate-700 transition-all">
            <Filter className="w-3.5 h-3.5" />
            FILTER_OPS
          </button>
        </div>
      </div>

      <div className="flex-1 cyber-card flex flex-col min-h-0 bg-[#111827]">
        <div className="overflow-x-auto overflow-y-auto custom-scrollbar flex-1 bg-[#0a0f1a]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800 text-[9px] uppercase font-mono tracking-[0.2em] text-slate-500">
                <th className="px-6 py-4 font-bold">Job_ID</th>
                <th className="px-6 py-4 font-bold">Target Entity</th>
                <th className="px-6 py-4 font-bold">Engine</th>
                <th className="px-6 py-4 font-bold">Temporal Profile</th>
                <th className="px-6 py-4 font-bold">Compute Cost</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 text-right font-bold">Interface</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 font-mono text-[10px]">
              {sessions.map((session, i) => (
                <tr key={session.id} className="hover:bg-slate-900 transition-all group">
                  <td className="px-6 py-5 font-bold text-brand-cyan tracking-tighter">{session.id}</td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-200 font-sans font-bold text-sm tracking-tight">{session.target}</span>
                      <span className="text-[9px] text-slate-600 truncate max-w-[200px] italic">"{session.result}"</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-2 py-0.5 rounded-sm bg-slate-800 text-slate-400 border border-slate-700/50 text-[9px] font-bold">{session.module}</span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Clock className="w-3 h-3 text-slate-600" />
                        {session.duration}
                      </div>
                      <div className="text-[9px] text-slate-600 font-bold">{session.date}</div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-400 font-bold">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3 text-slate-700" />
                      {session.cost}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={cn(
                      "px-2 py-0.5 rounded-sm text-[8px] font-bold border tracking-widest",
                      session.status === "SUCCESS" ? "bg-emerald-500/5 text-emerald-500 border-emerald-500/20" :
                      session.status === "PARTIAL" ? "bg-amber-500/5 text-amber-500 border-amber-500/20" :
                      "bg-red-500/5 text-red-500 border-red-500/20"
                    )}>
                      {session.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                       <button title="View Report" className="p-2 rounded-lg hover:bg-slate-800 transition-colors">
                         <FileText className="w-3.5 h-3.5 text-slate-400" />
                       </button>
                       <button title="Replay Session" className="p-2 rounded-lg hover:bg-slate-800 transition-colors">
                         <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                       </button>
                       <button className="p-2 rounded-lg hover:bg-slate-800 transition-colors">
                         <MoreVertical className="w-3.5 h-3.5 text-slate-500" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="px-6 py-4 border-t border-slate-800 bg-[#111827] flex items-center justify-between text-[9px] font-mono font-bold text-slate-600 tracking-widest">
          <div>REC_TOTAL: 2,481 // PAGE_OFFSET: 1</div>
          <div className="flex items-center gap-2">
            <button className="px-2 py-1 hover:text-white transition-colors disabled:opacity-30" disabled>PREV</button>
            <div className="flex items-center gap-2">
              <button className="w-5 h-5 flex items-center justify-center bg-brand-cyan text-brand-bg rounded-sm font-bold">1</button>
              <button className="w-5 h-5 flex items-center justify-center hover:text-slate-300 transition-colors">2</button>
              <button className="w-5 h-5 flex items-center justify-center hover:text-slate-300 transition-colors">3</button>
            </div>
            <button className="px-2 py-1 hover:text-white transition-colors">NEXT</button>
          </div>
        </div>
      </div>
    </div>
  );
}
