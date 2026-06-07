import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { GitCompare, BrainCircuit, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import Layout from "@/components/Layout";
import GhostAIChat from "@/components/GhostAIChat";

function fmt(n: number): string {
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

const SSI_KEYS_DISPLAY = [
  { key: "ssiMAG7", label: "MAG7", color: "#3b82f6" },
  { key: "ssiAI", label: "AI", color: "#10b981" },
  { key: "ssiDeFi", label: "DeFi", color: "#a855f7" },
  { key: "ssiLayer1", label: "L1", color: "#f59e0b" },
  { key: "ssiMeme", label: "Meme", color: "#f97316" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-black/90 border border-white/10 rounded-xl p-3 text-[9px] font-mono space-y-1">
      <div className="text-muted-foreground/60 mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex justify-between gap-3" style={{ color: p.color }}>
          <span>{p.name ?? p.dataKey}:</span>
          <span>{typeof p.value === "number" && Math.abs(p.value) > 1000 ? fmt(p.value) : `${p.value > 0 ? "+" : ""}${Number(p.value).toFixed(2)}${p.unit ?? ""}`}</span>
        </div>
      ))}
    </div>
  );
};

export default function EtfSsiPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);

  const { data: etfFlows, isLoading: etfLoading, isError: etfError } = useQuery<any>({
    queryKey: ["/api/market-data/etf-flows"],
    queryFn: () => fetch("/api/market-data/etf-flows").then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: etfHistory = [] } = useQuery<any[]>({
    queryKey: ["/api/market-data/etf-history"],
    queryFn: () => fetch("/api/market-data/etf-history").then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: ssiIndexes = [], isLoading: ssiLoading } = useQuery<any[]>({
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
  const btcChange = btc?.change24h ?? 0;
  const ethChange = eth?.change24h ?? 0;

  const sosoMap: Record<string, any> = Object.fromEntries(
    ssiIndexes.map((s: any) => [s.key?.toLowerCase(), s])
  );

  const getSsiChange = (key: string) => {
    const live = sosoMap[key.toLowerCase()];
    if (live) return live.change24h ?? 0;
    if (key === "ssiMAG7") return btcChange * 0.6 + ethChange * 0.4;
    if (key === "ssiAI") return btcChange * 1.3;
    if (key === "ssiDeFi") return btcChange * 1.1;
    if (key === "ssiLayer1") return btcChange * 0.9;
    if (key === "ssiMeme") return btcChange * 2.0;
    return btcChange;
  };

  const comparisonData = SSI_KEYS_DISPLAY.map(({ key, label, color }) => ({
    name: label,
    "SSI Change %": parseFloat(getSsiChange(key).toFixed(3)),
    "BTC ETF Flow ($M)": parseFloat(((etfFlows?.btc?.netflow ?? 0) / 1e6).toFixed(1)),
    "ETH ETF Flow ($M)": parseFloat(((etfFlows?.eth?.netflow ?? 0) / 1e6).toFixed(1)),
    color,
  }));

  const correlationData = SSI_KEYS_DISPLAY.map(({ key, label }) => ({
    x: parseFloat(getSsiChange(key).toFixed(2)),
    y: parseFloat(((etfFlows?.btc?.netflow ?? 0) / 1e8).toFixed(2)),
    z: 40,
    name: label,
  }));

  const avgSsiChange = SSI_KEYS_DISPLAY.reduce((s, { key }) => s + getSsiChange(key), 0) / SSI_KEYS_DISPLAY.length;
  const btcEtfFlow = etfFlows?.btc?.netflow ?? 0;
  const ethEtfFlow = etfFlows?.eth?.netflow ?? 0;
  const totalEtfFlow = btcEtfFlow + ethEtfFlow;
  const correlation = btcEtfFlow > 0 && avgSsiChange > 0 ? "Positive" : btcEtfFlow < 0 && avgSsiChange < 0 ? "Positive" : "Divergent";

  const handleGhostAnalysis = useCallback(() => {
    setGhostPrompt(
      `ETF vs SSI Comparison Analysis: Total ETF net inflow is ${fmt(totalEtfFlow)} (BTC: ${fmt(btcEtfFlow)}, ETH: ${fmt(ethEtfFlow)}). ` +
      `Average SSI index 24h change is ${avgSsiChange > 0 ? "+" : ""}${avgSsiChange.toFixed(2)}%. ` +
      `ETF flow and SSI momentum correlation appears ${correlation}. ` +
      `What does this divergence or alignment between institutional ETF flows and SSI index performance signal? ` +
      `Which SSI sectors are most directly impacted by ETF inflows? Is there an alpha opportunity in this spread?`
    );
    setGhostKey(k => k + 1);
  }, [totalEtfFlow, btcEtfFlow, ethEtfFlow, avgSsiChange, correlation]);

  const marketContext = btc ? {
    symbol: "BTC",
    price: btc.price ?? 0,
    change24h: btcChange,
    sentimentScore: btc.sentimentScore ?? 0.5,
    ssiMAG7: btc.indexData?.ssiMAG7 ?? 0,
    ssiDeFi: btc.indexData?.ssiDeFi ?? 0,
  } : undefined;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="border-b border-white/6 bg-black/60 backdrop-blur-xl px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center">
            <GitCompare className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">ETF vs SSI Dashboard</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">Institutional ETF flows vs SSI index performance · Correlation · SoSoValue</div>
          </div>
          <button
            onClick={handleGhostAnalysis}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/6 text-primary/70 hover:border-primary/40 hover:bg-primary/10 transition-all text-[9px] font-mono"
          >
            <BrainCircuit className="w-3 h-3" /> GhostAI Analysis
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
          {/* Summary stat row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "BTC ETF Flow", value: fmt(btcEtfFlow), pos: btcEtfFlow >= 0, loading: etfLoading },
              { label: "ETH ETF Flow", value: fmt(ethEtfFlow), pos: ethEtfFlow >= 0, loading: etfLoading },
              { label: "Avg SSI Δ 24h", value: `${avgSsiChange >= 0 ? "+" : ""}${avgSsiChange.toFixed(2)}%`, pos: avgSsiChange >= 0, loading: ssiLoading },
              { label: "Correlation", value: correlation, pos: correlation === "Positive", loading: false },
            ].map(({ label, value, pos, loading }) => (
              <div key={label} className="rounded-2xl border border-white/6 bg-white/2 p-4">
                <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest mb-2">{label}</div>
                {loading ? (
                  <div className="h-6 bg-white/4 rounded animate-pulse" />
                ) : (
                  <div className={`text-lg font-mono font-black ${pos ? "text-emerald-400" : "text-red-400"}`}>{value}</div>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 space-y-4">
              {/* Comparison chart */}
              <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-4">
                <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">SSI 24h Performance vs ETF Net Flows</div>
                {etfLoading || ssiLoading ? (
                  <div className="h-56 bg-white/2 rounded-xl animate-pulse" />
                ) : etfError && !ssiIndexes.length ? (
                  <div className="h-56 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/8">
                    <AlertCircle className="w-6 h-6 text-muted-foreground/20" />
                    <div className="text-[10px] font-mono text-muted-foreground/30">Data unavailable — check SOSOVALUE_API_KEY</div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={230}>
                    <ComposedChart data={comparisonData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fontFamily: "monospace", fill: "rgba(255,255,255,0.3)" }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} tickFormatter={v => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`} width={44} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} tickFormatter={v => `${fmt(v * 1e6)}`} width={56} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 9, fontFamily: "monospace" }} />
                      <Bar yAxisId="left" dataKey="SSI Change %" fill="#10b981" opacity={0.75} radius={[3, 3, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="BTC ETF Flow ($M)" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="BTC ETF ($M)" />
                      <Line yAxisId="right" type="monotone" dataKey="ETH ETF Flow ($M)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="ETH ETF ($M)" />
                    </ComposedChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* ETF history vs SSI table */}
              <div className="rounded-2xl border border-white/6 bg-white/2 overflow-hidden">
                <div className="px-5 py-3 border-b border-white/4">
                  <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">SSI Index vs ETF Signal · Cross Reference</div>
                </div>
                <div className="divide-y divide-white/4">
                  {SSI_KEYS_DISPLAY.map(({ key, label, color }) => {
                    const change = getSsiChange(key);
                    const etfAligned = (change >= 0) === (btcEtfFlow >= 0);
                    return (
                      <div key={key} className="flex items-center gap-4 px-5 py-3 hover:bg-white/2 transition-colors">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                        <div className="flex-1">
                          <div className="text-[10px] font-mono font-black text-white/75">{label}</div>
                        </div>
                        <div className={`text-[11px] font-mono font-bold ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {change >= 0 ? "+" : ""}{change.toFixed(2)}%
                        </div>
                        <div className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${etfAligned ? "text-emerald-400/70 border-emerald-400/20 bg-emerald-400/5" : "text-amber-400/70 border-amber-400/20 bg-amber-400/5"}`}>
                          {etfAligned ? "Aligned" : "Divergent"}
                        </div>
                        <div className={`flex items-center gap-1 text-[9px] font-mono text-muted-foreground/35`}>
                          {btcEtfFlow >= 0 ? <TrendingUp className="w-3 h-3 text-emerald-400/40" /> : <TrendingDown className="w-3 h-3 text-red-400/40" />}
                          ETF
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* GhostAI */}
            <div className="xl:col-span-1 space-y-3">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">GhostAI · ETF vs SSI</div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
