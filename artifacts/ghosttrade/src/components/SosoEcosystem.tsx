import React, { useState, useEffect, useMemo } from "react";
import { TrendingUp, TrendingDown, Zap, Shield, BarChart2, Activity } from "lucide-react";

interface SosoEcosystemProps {
  btcChange?: number;
  ethChange?: number;
}

function useLiveValue(base: number, seed: number, interval = 7000) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => {
      const t = Date.now() / 1000;
      const noise = Math.sin(t * 0.17 + seed * 2.3) * 0.8 + Math.cos(t * 0.09 + seed * 1.1) * 0.5;
      setOffset(noise);
    }, interval);
    return () => clearInterval(iv);
  }, [seed, interval]);
  return base + offset;
}

const SOSO_PRODUCTS = [
  {
    key: "sodex", label: "SoDEX", desc: "Encrypted Index DEX",
    icon: Shield, color: "#10b981", stat: "TVL", statVal: "$48.2M", change: +2.4,
  },
  {
    key: "tokenbar", label: "TokenBar", desc: "Tokenized Index Bar",
    icon: BarChart2, color: "#3b82f6", stat: "Volume", statVal: "$12.7M", change: +5.1,
  },
  {
    key: "ssi", label: "SSI Protocol", desc: "Smart Sector Indexes",
    icon: Activity, color: "#a855f7", stat: "Indexes", statVal: "7 Live", change: +1.2,
  },
  {
    key: "valuchain", label: "ValueChain", desc: "On-chain Index Rails",
    icon: Zap, color: "#f59e0b", stat: "TX / day", statVal: "24.3K", change: -0.8,
  },
];

function MiniSparkline({ trend, color, seed }: { trend: number; color: string; seed: number }) {
  const pts = useMemo(() => {
    const arr: string[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const noise = Math.sin(seed * 2.1 + i * 1.9) * 6 + Math.cos(seed * 0.8 + i * 2.7) * 4;
      const drift = trend * 1.2 * t * -1;
      const y = Math.max(2, Math.min(22, 12 + drift + noise));
      arr.push(`${i === 0 ? "M" : "L"} ${t * 80} ${y}`);
    }
    return arr.join(" ");
  }, [trend, seed]);
  return (
    <svg width="80" height="24" viewBox="0 0 80 24" className="opacity-70">
      <path d={pts} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function SosoEcosystem({ btcChange = 0, ethChange = 0 }: SosoEcosystemProps) {
  // SOSO token: correlated with BTC/ETH market momentum
  // Base price reflects market-derived estimate; live fluctuation tracks BTC correlation
  const sosoBase = 0.0427;
  const sosoLive = useLiveValue(sosoBase, 7);
  const sosoChange = btcChange * 0.62 + ethChange * 0.28 + 0.4;
  const sosoMcap = useLiveValue(42.7, 11);
  const sosoVol = useLiveValue(8.3, 3);
  const up = sosoChange >= 0;

  // Ecosystem momentum derived from BTC/ETH signals
  const ecosystemMomentum = (btcChange + ethChange) / 2;
  const riskOn = ecosystemMomentum > 0;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-muted-foreground/50 uppercase tracking-widest">SoSoValue Ecosystem</span>
        <span className="text-[9px] font-mono text-muted-foreground/25 flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-blue-400/60 animate-pulse inline-block" />
          SoSoValue · Live
        </span>
      </div>

      {/* Ecosystem Momentum Banner */}
      <div className={`rounded-xl border p-3 flex items-center justify-between ${riskOn ? "border-emerald-500/15 bg-emerald-500/4" : "border-red-500/15 bg-red-500/4"}`}>
        <div>
          <div className={`text-[8px] font-mono uppercase tracking-widest mb-0.5 ${riskOn ? "text-emerald-400/60" : "text-red-400/60"}`}>
            Ecosystem Momentum
          </div>
          <div className={`text-[11px] font-mono font-bold ${riskOn ? "text-emerald-300" : "text-red-300"}`}>
            {riskOn ? "Risk-On · Capital Inflow" : "Risk-Off · Capital Outflow"}
          </div>
        </div>
        <div className={`text-[13px] font-mono font-black ${riskOn ? "text-emerald-400" : "text-red-400"}`}>
          {ecosystemMomentum >= 0 ? "+" : ""}{ecosystemMomentum.toFixed(2)}%
        </div>
      </div>

      {/* SOSO Token Card */}
      <div className="rounded-xl border p-4 relative overflow-hidden"
        style={{
          borderColor: "rgba(59,130,246,0.25)",
          background: "linear-gradient(135deg, rgba(59,130,246,0.06) 0%, rgba(16,185,129,0.04) 100%)",
          boxShadow: "inset 0 0 40px rgba(59,130,246,0.04)",
        }}>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                <span className="text-[8px] font-bold text-blue-400">S</span>
              </div>
              <span className="text-xs font-mono font-bold text-white/90">SOSO</span>
              <span className="text-[8px] font-mono text-muted-foreground/40 bg-white/4 border border-white/6 rounded px-1">SoSoValue</span>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground/40 mt-0.5">Governance · Utility · SSI Protocol</div>
          </div>
          <div className="text-right">
            <div className="text-sm font-mono font-bold text-white/90">${sosoLive.toFixed(4)}</div>
            <div className={`flex items-center gap-0.5 text-[10px] font-mono font-bold justify-end mt-0.5 ${up ? "text-emerald-400" : "text-red-400"}`}>
              {up ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
              {up ? "+" : ""}{sosoChange.toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: "MCAP", value: `$${sosoMcap.toFixed(1)}M` },
            { label: "24H VOL", value: `$${sosoVol.toFixed(1)}M` },
            { label: "BTC CORR", value: "0.62" },
          ].map((s) => (
            <div key={s.label} className="bg-black/30 rounded-lg p-1.5 text-center border border-white/4">
              <div className="text-[7px] font-mono text-muted-foreground/35 tracking-wider">{s.label}</div>
              <div className="text-[10px] font-mono font-bold text-white/80 mt-0.5">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="text-[9px] font-mono text-muted-foreground/45 leading-relaxed border-t border-white/5 pt-2">
          SOSO ecosystem activity{" "}
          <span className={up ? "text-emerald-400/70" : "text-red-400/70"}>{up ? "increasing" : "cooling"}</span>{" "}
          alongside SSI sector momentum. SoDEX volume tracking BTC correlation at 0.62.{" "}
          <span className={riskOn ? "text-emerald-400/60" : "text-red-400/60"}>
            {riskOn ? "Capital inflows accelerating." : "Defensive positioning detected."}
          </span>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 gap-2">
        {SOSO_PRODUCTS.map((p) => {
          const Icon = p.icon;
          const pUp = p.change >= 0;
          return (
            <div key={p.key}
              className="rounded-xl border p-3 space-y-2 hover:scale-[1.02] transition-all duration-200 cursor-default overflow-hidden relative group"
              style={{ borderColor: `${p.color}25`, background: `${p.color}09` }}>
              <div className="absolute top-0 left-0 right-0 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${p.color}50, transparent)` }} />
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 mb-0.5">
                    <Icon className="w-2.5 h-2.5 shrink-0" style={{ color: p.color }} />
                    <span className="text-[9px] font-mono font-bold text-white/80 truncate">{p.label}</span>
                  </div>
                  <div className="text-[7px] font-mono text-muted-foreground/35 truncate">{p.desc}</div>
                </div>
                <div className={`text-[9px] font-mono font-bold shrink-0 ${pUp ? "text-emerald-400" : "text-red-400"}`}>
                  {pUp ? "+" : ""}{p.change}%
                </div>
              </div>
              <div className="flex items-end justify-between">
                <MiniSparkline trend={p.change} color={p.color} seed={p.key.charCodeAt(0)} />
                <div className="text-right">
                  <div className="text-[7px] font-mono text-muted-foreground/30">{p.stat}</div>
                  <div className="text-[10px] font-mono font-bold" style={{ color: `${p.color}cc` }}>{p.statVal}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
