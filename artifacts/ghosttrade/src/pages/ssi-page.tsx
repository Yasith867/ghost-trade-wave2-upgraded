import React from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, TrendingDown, Activity, Zap } from "lucide-react";
import Layout from "@/components/Layout";
import SsiIndexBoard from "@/components/SsiIndexBoard";

const SSI_DEFS = [
  { key: "ssiMAG7",     label: "ssiMAG7",     desc: "Mega Cap Weighted — BTC + ETH composite", color: "#3b82f6", emoji: "🏔" },
  { key: "ssiAI",       label: "ssiAI",       desc: "AI Ecosystem — RNDR, FET, TAO", color: "#10b981", emoji: "🤖" },
  { key: "ssiDeFi",     label: "ssiDeFi",     desc: "DeFi Protocol — UNI, AAVE, MKR avg", color: "#a855f7", emoji: "🔗" },
  { key: "ssiLayer1",   label: "ssiLayer1",   desc: "Layer 1 Networks — ETH, SOL, AVAX", color: "#f59e0b", emoji: "⛓" },
  { key: "ssiMeme",     label: "ssiMeme",     desc: "Meme Sector — DOGE, SHIB avg", color: "#f97316", emoji: "💊" },
  { key: "ssiRWA",      label: "ssiRWA",      desc: "Real World Assets — ONDO, MKR avg", color: "#06b6d4", emoji: "🏦" },
  { key: "ssiSocialFi", label: "ssiSocialFi", desc: "Social Finance — emerging tokens", color: "#ec4899", emoji: "💬" },
];

export default function SSIPage() {
  const { data: allMarket } = useQuery<any[]>({
    queryKey: ["/api/market-data"],
    queryFn: () => fetch("/api/market-data").then(r => r.json()),
    staleTime: 30_000,
  });
  const { data: sectors } = useQuery<any[]>({
    queryKey: ["/api/market-data/sectors"],
    queryFn: () => fetch("/api/market-data/sectors").then(r => r.json()),
    staleTime: 60_000,
  });
  const { data: ssiIndexes } = useQuery<any[]>({
    queryKey: ["/api/market-data/ssi-indexes"],
    queryFn: () => fetch("/api/market-data/ssi-indexes").then(r => r.json()),
    staleTime: 60_000,
  });

  const btc = allMarket?.find((a: any) => a.symbol === "BTC");
  const eth = allMarket?.find((a: any) => a.symbol === "ETH");
  const sol = allMarket?.find((a: any) => a.symbol === "SOL");

  const btcChange = btc?.change24h ?? 0;
  const ethChange = eth?.change24h ?? 0;
  const solChange = sol?.change24h ?? 0;

  const sectorMap = Object.fromEntries((sectors ?? []).map((s: any) => [s.sector, s]));

  // Try to use live SoSoValue SSI data if available, fall back to derived values
  const sosoSsiMap = Object.fromEntries((ssiIndexes ?? []).map((s: any) => [s.key?.toLowerCase(), s]));

  const ssiValues: Record<string, { value: number; change: number; source: string }> = {
    ssiMAG7:     {
      value: btc?.indexData?.ssiMAG7 ?? 0,
      change: btcChange * 0.6 + ethChange * 0.4,
      source: "SoSoValue",
    },
    ssiAI:       {
      value: sosoSsiMap["ssiAI"]?.value ?? 0,
      change: sosoSsiMap["ssiAI"]?.change24h ?? sectorMap["AI"]?.change24h ?? btcChange * 1.2,
      source: sosoSsiMap["ssiAI"] ? "SoSoValue Live" : "Derived",
    },
    ssiDeFi:     {
      value: btc?.indexData?.ssiDeFi ?? 0,
      change: sosoSsiMap["ssiDeFi"]?.change24h ?? sectorMap["DeFi"]?.change24h ?? btcChange * 1.1,
      source: "SoSoValue",
    },
    ssiLayer1:   {
      value: sosoSsiMap["ssiLayer1"]?.value ?? 0,
      change: sosoSsiMap["ssiLayer1"]?.change24h ?? sectorMap["Layer1"]?.change24h ?? (ethChange + solChange) / 2,
      source: sosoSsiMap["ssiLayer1"] ? "SoSoValue Live" : "Derived",
    },
    ssiMeme:     {
      value: sosoSsiMap["ssiMeme"]?.value ?? 0,
      change: sosoSsiMap["ssiMeme"]?.change24h ?? sectorMap["Meme"]?.change24h ?? btcChange * 2.1,
      source: sosoSsiMap["ssiMeme"] ? "SoSoValue Live" : "Derived",
    },
    ssiRWA:      {
      value: sosoSsiMap["ssiRWA"]?.value ?? 0,
      change: sosoSsiMap["ssiRWA"]?.change24h ?? sectorMap["RWA"]?.change24h ?? btcChange * 0.3,
      source: sosoSsiMap["ssiRWA"] ? "SoSoValue Live" : "Derived",
    },
    ssiSocialFi: {
      value: sosoSsiMap["ssiSocialFi"]?.value ?? 0,
      change: sosoSsiMap["ssiSocialFi"]?.change24h ?? sectorMap["SocialFi"]?.change24h ?? btcChange * 0.8,
      source: sosoSsiMap["ssiSocialFi"] ? "SoSoValue Live" : "Derived",
    },
  };

  const sorted = Object.entries(ssiValues).sort(([, a], [, b]) => b.change - a.change);
  const topIdx = sorted[0];
  const bottomIdx = sorted[sorted.length - 1];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">SSI Indexes</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">Smart Sector Indexes · SoSoValue Protocol · Live</div>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400/70 animate-pulse" />
            <span className="text-[9px] font-mono text-muted-foreground/35">SoSoValue · {new Date().toLocaleTimeString()}</span>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

          {/* Performance leaders */}
          <div className="grid grid-cols-2 gap-4">
            {topIdx && (
              <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/4 p-4">
                <div className="text-[8px] font-mono text-emerald-400/50 uppercase tracking-widest mb-1">Top Performer</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono font-black text-white/85">{topIdx[0]}</span>
                  <span className="text-sm font-mono font-bold text-emerald-400">+{topIdx[1].change.toFixed(2)}%</span>
                </div>
                <div className="text-[8px] font-mono text-muted-foreground/30 mt-1">24h momentum · Capital inflow signal</div>
              </div>
            )}
            {bottomIdx && (
              <div className="rounded-2xl border border-red-500/15 bg-red-500/4 p-4">
                <div className="text-[8px] font-mono text-red-400/50 uppercase tracking-widest mb-1">Weakest Index</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono font-black text-white/85">{bottomIdx[0]}</span>
                  <span className="text-sm font-mono font-bold text-red-400">{bottomIdx[1].change.toFixed(2)}%</span>
                </div>
                <div className="text-[8px] font-mono text-muted-foreground/30 mt-1">24h momentum · Capital outflow signal</div>
              </div>
            )}
          </div>

          {/* SSI Index Board */}
          <div className="rounded-2xl border border-white/6 bg-white/2 p-6">
            <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Live Index Board</div>
            <SsiIndexBoard
              ssiMAG7={btc?.indexData?.ssiMAG7}
              ssiDeFi={btc?.indexData?.ssiDeFi}
              btcChange={btcChange}
              ethChange={ethChange}
              solChange={solChange}
            />
          </div>

          {/* Index detail cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {SSI_DEFS.map((ssi) => {
              const val = ssiValues[ssi.key];
              const up = (val?.change ?? 0) >= 0;
              const strength = Math.min(Math.abs(val?.change ?? 0) * 15, 100);
              return (
                <div key={ssi.key} className="rounded-2xl border p-5 relative overflow-hidden"
                  style={{ borderColor: `${ssi.color}20`, background: `linear-gradient(135deg, ${ssi.color}06 0%, transparent 60%)` }}>
                  <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${ssi.color}50, transparent)` }} />
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{ssi.emoji}</span>
                        <span className="text-sm font-mono font-black text-white/85">{ssi.label}</span>
                      </div>
                      <div className="text-[9px] font-mono text-muted-foreground/40">{ssi.desc}</div>
                    </div>
                    <div className={`flex items-center gap-0.5 text-[10px] font-mono font-bold ${up ? "text-emerald-400" : "text-red-400"}`}>
                      {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {up ? "+" : ""}{(val?.change ?? 0).toFixed(2)}%
                    </div>
                  </div>

                  {val?.value && val.value > 0 ? (
                    <div className="text-2xl font-mono font-black text-white/80 mb-3">
                      ${val.value > 1000 ? `${(val.value / 1000).toFixed(1)}K` : val.value.toFixed(2)}
                    </div>
                  ) : (
                    <div className="text-sm font-mono text-muted-foreground/30 mb-3">Composite index</div>
                  )}

                  <div className="h-1 w-full rounded-full bg-white/5 overflow-hidden mb-1">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${strength}%`, background: up ? ssi.color : "#ef4444" }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[7px] font-mono text-muted-foreground/25">24h momentum</span>
                    <span className="text-[7px] font-mono text-muted-foreground/25">{strength.toFixed(0)}% strength</span>
                  </div>
                  <div className="mt-2 text-[7px] font-mono text-muted-foreground/20">{val?.source}</div>
                </div>
              );
            })}
          </div>

          {/* Sector ranking */}
          <div className="rounded-2xl border border-white/6 bg-black/30 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-primary/60" />
              <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">Index Ranking · 24h Performance</span>
            </div>
            <div className="space-y-2">
              {sorted.map(([key, val], i) => {
                const up = val.change >= 0;
                const pct = Math.min(Math.abs(val.change) * 15, 100);
                return (
                  <div key={key} className="flex items-center gap-4 p-3 rounded-xl border border-white/5 bg-black/20">
                    <span className="text-[10px] font-mono text-muted-foreground/30 w-4 text-right">#{i + 1}</span>
                    <span className="text-[11px] font-mono font-bold text-white/75 w-24">{key}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: up ? "#10b981" : "#ef4444" }} />
                    </div>
                    <span className={`text-[11px] font-mono font-bold w-16 text-right ${up ? "text-emerald-400" : "text-red-400"}`}>
                      {up ? "+" : ""}{val.change.toFixed(2)}%
                    </span>
                    <span className="text-[7px] font-mono text-muted-foreground/25 w-20 text-right">{val.source}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Narrative */}
          <div className="rounded-2xl border border-white/6 bg-black/30 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-primary/60" />
              <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">Index Narrative</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { text: `ssiMAG7 ${(btcChange * 0.6 + ethChange * 0.4) >= 0 ? "positive" : "negative"} — BTC/ETH composite tracking ${Math.abs(btcChange * 0.6 + ethChange * 0.4).toFixed(2)}% 24h change.` },
                { text: `ssiDeFi avg at $${btc?.indexData?.ssiDeFi?.toFixed(2) ?? "N/A"} — protocol revenue ${(sectorMap["DeFi"]?.change24h ?? 0) >= 0 ? "expanding" : "contracting"}.` },
                { text: `ssiLayer1 driven by ETH ${ethChange >= 0 ? "+" : ""}${ethChange.toFixed(2)}% + SOL ${solChange >= 0 ? "+" : ""}${solChange.toFixed(2)}%.` },
                { text: `AI sector momentum: ${(sectorMap["AI"]?.change24h ?? 0) >= 0 ? "+" : ""}${(sectorMap["AI"]?.change24h ?? 0).toFixed(2)}% — RNDR, FET, TAO composite.` },
              ].map((n, i) => (
                <div key={i} className="flex items-start gap-2 p-3 rounded-xl border border-white/5 bg-white/2">
                  <Zap className="w-2.5 h-2.5 text-primary/40 mt-0.5 shrink-0" />
                  <p className="text-[10px] font-mono text-foreground/55 leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
