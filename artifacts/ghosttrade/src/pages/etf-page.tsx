import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  TrendingUp, TrendingDown, AlertCircle, BrainCircuit, Zap, BarChart3, Activity, RefreshCw,
} from "lucide-react";
import Layout from "@/components/Layout";
import GhostAIChat from "@/components/GhostAIChat";

function fmt(n: number): string {
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n.toFixed(2)}`;
}

function fmtDate(d: string): string {
  if (!d) return "";
  const parts = d.split("-");
  if (parts.length === 3) return `${parts[1]}/${parts[2]}`;
  return d.slice(5);
}

const GRADE_COLOR: Record<string, string> = {
  STRONG_BUY: "#10b981",
  BUY: "#34d399",
  NEUTRAL: "#f59e0b",
  SELL: "#f97316",
  STRONG_SELL: "#ef4444",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-black/90 border border-white/10 rounded-xl p-3 text-[10px] font-mono space-y-1">
      <div className="text-muted-foreground/60 mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
          <span className="text-white/60">{p.name}:</span>
          <span style={{ color: p.color }}>{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function EtfPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);
  const [chartView, setChartView] = useState<"daily" | "cumulative">("daily");

  const { data: etfFlows, isLoading: flowsLoading, isError: flowsError, refetch: refetchFlows } = useQuery<any>({
    queryKey: ["/api/market-data/etf-flows"],
    queryFn: () => fetch("/api/market-data/etf-flows").then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: etfHistory, isLoading: histLoading, isError: histError } = useQuery<any[]>({
    queryKey: ["/api/market-data/etf-history"],
    queryFn: () => fetch("/api/market-data/etf-history").then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: etfMomentum, isLoading: momLoading } = useQuery<any>({
    queryKey: ["/api/market-data/etf-momentum"],
    queryFn: () => fetch("/api/market-data/etf-momentum").then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: allMarket } = useQuery<any[]>({
    queryKey: ["/api/market-data"],
    queryFn: () => fetch("/api/market-data").then(r => r.json()),
    staleTime: 30_000,
  });
  const btc = allMarket?.find((a: any) => a.symbol === "BTC");

  const handleGhostAnalysis = useCallback(() => {
    const btcFlow = etfFlows?.btc?.netflow ? fmt(etfFlows.btc.netflow) : "N/A";
    const ethFlow = etfFlows?.eth?.netflow ? fmt(etfFlows.eth.netflow) : "N/A";
    const momentum = etfMomentum?.grade ?? "NEUTRAL";
    setGhostPrompt(
      `Analyze the current ETF intelligence data: BTC ETF net inflow is ${btcFlow}, ETH ETF net inflow is ${ethFlow}, combined momentum grade is ${momentum}. ` +
      `What does this institutional flow pattern signal for the broader crypto market? ` +
      `Which ETF trend is stronger — Bitcoin or Ethereum? What sectors should traders rotate into based on these ETF flows?`
    );
    setGhostKey(k => k + 1);
  }, [etfFlows, etfMomentum]);

  const marketContext = btc ? {
    symbol: "BTC",
    price: btc.price ?? 0,
    change24h: btc.change24h ?? 0,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0,
    ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  const chartData = (etfHistory ?? []).map((p: any) => ({
    date: fmtDate(p.date),
    "BTC Flow": p.btcNetflow,
    "ETH Flow": p.ethNetflow,
    "BTC Cumulative": p.btcCumulative,
    "ETH Cumulative": p.ethCumulative,
  }));

  const unavailable = flowsError && histError;
  const gradeColor = GRADE_COLOR[etfMomentum?.grade ?? "NEUTRAL"] ?? "#f59e0b";

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">ETF Intelligence</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">BTC · ETH · Net Flows · Momentum · Trend Charts · SoSoValue</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => refetchFlows()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/8 bg-white/3 text-muted-foreground/50 hover:text-white/70 hover:border-white/15 transition-all text-[9px] font-mono"
            >
              <RefreshCw className="w-3 h-3" /> Refresh
            </button>
            <button
              onClick={handleGhostAnalysis}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/6 text-primary/70 hover:border-primary/40 hover:bg-primary/10 transition-all text-[9px] font-mono"
            >
              <BrainCircuit className="w-3 h-3" /> GhostAI Analysis
            </button>
          </div>
        </div>

        {/* Unavailable banner */}
        {unavailable && (
          <div className="mx-6 mt-6 flex items-center gap-3 p-4 rounded-xl border border-amber-500/20 bg-amber-500/6">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-[11px] font-mono font-bold text-amber-400">SoSoValue ETF endpoint unavailable</div>
              <div className="text-[9px] font-mono text-muted-foreground/50 mt-0.5">ETF flow data requires a valid SOSOVALUE_API_KEY with ETF access. Check your API key permissions.</div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* BTC net inflow */}
            <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/20 flex items-center justify-center">
                  <Activity className="w-3 h-3 text-amber-400" />
                </div>
                <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">BTC ETF Net Inflow</span>
              </div>
              {flowsLoading ? (
                <div className="h-8 bg-white/4 rounded animate-pulse" />
              ) : etfFlows?.btc ? (
                <>
                  <div className={`text-2xl font-mono font-black ${(etfFlows.btc.netflow ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {fmt(etfFlows.btc.netflow ?? 0)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-muted-foreground/40">
                    {(etfFlows.btc.netflow ?? 0) >= 0
                      ? <TrendingUp className="w-3 h-3 text-emerald-400" />
                      : <TrendingDown className="w-3 h-3 text-red-400" />}
                    {etfFlows.btc.date} · AUM {fmt(etfFlows.btc.totalAum ?? 0)}
                  </div>
                </>
              ) : (
                <div className="text-[10px] font-mono text-muted-foreground/30">No data available</div>
              )}
            </div>

            {/* ETH net inflow */}
            <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-500/15 border border-blue-500/20 flex items-center justify-center">
                  <Activity className="w-3 h-3 text-blue-400" />
                </div>
                <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">ETH ETF Net Inflow</span>
              </div>
              {flowsLoading ? (
                <div className="h-8 bg-white/4 rounded animate-pulse" />
              ) : etfFlows?.eth ? (
                <>
                  <div className={`text-2xl font-mono font-black ${(etfFlows.eth.netflow ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {fmt(etfFlows.eth.netflow ?? 0)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-muted-foreground/40">
                    {(etfFlows.eth.netflow ?? 0) >= 0
                      ? <TrendingUp className="w-3 h-3 text-emerald-400" />
                      : <TrendingDown className="w-3 h-3 text-red-400" />}
                    {etfFlows.eth.date} · AUM {fmt(etfFlows.eth.totalAum ?? 0)}
                  </div>
                </>
              ) : (
                <div className="text-[10px] font-mono text-muted-foreground/30">No data available</div>
              )}
            </div>

            {/* ETF Momentum */}
            <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-purple-500/15 border border-purple-500/20 flex items-center justify-center">
                  <Zap className="w-3 h-3 text-purple-400" />
                </div>
                <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">ETF Momentum</span>
              </div>
              {momLoading ? (
                <div className="h-8 bg-white/4 rounded animate-pulse" />
              ) : etfMomentum ? (
                <>
                  <div className="text-2xl font-mono font-black" style={{ color: gradeColor }}>
                    {etfMomentum.score}<span className="text-sm">/100</span>
                  </div>
                  <div>
                    <div className="w-full h-1.5 bg-white/6 rounded-full overflow-hidden mb-1">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${etfMomentum.score}%`, background: gradeColor }} />
                    </div>
                    <div className="text-[9px] font-mono" style={{ color: gradeColor }}>{etfMomentum.grade}</div>
                  </div>
                </>
              ) : (
                <div className="text-[10px] font-mono text-muted-foreground/30">Calculating...</div>
              )}
            </div>

            {/* BTC vs ETH ratio */}
            <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                </div>
                <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">Flow Breakdown</span>
              </div>
              {momLoading ? (
                <div className="h-8 bg-white/4 rounded animate-pulse" />
              ) : etfMomentum ? (
                <>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-[9px] font-mono text-muted-foreground/50 mb-1">
                        <span>BTC</span><span>{etfMomentum.btcMomentum > 0 ? "+" : ""}{etfMomentum.btcMomentum}</span>
                      </div>
                      <div className="w-full h-1 bg-white/6 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.abs(etfMomentum.btcMomentum)}%`, background: etfMomentum.btcMomentum >= 0 ? "#10b981" : "#ef4444" }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[9px] font-mono text-muted-foreground/50 mb-1">
                        <span>ETH</span><span>{etfMomentum.ethMomentum > 0 ? "+" : ""}{etfMomentum.ethMomentum}</span>
                      </div>
                      <div className="w-full h-1 bg-white/6 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.abs(etfMomentum.ethMomentum)}%`, background: etfMomentum.ethMomentum >= 0 ? "#3b82f6" : "#ef4444" }} />
                      </div>
                    </div>
                  </div>
                  <div className="text-[9px] font-mono text-muted-foreground/35">{etfMomentum.label}</div>
                </>
              ) : null}
            </div>
          </div>

          {/* Chart + GhostAI */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Historical trend chart */}
            <div className="xl:col-span-2 rounded-2xl border border-white/6 bg-white/2 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">30-Day ETF Flow History · SoSoValue</div>
                <div className="flex gap-1">
                  {(["daily", "cumulative"] as const).map(v => (
                    <button
                      key={v}
                      onClick={() => setChartView(v)}
                      className={`px-2 py-1 rounded-lg text-[9px] font-mono transition-all ${chartView === v ? "bg-primary/15 border border-primary/25 text-primary/80" : "border border-white/6 text-muted-foreground/40 hover:text-white/60"}`}
                    >
                      {v === "daily" ? "Daily" : "Cumulative"}
                    </button>
                  ))}
                </div>
              </div>

              {histLoading ? (
                <div className="h-64 bg-white/2 rounded-xl animate-pulse" />
              ) : histError || !chartData.length ? (
                <div className="h-64 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/8">
                  <AlertCircle className="w-8 h-8 text-muted-foreground/20" />
                  <div className="text-[10px] font-mono text-muted-foreground/30 text-center">
                    ETF history unavailable<br />
                    <span className="text-[9px]">SoSoValue ETF history endpoint requires API access</span>
                  </div>
                </div>
              ) : chartView === "daily" ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fontSize: 9, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} interval={4} />
                    <YAxis tick={{ fontSize: 9, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} tickFormatter={(v) => fmt(v)} width={60} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 9, fontFamily: "monospace" }} />
                    <Bar dataKey="BTC Flow" fill="#f59e0b" opacity={0.8} radius={[2, 2, 0, 0]} />
                    <Bar dataKey="ETH Flow" fill="#3b82f6" opacity={0.8} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="btcGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="ethGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fontSize: 9, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} interval={4} />
                    <YAxis tick={{ fontSize: 9, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} tickFormatter={(v) => fmt(v)} width={60} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 9, fontFamily: "monospace" }} />
                    <Area type="monotone" dataKey="BTC Cumulative" stroke="#f59e0b" fill="url(#btcGrad)" strokeWidth={2} dot={false} />
                    <Area type="monotone" dataKey="ETH Cumulative" stroke="#3b82f6" fill="url(#ethGrad)" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* GhostAI */}
            <div className="xl:col-span-1 space-y-3">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">GhostAI · ETF Analysis</div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>

          {/* Source note */}
          <div className="text-[9px] font-mono text-muted-foreground/25 text-center">
            Data source: SoSoValue API · ETF flow data refreshed every 2 minutes · Historical trend uses available SoSoValue ETF records
          </div>
        </div>
      </div>
    </Layout>
  );
}
