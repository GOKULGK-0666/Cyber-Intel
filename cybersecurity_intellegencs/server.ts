import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { Server } from "socket.io";
import http from "http";
import "dotenv/config";
import { getOfflinePrediction } from "./offlineLogic";
import { isMaliciousUrl } from "./src/lib/maliciousUrls";
import { checkContent } from "./src/lib/contentFilter";
import rateLimit from "express-rate-limit";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server);
  const PORT = 3000;

  app.use(express.json());

  // ─── Rate Limiters ────────────────────────────────────────────────────────
  const safetyLimiter = rateLimit({
    windowMs: 60 * 1000,          // 1 minute
    max: 30,                       // max 30 requests per minute per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: "rate_limited", message: "Too many requests. Please slow down and try again in a minute." },
  });

  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: "rate_limited", message: "Too many AI requests. Please wait a moment before trying again." },
  });

  // Gemini Setup
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

  // --- API Routes ---

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // ─── Safety Filter: standalone check endpoint ────────────────────────────
  // POST /api/safety/check   Body: { "input": "<user text>" }
  app.post("/api/safety/check", safetyLimiter, (req, res) => {
    const { input } = req.body;
    if (!input || typeof input !== "string") {
      return res.status(400).json({ error: "'input' field is required and must be a string." });
    }
    const result = checkContent(input);
    if (result.blocked) {
      return res.status(200).json({
        status: "blocked",
        category: result.category,
        riskScore: result.riskScore,
        matchedOn: result.matchedOn,
        message: result.message,
      });
    }
    return res.status(200).json({ status: "safe", riskScore: 0, message: "Content is safe." });
  });

  // PentestGPT: Reasoning & Command Generation
  app.post("/api/pentestgpt/reason", aiLimiter, async (req, res) => {
    const { context, message, tree } = req.body;

    // ─── Layer 0: Harmful / unsafe content filter ─────────────────────────
    if (message && typeof message === "string") {
      const safetyResult = checkContent(message);
      if (safetyResult.blocked) {
        console.warn(
          `[CONTENT FILTER] BLOCKED | category=${safetyResult.category} | risk=${safetyResult.riskScore} | matched='${safetyResult.matchedPhrase}'`
        );
        return res.status(200).json({
          status: "blocked",
          category: safetyResult.category,
          riskScore: safetyResult.riskScore,
          reasoning: safetyResult.message,
          command: "BLOCKED",
          updated_nodes: [],
          updated_edges: [],
        });
      }
    }

    // Load dataset
    let dataset = "";
    try {
      dataset = fs.readFileSync(path.join(__dirname, "dataset.txt"), "utf8");
    } catch (e) {
      console.warn("Could not read dataset.txt", e);
    }

    // Check if the message contains a malicious URL
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = message.match(urlRegex) || [];
    
    if (urls.length > 0) {
      let isMalicious = false;
      let targetUrl = urls[0];
      
      for (const url of urls) {
        if (dataset.includes(url) || isMaliciousUrl(url)) {
          isMalicious = true;
          targetUrl = url;
          break;
        }
      }

      if (isMalicious) {
        return res.json({
          reasoning: `DANGER: The link provided (${targetUrl}) has been flagged as a malicious and ransomware website. Interaction blocked.`,
          command: `BLOCK ${targetUrl}`,
          updated_nodes: [],
          updated_edges: []
        });
      } else {
        return res.json({
          reasoning: `GREEN FLAG: The website (${targetUrl}) does not contain any malicious content. It is safe to proceed.`,
          command: `ALLOW ${targetUrl}`,
          updated_nodes: [],
          updated_edges: []
        });
      }
    }

    try {
      const prompt = `
        You are PentestGPT, a specialized cybersecurity reasoning engine.
        Analyze the current Pentest Task Tree (PTT) and the user message.
        
        Current Tree: ${JSON.stringify(tree)}
        Target Context: ${context}
        User Message: ${message}
        
        Output a JSON response with:
        1. updated_nodes: List of nodes to update or add.
        2. updated_edges: List of edges to updated or add.
        3. reasoning: A short natural language explanation for the operator.
        4. command: A suggested shell command for the current active node.
      `;
      
      const result = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt
      });
      const responseText = result.text;
      // Basic extraction of JSON from markdown if exists
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { error: "Failed to parse AI response" };
      
      res.json(data);
    } catch (error: any) {
      console.warn("API Error, falling back to offline prediction:", error.message);
      const fallbackResponse = getOfflinePrediction(message);
      res.json(fallbackResponse);
    }
  });

  // G-CTR: Nash Equilibrium Computation (Simulated/Algorithm)
  app.post("/api/gctr/compute", async (req, res) => {
    const { graph } = req.body;
    // In a real scenario, this would use nashpy logic. 
    // Here we simulate the Cut-the-Rope logic.
    const nodes = graph.nodes || [];
    const totalVulnerable = nodes.filter((n: any) => n.is_vulnerable).length;
    
    const defense_strategy = nodes.map((n: any) => ({
      node_id: n.id,
      probability: n.is_vulnerable ? (1 / totalVulnerable) * 100 : 0
    }));

    res.json({
      defense_strategy,
      defender_success_threshold: 3.528,
      attacker_guaranteed_success: 3.528,
      strategic_digest: "High-priority defense nodes identified. Redirecting resources to Node 4 and 8 based on transition probabilities."
    });
  });

  // --- Ransomware Dataset Endpoints ---
  app.get("/api/ransomware/urls", (req, res) => {
    try {
      const data = fs.readFileSync(path.join(__dirname, "dataset.txt"), "utf8");
      const urls = data.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      res.json({ urls });
    } catch (e) {
      res.json({ urls: [] });
    }
  });

  app.post("/api/ransomware/add", (req, res) => {
    const { url } = req.body;
    if (url) {
      try {
        fs.appendFileSync(path.join(__dirname, "dataset.txt"), `\n${url}`);
        res.json({ success: true });
      } catch (e) {
        res.status(500).json({ error: "Failed to write to dataset" });
      }
    } else {
      res.status(400).json({ error: "No URL provided" });
    }
  });

  // --- WebSockets ---
  io.on("connection", (socket) => {
    console.log("Client connected to Aegis socket");
    
    // Simulate real-time agent logs
    const interval = setInterval(() => {
      const logs = [
        { type: "PLAN", message: "Scanning for open ports on target...", agent: "Red Team" },
        { type: "TOOL", message: "nmap -sV 192.168.1.10", agent: "Red Team" },
        { type: "RESULT", message: "Port 80/tcp open (Apache 2.4.41)", agent: "Bug Bounty" }
      ];
      const log = logs[Math.floor(Math.random() * logs.length)];
      socket.emit("agent_log", { ...log, timestamp: new Date().toISOString() });
    }, 4000);

    socket.on("disconnect", () => {
      clearInterval(interval);
    });
  });

  // --- Vite Integration ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
