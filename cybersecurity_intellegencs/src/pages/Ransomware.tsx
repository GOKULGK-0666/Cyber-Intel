import React, { useState, useEffect } from "react";
import { ShieldAlert, Plus, ShieldCheck, Search, Link as LinkIcon, Database } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export default function Ransomware() {
  const [urls, setUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [newUrl, setNewUrl] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ransomware/urls");
      const data = await res.json();
      setUrls(data.urls || []);
    } catch (err) {
      console.error("Failed to load ransomware urls", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;

    try {
      await fetch("/api/ransomware/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: newUrl })
      });
      setNewUrl("");
      fetchUrls(); // Refresh
    } catch (err) {
      console.error("Failed to add url", err);
    }
  };

  const filteredUrls = urls.filter(u => u.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-widest flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-brand-cyan" />
            Threat Intelligence DB
          </h2>
          <p className="text-slate-500 font-mono text-xs mt-1 uppercase">Ransomware & Malicious Links Registry</p>
        </div>

        <div className="flex gap-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded px-4 py-2 flex items-center gap-4">
            <Database className="w-4 h-4 text-emerald-500" />
            <div>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Signatures Loaded</p>
              <p className="text-lg font-bold text-white font-mono leading-none">{urls.length.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded px-4 py-2 flex items-center gap-4">
            <ShieldCheck className="w-4 h-4 text-brand-cyan" />
            <div>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">System Status</p>
              <p className="text-lg font-bold text-brand-cyan font-mono leading-none">STABLE</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-6 h-full min-h-0">
        {/* Left Col - Add New */}
        <div className="w-1/3 flex flex-col gap-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-cyan" />
              Ingest New Threat
            </h3>
            <form onSubmit={handleAddUrl} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2">Target URL</label>
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="http://malicious-domain.com"
                  className="w-full bg-[#0a0f1a] border border-slate-800 rounded px-3 py-2 text-sm text-white font-mono placeholder:text-slate-700 focus:outline-none focus:border-brand-cyan transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30 rounded px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-brand-cyan/20 transition-all flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                Add to Blocklist
              </button>
            </form>
          </div>

          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded p-6 mt-auto">
            <h4 className="text-emerald-500 font-bold text-xs uppercase tracking-widest mb-2">Dynamic Resolution Active</h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              Any URLs entered into the PentestGPT reasoning engine will automatically be cross-referenced with this database. Verified threats will trigger an immediate BLOCK command, preventing AI hallucination or accidental interaction with ransomware endpoints.
            </p>
          </div>
        </div>

        {/* Right Col - List */}
        <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded flex flex-col min-h-0">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Database className="w-4 h-4 text-slate-500" />
              Dataset View
            </h3>
            
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search signatures..."
                className="w-full bg-[#0a0f1a] border border-slate-800 rounded-full pl-9 pr-4 py-1.5 text-xs text-white font-mono placeholder:text-slate-700 focus:outline-none focus:border-brand-cyan transition-colors"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredUrls.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-600 text-xs uppercase font-mono tracking-widest">
                No matching threats found.
              </div>
            ) : (
              <div className="space-y-1">
                {filteredUrls.map((url, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.5) }}
                    key={i}
                    className="flex items-center gap-3 px-3 py-2 bg-[#0a0f1a] border border-slate-800/50 hover:border-slate-700 rounded group transition-colors"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-slate-600 group-hover:text-red-500 transition-colors shrink-0" />
                    <span className="text-xs font-mono text-slate-400 group-hover:text-slate-200 truncate select-all">
                      {url}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
