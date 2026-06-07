import React, { useEffect, useMemo, useState } from "react";
import { Radio } from "lucide-react";

interface NarrativeFeedProps {
  btcChange?: number;
  ethChange?: number;
  solChange?: number;
  ssiMAG7?: number;
  ssiDeFi?: number;
}

function buildNarratives(btc: number, eth: number, sol: number): string[] {
  const avg = (btc + eth + sol) / 3;
  const items: string[] = [];

  if (btc > 2) items.push("BTC momentum building strongly — bull case intact.");
  else if (btc > 0.5) items.push("BTC holding positive momentum above key levels.");
  else if (btc < -2) items.push("BTC selling pressure intensifying — watch support.");
  else if (btc < -0.5) items.push("BTC drifting lower — accumulation zone near.");
  else items.push("BTC consolidating in tight range — catalyst awaited.");

  if (eth > btc + 0.8) items.push("ETH outperforming BTC — altcoin season building.");
  else if (eth < btc - 0.8) items.push("ETH lagging BTC — capital rotation into majors.");
  else items.push("ETH tracking BTC — correlation elevated.");

  if (sol > avg + 1) items.push("SOL showing relative strength — L1 rotation active.");
  else if (sol < avg - 1) items.push("SOL underperforming peers — sector headwinds.");

  if (avg > 1.5) items.push("Broad risk-on environment — DeFi TVL expanding.");
  else if (avg < -1.5) items.push("Risk-off detected — capital seeking Bitcoin safety.");
  else items.push("Neutral market regime — sector rotation ongoing.");

  items.push(
    "AI ecosystem capital flows accelerating.",
    "ssiMAG7 diverging from broader altcoin market.",
    "Layer1 dominance index holding critical support.",
    "DeFi protocol revenue recovering after down month.",
    "Meme sector cooling — speculative froth unwinding.",
    "RWA sector gaining institutional traction.",
    "Capital rotating from NFT to RWA narratives.",
    "Encrypted strategies shielding $2.4M in positions.",
    "FHE pipeline processing 127 private analyses.",
    "Zero on-chain exposure across all GhostTrade vaults.",
  );

  return items;
}

export default function NarrativeFeed({ btcChange = 0, ethChange = 0, solChange = 0 }: NarrativeFeedProps) {
  const narratives = useMemo(
    () => buildNarratives(btcChange, ethChange, solChange),
    [btcChange, ethChange, solChange]
  );

  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIdx(i => (i + 1) % narratives.length);
        setFade(true);
      }, 250);
    }, 3800);
    return () => clearInterval(interval);
  }, [narratives.length]);

  return (
    <div className="rounded-xl border border-white/6 bg-black/30 px-4 py-2.5 flex items-center gap-3 overflow-hidden">
      <div className="flex items-center gap-1.5 shrink-0">
        <Radio className="w-3 h-3 text-primary/50 animate-pulse" />
        <span className="text-[8px] font-mono text-primary/50 uppercase tracking-widest">LIVE INTEL</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <p
          className="text-[10px] font-mono text-foreground/55 whitespace-nowrap overflow-hidden text-ellipsis"
          style={{
            opacity: fade ? 1 : 0,
            transform: fade ? "translateY(0)" : "translateY(-3px)",
            transition: "opacity 0.25s ease, transform 0.25s ease",
          }}
        >
          {narratives[idx]}
        </p>
      </div>
    </div>
  );
}
