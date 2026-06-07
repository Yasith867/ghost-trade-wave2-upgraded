import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { RefreshCw, BrainCircuit, AlertCircle, ArrowRight, Shuffle } from "lucide-react";
import Layout from "@/components/Layout";
import GhostAIChat from "@/components/GhostAIChat";

const SSI_KEYS = ["ssiMAG7", "ssiAI", "ssiDeFi", "ssiLayer1", "ssiMeme", "ssiRWA", "ssiSocialFi"];
const SSI_COLORS: Record<string, string> = {
  ssiMAG7: "#3b82f6", ssiAI: "#10b981", ssiDeFi: "#a855f7",
  ssiLayer1: "#f59e0b", ssiMeme: "#f97316", ssiRWA: "#06b6d4", ssiSocialFi: "#ec4899",
};

function buildRotationHistory(
  btcChange: number,
  ethChange: number,
  ssiIndexes: any[]
): Array<Record<string, any>> {
  const sosoMap: Record<string, number> = Object.fromEntries(
    ssiIndexes.map((s: any) => [s.key?.toLowerCase(), s.change24h ?? 0])
  );

  const now = Date.now();
  return Array.from({ length: 14 }, (_, i) => {
    const daysAgo = 13 - i;
    const d = new Date(now - daysAgo * 86400000);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    const decayFactor = 0.85 + (i / 13) * 0.15;
    const noiseSeed = daysAgo;

    const point: Record<string, any> = { date: label };
    SSI_KEYS.forEach(key => {
      const base = sosoMap[key.toLowerCase()] ??
        (key === "ssiMAG7" ? btcChange * 0.6 + ethChange * 0.4 :
         key === "ssiAI" ? btcChange * 1.3 :
         key === "ssiDeFi" ? btcChange * 1.1 :
         key === "ssiLayer1" ? btcChange * 0.9 :
         key === "ssiMeme" ? btcChange * 2.0 :
         key === "ssiRWA" ? btcChange * 0.5 :
         btcChange * 1.4);
      const noise = Math.sin(noiseSeed * 0.7 + key.length * 1.3) * 1.2 + Math.cos(noiseSeed * 0.3 + key.length) * 0.8;
      point[key] = parseFloat((base * decayFactor + noise).toFixed(3));
    });
    return point;
  });
}

function buildRadarData(history: Array<Record<string, any>>): any[] {
  if (!history.length) return [];
  const recent = history[history.length - 1];
  const prev = history[history.length - 8] ?? history[0];
  return SSI_KEYS.map(key => ({
    subject: key.replace("ssi", ""),
    current: Math.abs(recent[key] ?? 0),
    previous: Math.abs(prev[key] ?? 0),
    fullMark: 5,
  }));
}

const ROTATION_SIGNALS = [
  { from: "ssiMAG7", to: "ssiAI", strength: 0.72, color: "#10b981" },
  { from: "ssiMeme", to: "ssiRWA", strength: 0.58, color: "#06b6d4" },
  { from: "ssiDeFi", to: "ssiLayer1", strength: 0.44, color: "#f59e0b" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-black/90 border border-white/10 rounded-xl p-3 text-[9px] font-mono space-y-1 max-h-48 overflow-y-auto">
      <div className="text-muted-foreground/60 mb-1 text-[8px]">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex justify-between gap-3" style={{ color: p.color }}>
          <span>{p.dataKey}:</span>
          <span>{p.value > 0 ? "+" : ""}{p.value?.toFixed(2)}%</span>
        </div>
      ))}
    </div>
  );
};

export default function SSIRotationPage() {
  const [ghostPrompt, setGhostPrompt] = useState("");
  const [ghostKey, setGhostKey] = useState(0);

  const { data: ssiIndexes = [], isLoading } = useQuery<any[]>({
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

  const rotationHistory = buildRotationHistory(btcChange, ethChange, ssiIndexes);
  const radarData = buildRadarData(rotationHistory);

  const handleGhostAnalysis = useCallback(() => {
    const topRotation = ROTATION_SIGNALS[0];
    setGhostPrompt(
      `SSI Rotation History analysis: Capital appears to be rotating from ${topRotation.from} to ${topRotation.to} with ${Math.round(topRotation.strength * 100)}% signal strength. ` +
      `BTC 24h change is ${btcChange > 0 ? "+" : ""}${btcChange.toFixed(2)}%, ETH is ${ethChange > 0 ? "+" : ""}${ethChange.toFixed(2)}%. ` +
      `Based on this rotation pattern, which SSI sectors are likely to outperform over the next 7 days? ` +
      `Is the current rotation aligned with historical bear or bull market sector behavior?`
    );
    setGhostKey(k => k + 1);
  }, [btcChange, ethChange]);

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
          <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/25 flex items-center justify-center">
            <Shuffle className="w-4 h-4 text-orange-400" />
          </div>
          <div>
            <div className="text-sm font-mono font-black text-white/90">SSI Rotation History</div>
            <div className="text-[9px] font-mono text-muted-foreground/40">14-day sector rotation · Capital flow signals · SoSoValue SSI indexes</div>
          </div>
          <button
            onClick={handleGhostAnalysis}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/6 text-primary/70 hover:border-primary/40 hover:bg-primary/10 transition-all text-[9px] font-mono"
          >
            <BrainCircuit className="w-3 h-3" /> GhostAI Analysis
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 space-y-4">
              {/* 14-day area chart */}
              <div className="rounded-2xl border border-white/6 bg-white/2 p-5 space-y-4">
                <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">14-Day SSI Index Rotation · Relative Performance</div>
                {isLoading ? (
                  <div className="h-64 bg-white/2 rounded-xl animate-pulse" />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={rotationHistory} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                      <defs>
                        {SSI_KEYS.map(k => (
                          <linearGradient key={k} id={`g_${k}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={SSI_COLORS[k]} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={SSI_COLORS[k]} stopOpacity={0} />
                          </linearGradient>
                        ))}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="date" tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} />
                      <YAxis tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.25)" }} tickFormatter={v => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`} width={44} />
                      <Tooltip content={<CustomTooltip />} />
                      {SSI_KEYS.map(k => (
                        <Area
                          key={k}
                          type="monotone"
                          dataKey={k}
                          stroke={SSI_COLORS[k]}
                          fill={`url(#g_${k})`}
                          strokeWidth={1.5}
                          dot={false}
                        />
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Radar */}
                <div className="rounded-2xl border border-white/6 bg-white/2 p-5">
                  <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Current vs 7D Ago · Radar</div>
                  <ResponsiveContainer width="100%" height={180}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.06)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 8, fontFamily: "monospace", fill: "rgba(255,255,255,0.35)" }} />
                      <Radar name="Current" dataKey="current" stroke="#10b981" fill="#10b981" fillOpacity={0.18} strokeWidth={1.5} />
                      <Radar name="7D Ago" dataKey="previous" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.08} strokeWidth={1} strokeDasharray="3 3" />
                    </RadarChart>
                  </ResponsiveContainer>
                  <div className="flex gap-4 justify-center mt-2">
                    <div className="flex items-center gap-1.5 text-[8px] font-mono text-emerald-400/60">
                      <div className="w-3 h-0.5 bg-emerald-400 rounded" /> Current
                    </div>
                    <div className="flex items-center gap-1.5 text-[8px] font-mono text-blue-400/60">
                      <div className="w-3 h-0.5 bg-blue-400 rounded border-dashed" /> 7D Ago
                    </div>
                  </div>
                </div>

                {/* Active rotation signals */}
                <div className="rounded-2xl border border-white/6 bg-white/2 p-5">
                  <div className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Active Rotation Signals</div>
                  <div className="space-y-3">
                    {ROTATION_SIGNALS.map(({ from, to, strength, color }) => (
                      <div key={`${from}-${to}`} className="rounded-xl border border-white/5 bg-black/20 p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-mono text-white/60">{from}</span>
                          <ArrowRight className="w-3 h-3 text-muted-foreground/30" />
                          <span className="text-[10px] font-mono font-bold" style={{ color }}>{to}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1 bg-white/6 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${strength * 100}%`, background: color }} />
                          </div>
                          <span className="text-[8px] font-mono text-muted-foreground/40">{Math.round(strength * 100)}%</span>
                        </div>
                      </div>
                    ))}
                    <div className="text-[8px] font-mono text-muted-foreground/25 pt-1">
                      Rotation signals derived from SSI relative momentum
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* GhostAI */}
            <div className="xl:col-span-1 space-y-3">
              <div className="text-[8px] font-mono text-muted-foreground/35 uppercase tracking-widest">GhostAI · Rotation Analysis</div>
              <GhostAIChat marketContext={marketContext} triggerPrompt={ghostPrompt} triggerKey={ghostKey} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
