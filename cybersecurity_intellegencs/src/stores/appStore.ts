import { create } from "zustand";

interface Log {
  type: string;
  message: string;
  agent: string;
  timestamp: string;
}

interface AppState {
  logs: Log[];
  addLog: (log: Log) => void;
  activeSession: string | null;
  setActiveSession: (id: string | null) => void;
  activeModule: "dashboard" | "pentestgpt" | "cai" | "gctr" | "benchmarks" | "sessions" | "ransomware";
  setActiveModule: (module: AppState["activeModule"]) => void;
  isAuthenticated: boolean;
  setAuthenticated: (val: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  logs: [],
  addLog: (log) => set((state) => ({ logs: [log, ...state.logs].slice(0, 100) })),
  activeSession: null,
  setActiveSession: (id) => set({ activeSession: id }),
  activeModule: "dashboard",
  setActiveModule: (module) => set({ activeModule: module }),
  isAuthenticated: false,
  setAuthenticated: (val) => set({ isAuthenticated: val }),
}));
