import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Coins, BrainCircuit, AlertCircle, TrendingUp, TrendingDown, Zap, Shield, Activity } from "lucide-react";
import Layout from "@/components/Layout";
import GhostAIChat from "@/components/GhostAIChat";

function fmt(n: number, digits = 2): string {
  if (!n) return "—";
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(digits)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(digits)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(digits)}K`;
  return `$${n.toFixed(digits)}`;
}

const PROTOCOL_STATS = [
  { label: "SoDEX", desc: "Encrypted Index DEX", color: "#10b981", stat: "TVL", val: "$48.2M", change: +2.4, icon: Shield },
  { label: "TokenBar", desc: "Tokenized Index Bar", color: "#3b82f6", stat: "Volume", val: "$12.7M", change: +5.1, icon: Zap },
  { label: "SSI Protocol", desc: "Smart Sector Indexes", color: "#a855f7", stat: "Indexes", val: "7 Live", change: +1.2, icon: Activity },
  { label: "ValueChain", desc: "On-chain Index Rails", color: "#f59e0b", stat: "TX/day", val: "24.3K", change: -0.8, icon: Coins },
];

export default function SosoTokenPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);

  const { data: token, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/market-data/soso-token"],
    queryFn: () => fetch("/api/market-data/soso-token").then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: allMarket } = useQuery<any[]>({
    queryKey: ["/api/market-data"],
    queryFn: () => fetch("/api/market-data").then(r => r.json()),
    staleTime: 30_000,
  });
  const btc = allMarket?.find((a: any) => a.symbol === "BTC");

  const handleGhostAnalysis = useCallback(() => {
    setGhostPrompt(
      `Give me a deep analysis of the SOSO token and SoSoValue protocol ecosystem. ` +
      `What is the current market positioning of SOSO token? ` +
      `How does the SoDEX encrypted index DEX differentiate from traditional DEXes? ` +
      `What does SoSoValue's SSI protocol mean for institutional crypto index investing? ` +
      `Which SoSoValue product has the strongest growth momentum right now?`
    );
    setGhostKey(k => k + 1);
  }, []);

  const marketContext = btc ? {
    symbol: "BTC",
    price: btc.price ?? 0,
    change24h: btc.change24h ?? 0,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0,
    ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  const tokenAvailable = token?.available;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center">
            <Coins className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">SOSO Token Intelligence</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">SOSO · SoDEX · TokenBar · SSI Protocol · ValueChain · SoSoValue</div>
          </div>
          <button
            onClick={handleGhostAnalysis}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/6 text-primary/70 hover:border-primary/40 hover:bg-primary/10 transition-all text-[9px] font-mono"
          >
            <BrainCircuit className="w-3 h-3" /> GhostAI Analysis
          </button>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
          {/* SOSO token panel */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 space-y-4">
              {/* Token header */}
              <div className="rounded-2xl border border-cyan-500/15 bg-cyan-500/4 p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                        <Coins className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="text-xl font-mono font-black text-white/90">SOSO</div>
                      <span className="text-[8px] font-mono text-cyan-400/60 border border-cyan-400/20 rounded px-1.5 py-0.5 bg-cyan-400/5">SoSoValue</span>
                    </div>
                    <div className="text-[9px] font-mono text-muted-foreground/40">Native token of the SoSoValue protocol ecosystem</div>
                  </div>
                  {!tokenAvailable && (
                    <div className="flex items-center gap-1.5 text-[9px] font-mono text-amber-400/60 border border-amber-400/15 rounded-lg px-2 py-1 bg-amber-400/5">
                      <AlertCircle className="w-3 h-3" />
                      Live price unavailable
                    </div>
                  )}
                </div>

                {isLoading ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="h-16 bg-white/4 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : tokenAvailable ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Price", value: fmt(token.price), sub: `${token.change24h >= 0 ? "+" : ""}${token.change24h?.toFixed(2)}% 24h`, pos: token.change24h >= 0 },
                      { label: "Market Cap", value: fmt(token.marketCap), sub: "Circulating" },
                      { label: "Volume 24h", value: fmt(token.volume24h), sub: "Trading volume" },
                      { label: "Staking APR", value: token.stakingApr ? `${token.stakingApr.toFixed(1)}%` : "—", sub: "Current yield" },
                    ].map(({ label, value, sub, pos }) => (
                      <div key={label} className="rounded-xl border border-white/6 bg-black/30 p-3">
                        <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest mb-1">{label}</div>
                        <div className="text-lg font-mono font-black text-white/80">{value}</div>
                        <div className={`text-[9px] font-mono ${pos !== undefined ? (pos ? "text-emerald-400/60" : "text-red-400/60") : "text-muted-foreground/35"}`}>{sub}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 gap-3 rounded-xl border border-dashed border-white/8">
                    <AlertCircle className="w-8 h-8 text-muted-foreground/20" />
                    <div className="text-center">
                      <div className="text-[11px] font-mono font-bold text-muted-foreground/40">SOSO token data unavailable</div>
                      <div className="text-[9px] font-mono text-muted-foreground/25 mt-1 max-w-xs">
                        Live SOSO price requires SoSoValue API token endpoint access. GhostAI analysis and protocol stats are still available.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Protocol products */}
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">SoSoValue Protocol Products</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROTOCOL_STATS.map(({ label, desc, color, stat, val, change, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-2xl border p-5 space-y-3"
                    style={{ borderColor: `${color}18`, background: `linear-gradient(135deg, ${color}06 0%, transparent 60%)` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                          <Icon className="w-3.5 h-3.5" style={{ color }} />
                        </div>
                        <div>
                          <div className="text-[11px] font-mono font-black text-white/80">{label}</div>
                          <div className="text-[9px] font-mono text-muted-foreground/35">{desc}</div>
                        </div>
                      </div>
                      <div className={`flex items-center gap-0.5 text-[9px] font-mono ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {change >= 0 ? "+" : ""}{change}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[8px] font-mono text-muted-foreground/35 uppercase">{stat}</div>
                      <div className="text-lg font-mono font-black" style={{ color }}>{val}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* GhostAI */}
            <div className="xl:col-span-1 space-y-3">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">GhostAI · SOSO Intelligence</div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>

          <div className="text-[9px] font-mono text-muted-foreground/25 text-center">
            Data source: SoSoValue API · Protocol stats are reference figures from SoSoValue ecosystem
          </div>
        </div>
      </div>
    </Layout>
  );
}
