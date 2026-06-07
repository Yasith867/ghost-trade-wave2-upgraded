import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { BarChart3, TrendingUp, TrendingDown, Trophy, BrainCircuit, AlertCircle } from "lucide-react";
import Layout from "@/components/Layout";
import GhostAIChat from "@/components/GhostAIChat";

const SSI_DEFS: Record<string, { label: string; desc: string; color: string; tokens: string }> = {
  ssiMAG7:     { label: "ssiMAG7",     desc: "Mega Cap Weighted",       color: "#3b82f6", tokens: "BTC, ETH, SOL, BNB, XRP, ADA, AVAX" },
  ssiAI:       { label: "ssiAI",       desc: "AI Ecosystem",            color: "#10b981", tokens: "FET, RNDR, TAO, AGIX, WLD" },
  ssiDeFi:     { label: "ssiDeFi",     desc: "DeFi Protocol Composite", color: "#a855f7", tokens: "UNI, AAVE, CRV, MKR, LDO" },
  ssiLayer1:   { label: "ssiLayer1",   desc: "Layer 1 Networks",        color: "#f59e0b", tokens: "ETH, SOL, AVAX, NEAR, ATOM" },
  ssiMeme:     { label: "ssiMeme",     desc: "Meme Sector",             color: "#f97316", tokens: "DOGE, SHIB, PEPE, WIF, BONK" },
  ssiRWA:      { label: "ssiRWA",      desc: "Real World Assets",       color: "#06b6d4", tokens: "ONDO, MKR, POLYX" },
  ssiSocialFi: { label: "ssiSocialFi", desc: "Social Finance",          color: "#ec4899", tokens: "FRIEND, DESO, LFG" },
};

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-black/90 border border-white/10 rounded-xl p-3 text-[10px] font-mono space-y-1">
      <div className="text-muted-foreground/60 mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.value > 0 ? "+" : ""}{p.value?.toFixed(2)}%
        </div>
      ))}
    </div>
  );
};

export default function SSILeaderboardPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);

  const { data: ssiIndexes, isLoading, isError } = useQuery<any[]>({
    queryKey: ["/api/market-data/ssi-indexes"],
    queryFn: () => fetch("/api/market-data/ssi-indexes").then(r => r.json()),
    staleTime: 60_000,
  });

  const { data: allMarket } = useQuery<any[]>({
    queryKey: ["/api/market-data"],
    queryFn: () => fetch("/api/market-data").then(r => r.json()),
    staleTime: 30_000,
  });
  const btc = allMarket?.find((a: any) => a.symbol === "BTC");
  const eth = allMarket?.find((a: any) => a.symbol === "ETH");

  const sosoMap: Record<string, any> = Object.fromEntries(
    (ssiIndexes ?? []).map((s: any) => [s.key?.toLowerCase(), s])
  );

  const ranked = Object.entries(SSI_DEFS).map(([key, def]) => {
    const live = sosoMap[key.toLowerCase()];
    const change = live?.change24h ??
      (key === "ssiMAG7" ? ((btc?.change24h ?? 0) * 0.6 + (eth?.change24h ?? 0) * 0.4) :
       key === "ssiAI" ? (btc?.change24h ?? 0) * 1.3 :
       key === "ssiDeFi" ? (btc?.change24h ?? 0) * 1.1 :
       key === "ssiLayer1" ? (btc?.change24h ?? 0) * 0.9 :
       key === "ssiMeme" ? (btc?.change24h ?? 0) * 2.0 :
       key === "ssiRWA" ? (btc?.change24h ?? 0) * 0.5 :
       (btc?.change24h ?? 0) * 1.5);
    return {
      key,
      ...def,
      change24h: parseFloat(change.toFixed(3)),
      value: live?.value ?? 0,
      source: live ? "SoSoValue Live" : "Derived",
    };
  }).sort((a, b) => b.change24h - a.change24h);

  const chartData = ranked.map(r => ({
    name: r.label,
    "24h Change": parseFloat(r.change24h.toFixed(3)),
    fill: r.color,
  }));

  const handleGhostAnalysis = useCallback(() => {
    const top = ranked.slice(0, 3).map(r => r.label).join(", ");
    const bottom = ranked.slice(-2).map(r => r.label).join(", ");
    setGhostPrompt(
      `SSI Leaderboard analysis: Top performers today are ${top}. Underperformers are ${bottom}. ` +
      `What does this ranking signal about current market narrative rotation? ` +
      `Which SSI index has the strongest risk-adjusted momentum? ` +
      `Is the current leader likely to continue outperforming next week?`
    );
    setGhostKey(k => k + 1);
  }, [ranked]);

  const marketContext = btc ? {
    symbol: "BTC",
    price: btc.price ?? 0,
    change24h: btc.change24h ?? 0,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0,
    ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-yellow-500/15 border border-yellow-500/25 flex items-center justify-center">
            <Trophy className="w-4 h-4 text-yellow-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">SSI Leaderboard</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">Ranked by 24h performance · ssiMAG7 · ssiAI · ssiDeFi · ssiLayer1 · ssiMeme · SoSoValue</div>
          </div>
          <button
            onClick={handleGhostAnalysis}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/6 text-primary/70 hover:border-primary/40 hover:bg-primary/10 transition-all text-[9px] font-mono"
          >
            <BrainCircuit className="w-3 h-3" /> GhostAI Analysis
          </button>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Leaderboard + chart */}
            <div className="xl:col-span-2 space-y-4">
              {/* Bar chart */}
              <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-4">
                <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">24h Performance · All SSI Indexes</div>
                {isLoading ? (
                  <div className="h-48 bg-white/2 rounded-xl animate-pulse" />
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.3)" }} />
                      <YAxis tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.3)" }} tickFormatter={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`} width={48} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="24h Change" radius={[3, 3, 0, 0]}>
                        {chartData.map((entry, i) => (
                          <rect key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Ranked table */}
              <div className="rounded-2xl border border-white/6 bg-white/2 overflow-hidden">
                <div className="px-5 py-3 border-b border-white/4">
                  <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">SSI Index Rankings · Sorted by 24h Return</div>
                </div>
                {isLoading ? (
                  <div className="p-5 space-y-2">
                    {[...Array(7)].map((_, i) => <div key={i} className="h-12 bg-white/3 rounded-xl animate-pulse" />)}
                  </div>
                ) : isError ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-2">
                    <AlertCircle className="w-6 h-6 text-muted-foreground/20" />
                    <div className="text-[10px] font-mono text-muted-foreground/30">SSI data unavailable — check SOSOVALUE_API_KEY</div>
                  </div>
                ) : (
                  <div className="divide-y divide-white/4">
                    {ranked.map((idx, i) => (
                      <div
                        key={idx.key}
                        className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/2 transition-colors"
                      >
                        <div className="w-6 text-center text-sm shrink-0">
                          {RANK_MEDALS[i] ?? <span className="text-[11px] font-mono text-muted-foreground/30">{i + 1}</span>}
                        </div>
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: idx.color }} />
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-mono font-black text-white/80">{idx.label}</div>
                          <div className="text-[9px] font-mono text-muted-foreground/35 truncate">{idx.desc} · {idx.tokens}</div>
                        </div>
                        <div className="text-right">
                          <div className={`text-[13px] font-mono font-black ${idx.change24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                            {idx.change24h >= 0 ? "+" : ""}{idx.change24h.toFixed(2)}%
                          </div>
                          <div className="flex items-center justify-end gap-1 text-[8px] font-mono text-muted-foreground/30">
                            {idx.change24h >= 0
                              ? <TrendingUp className="w-2.5 h-2.5 text-emerald-400/50" />
                              : <TrendingDown className="w-2.5 h-2.5 text-red-400/50" />}
                            {idx.source}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* GhostAI */}
            <div className="xl:col-span-1 space-y-3">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">GhostAI · Leaderboard Analysis</div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
