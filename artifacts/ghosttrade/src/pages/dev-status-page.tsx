import React, { useState } from "react";
import {
  CheckCircle2, AlertCircle, FlaskConical, Clock,
  ChevronDown, ChevronUp, Shield,
} from "lucide-react";
import Layout from "@/components/Layout";

type StatusType = "working" | "partial" | "prototype" | "planned";

interface Feature {
  name: string;
  detail: string;
  status: StatusType;
  layer: string;
}

const STATUS_META: Record<StatusType, { label: string; icon: React.ElementType; color: string; bg: string; border: string }> = {
  working: {
    label: "Fully Working",
    icon: CheckCircle2,
    color: "#10b981",
    bg: "bg-emerald-500/6",
    border: "border-emerald-500/20",
  },
  partial: {
    label: "Partially Working",
    icon: AlertCircle,
    color: "#f59e0b",
    bg: "bg-amber-500/6",
    border: "border-amber-500/20",
  },
  prototype: {
    label: "Prototype",
    icon: FlaskConical,
    color: "#a855f7",
    bg: "bg-purple-500/6",
    border: "border-purple-500/20",
  },
  planned: {
    label: "Planned",
    icon: Clock,
    color: "#6b7280",
    bg: "bg-white/2",
    border: "border-white/8",
  },
};

const STATUS_DESCS: Record<StatusType, string> = {
  working: "Feature is live and fully functional with real data.",
  partial: "Feature works but depends on an external API that is intermittently unavailable, or has a known limitation.",
  prototype: "Feature is built and demonstrates the intended concept using simulated or synthetic data. Not production-ready.",
  planned: "Feature is designed and partially scaffolded but not yet implemented.",
};

const FEATURES: Feature[] = [
  // Data layer
  { layer: "Market Data", name: "BTC / ETH / SOL live prices", detail: "Binance public REST API. Refreshes every 30s with 60s in-memory cache on the server.", status: "working" },
  { layer: "Market Data", name: "BTC & ETH ETF net flows", detail: "SoSoValue API. Live when API key quota is available; falls back to neutral values.", status: "partial" },
  { layer: "Market Data", name: "SSI Indexes (MAG7, DeFi, AI, L1, L2, Meme, RWA)", detail: "SoSoValue API. Displayed in SSI Indexes, Leaderboard, and Rotation pages.", status: "partial" },
  { layer: "Market Data", name: "Sector rotation data", detail: "SoSoValue API. Intermittently unavailable; empty-array fallback shown when endpoint fails.", status: "partial" },
  { layer: "Market Data", name: "30-day ETF flow history", detail: "SoSoValue historical endpoint attempted first; synthetic daily data generated from current netflow as fallback.", status: "prototype" },
  { layer: "Market Data", name: "SOSO token price & metrics", detail: "SoSoValue token endpoint attempted; no public fallback exists. Shows placeholder when unavailable.", status: "prototype" },
  { layer: "Market Data", name: "Ecosystem health score", detail: "Computed server-side from ETF flow, SSI momentum, sector activity, and market sentiment. Fully algorithmic.", status: "working" },
  { layer: "Market Data", name: "ETF momentum score & grade", detail: "Derived from BTC/ETH ETF net flows. Returns neutral grade when SoSoValue data is unavailable.", status: "working" },

  // AI
  { layer: "GhostAI", name: "GhostAI chat (Groq llama-3.3-70b)", detail: "Live streaming via Groq API with SSE. Market context injected per request. Requires GROQ_API_KEY.", status: "working" },
  { layer: "GhostAI", name: "Sector, ETF, and SSI context injection", detail: "Live BTC/ETH/SOL prices, SSI MAG7, and sentiment score sent to AI with every request.", status: "working" },
  { layer: "GhostAI", name: "Signal-aware AI prompting", detail: "When a signal is generated, the AI receives signal type and confidence for contextual analysis.", status: "working" },

  // Signal Generation
  { layer: "Signal Generation", name: "Sentiment score computation", detail: "Computed from 24h price change and volume/market-cap ratio using Binance data.", status: "working" },
  { layer: "Signal Generation", name: "BUY / SELL / HOLD signal logic", detail: "Plaintext if-statement logic: change_24h + sentiment_score thresholds. Runs on live Binance prices.", status: "working" },
  { layer: "Signal Generation", name: "Confidence score", detail: "Computed from signal strength — distance from thresholds. Range 50–95%.", status: "working" },
  { layer: "Signal Generation", name: "Signal history (session)", detail: "Last 10 signals stored in localStorage. Cleared when localStorage is cleared.", status: "working" },

  // FHE Pipeline
  { layer: "FHE Pipeline", name: "encryptInputs step", detail: "Generates simulated ciphertext using a Linear Congruential Generator (LCG). No real FHE library. Visual prototype only.", status: "prototype" },
  { layer: "FHE Pipeline", name: "encryptThresholds step", detail: "Same LCG-based hex simulation. Decision thresholds represented as fake ciphertext strings.", status: "prototype" },
  { layer: "FHE Pipeline", name: "runEncryptedLogic step", detail: "Signal logic runs on raw plaintext. Ciphertext display is cosmetic. Intended to show the FHE computation model.", status: "prototype" },
  { layer: "FHE Pipeline", name: "decryptForView step", detail: "Returns the plaintext signal directly. No actual decryption occurs. Wallet connection changes a display label only.", status: "prototype" },
  { layer: "FHE Pipeline", name: "prepareDecryptForTx step", detail: "Generates a structured JavaScript payload object. No blockchain transaction is created. Wave 2 target.", status: "prototype" },
  { layer: "FHE Pipeline", name: "Real TFHE library execution", detail: "No TFHE, Fhenix.js, Concrete-ML, or FHE library is used anywhere in this codebase.", status: "planned" },
  { layer: "FHE Pipeline", name: "Fhenix co-processor integration", detail: "On-chain FHE via Fhenix. Requires deploying the smart contract and integrating fhenix.js SDK.", status: "planned" },

  // Smart Contract
  { layer: "Smart Contract", name: "GhostTradePrivate.sol source", detail: "Solidity 0.8.19. Targets Arbitrum Sepolia testnet. Source exists at contracts/GhostTradePrivate.sol.", status: "working" },
  { layer: "Smart Contract", name: "On-chain deployment", detail: "Not deployed in this environment. forge create command is documented; requires a funded private key.", status: "planned" },
  { layer: "Smart Contract", name: "submitEncryptedSignal()", detail: "Contract function defined. Frontend executionEngine.ts generates the payload object but does not submit it.", status: "prototype" },
  { layer: "Smart Contract", name: "requestPermit() / EIP-712 signing", detail: "Contract function defined. Wallet permit signing is not wired to the UI.", status: "planned" },
  { layer: "Smart Contract", name: "SoDEX Wave 2 trade routing", detail: "decryptForTx payload generated client-side. On-chain SoDEX routing is not implemented.", status: "planned" },

  // Frontend Pages
  { layer: "Frontend", name: "Trading terminal (Signal + FHE panel)", detail: "Full UI: asset picker, signal card, FHE evaluation trace panel, GhostAI, SSI board, sector heatmap.", status: "working" },
  { layer: "Frontend", name: "FHE Evaluation Trace panel", detail: "Animated step-by-step display of the prototype pipeline with character-by-character output reveal.", status: "working" },
  { layer: "Frontend", name: "MetaMask wallet connection", detail: "Connects via window.ethereum. Changes the mode badge label and decryptForView description only.", status: "working" },
  { layer: "Frontend", name: "ETF Intelligence page (/etf)", detail: "BTC/ETH net inflow cards, 30-day chart, momentum score gauge, GhostAI ETF analysis.", status: "working" },
  { layer: "Frontend", name: "ETF vs SSI comparison (/etf/vs-ssi)", detail: "Composed chart, per-index alignment table, GhostAI narrative.", status: "working" },
  { layer: "Frontend", name: "SSI Leaderboard (/ssi/leaderboard)", detail: "All SSI indexes ranked by 24h performance with bar chart and GhostAI.", status: "working" },
  { layer: "Frontend", name: "SSI Rotation History (/ssi/rotation)", detail: "14-day area chart, radar chart (current vs 7D ago), capital rotation signals.", status: "working" },
  { layer: "Frontend", name: "SOSO Token Intelligence (/soso-token)", detail: "Shows live price if SoSoValue endpoint responds; otherwise placeholder. Protocol analytics table included.", status: "partial" },
  { layer: "Frontend", name: "SoSoValue Ecosystem page", detail: "Ecosystem Health Score with grade breakdown, Protocol Analytics panel, GhostAI commentary.", status: "working" },
  { layer: "Frontend", name: "Portfolio page", detail: "UI complete. Holdings, P&L, and allocation data are simulated — no real wallet balance sync.", status: "prototype" },
  { layer: "Frontend", name: "Watchlists page", detail: "UI complete. Live prices for BTC/ETH/SOL via Binance; other assets show placeholder values.", status: "prototype" },
  { layer: "Frontend", name: "Alerts panel", detail: "UI complete. Alert rules stored in component state — no persistence and no live trigger mechanism.", status: "prototype" },
  { layer: "Frontend", name: "Narrative Feed", detail: "Auto-generated market narratives from SSI index and sector data. Updates on Binance price refresh.", status: "working" },
];

const LAYERS = [...new Set(FEATURES.map(f => f.layer))];
const STATUS_ORDER: StatusType[] = ["working", "partial", "prototype", "planned"];

function FeatureRow({ f }: { f: Feature }) {
  const m = STATUS_META[f.status];
  const Icon = m.icon;
  return (
    <div className="flex items-start gap-3 px-4 py-3 border-b border-white/4 last:border-0 hover:bg-white/[0.015] transition-colors">
      <Icon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: m.color }} />
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-mono font-bold text-white/75">{f.name}</div>
        <div className="text-[10px] font-mono text-muted-foreground/40 mt-0.5 leading-relaxed">{f.detail}</div>
      </div>
      <span className="text-[8px] font-mono border rounded px-2 py-0.5 shrink-0 mt-0.5"
        style={{ color: m.color, borderColor: `${m.color}35`, background: `${m.color}0d` }}>
        {m.label}
      </span>
    </div>
  );
}

export default function DevStatusPage() {
  const [openLayers, setOpenLayers] = useState<Record<string, boolean>>(
    Object.fromEntries(LAYERS.map(l => [l, true]))
  );

  const counts = Object.fromEntries(
    STATUS_ORDER.map(s => [s, FEATURES.filter(f => f.status === s).length])
  );

  const toggle = (layer: string) => setOpenLayers(prev => ({ ...prev, [layer]: !prev[layer] }));

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.15)]">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">Development Status</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">Complete feature audit · GhostTrade Private · {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">

          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STATUS_ORDER.map(s => {
              const m = STATUS_META[s];
              const Icon = m.icon;
              return (
                <div key={s} className={`rounded-2xl border p-4 ${m.bg} ${m.border}`}>
                  <Icon className="w-4 h-4 mb-2" style={{ color: m.color }} />
                  <div className="text-2xl font-mono font-black" style={{ color: m.color }}>{counts[s]}</div>
                  <div className="text-[9px] font-mono text-muted-foreground/45 mt-0.5">{m.label}</div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="rounded-xl border border-white/6 bg-white/2 px-5 py-4">
            <div className="text-[9px] font-mono text-muted-foreground/35 uppercase tracking-widest mb-3">Status Definitions</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STATUS_ORDER.map(s => {
                const m = STATUS_META[s];
                const Icon = m.icon;
                return (
                  <div key={s} className="flex items-start gap-2">
                    <Icon className="w-3 h-3 mt-0.5 shrink-0" style={{ color: m.color }} />
                    <div>
                      <span className="text-[10px] font-mono font-bold" style={{ color: m.color }}>{m.label} — </span>
                      <span className="text-[10px] font-mono text-muted-foreground/45">{STATUS_DESCS[s]}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feature table by layer */}
          {LAYERS.map(layer => {
            const items = FEATURES.filter(f => f.layer === layer);
            const isOpen = openLayers[layer] ?? true;
            return (
              <div key={layer} className="rounded-2xl border border-white/6 bg-white/[0.015] overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-5 py-3.5 border-b border-white/5 hover:bg-white/2 transition-colors"
                  onClick={() => toggle(layer)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono font-black text-white/70">{layer}</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {STATUS_ORDER.map(s => {
                        const cnt = items.filter(f => f.status === s).length;
                        if (!cnt) return null;
                        const m = STATUS_META[s];
                        return (
                          <span key={s} className="text-[8px] font-mono border rounded px-1.5 py-0.5"
                            style={{ color: m.color, borderColor: `${m.color}30`, background: `${m.color}0d` }}>
                            {cnt} {m.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  {isOpen
                    ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground/30 shrink-0" />
                    : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/30 shrink-0" />}
                </button>
                {isOpen && items.map((f, i) => <FeatureRow key={i} f={f} />)}
              </div>
            );
          })}

          {/* Transparency note */}
          <div className="rounded-xl border border-white/5 bg-white/1 px-5 py-4 text-[10px] font-mono text-muted-foreground/35 leading-relaxed">
            <strong className="text-muted-foreground/55">Transparency note: </strong>
            GhostTrade Private is a full-stack crypto intelligence platform built around SoSoValue's SSI ecosystem.
            The FHE pipeline is a research prototype that illustrates the intended privacy architecture —
            it uses a deterministic hex generator to simulate ciphertext appearance, with signal computation
            running on plaintext values. No real FHE library (TFHE, Concrete-ML, Fhenix.js) is integrated.
            Live Fhenix co-processor integration and SoDEX Wave 2 on-chain execution are future development targets.
            All market data comes from Binance (prices) and SoSoValue (ETF flows, SSI indexes, sectors).
            GhostAI runs on Groq llama-3.3-70b-versatile with live market context injected per request.
          </div>
        </div>
      </div>
    </Layout>
  );
}
