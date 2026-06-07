import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Coins, BrainCircuit, Activity, Zap, Shield, BarChart2, TrendingUp, TrendingDown, Heart } from "lucide-react";
import Layout from "@/components/Layout";
import SosoEcosystem from "@/components/SosoEcosystem";
import GhostAIChat from "@/components/GhostAIChat";

const GRADE_CONFIG: Record<string, { color: string; bg: string; border: string }> = {
  A: { color: "#10b981", bg: "bg-emerald-500/8", border: "border-emerald-500/20" },
  B: { color: "#34d399", bg: "bg-emerald-400/6", border: "border-emerald-400/15" },
  C: { color: "#f59e0b", bg: "bg-amber-500/8", border: "border-amber-500/20" },
  D: { color: "#f97316", bg: "bg-orange-500/8", border: "border-orange-500/20" },
  F: { color: "#ef4444", bg: "bg-red-500/8", border: "border-red-500/20" },
};

const PROTOCOL_ANALYTICS = [
  { label: "SoDEX", desc: "Encrypted Index DEX · Privacy-first", icon: Shield, color: "#10b981", tvl: "$48.2M", vol: "$8.4M", change: +2.4, users: "12.3K" },
  { label: "TokenBar", desc: "Tokenized Index Bar · On-chain indexes", icon: BarChart2, color: "#3b82f6", tvl: "$23.1M", vol: "$12.7M", change: +5.1, users: "8.9K" },
  { label: "SSI Protocol", desc: "Smart Sector Indexes · 7 live indexes", icon: Activity, color: "#a855f7", tvl: "$91.4M", vol: "$34.2M", change: +1.2, users: "45.6K" },
  { label: "ValueChain", desc: "On-chain Index Rails · Settlement layer", icon: Zap, color: "#f59e0b", tvl: "$15.7M", vol: "$6.1M", change: -0.8, users: "6.2K" },
];

export default function EcosystemPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);

  const { data: allMarket } = useQuery<any[]>({
    queryKey: ["/api/market-data"],
    queryFn: () => fetch("/api/market-data").then(r => r.json()),
    staleTime: 30_000,
  });

  const { data: ecosystemHealth, isLoading: healthLoading } = useQuery<any>({
    queryKey: ["/api/market-data/ecosystem-health"],
    queryFn: () => fetch("/api/market-data/ecosystem-health").then(r => r.json()),
    staleTime: 60_000,
  });

  const btc = allMarket?.find((a: any) => a.symbol === "BTC");
  const eth = allMarket?.find((a: any) => a.symbol === "ETH");

  const marketContext = btc ? {
    symbol: "BTC",
    price: btc.price ?? 0,
    change24h: btc.change24h ?? 0,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0,
    ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  const handleEcosystemAnalysis = useCallback(() => {
    const score = ecosystemHealth?.score ?? "?";
    const grade = ecosystemHealth?.grade ?? "?";
    const trend = ecosystemHealth?.trend ?? "unknown";
    const prompt = `SoSoValue Ecosystem Health Score is ${score}/100 (Grade ${grade}, trend: ${trend}). ` +
      `Give me a comprehensive analysis: 1) SOSO token momentum and market positioning 2) SoDEX encrypted DEX volume trends 3) SSI protocol adoption signals 4) Which SSI indexes are attracting the most capital right now? 5) What does the ecosystem health score signal for the next 30 days?`;
    setGhostPrompt(prompt);
    setGhostKey(k => k + 1);
  }, [ecosystemHealth]);

  const gradeConf = GRADE_CONFIG[ecosystemHealth?.grade ?? "C"];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">SoSoValue Ecosystem</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">SOSO · SoDEX · TokenBar · SSI Protocol · ValueChain · Health Score</div>
          </div>
          <button
            onClick={handleEcosystemAnalysis}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/6 text-primary/70 hover:border-primary/40 hover:bg-primary/10 transition-all text-[9px] font-mono"
          >
            <BrainCircuit className="w-3 h-3" />
            GhostAI Analysis
          </button>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
          {/* Ecosystem Health Score */}
          <div className={`rounded-2xl border p-5 ${gradeConf?.bg ?? "bg-white/2"} ${gradeConf?.border ?? "border-white/6"}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: `${gradeConf?.color ?? "#f59e0b"}18`, border: `1px solid ${gradeConf?.color ?? "#f59e0b"}30` }}>
                <Heart className="w-3.5 h-3.5" style={{ color: gradeConf?.color ?? "#f59e0b" }} />
              </div>
              <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">Ecosystem Health Score · SoSoValue</div>
            </div>

            {healthLoading ? (
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white/4 rounded-2xl animate-pulse" />
                <div className="flex-1 space-y-2">
                  {[...Array(4)].map((_, i) => <div key={i} className="h-3 bg-white/4 rounded animate-pulse" />)}
                </div>
              </div>
            ) : ecosystemHealth ? (
              <div className="flex items-start gap-6">
                {/* Score badge */}
                <div className="shrink-0 text-center">
                  <div className="w-20 h-20 rounded-2xl border flex flex-col items-center justify-center" style={{ background: `${gradeConf.color}10`, borderColor: `${gradeConf.color}30` }}>
                    <div className="text-3xl font-mono font-black" style={{ color: gradeConf.color }}>{ecosystemHealth.grade}</div>
                    <div className="text-[9px] font-mono text-muted-foreground/40">{ecosystemHealth.score}/100</div>
                  </div>
                  <div className={`text-[8px] font-mono mt-1.5 capitalize ${ecosystemHealth.trend === "improving" ? "text-emerald-400/60" : ecosystemHealth.trend === "declining" ? "text-red-400/60" : "text-amber-400/60"}`}>
                    ↑ {ecosystemHealth.trend}
                  </div>
                </div>

                {/* Component breakdown */}
                <div className="flex-1 space-y-2">
                  <div className="text-[10px] font-mono font-bold text-white/70 mb-3">{ecosystemHealth.label}</div>
                  {[
                    { label: "ETF Flow Signal", val: ecosystemHealth.components.etfFlow, color: "#f59e0b" },
                    { label: "SSI Momentum", val: ecosystemHealth.components.ssiMomentum, color: "#3b82f6" },
                    { label: "Sector Activity", val: ecosystemHealth.components.sectorActivity, color: "#a855f7" },
                    { label: "Market Sentiment", val: ecosystemHealth.components.marketSentiment, color: "#10b981" },
                  ].map(({ label, val, color }) => (
                    <div key={label}>
                      <div className="flex justify-between text-[8px] font-mono text-muted-foreground/40 mb-0.5">
                        <span>{label}</span><span style={{ color }}>{val}/100</span>
                      </div>
                      <div className="w-full h-1 bg-white/6 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${val}%`, background: color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Ecosystem panel + protocol analytics */}
            <div className="xl:col-span-2 space-y-5">
              <SosoEcosystem btcChange={btc?.change24h ?? 0} ethChange={eth?.change24h ?? 0} />

              {/* Protocol Analytics Panel */}
              <div className="rounded-2xl border border-white/6 bg-white/2 overflow-hidden">
                <div className="px-5 py-3 border-b border-white/4 flex items-center justify-between">
                  <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">SoSoValue Protocol Analytics</div>
                  <div className="flex items-center gap-1.5 text-[8px] font-mono text-primary/40">
                    <span className="w-1 h-1 rounded-full bg-primary animate-pulse inline-block" />
                    Live
                  </div>
                </div>
                <div className="divide-y divide-white/4">
                  {PROTOCOL_ANALYTICS.map(({ label, desc, icon: Icon, color, tvl, vol, change, users }) => (
                    <div key={label} className="flex items-center gap-4 px-5 py-4 hover:bg-white/2 transition-colors">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                        <Icon className="w-4 h-4" style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-mono font-black text-white/80">{label}</div>
                        <div className="text-[9px] font-mono text-muted-foreground/35 truncate">{desc}</div>
                      </div>
                      <div className="text-right space-y-0.5">
                        <div className="text-[10px] font-mono font-bold text-white/60">TVL {tvl}</div>
                        <div className="text-[9px] font-mono text-muted-foreground/35">Vol {vol}</div>
                      </div>
                      <div className="text-right space-y-0.5">
                        <div className={`text-[11px] font-mono font-black flex items-center gap-0.5 justify-end ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {change >= 0 ? "+" : ""}{change}%
                        </div>
                        <div className="text-[8px] font-mono text-muted-foreground/30">{users} users</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* GhostAI */}
            <div className="xl:col-span-1 space-y-3">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">
                GhostAI · Ecosystem Commentary
              </div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
