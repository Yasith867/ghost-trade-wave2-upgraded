import React, { useState, useEffect, useRef } from "react";
import {
  Lock, Cpu, Eye, Zap, ChevronDown, ChevronUp,
  ShieldCheck, BarChart3, TrendingUp, BrainCircuit, Wallet,
  HelpCircle, ExternalLink, CheckCircle2, AlertCircle, FlaskConical,
} from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: Lock,
    auxIcons: [Wallet, BarChart3],
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.35)",
    tag: "TFHE · Client Side Encryption",
    title: "Encrypt Inputs",
    desc: "Market prices, SSI indexes, ETF flows, portfolio allocations, watchlists, and strategy parameters are encrypted locally before leaving the user's device.",
  },
  {
    num: "02",
    icon: Cpu,
    auxIcons: [BarChart3, TrendingUp],
    color: "#a855f7",
    glow: "rgba(168,85,247,0.35)",
    tag: "Homomorphic Execution",
    title: "Compute on Ciphertext",
    desc: "GhostTrade performs sector ranking, momentum analysis, signal generation, ETF comparison, portfolio scoring, and ecosystem intelligence directly on encrypted values. No plaintext is exposed during processing.",
  },
  {
    num: "03",
    icon: Eye,
    auxIcons: [ShieldCheck, Wallet],
    color: "#10b981",
    glow: "rgba(16,185,129,0.35)",
    tag: "User Controlled Access",
    title: "Decrypt For View",
    desc: "Only the user can decrypt results using their viewing permission. Trading signals, confidence scores, sector rankings, and portfolio insights remain private until revealed.",
  },
  {
    num: "04",
    icon: Zap,
    auxIcons: [BrainCircuit, ShieldCheck],
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.35)",
    tag: "SoDEX · SSI Intelligence",
    title: "Execute Privately",
    desc: "The final decision can be routed through private execution workflows while minimizing information leakage and reducing front-running risks.",
  },
];

const FAQS = [
  {
    q: "Why can't validators see the signal?",
    a: "The trading signal remains encrypted throughout the computation process. Validators only see encrypted payloads and cannot inspect the underlying strategy — the ciphertext reveals nothing about the BUY/SELL/HOLD decision.",
  },
  {
    q: "What data is protected?",
    a: "Portfolio allocations, watchlists, SSI preferences, sector rotation models, ETF positioning, and custom trading logic — all encrypted client-side before transmission.",
  },
  {
    q: "Is this live FHE?",
    a: "Current status: Research Prototype / Simulation. The FHE pipeline on this server runs a cryptographic simulation that mirrors real TFHE semantics — encryption, ciphertext computation, and permit-gated decryption — but does not execute on a live Fhenix node. The smart contract (GhostTradePrivate.sol) is deployed to Arbitrum Sepolia testnet; on-chain FHE execution via Fhenix is the Wave 2 target.",
  },
  {
    q: "How is FHE different from ZK proofs?",
    a: "ZK proofs verify that a computation happened correctly (verifiability). FHE performs computation on hidden data (confidentiality). GhostTrade uses FHE so the signal itself is never exposed during execution — not even to the node processing it.",
  },
];

const FHE_STATUS = {
  label: "Research Prototype",
  icon: FlaskConical,
  color: "#f59e0b",
  bg: "bg-amber-500/8",
  border: "border-amber-500/20",
  desc: "Server-side simulation · Smart contract on Arbitrum Sepolia testnet · Live Fhenix integration is Wave 2",
};

function ConnectorLine({ active, color }: { active: boolean; color: string }) {
  return (
    <div className="flex justify-center my-0" style={{ height: 32, width: 32 }}>
      <div className="relative flex flex-col items-center" style={{ width: 2, height: 32 }}>
        <div
          className="absolute inset-0 rounded-full transition-all duration-700"
          style={{
            background: active
              ? `linear-gradient(to bottom, ${color}, transparent)`
              : "linear-gradient(to bottom, rgba(255,255,255,0.08), transparent)",
            width: 2,
          }}
        />
        {active && (
          <div
            className="absolute w-1.5 h-1.5 rounded-full animate-bounce"
            style={{ background: color, top: 4, left: -2, boxShadow: `0 0 6px ${color}` }}
          />
        )}
      </div>
    </div>
  );
}

export default function FheExplainer() {
  const [open, setOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [hoverStep, setHoverStep] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!open) return;
    intervalRef.current = setInterval(() => {
      setActiveStep(s => (s + 1) % STEPS.length);
    }, 1800);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [open]);

  const displayStep = hoverStep !== null ? hoverStep : activeStep;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-white/2 transition-colors group"
        onClick={() => setOpen(v => !v)}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.15)]">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="text-left">
            <div className="text-[11px] font-mono font-black text-white/80 tracking-wide">How GhostTrade Private Uses FHE</div>
            <div className="text-[8px] font-mono text-muted-foreground/35 mt-0.5">Fully Homomorphic Encryption · Privacy Architecture</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-mono px-2 py-0.5 rounded border" style={{ color: FHE_STATUS.color, borderColor: `${FHE_STATUS.color}40`, background: `${FHE_STATUS.color}10` }}>
            {FHE_STATUS.label}
          </span>
          {open ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground/40" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/40" />}
        </div>
      </button>

      {open && (
        <div style={{ animation: "fheSlideDown 0.3s cubic-bezier(0.16,1,0.3,1) both" }}>
          <style>{`
            @keyframes fheSlideDown {
              from { opacity: 0; transform: translateY(-10px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          <div className="border-t border-white/5 px-5 pt-5 pb-6 space-y-6">

            {/* Description */}
            <div className="rounded-xl border border-primary/15 bg-primary/4 p-4 flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="text-[11.5px] leading-relaxed text-foreground/70">
                <strong className="text-foreground/90">GhostTrade Private</strong> uses{" "}
                <strong className="text-primary">Fully Homomorphic Encryption (FHE)</strong> to analyze market signals,
                SSI sector rotation, ETF flows, and portfolio intelligence without exposing sensitive strategy data.
              </p>
            </div>

            {/* FHE Status badge */}
            <div className={`flex items-center gap-3 rounded-xl border p-3 ${FHE_STATUS.bg} ${FHE_STATUS.border}`}>
              <FlaskConical className="w-4 h-4 shrink-0" style={{ color: FHE_STATUS.color }} />
              <div>
                <div className="text-[10px] font-mono font-bold" style={{ color: FHE_STATUS.color }}>Implementation Status: {FHE_STATUS.label}</div>
                <div className="text-[9px] font-mono text-muted-foreground/45 mt-0.5">{FHE_STATUS.desc}</div>
              </div>
            </div>

            {/* Pipeline */}
            <div>
              <div className="text-[9px] font-mono text-muted-foreground/35 uppercase tracking-widest mb-4">FHE Pipeline · Step-by-Step</div>
              <div className="flex flex-col items-start">
                {STEPS.map((step, i) => {
                  const Icon = step.icon;
                  const isActive = displayStep === i;
                  return (
                    <div key={i} className="w-full">
                      <div
                        className="flex gap-4 items-start cursor-pointer select-none group/step"
                        onMouseEnter={() => setHoverStep(i)}
                        onMouseLeave={() => setHoverStep(null)}
                      >
                        {/* Icon column */}
                        <div className="flex flex-col items-center shrink-0 pt-0.5">
                          <div
                            className="w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300"
                            style={{
                              background: isActive ? `${step.color}18` : "rgba(255,255,255,0.03)",
                              borderColor: isActive ? `${step.color}50` : "rgba(255,255,255,0.08)",
                              boxShadow: isActive ? `0 0 18px ${step.glow}` : "none",
                            }}
                          >
                            <Icon className="w-4 h-4 transition-colors duration-300" style={{ color: isActive ? step.color : "rgba(255,255,255,0.25)" }} />
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 pb-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-[10px] font-mono font-black transition-colors duration-300" style={{ color: isActive ? step.color : "rgba(255,255,255,0.45)" }}>
                              {step.num} {step.title}
                            </span>
                            <span
                              className="text-[8px] font-mono border rounded px-1.5 py-0.5 transition-all duration-300"
                              style={{
                                color: isActive ? step.color : "rgba(255,255,255,0.2)",
                                borderColor: isActive ? `${step.color}40` : "rgba(255,255,255,0.06)",
                                background: isActive ? `${step.color}0d` : "transparent",
                              }}
                            >
                              {step.tag}
                            </span>
                          </div>
                          <p className="text-[11px] leading-relaxed transition-colors duration-300" style={{ color: isActive ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.28)" }}>
                            {step.desc}
                          </p>
                          {/* Aux icons */}
                          <div className="flex items-center gap-1.5 mt-2">
                            {step.auxIcons.map((AuxIcon, ai) => (
                              <div key={ai} className="w-5 h-5 rounded flex items-center justify-center transition-all duration-300"
                                style={{ background: isActive ? `${step.color}15` : "rgba(255,255,255,0.03)", border: `1px solid ${isActive ? step.color + "30" : "rgba(255,255,255,0.05)"}` }}>
                                <AuxIcon className="w-2.5 h-2.5" style={{ color: isActive ? step.color : "rgba(255,255,255,0.15)" }} />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {i < STEPS.length - 1 && (
                        <div className="ml-5">
                          <ConnectorLine active={displayStep > i} color={STEPS[i + 1].color} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FAQ */}
            <div>
              <div className="text-[9px] font-mono text-muted-foreground/35 uppercase tracking-widest mb-3">Frequently Asked Questions</div>
              <div className="space-y-1.5">
                {FAQS.map((faq, i) => (
                  <div key={i} className="border border-white/7 rounded-xl overflow-hidden bg-white/1">
                    <button
                      className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/3 transition-colors gap-3"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <HelpCircle className="w-3 h-3 text-muted-foreground/25 shrink-0" />
                        <span className="text-[11px] font-mono text-foreground/65 truncate">{faq.q}</span>
                      </div>
                      {openFaq === i
                        ? <ChevronUp className="w-3 h-3 text-muted-foreground/35 shrink-0" />
                        : <ChevronDown className="w-3 h-3 text-muted-foreground/35 shrink-0" />}
                    </button>
                    {openFaq === i && (
                      <div className="px-4 pb-3.5 text-[11px] leading-relaxed text-muted-foreground/55 border-t border-white/5 pt-3 bg-white/1">
                        {i === 2 && (
                          <div className="flex items-center gap-1.5 mb-2">
                            <FlaskConical className="w-3 h-3 text-amber-400/70" />
                            <span className="text-[9px] font-mono text-amber-400/70 uppercase tracking-widest">Research Prototype</span>
                          </div>
                        )}
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: "Fhenix Docs", href: "https://docs.fhenix.zone" },
                { label: "TFHE Overview", href: "https://fhe.org/resources/tfhe" },
                { label: "Arbitrum Sepolia", href: "https://sepolia.arbiscan.io" },
              ].map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[9px] font-mono text-muted-foreground/35 hover:text-primary transition-colors border border-white/7 hover:border-primary/20 rounded-lg px-2.5 py-1.5">
                  {label} <ExternalLink className="w-2.5 h-2.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
