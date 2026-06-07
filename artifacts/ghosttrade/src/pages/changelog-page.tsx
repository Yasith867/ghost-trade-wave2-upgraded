import React, { useState } from "react";
import {
  CheckCircle2, Clock, FlaskConical, Zap, ArrowRight,
  GitBranch, Radio, Cpu, Lock, TrendingUp, BarChart3,
  BrainCircuit, Shield, Coins, ChevronDown, ChevronUp,
} from "lucide-react";
import Layout from "@/components/Layout";

type ReleaseStatus = "released" | "prototype" | "planned";
type ItemStatus = "done" | "partial" | "prototype" | "planned";

interface ChangeItem {
  text: string;
  status: ItemStatus;
  note?: string;
}

interface Release {
  version: string;
  date: string;
  tag: string;
  tagColor: string;
  icon: React.ElementType;
  iconColor: string;
  summary: string;
  status: ReleaseStatus;
  sections: { heading: string; items: ChangeItem[] }[];
}

const ITEM_META: Record<ItemStatus, { color: string; icon: React.ElementType; label: string }> = {
  done:      { color: "#10b981", icon: CheckCircle2, label: "Live"      },
  partial:   { color: "#f59e0b", icon: Radio,        label: "Partial"   },
  prototype: { color: "#a855f7", icon: FlaskConical, label: "Prototype" },
  planned:   { color: "#6b7280", icon: Clock,        label: "Planned"   },
};

const RELEASES: Release[] = [
  {
    version: "Wave 2",
    date: "Target: Late 2026",
    tag: "Roadmap",
    tagColor: "border-blue-500/30 bg-blue-500/8 text-blue-400",
    icon: Zap,
    iconColor: "text-blue-400",
    summary: "Live FHE execution, on-chain deployment, and SoDEX private trade routing.",
    status: "planned",
    sections: [
      {
        heading: "FHE & Privacy",
        items: [
          { text: "Real TFHE execution via Fhenix co-processor", status: "planned", note: "Replaces current LCG hex simulation with real FHE library calls" },
          { text: "On-chain signal submission via GhostTradePrivate.sol", status: "planned", note: "Deploy to Arbitrum Sepolia; wire frontend executionEngine.ts to submit transactions" },
          { text: "EIP-712 permit system for decryptForView", status: "planned", note: "Wallet-signed permits for reveal authorization" },
          { text: "SoDEX Wave 2 private execution routing", status: "planned", note: "decryptForTx payload routed to SoDEX execution layer" },
        ],
      },
      {
        heading: "Market Intelligence",
        items: [
          { text: "Deep ETF history via SoSoValue historical endpoint", status: "planned" },
          { text: "Cross-SSI correlation matrix and rotation prediction", status: "planned" },
          { text: "Real-time SSI momentum alerts and threshold triggers", status: "planned" },
          { text: "Watchlist expansion: all SoSoValue-indexed tokens", status: "planned" },
        ],
      },
      {
        heading: "Portfolio & AI",
        items: [
          { text: "Portfolio wallet balance sync via wallet provider", status: "planned" },
          { text: "GhostAI multi-turn strategy sessions with memory", status: "planned" },
          { text: "Portfolio-aware AI prompting with live holdings context", status: "planned" },
          { text: "SSI-based portfolio allocation recommendations", status: "planned" },
        ],
      },
    ],
  },
  {
    version: "v1.0.0",
    date: "June 2026",
    tag: "Current Release",
    tagColor: "border-emerald-500/30 bg-emerald-500/8 text-emerald-400",
    icon: Shield,
    iconColor: "text-primary",
    summary: "Full SoSoValue intelligence platform. GhostAI, ETF & SSI intelligence, sector rotation, FHE research prototype, and the complete terminal UI.",
    status: "released",
    sections: [
      {
        heading: "GhostAI Intelligence",
        items: [
          { text: "GhostAI: live Groq streaming (llama-3.3-70b-versatile)", status: "done" },
          { text: "SSI + ETF market context injected per query", status: "done" },
          { text: "Signal-aware prompting: AI receives signal type and confidence", status: "done" },
          { text: "Quick prompts: signal explain, strongest sector, ETF narrative, SOSO ecosystem", status: "done" },
          { text: "12-message conversation history retained per session", status: "done" },
        ],
      },
      {
        heading: "ETF Intelligence",
        items: [
          { text: "BTC & ETH ETF net inflow cards with 30-day trend charts", status: "done" },
          { text: "ETF momentum score and A–F grade", status: "done" },
          { text: "ETF vs SSI comparison: alignment scoring per index", status: "done" },
          { text: "30-day ETF history (SoSoValue endpoint; synthetic fallback)", status: "partial", note: "Falls back to synthetic daily data when SoSoValue historical endpoint is unavailable" },
        ],
      },
      {
        heading: "SSI Indexes",
        items: [
          { text: "SSI Indexes page: ssiMAG7, ssiAI, ssiDeFi, ssiL1, ssiL2, ssiMeme, ssiRWA", status: "done" },
          { text: "SSI Leaderboard: all indexes ranked by 24h performance", status: "done" },
          { text: "SSI Rotation History: 14-day area chart + radar snapshot vs 7D prior", status: "done" },
          { text: "Live SSI data via SoSoValue API (quota-dependent)", status: "partial", note: "Returns neutral values when SoSoValue rate limit is hit" },
        ],
      },
      {
        heading: "Market Data",
        items: [
          { text: "BTC / ETH / SOL live prices via Binance public API", status: "done" },
          { text: "Sector heatmap: 8 sectors via SoSoValue sector rotation endpoint", status: "partial", note: "Endpoint intermittently unavailable; returns empty-array fallback" },
          { text: "SoSoValue Ecosystem Health Score (A–F graded)", status: "done" },
          { text: "Protocol Analytics: SoDEX, TokenBar, SSI Protocol, ValueChain", status: "done" },
          { text: "SOSO Token Intelligence page", status: "partial", note: "Shows placeholder when SoSoValue token endpoint is unavailable" },
          { text: "60s in-memory cache on all SoSoValue endpoints", status: "done" },
        ],
      },
      {
        heading: "Signal Generation",
        items: [
          { text: "BUY / SELL / HOLD signal logic from 24h change + sentiment score", status: "done" },
          { text: "Sentiment scoring from Binance price + volume/market-cap ratio", status: "done" },
          { text: "Confidence score computed from signal strength (50–95%)", status: "done" },
          { text: "Signal history: last 10 signals in localStorage", status: "done" },
        ],
      },
      {
        heading: "FHE Research Prototype",
        items: [
          { text: "5-step FHE evaluation trace panel with animated ciphertext reveal", status: "prototype", note: "Simulated ciphertext via LCG hex generator; signal logic runs on plaintext" },
          { text: "encryptInputs / encryptThresholds steps", status: "prototype" },
          { text: "runEncryptedLogic step (plaintext computation, conceptual FHE model)", status: "prototype" },
          { text: "decryptForView step (returns plaintext; intended to require wallet permit in Wave 2)", status: "prototype" },
          { text: "prepareDecryptForTx payload object (no on-chain submission)", status: "prototype" },
          { text: "GhostTradePrivate.sol smart contract source (Arbitrum Sepolia target, not deployed)", status: "prototype" },
          { text: "MetaMask wallet connection (display mode change only)", status: "done" },
        ],
      },
      {
        heading: "UI & Frontend",
        items: [
          { text: "Full trading terminal: asset picker, signal card, SSI board, sector heatmap", status: "done" },
          { text: "Live narrative feed: auto-generated market narratives from SSI + Binance data", status: "done" },
          { text: "Market Overview mini-ticker: BTC / ETH / SOL with clickable selection", status: "done" },
          { text: "Portfolio page (simulated holdings; no wallet sync)", status: "prototype" },
          { text: "Watchlists page (live BTC/ETH/SOL; other assets placeholder)", status: "prototype" },
          { text: "Alerts panel (component state; no persistence or live triggers)", status: "prototype" },
          { text: "Dev Status audit page: complete feature-by-feature breakdown", status: "done" },
          { text: "Settings page: system status, GhostAI config, FHE config, deployment info", status: "done" },
        ],
      },
    ],
  },
  {
    version: "v0.9.0",
    date: "May 2026",
    tag: "Alpha",
    tagColor: "border-purple-500/30 bg-purple-500/8 text-purple-400",
    icon: FlaskConical,
    iconColor: "text-purple-400",
    summary: "FHE prototype pipeline, execution engine, smart contract source, and the SoSoValue data integration layer.",
    status: "released",
    sections: [
      {
        heading: "FHE Pipeline & Execution",
        items: [
          { text: "Server-side FHE simulation pipeline in fhe.ts", status: "done" },
          { text: "LCG-based hex generator for deterministic ciphertext appearance", status: "done" },
          { text: "prepareDecryptForTx execution engine (executionEngine.ts)", status: "done" },
          { text: "GhostTradePrivate.sol: submitEncryptedSignal, requestPermit, decryptForView, decryptForTx, publishDecryptResult", status: "done" },
        ],
      },
      {
        heading: "SoSoValue Data Layer",
        items: [
          { text: "sosovalue.ts: token prices, ETF flows, SSI indexes, sectors", status: "done" },
          { text: "60s TTL in-memory cache to avoid SoSoValue rate limits", status: "done" },
          { text: "GET /api/market-data/etf-flows, /ssi-indexes, /sectors, /snapshot endpoints", status: "done" },
          { text: "POST /api/analyze: FHE pipeline + signal generation", status: "done" },
        ],
      },
      {
        heading: "UI Foundations",
        items: [
          { text: "FHE Evaluation Trace panel: character-by-character decryption reveal", status: "done" },
          { text: "CinematicLoader: animated step-by-step loading sequence", status: "done" },
          { text: "Signal history hook with localStorage persistence", status: "done" },
          { text: "Auto-refresh countdown ring (30s interval)", status: "done" },
        ],
      },
    ],
  },
  {
    version: "v0.8.0",
    date: "April 2026",
    tag: "Foundation",
    tagColor: "border-white/15 bg-white/4 text-white/40",
    icon: Cpu,
    iconColor: "text-muted-foreground/50",
    summary: "Monorepo setup, Binance price feed, Express API scaffold, React frontend, and OpenAPI codegen pipeline.",
    status: "released",
    sections: [
      {
        heading: "Infrastructure",
        items: [
          { text: "pnpm workspaces monorepo: api-server, ghosttrade, api-spec", status: "done" },
          { text: "Orval OpenAPI codegen: typed React Query hooks from spec", status: "done" },
          { text: "esbuild CJS bundle for Express server", status: "done" },
          { text: "Pino structured logging on all API endpoints", status: "done" },
          { text: "Zod v4 request validation", status: "done" },
        ],
      },
      {
        heading: "Data & API",
        items: [
          { text: "Binance public REST API integration for BTC/ETH/SOL prices", status: "done" },
          { text: "Sentiment score computation from 24h change and volume/market-cap ratio", status: "done" },
          { text: "GET /api/market-data, /api/market-data/:symbol, /api/healthz", status: "done" },
          { text: "POST /api/chat: GhostAI streaming via Groq SSE", status: "done" },
        ],
      },
      {
        heading: "Frontend Scaffold",
        items: [
          { text: "React 19 + Vite 7, Tailwind CSS v4, shadcn/ui, JetBrains Mono", status: "done" },
          { text: "Wouter client-side routing with sidebar navigation", status: "done" },
          { text: "Recharts for all data visualization", status: "done" },
          { text: "Dark theme enforced globally; responsive sidebar with collapse", status: "done" },
        ],
      },
    ],
  },
];

const STATUS_BADGE: Record<ReleaseStatus, { label: string; class: string }> = {
  released:  { label: "Released",  class: "border-emerald-500/25 bg-emerald-500/8 text-emerald-400" },
  prototype: { label: "Prototype", class: "border-purple-500/25 bg-purple-500/8 text-purple-400" },
  planned:   { label: "Planned",   class: "border-blue-500/25 bg-blue-500/8 text-blue-400" },
};

function ItemRow({ item }: { item: ChangeItem }) {
  const m = ITEM_META[item.status];
  const Icon = m.icon;
  return (
    <div className="flex items-start gap-2.5 py-2 border-b border-white/[0.03] last:border-0">
      <Icon className="w-3 h-3 shrink-0 mt-0.5" style={{ color: m.color }} />
      <div className="flex-1 min-w-0">
        <span className="text-[11px] font-mono text-white/65">{item.text}</span>
        {item.note && (
          <div className="text-[9px] font-mono text-muted-foreground/35 mt-0.5 leading-relaxed">{item.note}</div>
        )}
      </div>
      <span className="text-[8px] font-mono border rounded px-1.5 py-0.5 shrink-0"
        style={{ color: m.color, borderColor: `${m.color}30`, background: `${m.color}0d` }}>
        {m.label}
      </span>
    </div>
  );
}

function ReleaseCard({ release }: { release: Release }) {
  const [open, setOpen] = useState(release.status !== "planned");
  const Icon = release.icon;
  const sb = STATUS_BADGE[release.status];
  const isWave2 = release.status === "planned";

  const borderClass = isWave2
    ? "border-blue-500/20"
    : release.version === "v1.0.0"
    ? "border-primary/20"
    : "border-white/6";

  const headerBg = isWave2
    ? "bg-blue-500/4"
    : release.version === "v1.0.0"
    ? "bg-primary/4"
    : "bg-white/[0.015]";

  return (
    <div className={`rounded-2xl border overflow-hidden ${borderClass}`}>
      {/* Header */}
      <button
        className={`w-full flex items-start gap-4 p-5 text-left hover:brightness-110 transition-all ${headerBg}`}
        onClick={() => setOpen(v => !v)}
      >
        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
          isWave2 ? "bg-blue-500/10 border-blue-500/25" :
          release.version === "v1.0.0" ? "bg-primary/10 border-primary/25" :
          "bg-white/4 border-white/10"
        }`}>
          <Icon className={`w-4 h-4 ${release.iconColor}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-sm font-mono font-black text-white/85">{release.version}</span>
            <span className={`text-[8px] font-mono border rounded px-2 py-0.5 ${release.tagColor}`}>{release.tag}</span>
            <span className={`text-[8px] font-mono border rounded px-2 py-0.5 ${sb.class}`}>{sb.label}</span>
          </div>
          <div className="text-[9px] font-mono text-muted-foreground/40 mt-0.5">{release.date}</div>
          <div className="text-[11px] font-mono text-muted-foreground/50 mt-2 leading-relaxed max-w-xl">{release.summary}</div>
        </div>
        <div className="shrink-0 mt-1">
          {open
            ? <ChevronUp className="w-4 h-4 text-muted-foreground/25" />
            : <ChevronDown className="w-4 h-4 text-muted-foreground/25" />}
        </div>
      </button>

      {/* Body */}
      {open && (
        <div className="px-5 pb-5 space-y-5 border-t border-white/5">
          {release.sections.map(sec => (
            <div key={sec.heading} className="pt-4">
              <div className="text-[8px] font-mono text-muted-foreground/30 uppercase tracking-widest mb-2">{sec.heading}</div>
              <div className="space-y-0">
                {sec.items.map((item, i) => <ItemRow key={i} item={item} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ChangelogPage() {
  const totalDone = RELEASES.flatMap(r => r.sections.flatMap(s => s.items)).filter(i => i.status === "done").length;
  const totalPrototype = RELEASES.flatMap(r => r.sections.flatMap(s => s.items)).filter(i => i.status === "prototype").length;
  const totalPlanned = RELEASES.flatMap(r => r.sections.flatMap(s => s.items)).filter(i => i.status === "planned").length;
  const totalPartial = RELEASES.flatMap(r => r.sections.flatMap(s => s.items)).filter(i => i.status === "partial").length;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Page header */}
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.15)]">
            <GitBranch className="w-4 h-4 text-primary" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">Changelog</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">Release history · GhostTrade Private · Wave 2 roadmap</div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">

          {/* Summary strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Live", count: totalDone, color: "#10b981", icon: CheckCircle2 },
              { label: "Partial", count: totalPartial, color: "#f59e0b", icon: Radio },
              { label: "Prototype", count: totalPrototype, color: "#a855f7", icon: FlaskConical },
              { label: "Planned", count: totalPlanned, color: "#6b7280", icon: Clock },
            ].map(({ label, count, color, icon: Icon }) => (
              <div key={label} className="rounded-2xl border border-white/6 bg-white/[0.015] p-4">
                <Icon className="w-4 h-4 mb-2" style={{ color }} />
                <div className="text-2xl font-mono font-black" style={{ color }}>{count}</div>
                <div className="text-[9px] font-mono text-muted-foreground/40 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="rounded-xl border border-white/6 bg-white/[0.015] px-5 py-3">
            <div className="flex items-center flex-wrap gap-x-6 gap-y-2">
              {Object.entries(ITEM_META).map(([key, { color, icon: Icon, label }]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3" style={{ color }} />
                  <span className="text-[9px] font-mono" style={{ color }}>{label}</span>
                  <span className="text-[9px] font-mono text-muted-foreground/25">—</span>
                  <span className="text-[9px] font-mono text-muted-foreground/40">
                    {key === "done" && "Fully functional with real data"}
                    {key === "partial" && "Works; external API dependency"}
                    {key === "prototype" && "Conceptual / simulated data"}
                    {key === "planned" && "Designed but not yet built"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline connector + releases */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[19px] top-10 bottom-0 w-px bg-gradient-to-b from-primary/20 via-white/8 to-transparent pointer-events-none" />

            <div className="space-y-4">
              {RELEASES.map((r, i) => (
                <div key={r.version} className="relative flex gap-5">
                  {/* Timeline dot */}
                  <div className={`mt-[22px] w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 z-10 ${
                    i === 0 ? "border-blue-500/40 bg-blue-500/10" :
                    i === 1 ? "border-primary/40 bg-primary/10" :
                    "border-white/12 bg-black/60"
                  }`}>
                    {i === 1 && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                    {i !== 1 && (
                      <ArrowRight className={`w-3 h-3 ${
                        i === 0 ? "text-blue-400/60" : "text-muted-foreground/30"
                      }`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <ReleaseCard release={r} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer note */}
          <div className="rounded-xl border border-white/5 bg-white/[0.01] px-5 py-4 text-[10px] font-mono text-muted-foreground/30 leading-relaxed">
            <strong className="text-muted-foreground/45">About this changelog: </strong>
            Items marked <span className="text-emerald-400/70">Live</span> use real market data from Binance or SoSoValue.
            Items marked <span className="text-amber-400/70">Partial</span> depend on SoSoValue API quota and may fall back to neutral/synthetic values.
            Items marked <span className="text-purple-400/70">Prototype</span> are implemented but use simulated or placeholder data — they illustrate the intended design, not live functionality.
            Items marked <span className="text-white/25">Planned</span> are scoped for Wave 2 and beyond.
          </div>
        </div>
      </div>
    </Layout>
  );
}
