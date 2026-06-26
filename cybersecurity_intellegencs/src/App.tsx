import React, { useEffect } from "react";
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Cpu, 
  Crosshair, 
  BarChart3, 
  History,
  Terminal,
  Activity,
  Zap,
  Globe,
  Settings,
  X,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { io } from "socket.io-client";
import { useAppStore } from "./stores/appStore";
import { cn, formatDate } from "./lib/utils";

// Pages
import Dashboard from "./pages/Dashboard";
import PentestGPT from "./pages/PentestGPT";
import CAI from "./pages/CAI";
import GCTR from "./pages/GCTR";
import Benchmarks from "./pages/Benchmarks";
import Sessions from "./pages/Sessions";
import Login from "./pages/Login";
import Ransomware from "./pages/Ransomware";


const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 text-[11px] font-bold tracking-widest transition-all duration-200 group uppercase",
      active 
        ? "bg-brand-cyan/5 text-brand-cyan border-r-2 border-brand-cyan" 
        : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/20"
    )}
  >
    <Icon className={cn("w-4 h-4", active ? "text-brand-cyan" : "text-slate-600 group-hover:text-slate-400")} />
    <span>{label}</span>
  </button>
);

export default function App() {
  const { activeModule, setActiveModule, addLog, logs, isAuthenticated, setAuthenticated } = useAppStore();

  useEffect(() => {
    const socket = io();
    socket.on("agent_log", (log) => {
      addLog(log);
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-[#0a0f1a] text-[#e5e7eb] overflow-hidden font-sans select-none">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-[#0a0f1a] flex flex-col z-20">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-brand-cyan rounded flex items-center justify-center">
              <div className="w-4 h-4 bg-[#0a0f1a] rotate-45"></div>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white leading-none">CYBER<span className="text-brand-cyan">INTEL</span></h1>
              <p className="text-[9px] text-slate-500 font-mono font-bold tracking-[0.2em] mt-1 uppercase">Advanced Core</p>
            </div>
          </div>

          <nav className="space-y-1.5 -mx-2">
            <SidebarItem 
              icon={LayoutDashboard} 
              label="DASHBOARD" 
              active={activeModule === "dashboard"} 
              onClick={() => setActiveModule("dashboard")} 
            />
            <SidebarItem 
              icon={Crosshair} 
              label="PENTESTGPT" 
              active={activeModule === "pentestgpt"} 
              onClick={() => setActiveModule("pentestgpt")} 
            />
            <SidebarItem 
              icon={Cpu} 
              label="CAI HUB" 
              active={activeModule === "cai"} 
              onClick={() => setActiveModule("cai")} 
            />
            <SidebarItem 
              icon={Zap} 
              label="G-CTR CONSOLE" 
              active={activeModule === "gctr"} 
              onClick={() => setActiveModule("gctr")} 
            />
            <SidebarItem 
              icon={BarChart3} 
              label="BENCHMARKS" 
              active={activeModule === "benchmarks"} 
              onClick={() => setActiveModule("benchmarks")} 
            />
            <SidebarItem 
              icon={History} 
              label="SESSIONS" 
              active={activeModule === "sessions"} 
              onClick={() => setActiveModule("sessions")} 
            />
            <SidebarItem 
              icon={ShieldAlert} 
              label="RANSOMWARE URLs" 
              active={activeModule === "ransomware"} 
              onClick={() => setActiveModule("ransomware")} 
            />
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-white uppercase tracking-wider">SR. OPERATOR</p>
            <p className="text-[10px] text-slate-500 font-mono uppercase truncate opacity-70">ADMIN_AUTH_JWT_0X7FF</p>
          </div>
          
          <button 
            onClick={() => {
              setAuthenticated(false);
              setActiveModule("dashboard");
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-[10px] font-bold tracking-widest text-slate-500 hover:text-rose-500 hover:bg-rose-500/5 rounded transition-all duration-200 group uppercase"
          >
            <LogOut className="w-4 h-4 text-slate-600 group-hover:text-rose-500" />
            <span>Logout System</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#0a0f1a]">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-800 bg-[#0a0f1a] px-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-full">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-mono text-emerald-500 uppercase font-bold">Socket Connected</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="font-mono text-[10px] tracking-widest uppercase">UPTIME: 142:52:08</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Active session</p>
              <p className="text-[10px] font-bold text-brand-cyan font-mono">#PT-994</p>
            </div>
            <button className="p-2 text-slate-500 hover:text-white transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 gap-6 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {activeModule === "dashboard" && <Dashboard />}
              {activeModule === "pentestgpt" && <PentestGPT />}
              {activeModule === "cai" && <CAI />}
              {activeModule === "gctr" && <GCTR />}
              {activeModule === "benchmarks" && <Benchmarks />}
              {activeModule === "sessions" && <Sessions />}
              {activeModule === "ransomware" && <Ransomware />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Right Activity Feed */}
      <aside className="w-80 border-l border-slate-800 bg-[#111827] flex flex-col hidden lg:flex overflow-hidden shadow-[-10px_0_30px_rgba(0,0,0,0.3)]">
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest">Global Activity</h4>
          <span className="text-[10px] font-mono text-brand-cyan animate-pulse">LIVE</span>
        </div>
        <div className="flex-1 p-4 font-mono text-[11px] space-y-5 overflow-y-auto custom-scrollbar">
          {logs.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-600 italic text-xs uppercase tracking-widest">
              Awaiting data stream...
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex space-x-3 group">
                <span className="text-slate-600 shrink-0">{formatDate(log.timestamp)}</span>
                <p className="text-slate-300 leading-relaxed group-hover:text-white transition-colors">
                  <span className={cn(
                    "font-bold mr-1.5",
                    log.type === "PLAN" ? "text-amber-500" :
                    log.type === "TOOL" ? "text-blue-400" :
                    "text-brand-cyan"
                  )}>
                    [{log.agent}]
                  </span>
                  {log.message}
                </p>
              </div>
            ))
          )}
        </div>
        <div className="p-4 bg-[#0a0f1a] border-t border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            <span className="text-[9px] font-mono text-slate-500 uppercase">Encrypted Channel Active</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
