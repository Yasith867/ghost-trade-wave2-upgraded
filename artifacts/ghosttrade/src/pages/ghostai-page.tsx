import React from "react";
import { useQuery } from "@tanstack/react-query";
import { BrainCircuit, Zap, TrendingUp, TrendingDown } from "lucide-react";
import Layout from "@/components/Layout";
import GhostAIChat from "@/components/GhostAIChat";

export default function GhostAIPage() {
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

  const marketContext = btc ? {
    symbol: "BTC",
    price: btc.price ?? 0,
    change24h: btc.change24h ?? 0,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0,
    ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  const topSector = sectors?.filter((s: any) => s.tokenCount > 0).sort((a: any, b: any) => b.change24h - a.change24h)[0];

  return (
    <Layout>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.2)]">
            <BrainCircuit className="w-4 h-4 text-primary" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">GhostAI Terminal</div>
            <div className="text-[9px] font-mono text-muted-foreground/40 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse inline-block" />
              Live · SoSoValue Intelligence Engine · SSI + ETF + Sector data loaded
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4">
            {btc && (
              <>
                {[{ sym: "BTC", d: btc }, { sym: "ETH", d: eth }, { sym: "SOL", d: sol }].filter(x => x.d).map(({ sym, d }) => (
                  <div key={sym} className="text-right hidden md:block">
                    <div className="text-[8px] font-mono text-muted-foreground/35 tracking-widest">{sym}</div>
                    <div className="text-[11px] font-mono font-bold text-white/80">${(d.price ?? 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                    <div className={`text-[8px] font-mono ${(d.change24h ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {(d.change24h ?? 0) >= 0 ? "+" : ""}{(d.change24h ?? 0).toFixed(2)}%
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 flex flex-col lg:flex-row gap-0 overflow-hidden">
          {/* Chat */}
          <div className="flex-1 p-6 flex flex-col" style={{ minHeight: 0 }}>
            <div className="flex-1 flex flex-col" style={{ minHeight: 0 }}>
              <GhostAIChat marketContext={marketContext} />
            </div>
          </div>

          {/* Context sidebar */}
          <aside className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-white/6 p-4 space-y-4 shrink-0 bg-black/30 overflow-y-auto">
            <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">Market Context</div>

            {/* Prices */}
            {btc && (
              <div className="space-y-2">
                {[{ label: "BTC", d: btc, color: "#f7931a" }, { label: "ETH", d: eth, color: "#627eea" }, { label: "SOL", d: sol, color: "#9945ff" }]
                  .filter(x => x.d).map(({ label, d, color }) => (
                  <div key={label} className="flex items-center justify-between p-2.5 rounded-xl border border-white/6 bg-white/2">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-lg flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                        <span className="text-[7px] font-bold" style={{ color }}>{label[0]}</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-white/70">{label}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-mono font-bold text-white/80">${(d.price ?? 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                      <div className={`text-[9px] font-mono ${(d.change24h ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {(d.change24h ?? 0) >= 0 ? "+" : ""}{(d.change24h ?? 0).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SSI Context */}
            <div className="border-t border-white/5 pt-3 space-y-2">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">SSI Indexes</div>
              {btc?.indexData && (
                <div className="space-y-1.5">
                  <div className="flex justify-between p-2 rounded-lg border border-blue-500/12 bg-blue-500/4">
                    <span className="text-[9px] font-mono text-blue-400/60">ssiMAG7</span>
                    <span className="text-[9px] font-mono font-bold text-blue-300/70">${(btc.indexData.ssiMAG7 / 1000).toFixed(1)}K</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg border border-emerald-500/12 bg-emerald-500/4">
                    <span className="text-[9px] font-mono text-emerald-400/60">ssiDeFi avg</span>
                    <span className="text-[9px] font-mono font-bold text-emerald-300/70">${btc.indexData.ssiDeFi.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* ETF Flows */}
            {(etfFlows?.btc || etfFlows?.eth) && (
              <div className="border-t border-white/5 pt-3 space-y-2">
                <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">ETF Flows</div>
                {etfFlows.btc && (
                  <div className="p-2.5 rounded-xl border border-amber-500/12 bg-amber-500/4">
                    <div className="text-[7px] font-mono text-amber-400/50 mb-1">BTC ETF NET FLOW</div>
                    <div className={`text-[10px] font-mono font-bold ${etfFlows.btc.netflow >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {etfFlows.btc.netflow >= 0 ? "+" : ""}${(etfFlows.btc.netflow / 1e6).toFixed(1)}M
                    </div>
                    {etfFlows.btc.totalAum > 0 && (
                      <div className="text-[8px] font-mono text-muted-foreground/35 mt-0.5">AUM: ${(etfFlows.btc.totalAum / 1e9).toFixed(1)}B</div>
                    )}
                  </div>
                )}
                {etfFlows.eth && (
                  <div className="p-2.5 rounded-xl border border-blue-500/12 bg-blue-500/4">
                    <div className="text-[7px] font-mono text-blue-400/50 mb-1">ETH ETF NET FLOW</div>
                    <div className={`text-[10px] font-mono font-bold ${etfFlows.eth.netflow >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {etfFlows.eth.netflow >= 0 ? "+" : ""}${(etfFlows.eth.netflow / 1e6).toFixed(1)}M
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Top sector */}
            {topSector && (
              <div className="border-t border-white/5 pt-3 space-y-2">
                <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">Leading Sector</div>
                <div className="p-2.5 rounded-xl border border-purple-500/12 bg-purple-500/4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-white/70">{topSector.sector}</span>
                    <span className={`text-[9px] font-mono font-bold flex items-center gap-0.5 ${topSector.change24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {topSector.change24h >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                      {topSector.change24h >= 0 ? "+" : ""}{topSector.change24h.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-white/5 pt-3">
              <div className="flex items-center gap-1.5 p-2.5 rounded-xl border border-primary/12 bg-primary/4">
                <Zap className="w-2.5 h-2.5 text-primary/50 shrink-0" />
                <span className="text-[8px] font-mono text-primary/50 leading-snug">GhostAI has live SSI index data, sector rotation signals, ETF flows, and FHE analysis loaded.</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
