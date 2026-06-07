import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Thermometer, TrendingUp, TrendingDown } from "lucide-react";
import Layout from "@/components/Layout";
import SectorHeatmap from "@/components/SectorHeatmap";
import GhostAIChat from "@/components/GhostAIChat";

export default function SectorsPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);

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
  const { data: etfFlows } = useQuery<any>({
    queryKey: ["/api/market-data/etf-flows"],
    queryFn: () => fetch("/api/market-data/etf-flows").then(r => r.json()),
    staleTime: 120_000,
  });

  const btc = allMarket?.find((a: any) => a.symbol === "BTC");
  const eth = allMarket?.find((a: any) => a.symbol === "ETH");
  const sol = allMarket?.find((a: any) => a.symbol === "SOL");
  const btcChange = btc?.change24h ?? 0;
  const ethChange = eth?.change24h ?? 0;
  const solChange = sol?.change24h ?? 0;

  const validSectors = (sectors ?? []).filter((s: any) => s.tokenCount > 0);
  const realSectorChanges: Record<string, number> = Object.fromEntries(
    validSectors.map((s: any) => [s.sector, s.change24h])
  );

  const sorted = [...validSectors].sort((a: any, b: any) => b.change24h - a.change24h);
  const leader = sorted[0];
  const laggard = sorted[sorted.length - 1];

  const handleSectorClick = useCallback((sector: string, momentum: number) => {
    const dir = momentum > 1 ? "bullish" : momentum < -1 ? "bearish" : "neutral";
    const etfContext = etfFlows?.btc
      ? ` BTC ETF net flow: ${etfFlows.btc.netflow >= 0 ? "+" : ""}$${(etfFlows.btc.netflow / 1e6).toFixed(1)}M (institutional ${etfFlows.btc.netflow >= 0 ? "accumulation" : "distribution"} signal).`
      : "";
    const prompt = `Analyze the ${sector} crypto sector currently showing ${momentum.toFixed(1)}% momentum (${dir}).${etfContext} 1) Capital rotation insights — where is money flowing within SSI indexes? 2) Key risk factors right now. 3) Should I increase or reduce exposure? Reference SSI index context and sector rotation signals.`;
    setGhostPrompt(prompt);
    setGhostKey(k => k + 1);
  }, [etfFlows]);

  const marketContext = btc ? {
    symbol: "BTC", price: btc.price ?? 0, change24h: btcChange,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0, ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center">
            <Thermometer className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">Sector Rotation</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">Live heatmap · 8 sectors · SoSoValue data</div>
          </div>
          <div className="ml-auto text-[9px] font-mono text-muted-foreground/30">
            Click any sector tile for GhostAI analysis →
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">

          {/* Sector leader / laggard */}
          {validSectors.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {leader && (
                <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/4 p-3">
                  <div className="text-[7px] font-mono text-emerald-400/50 uppercase tracking-widest mb-1">Sector Leader</div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-white/80">{leader.sector}</span>
                    <span className="text-[10px] font-mono font-bold text-emerald-400">+{leader.change24h.toFixed(2)}%</span>
                  </div>
                </div>
              )}
              {laggard && (
                <div className="rounded-xl border border-red-500/15 bg-red-500/4 p-3">
                  <div className="text-[7px] font-mono text-red-400/50 uppercase tracking-widest mb-1">Sector Laggard</div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-white/80">{laggard.sector}</span>
                    <span className="text-[10px] font-mono font-bold text-red-400">{laggard.change24h.toFixed(2)}%</span>
                  </div>
                </div>
              )}
              {etfFlows?.btc && (
                <div className="rounded-xl border border-amber-500/15 bg-amber-500/4 p-3">
                  <div className="text-[7px] font-mono text-amber-400/50 uppercase tracking-widest mb-1">BTC ETF Flow</div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-white/80">Net Flow</span>
                    <span className={`text-[10px] font-mono font-bold ${etfFlows.btc.netflow >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {etfFlows.btc.netflow >= 0 ? "+" : ""}${(etfFlows.btc.netflow / 1e6).toFixed(0)}M
                    </span>
                  </div>
                </div>
              )}
              <div className="rounded-xl border border-blue-500/15 bg-blue-500/4 p-3">
                <div className="text-[7px] font-mono text-blue-400/50 uppercase tracking-widest mb-1">ssiMAG7</div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-white/80">Index</span>
                  <span className={`text-[10px] font-mono font-bold ${(btcChange * 0.6 + ethChange * 0.4) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {(btcChange * 0.6 + ethChange * 0.4) >= 0 ? "+" : ""}{(btcChange * 0.6 + ethChange * 0.4).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Heatmap */}
            <div className="xl:col-span-2 rounded-2xl border border-white/6 bg-white/2 p-6">
              <SectorHeatmap
                btcChange={btcChange}
                ethChange={ethChange}
                solChange={solChange}
                realSectorChanges={realSectorChanges}
                onSectorClick={handleSectorClick}
              />
            </div>

            {/* GhostAI sector analysis */}
            <div className="xl:col-span-1">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest mb-3">
                GhostAI · Sector Intel
              </div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>

          {/* Sector ranking table */}
          {validSectors.length > 0 && (
            <div className="rounded-2xl border border-white/6 bg-white/2 p-6">
              <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Sector Ranking · 24h Performance · Capital Flow Indicators</div>
              <div className="space-y-2">
                {sorted.map((s: any, i: number) => {
                  const up = s.change24h >= 0;
                  const pct = Math.min(Math.abs(s.change24h) / 5, 1) * 100;
                  const strength = Math.abs(s.change24h) > 3 ? "STRONG" : Math.abs(s.change24h) > 1 ? "MOD" : "WEAK";
                  return (
                    <div key={s.sector}
                      onClick={() => handleSectorClick(s.sector, s.change24h)}
                      className="flex items-center gap-4 p-3 rounded-xl border border-white/5 hover:border-white/10 bg-black/20 transition-all cursor-pointer hover:bg-white/2">
                      <span className="text-[10px] font-mono text-muted-foreground/30 w-5 text-right">#{i + 1}</span>
                      <span className="text-[11px] font-mono font-bold text-white/75 w-20">{s.sector}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: up ? "#10b981" : "#ef4444" }} />
                      </div>
                      <span className={`text-[11px] font-mono font-bold w-16 text-right ${up ? "text-emerald-400" : "text-red-400"}`}>
                        {up ? "+" : ""}{s.change24h.toFixed(2)}%
                      </span>
                      <span className={`text-[7px] font-mono w-12 text-right ${up ? "text-emerald-400/50" : "text-red-400/50"}`}>{strength}</span>
                      <span className="text-[8px] font-mono text-muted-foreground/30 w-20 text-right">{s.tokenCount} tokens</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
