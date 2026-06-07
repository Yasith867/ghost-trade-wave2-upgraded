import React, { useEffect, useState, useMemo } from "react";
import { Link } from "wouter";
import { Shield, BrainCircuit, BarChart3, Thermometer, Coins, Lock, Zap, ArrowRight, Radio, ExternalLink, Activity, TrendingUp } from "lucide-react";

import Layout from "@/components/Layout";

const FEATURES = [
  { icon: BrainCircuit, title: "GhostAI", desc: "SoSoValue Intelligence Engine — live SSI indexes, ETF flows, sector rotation injected into every query.", color: "#10b981", href: "/ghostai" },
  { icon: TrendingUp, title: "ETF Intelligence", desc: "BTC & ETH ETF net inflows, 30-day trend charts, momentum scores, and GhostAI ETF analysis.", color: "#3b82f6", href: "/etf" },
  { icon: BarChart3, title: "SSI Indexes", desc: "SoSoValue-style smart sector indexes: ssiMAG7, ssiAI, ssiDeFi, ssiL1, and more.", color: "#6366f1", href: "/ssi" },
  { icon: Thermometer, title: "Sector Rotation", desc: "Real-time sector heatmap with 8 sectors powered by live SoSoValue data.", color: "#a855f7", href: "/sectors" },
  { icon: Lock, title: "FHE Research", desc: "FHE-inspired privacy prototype — conceptual workflow exploring encrypted strategy computation. Not live TFHE.", color: "#f59e0b", href: "/terminal" },
  { icon: Coins, title: "SOSO Ecosystem", desc: "SOSO token, SoDEX, TokenBar, SSI Protocol, and ValueChain all in one view.", color: "#06b6d4", href: "/ecosystem" },
  { icon: Shield, title: "Portfolio Intel", desc: "Simulated portfolio with SSI sector allocation breakdown and GhostAI analysis.", color: "#8b5cf6", href: "/portfolio" },
  { icon: Activity, title: "Watchlists", desc: "Token watchlists with live BTC, ETH, SOL prices and SSI sector context.", color: "#f97316", href: "/watchlists" },
];

const LIVE_NARRATIVES = [
  "ssiMAG7 holding +0.7% — BTC & ETH momentum intact",
  "DeFi sector rotating up — UNI, AAVE showing strength",
  "AI sector correcting after overbought signal — watch TAO",
  "Layer1 correlation with BTC at 0.91 — index tracking tight",
  "FHE prototype: conceptual encryption workflow active",
  "Capital flowing from NFT → RWA — institutional signal",
  "GhostAI: Sector rotation to DeFi confirmed — SSI trigger",
  "ssiLayer1 +0.5% — SOL & AVAX both positive 24h",
  "Meme sector cooling — high beta exposure warning",
  "SoDEX volume uptick — encrypted execution rising",
  "GameFi underperforming all SSI indexes — reduce exposure",
  "RWA sector gaining traction — ondo-finance +2.1%",
];

function useTicker(items: string[], interval = 3600) {
  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState(true);
  useEffect(() => {
    const iv = setInterval(() => {
      setFade(false);
      setTimeout(() => { setIdx(i => (i + 1) % items.length); setFade(true); }, 280);
    }, interval);
    return () => clearInterval(iv);
  }, [items.length, interval]);
  return { text: items[idx], fade };
}

function HeroGlow() {
  return (
    <>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #10b981 0%, transparent 70%)", animation: "homePulse 6s ease-in-out infinite" }} />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)", animation: "homePulse 9s ease-in-out infinite reverse" }} />
        <div className="absolute bottom-1/3 right-1/4 w-[250px] h-[250px] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(circle, #a855f7 0%, transparent 70%)", animation: "homePulse 7s ease-in-out infinite 2s" }} />
        {/* Grid lines */}
        <div className="absolute inset-0" style={{
          backgroundImage: "linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
      </div>
      <style>{`
        @keyframes homePulse { 0%,100% { transform: translate(-50%,-50%) scale(1); opacity: 0.07; } 50% { transform: translate(-50%,-50%) scale(1.15); opacity: 0.12; } }
        @keyframes heroTextGlow { 0%,100% { text-shadow: 0 0 40px rgba(16,185,129,0.3), 0 0 80px rgba(16,185,129,0.1); } 50% { text-shadow: 0 0 60px rgba(16,185,129,0.5), 0 0 120px rgba(16,185,129,0.2), 0 0 200px rgba(16,185,129,0.08); } }
        @keyframes featureFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(16px); } to { opacity:1; transform: translateY(0); } }
        @keyframes scanLine { from { transform: translateY(-100%); } to { transform: translateY(100vh); } }
      `}</style>
    </>
  );
}

function FeatureCard({ icon: Icon, title, desc, color, href, delay }: typeof FEATURES[0] & { delay: number }) {
  return (
    <Link href={href}
      className="block rounded-2xl border p-5 cursor-pointer group relative overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1"
      style={{
        borderColor: `${color}20`,
        background: `linear-gradient(135deg, ${color}06 0%, transparent 60%)`,
        animation: `fadeUp 0.6s ease both ${delay}ms`,
      }}
    >
        <div className="absolute top-0 left-0 right-0 h-px transition-opacity duration-300 opacity-40 group-hover:opacity-80"
          style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
        <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110"
          style={{ background: `${color}12`, border: `1px solid ${color}25`, boxShadow: `0 0 16px ${color}15` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <div className="text-sm font-mono font-bold text-white/85 mb-1.5">{title}</div>
        <div className="text-[11px] font-mono text-muted-foreground/45 leading-relaxed">{desc}</div>
        <div className="flex items-center gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <span className="text-[9px] font-mono tracking-wider" style={{ color }}>Open</span>
          <ArrowRight className="w-2.5 h-2.5" style={{ color }} />
        </div>
    </Link>
  );
}

function FHEFlow() {
  const steps = [
    { label: "Strategy Input", icon: "🔑", color: "#10b981" },
    { label: "Encrypt (Prototype)", icon: "🔐", color: "#3b82f6" },
    { label: "Compute (Simulated)", icon: "⚡", color: "#a855f7" },
    { label: "Decrypt (Prototype)", icon: "🔓", color: "#f59e0b" },
    { label: "Execute (Planned)", icon: "🚀", color: "#6b7280" },
  ];
  return (
    <div className="flex items-center gap-2 flex-wrap justify-center">
      {steps.map((s, i) => (
        <React.Fragment key={s.label}>
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
              style={{ background: `${s.color}10`, border: `1px solid ${s.color}25`, boxShadow: `0 0 12px ${s.color}12` }}>
              {s.icon}
            </div>
            <span className="text-[8px] font-mono text-center" style={{ color: `${s.color}80` }}>{s.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className="text-muted-foreground/20 font-mono text-xs mb-4">→</div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function Home() {
  const { text, fade } = useTicker(LIVE_NARRATIVES, 3600);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 50); }, []);

  return (
    <Layout>
      <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
        <HeroGlow />

        {/* ── Hero Section ── */}
        <section className="relative min-h-screen flex flex-col items-center justify-center px-8 py-20 text-center">
          {/* Live badge */}
          <div className="flex items-center gap-2 mb-8 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5"
            style={{ animation: "fadeUp 0.4s ease both 100ms" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[9px] font-mono text-primary/70 tracking-widest uppercase">Live · FHE Research Prototype · SoSoValue Ecosystem</span>
          </div>

          {/* Main title */}
          <h1
            className="font-black tracking-tighter leading-none mb-4 select-none"
            style={{
              fontSize: "clamp(72px, 12vw, 160px)",
              background: "linear-gradient(135deg, #ffffff 0%, #10b981 40%, #3b82f6 70%, #a855f7 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              animation: mounted ? "heroTextGlow 4s ease-in-out infinite, fadeUp 0.7s ease both 200ms" : "none",
            }}
          >
            GHOSTTRADE
          </h1>

          <p className="text-lg font-mono text-muted-foreground/60 mb-2 tracking-wide"
            style={{ animation: "fadeUp 0.6s ease both 350ms" }}>
            Private SoSoValue Intelligence Terminal
          </p>
          <p className="text-sm font-mono text-muted-foreground/35 max-w-md mb-12"
            style={{ animation: "fadeUp 0.6s ease both 450ms" }}>
            Privacy-first architecture · Live SSI sector indexes · SoSoValue AI intelligence · FHE research prototype
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-4 flex-wrap justify-center mb-16"
            style={{ animation: "fadeUp 0.6s ease both 550ms" }}>
            <Link href="/terminal"
              className="group relative flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-mono font-bold text-sm text-black bg-primary hover:bg-primary/85 transition-all duration-200 shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.5)] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <Shield className="w-4 h-4" />
              Enter Terminal
            </Link>
            <Link href="/ghostai"
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-mono font-bold text-sm text-primary border border-primary/30 bg-primary/6 hover:border-primary/60 hover:bg-primary/12 transition-all duration-200">
              <BrainCircuit className="w-4 h-4" />
              Launch GhostAI
            </Link>
          </div>

          {/* Live Intel ticker */}
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl border border-white/6 bg-black/40 backdrop-blur-sm max-w-lg w-full"
            style={{ animation: "fadeUp 0.6s ease both 650ms" }}>
            <Radio className="w-3 h-3 text-primary/50 animate-pulse shrink-0" />
            <span className="text-[8px] font-mono text-primary/50 uppercase tracking-widest shrink-0">LIVE INTEL</span>
            <p className="text-[10px] font-mono text-foreground/50 truncate transition-all duration-280"
              style={{ opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(-3px)" }}>
              {text}
            </p>
          </div>
        </section>

        {/* ── Feature Grid ── */}
        <section className="relative px-8 py-20 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest mb-3">Platform Features</div>
            <h2 className="text-3xl font-mono font-black text-white/85">Intelligence. Privacy. Edge.</h2>
            <p className="text-sm font-mono text-muted-foreground/40 mt-2 max-w-lg mx-auto">
              Built around SoSoValue's SSI index ecosystem. FHE integration is a research prototype.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {FEATURES.map((f, i) => (
              <FeatureCard key={f.title} {...f} delay={i * 80} />
            ))}
          </div>
        </section>

        {/* ── FHE Explainer ── */}
        <section className="relative px-8 py-20">
          <div className="max-w-4xl mx-auto rounded-2xl border border-purple-500/20 p-10 text-center relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.06) 0%, rgba(0,0,0,0.6) 100%)" }}>
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
            <div className="w-12 h-12 rounded-xl bg-purple-500/12 border border-purple-500/25 flex items-center justify-center mx-auto mb-5">
              <Lock className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-2xl font-mono font-black text-white/85 mb-3">FHE-Inspired Privacy Architecture</h2>
            <p className="text-sm font-mono text-muted-foreground/45 max-w-xl mx-auto mb-8 leading-relaxed">
              This project includes a conceptual FHE workflow and research prototype. Full homomorphic encryption execution is not yet implemented. The pipeline below illustrates the intended privacy architecture.
            </p>
            <FHEFlow />
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { label: "Privacy Architecture", desc: "Conceptual design for encrypted strategy execution" },
                { label: "Signal Logic (Prototype)", desc: "Decision logic inspired by FHE computation model" },
                { label: "On-chain Execution (Planned)", desc: "Future: real TFHE via Fhenix co-processor" },
              ].map(item => (
                <div key={item.label} className="rounded-xl p-3 border border-purple-500/12 bg-purple-500/4">
                  <div className="text-[10px] font-mono font-bold text-purple-300/70 mb-1">{item.label}</div>
                  <div className="text-[9px] font-mono text-muted-foreground/40">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="relative px-8 py-12 border-t border-white/5">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-mono font-black text-white/80">GhostTrade <span className="text-primary/60">Private</span></div>
                <div className="text-[8px] font-mono text-muted-foreground/30">SoSoValue Intelligence Terminal · FHE research prototype</div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {[
                { label: "SoSoValue", href: "#" },
                { label: "SoDEX", href: "#" },
                { label: "SSI Protocol", href: "#" },
                { label: "GitHub", href: "#" },
              ].map(l => (
                <a key={l.label} href={l.href}
                  className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground/35 hover:text-muted-foreground/70 transition-colors">
                  {l.label} <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                </a>
              ))}
            </div>
            <div className="text-[8px] font-mono text-muted-foreground/20">
              © 2026 GhostTrade · FHE research prototype · SoSoValue-powered
            </div>
          </div>
        </footer>
      </div>
    </Layout>
  );
}
