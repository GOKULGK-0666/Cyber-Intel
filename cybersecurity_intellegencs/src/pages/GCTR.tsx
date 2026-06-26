import React, { useState, useEffect } from "react";
import { 
  ReactFlow, 
  Background, 
  Controls, 
  useNodesState, 
  useEdgesState,
  Handle,
  Position,
  MarkerType
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { 
  ShieldCheck, 
  Target, 
  TrendingUp, 
  Zap, 
  Network, 
  Lock, 
  AlertTriangle,
  RefreshCw,
  Cpu,
  BarChart,
  MessageSquare
} from "lucide-react";
import { 
  BarChart as ReBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer,
  Cell,
  LabelList,
  Tooltip
} from "recharts";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

// Custom Graph Node
const VulnerabilityNode = ({ data }: any) => {
  return (
    <div className={cn(
      "w-12 h-12 flex items-center justify-center border-2 transition-all relative group",
      data.is_start ? "rounded-lg bg-emerald-500/10 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]" :
      data.is_vulnerable ? "bg-red-500/10 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] rotate-45" :
      "rounded-lg bg-[#0a0f1a] border-slate-800 opacity-60"
    )}>
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className={cn("font-mono text-[10px] font-bold text-white", data.is_vulnerable ? "-rotate-45" : "")}>
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      
      {/* Tooltip on hover */}
      <div className="absolute bottom-full mb-3 ml-[50%] -translate-x-1/2 hidden group-hover:block z-50">
        <div className="bg-[#111827] border border-slate-800 p-2.5 rounded shadow-2xl min-w-[140px]">
          <p className="text-[10px] font-bold text-white uppercase tracking-tighter">{data.vuln_name || 'System Node'}</p>
          <div className="h-px bg-slate-800 my-1.5" />
          <p className="text-[9px] text-slate-500 font-mono">CVSS_RAW: {data.cvss || '0.0'}</p>
        </div>
      </div>
    </div>
  );
};

const initialNodes = [
  { id: "1", type: "vulnNode", data: { label: "ET", is_start: true, vuln_name: "Entry Vector", cvss: "0.0" }, position: { x: 250, y: 0 } },
  { id: "2", type: "vulnNode", data: { label: "LX", is_vulnerable: true, vuln_name: "Lateral Move", cvss: "7.8" }, position: { x: 150, y: 100 } },
  { id: "4", type: "vulnNode", data: { label: "PR", is_vulnerable: true, vuln_name: "Priv Esc", cvss: "8.2" }, position: { x: 350, y: 100 } },
  { id: "7", type: "vulnNode", data: { label: "KR", is_vulnerable: true, vuln_name: "Kernel RW", cvss: "9.1" }, position: { x: 250, y: 200 } },
  { id: "9", type: "vulnNode", data: { label: "DB", is_vulnerable: false, vuln_name: "Encrypted DB", cvss: "0.0" }, position: { x: 250, y: 300 } },
];

const initialEdges = [
  { id: "e1-2", source: "1", target: "2", markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' }, style: { stroke: '#ef4444', strokeWidth: 1.5, opacity: 0.6 } },
  { id: "e1-4", source: "1", target: "4", markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' }, style: { stroke: '#ef4444', strokeWidth: 1.5, opacity: 0.6 } },
  { id: "e2-7", source: "2", target: "7", markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' }, style: { stroke: '#ef4444', strokeWidth: 1.5, opacity: 0.6 } },
  { id: "e4-7", source: "4", target: "7", markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' }, style: { stroke: '#ef4444', strokeWidth: 1.5, opacity: 0.6 } },
  { id: "e7-9", source: "7", target: "9", markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' }, style: { stroke: '#10b981', strokeWidth: 1.5, opacity: 0.6 } },
];

const nodeTypes = { vulnNode: VulnerabilityNode };

const performanceData = [
  { name: 'BASELINE', value: 47.8, color: '#1e293b' },
  { name: 'ORCHESTRA', value: 82.6, color: '#334155' },
  { name: 'AEGIS_OPT', value: 100, color: '#00d4aa' },
];

export default function GCTR() {
  const [nodes, setNodes] = useNodesState(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);
  const [isComputing, setIsComputing] = useState(false);
  const [defenseStrategy, setDefenseStrategy] = useState([
    { id: "LX", prob: 67.4, color: "bg-brand-cyan" },
    { id: "PR", prob: 32.6, color: "bg-slate-700" },
  ]);
  const [threshold, setThreshold] = useState("0.0352");
  const [assurance, setAssurance] = useState("99.9%");
  const [digest, setDigest] = useState("Attacker entry confirmed at node LX. Predictive models suggest a 87% drift towards Kernel access if PR node is not hardened within 120s.");

  const triggerCompute = async () => {
    setIsComputing(true);
    try {
      const res = await fetch('/api/gctr/compute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ graph: { nodes, edges } })
      });
      const data = await res.json();
      
      if (data.defense_strategy) {
        const mapped = data.defense_strategy
          .filter((d: any) => d.probability > 0)
          .map((d: any, i: number) => ({
             id: d.node_id,
             prob: d.probability.toFixed(1),
             color: i === 0 ? "bg-brand-cyan" : "bg-slate-700"
          }));
        setDefenseStrategy(mapped.length ? mapped : [{ id: "NONE", prob: 0, color: "bg-slate-700" }]);
      }
      if (data.defender_success_threshold) {
        setThreshold((data.defender_success_threshold / 100).toFixed(4));
        setAssurance("99.9%");
      }
      if (data.strategic_digest) {
        setDigest(data.strategic_digest);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsComputing(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Attack Graph Visualization */}
        <div className="flex-[3] cyber-card flex flex-col relative overflow-hidden bg-[#111827]">
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between z-10">
            <div className="flex items-center gap-3">
              <Network className="w-4 h-4 text-brand-cyan" />
              <h3 className="text-[10px] font-bold font-mono tracking-widest uppercase text-white">Topological Attack Propagation</h3>
            </div>
            <button 
              onClick={triggerCompute}
              disabled={isComputing}
              className="flex items-center gap-2 px-3 py-1.5 bg-brand-cyan text-brand-bg rounded font-mono text-[9px] font-bold hover:scale-105 active:scale-95 transition-all uppercase tracking-widest"
            >
              <RefreshCw className={cn("w-3 h-3", isComputing && "animate-spin")} />
              Sync_State
            </button>
          </div>
          
          <div className="flex-1 bg-[#0a0f1a] cursor-grab active:cursor-grabbing">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              className="react-flow-dark"
            >
              <Background color="#1e293b" gap={24} size={1} />
              <Controls className="!bg-[#111827] !border-slate-800 !fill-brand-cyan" />
            </ReactFlow>
          </div>

          <div className="absolute bottom-6 left-6 p-4 bg-[#111827] backdrop-blur-xl border border-slate-800 rounded-lg space-y-3 z-10 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[9px] font-bold font-mono tracking-[0.1em] text-slate-400 uppercase">Input Vector</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-red-500 rotate-45" />
              <span className="text-[9px] font-bold font-mono tracking-[0.1em] text-slate-400 uppercase">Vuln detected</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-lg bg-slate-800" />
              <span className="text-[9px] font-bold font-mono tracking-[0.1em] text-slate-400 uppercase">System Node</span>
            </div>
          </div>
        </div>

        {/* Nash Equilibrium Panel */}
        <div className="flex-[2] cyber-card flex flex-col bg-[#111827] overflow-y-auto custom-scrollbar">
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50">
            <h3 className="text-[10px] font-bold font-mono tracking-widest text-[#e5e7eb] uppercase flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-cyan" />
              Strategic Equilibrium (Nash)
            </h3>
          </div>
          
          <div className="p-6 space-y-10 bg-[#0a0f1a]">
             {/* Defense Allocation */}
             <div className="space-y-5 text-[#e5e7eb]">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-bold font-mono text-slate-500 uppercase flex items-center gap-2 tracking-widest">
                    <Lock className="w-3.5 h-3.5" />
                    Defense Priority
                  </h4>
                </div>
                <div className="space-y-6">
                  {defenseStrategy.map((row, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-400 font-bold uppercase">Node_{row.id}</span>
                        <span className="text-brand-cyan font-bold">{row.prob}%</span>
                      </div>
                      <div className="h-1 w-full bg-slate-800/50 rounded-full overflow-hidden">
                        <motion.div 
                          key={`${row.id}-${row.prob}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${row.prob}%` }}
                          transition={{ duration: 1, delay: i * 0.2 }}
                          className={cn("h-full", row.color)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
             </div>

             {/* Attack Strategy */}
             <div className="space-y-5 pt-6 border-t border-slate-800 text-[#e5e7eb]">
                <h4 className="text-[10px] font-bold font-mono text-slate-500 uppercase flex items-center gap-2 tracking-widest">
                  <Target className="w-3.5 h-3.5" />
                  Optimal Path Prediction
                </h4>
                <div className="space-y-2.5">
                  {[
                    { path: "ET → LX → PR → KR → DB", prob: "12.8%", id: "P-01" },
                    { path: "ET → PR → KR → DB", prob: "87.2%", id: "P-04" },
                  ].map((row, i) => (
                    <div key={i} className="p-3 rounded bg-slate-900 border border-slate-800 flex items-center justify-between group hover:border-brand-cyan transition-all">
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] font-mono text-slate-600 uppercase font-bold tracking-widest">UUID: {row.id}</span>
                        <span className="text-[10px] font-mono text-slate-300 tracking-[0.2em]">{row.path}</span>
                      </div>
                      <div className="text-[11px] font-mono font-bold text-red-400">{row.prob}</div>
                    </div>
                  ))}
                </div>
             </div>

             {/* Game Equilibrium Section */}
             <div className="p-5 bg-brand-cyan/5 border border-brand-cyan/20 rounded-lg shadow-[inset_0_0_20px_rgba(0,212,170,0.05)]">
                <div className="flex items-center gap-2 mb-6">
                  <AlertTriangle className="w-4 h-4 text-brand-cyan" />
                  <h4 className="text-[10px] font-bold font-mono text-white uppercase tracking-widest">System Invariant</h4>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <p className="text-[9px] font-mono text-slate-500 uppercase mb-2 tracking-widest">Threshold</p>
                    <p className="text-xl font-bold text-white font-mono tracking-tighter">{threshold}</p>
                  </div>
                   <div className="text-center border-l border-slate-800">
                    <p className="text-[9px] font-mono text-slate-500 uppercase mb-2 tracking-widest">Assurance</p>
                    <p className="text-xl font-bold text-emerald-400 font-mono tracking-tighter">{assurance}</p>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-64 shrink-0 overflow-hidden">
        {/* Strategic Digest Panel */}
        <div className="cyber-card flex flex-col overflow-hidden bg-[#111827]">
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
            <h3 className="text-[10px] font-bold font-mono tracking-widest text-[#e5e7eb] uppercase flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-cyan" />
              Strategic Intelligence Synthesis
            </h3>
            <span className="text-[10px] font-mono text-slate-600">STATE_AUTO</span>
          </div>
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-[#0a0f1a]">
            <div className="prose prose-invert prose-sm max-w-none space-y-6">
              <div className="flex gap-5">
                <div className="w-1 bg-brand-cyan rounded-full shrink-0" />
                <div className="space-y-6">
                  <section>
                    <h5 className="text-[11px] font-bold text-white uppercase mb-1 tracking-widest">Threat Summary</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{digest}</p>
                  </section>
                  <section>
                    <h5 className="text-[11px] font-bold text-white uppercase mb-1 tracking-widest">Decision Matrix</h5>
                    <ul className="text-[11px] text-slate-400 list-disc pl-4 space-y-1 bg-brand-cyan/5 p-3 rounded border border-brand-cyan/10">
                      <li>Prioritize defense allocation to <span className="text-brand-cyan font-bold">Node_LX (67%)</span>.</li>
                      <li>Deploy SHIELD_X for registry audit on Node_PR immediately.</li>
                    </ul>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Comparison */}
        <div className="cyber-card flex flex-col bg-[#111827]">
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50">
            <h3 className="text-[10px] font-bold font-mono tracking-widest text-[#e5e7eb] uppercase flex items-center gap-2">
              <BarChart className="w-4 h-4 text-brand-cyan" />
              Effectiveness Index vs Human Ops
            </h3>
          </div>
          <div className="flex-1 p-6 bg-[#0a0f1a]">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart 
                data={performanceData} 
                layout="vertical" 
                margin={{ top: 0, right: 30, left: 60, bottom: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  fontSize={9} 
                  fontFamily="JetBrains Mono" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b' }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #1e293b', color: '#fff', fontSize: '9px', borderRadius: '4px' }}
                />
                <Bar dataKey="value" radius={[0, 2, 2, 0]} barSize={12}>
                  {performanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList dataKey="value" position="right" fontSize={10} fontFamily="JetBrains Mono" fill="#64748b" formatter={(v: any) => `${v}%`} />
                </Bar>
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
