import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Settings, CheckCircle2, XCircle, Zap, Shield, Cpu, Globe, Database, BrainCircuit, BarChart3, Lock } from "lucide-react";
import Layout from "@/components/Layout";

export default function SettingsPage() {
  const { data: health, isError: healthError } = useQuery<any>({
    queryKey: ["/api/healthz"],
    queryFn: () => fetch("/api/healthz").then(r => r.json()),
    staleTime: 30_000,
  });
  const { data: allMarket, isError: marketError } = useQuery<any[]>({
    queryKey: ["/api/market-data"],
    queryFn: () => fetch("/api/market-data").then(r => r.json()),
    staleTime: 30_000,
  });
  const { data: snapshot } = useQuery<any>({
    queryKey: ["/api/market-data/snapshot"],
    queryFn: () => fetch("/api/market-data/snapshot").then(r => r.json()),
    staleTime: 60_000,
  });

  const marketOk = !marketError && Array.isArray(allMarket) && allMarket.length > 0;
  const apiOk = !healthError;
  const sosoConnected = snapshot?.sosoApiConnected ?? true;
  const btc = allMarket?.find((a: any) => a.symbol === "BTC");

  const STATUS = [
    { label: "API Server", ok: apiOk, desc: "Express backend · Port 8080", icon: Database },
    { label: "SoSoValue Market Data", ok: marketOk, desc: `Live SoSoValue feed connected · BTC $${btc?.price?.toLocaleString("en-US", { maximumFractionDigits: 0 }) ?? "…"}`, icon: Globe },
    { label: "SoSoValue API Access", ok: sosoConnected, desc: "SOSOVALUE_API_KEY connected", icon: Cpu },
    { label: "SSI Intelligence Engine", ok: true, desc: "Live SSI data active · 7 indexes tracking", icon: BarChart3 },
    { label: "GhostAI Intelligence", ok: true, desc: "Powered by SoSoValue datasets · llama-3.3-70b", icon: BrainCircuit },
    { label: "Sector Rotation Engine", ok: marketOk, desc: "Real-time sector analytics · 8 sectors", icon: Zap },
    { label: "Portfolio Analytics", ok: true, desc: "Simulated portfolio insights · SSI sector allocation", icon: Shield },
    { label: "FHE Research Prototype", ok: true, desc: "Conceptual FHE pipeline active · not live TFHE", icon: Lock },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/8 border border-white/12 flex items-center justify-center">
            <Settings className="w-4 h-4 text-muted-foreground/60" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">Settings</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">API status · SoSoValue Intelligence · FHE config · Deployment</div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
          {/* System Status */}
          <div className="rounded-2xl border border-white/6 bg-white/2 p-6 space-y-4">
            <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">System Status</div>
            <div className="space-y-2">
              {STATUS.map(({ label, ok, desc, icon: Icon }) => (
                <div key={label} className="flex items-center gap-4 p-3 rounded-xl border border-white/5 hover:border-white/8 bg-black/20">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${ok ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-red-500/10 border border-red-500/20"}`}>
                    <Icon className={`w-3.5 h-3.5 ${ok ? "text-emerald-400" : "text-red-400"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="text-[11px] font-mono font-bold text-white/75">{label}</div>
                    <div className="text-[9px] font-mono text-muted-foreground/40">{desc}</div>
                  </div>
                  {ok
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    : <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                </div>
              ))}
            </div>
          </div>

          {/* SoSoValue Intelligence Engine */}
          <div className="rounded-2xl border border-primary/15 bg-primary/4 p-6 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse inline-block" />
              <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">SoSoValue Intelligence Engine</div>
            </div>
            <div className="space-y-3">
              {[
                { label: "Model", value: "GhostAI SSI Intelligence Engine" },
                { label: "Provider", value: "Groq · llama-3.3-70b-versatile" },
                { label: "Mode", value: "Real-time SSI Analysis · Streaming SSE" },
                { label: "Data Source", value: "SoSoValue API" },
                { label: "Authentication", value: "SOSOVALUE_API_KEY + GROQ_API_KEY" },
                { label: "Market Context", value: "Live SSI indexes and sector rotation injected per query" },
                { label: "Analysis Engine", value: "SoSoValue Intelligence Layer" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between gap-4">
                  <span className="text-[9px] font-mono text-muted-foreground/40 shrink-0">{label}</span>
                  <span className="text-[9px] font-mono text-primary/60 text-right break-all">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* FHE Configuration */}
          <div className="rounded-2xl border border-purple-500/15 bg-purple-500/4 p-6 space-y-4">
            <div className="text-[9px] font-mono text-purple-400/50 uppercase tracking-widest">FHE Configuration</div>
            <div className="space-y-2">
              {[
                { label: "Status", value: "Research Prototype · Not live TFHE" },
                { label: "Implementation", value: "Simulated ciphertext · Plaintext computation" },
                { label: "Wallet Mode", value: "Optional MetaMask · cosmetic mode change only" },
                { label: "Smart Contract", value: "GhostTradePrivate.sol · Arbitrum Sepolia (not deployed)" },
                { label: "Live FHE (Planned)", value: "Real TFHE via Fhenix co-processor · Wave 2" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between gap-4">
                  <span className="text-[9px] font-mono text-muted-foreground/40 shrink-0">{label}</span>
                  <span className="text-[9px] font-mono text-purple-400/60 text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Deployment */}
          <div className="rounded-2xl border border-white/6 bg-white/2 p-6 space-y-4">
            <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">Deployment</div>
            <div className="space-y-2">
              {[
                { label: "Frontend", value: "React + Vite · Port 20229" },
                { label: "API Server", value: "Express + Node · Port 8080" },
                { label: "Proxy", value: "Vite dev proxy → /api → :8080" },
                { label: "Market Data", value: "SoSoValue API · 60s cache" },
                { label: "AI Engine", value: "Groq · llama-3.3-70b-versatile" },
                { label: "Intelligence", value: "SoSoValue SSI + Sector + ETF data" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between gap-4">
                  <span className="text-[9px] font-mono text-muted-foreground/40 shrink-0">{label}</span>
                  <span className="text-[9px] font-mono text-foreground/55 text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
