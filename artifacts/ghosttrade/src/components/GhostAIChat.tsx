import React, { useState, useEffect, useRef, useCallback } from "react";
import { BrainCircuit, Send, Trash2, Loader2, User, Zap, Sparkles, AlertTriangle } from "lucide-react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

const AUTO_INSIGHTS = [
  "ssiAI gaining momentum — RNDR, FET, TAO all flashing bullish.",
  "ssiMAG7 outperforming broader altcoin market this session.",
  "ssiDeFi recovering — TVL inflows accelerating on Aave, MKR.",
  "Layer1 dominance under pressure from L2 rotation.",
  "Meme sector cooling after speculative spike — risk-off signal.",
  "Capital rotating from NFT into RWA narratives — ssiRWA +0.9%.",
  "FHE pipeline: 127 encrypted strategies active and running.",
  "BTC ETF net inflows signal institutional accumulation phase.",
  "Institutional flows detected in AI sector — ssiAI watch.",
  "ssiMAG7 diverging from small-cap index — selective strength.",
  "SOSO ecosystem activity increasing alongside SSI momentum.",
  "SoDEX volume uptick — index strategy execution rising.",
  "ETH ETF flows tracking BTC correlation at 0.78 this week.",
  "ssiRWA momentum: tokenized asset narratives attracting capital.",
];

const QUICK_PROMPTS = [
  { label: "⚡ Explain Signal", prompt: "Explain the current FHE trading signal and the key factors that drove it." },
  { label: "🔥 Strongest Sector", prompt: "Which crypto sector shows the strongest SSI momentum right now, and why?" },
  { label: "📊 Market Narrative", prompt: "Give me the macro narrative driving crypto markets today, referencing SSI index movements." },
  { label: "🏦 ETF Flows", prompt: "What are the Bitcoin and Ethereum ETF net flows telling us about institutional positioning right now?" },
  { label: "🔐 Explain FHE", prompt: "How does Fully Homomorphic Encryption protect my trading strategy in GhostTrade Private?" },
  { label: "🪙 SOSO Ecosystem", prompt: "What is the current state of the SOSO token and SoSoValue ecosystem? Reference SSI index activity." },
];

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  error?: boolean;
}

export interface GhostAIChatProps {
  marketContext?: {
    symbol: string;
    price: number;
    change24h: number;
    sentimentScore: number;
    ssiMAG7: number;
    ssiDeFi: number;
    signal?: string;
    confidence?: number;
  };
  triggerPrompt?: string;
  triggerKey?: number;
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
          style={{ animationDelay: `${i * 150}ms`, animationDuration: "900ms" }}
        />
      ))}
    </span>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isAI = msg.role === "assistant";
  return (
    <div className={`flex gap-2.5 ${isAI ? "" : "flex-row-reverse"} group`}>
      <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-all ${
        isAI ? "bg-primary/15 border border-primary/25 shadow-[0_0_8px_rgba(16,185,129,0.2)]" : "bg-white/6 border border-white/12"
      }`}>
        {isAI ? <BrainCircuit className="w-3 h-3 text-primary" /> : <User className="w-3 h-3 text-muted-foreground/50" />}
      </div>
      <div className={`flex-1 min-w-0 ${isAI ? "" : "items-end flex flex-col"}`}>
        <div className={`text-[9px] font-mono mb-1 tracking-widest ${isAI ? "text-primary/40" : "text-muted-foreground/30 text-right"}`}>
          {isAI ? "GHOSTAI" : "YOU"}
        </div>
        <div className={`rounded-xl px-3.5 py-2.5 text-[11.5px] leading-relaxed break-words whitespace-pre-wrap ${
          isAI
            ? msg.error ? "bg-red-500/8 border border-red-500/20 text-red-300/80" : "bg-primary/5 border border-primary/12 text-foreground/85"
            : "bg-white/6 border border-white/10 text-foreground/75"
        }`}>
          {msg.error && <AlertTriangle className="w-3 h-3 inline-block mr-1 text-red-400" />}
          {msg.content || (msg.streaming ? <TypingDots /> : null)}
          {msg.streaming && msg.content && <TypingDots />}
        </div>
      </div>
    </div>
  );
}

const WELCOME_MSG: Message = {
  id: "welcome",
  role: "assistant",
  content: "GhostAI SSI Intelligence Engine online. I have live SoSoValue market data, SSI indexes, ETF flow analytics, and your FHE analysis context loaded. Ask me anything about sector rotation, capital flows, or SSI index movements.",
};

export default function GhostAIChat({ marketContext, triggerPrompt, triggerKey }: GhostAIChatProps) {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [insightIdx, setInsightIdx] = useState(0);
  const [insightFade, setInsightFade] = useState(true);

  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const triggerFiredRef = useRef(0);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const iv = setInterval(() => {
      setInsightFade(false);
      setTimeout(() => { setInsightIdx((i) => (i + 1) % AUTO_INSIGHTS.length); setInsightFade(true); }, 260);
    }, 4500);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (!triggerKey || triggerKey === 0 || !triggerPrompt) return;
    if (triggerFiredRef.current === triggerKey) return;
    triggerFiredRef.current = triggerKey;
    const delay = setTimeout(() => sendMessage(triggerPrompt), 450);
    return () => clearTimeout(delay);
  }, [triggerKey, triggerPrompt]);

  const buildContextHeader = useCallback((): string | undefined => {
    if (!marketContext) return undefined;
    return JSON.stringify({
      asset: marketContext.symbol,
      price: `$${marketContext.price.toFixed(2)}`,
      change24h: `${marketContext.change24h >= 0 ? "+" : ""}${marketContext.change24h.toFixed(2)}%`,
      sentiment: `${(marketContext.sentimentScore * 100).toFixed(0)}/100`,
      ssiMAG7: `$${(marketContext.ssiMAG7 / 1000).toFixed(1)}K`,
      ssiDeFi: marketContext.ssiDeFi.toFixed(2),
      latestSignal: marketContext.signal ?? "none",
      signalConfidence: marketContext.confidence ? `${marketContext.confidence}%` : "n/a",
    });
  }, [marketContext]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    const aiMsgId = `a-${Date.now()}`;
    const aiMsg: Message = { id: aiMsgId, role: "assistant", content: "", streaming: true };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput("");
    setIsStreaming(true);
    abortRef.current = new AbortController();

    const historyForApi = [...messages, userMsg]
      .filter((m) => !m.streaming)
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const ctx = buildContextHeader();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (ctx) headers["x-market-context"] = ctx;

      const res = await fetch(`${BASE_URL}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({ messages: historyForApi }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        setMessages((prev) => prev.map((m) => m.id === aiMsgId
          ? { ...m, content: body.error ?? "GhostAI unavailable. Check credentials.", streaming: false, error: true }
          : m));
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No stream body");
      const dec = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              setMessages((prev) => prev.map((m) => m.id === aiMsgId ? { ...m, content: m.content + data.content } : m));
            }
            if (data.error) {
              setMessages((prev) => prev.map((m) => m.id === aiMsgId ? { ...m, content: data.error, streaming: false, error: true } : m));
            }
          } catch {}
        }
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setMessages((prev) => prev.map((m) => m.id === aiMsgId
          ? { ...m, content: "Connection error. Please retry.", streaming: false, error: true }
          : m));
      }
    } finally {
      setMessages((prev) => prev.map((m) => m.id === aiMsgId ? { ...m, streaming: false } : m));
      setIsStreaming(false);
    }
  }, [messages, isStreaming, buildContextHeader]);

  const handleClear = () => {
    abortRef.current?.abort();
    setMessages([WELCOME_MSG]);
    setIsStreaming(false);
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="flex flex-col rounded-xl border border-primary/15 bg-black/70 backdrop-blur-sm overflow-hidden shadow-[0_0_40px_rgba(16,185,129,0.07)]" style={{ position: "relative", zIndex: 10 }}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between shrink-0 bg-black/30">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center shadow-[0_0_14px_rgba(16,185,129,0.25)]">
            <BrainCircuit className="w-3.5 h-3.5 text-primary" />
          </div>
          <div>
            <div className="text-xs font-mono font-bold text-foreground/90 tracking-wide">GhostAI</div>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse inline-block" />
              <span className="text-[8px] font-mono text-primary/60 uppercase tracking-widest">
                Live · SoSoValue Intelligence
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={handleClear}
          disabled={isStreaming}
          title="Clear conversation"
          className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 text-muted-foreground/40 hover:border-red-500/30 hover:bg-red-500/8 hover:text-red-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      {/* Insight ticker */}
      <div className="px-4 py-2 border-b border-white/4 bg-primary/3 flex items-center gap-2 shrink-0">
        <Sparkles className="w-2.5 h-2.5 text-primary/50 shrink-0" />
        <p className="text-[9px] font-mono text-primary/55 truncate transition-all duration-250"
          style={{ opacity: insightFade ? 1 : 0, transform: insightFade ? "translateY(0)" : "translateY(-2px)" }}>
          {AUTO_INSIGHTS[insightIdx]}
        </p>
      </div>

      {/* Messages */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4" style={{ maxHeight: "340px", minHeight: "160px" }}>
        {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 pt-3 pb-2 flex gap-1.5 flex-wrap border-t border-white/5 shrink-0">
        {QUICK_PROMPTS.map((qp) => (
          <button key={qp.label} onClick={() => sendMessage(qp.prompt)} disabled={isStreaming}
            className="text-[9px] font-mono px-2.5 py-1 rounded-lg border border-white/8 text-muted-foreground/45 hover:border-primary/35 hover:text-primary/75 hover:bg-primary/6 transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
            {qp.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 flex gap-2 shrink-0">
        <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
          placeholder="Ask about SSI indexes, ETF flows, sector rotation, or FHE privacy..."
          disabled={isStreaming}
          className="flex-1 min-w-0 bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-mono text-foreground/85 placeholder-muted-foreground/25 focus:outline-none focus:border-primary/35 focus:bg-primary/4 focus:shadow-[0_0_14px_rgba(16,185,129,0.1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ pointerEvents: "auto" }}
        />
        <button onClick={() => sendMessage(input)} disabled={isStreaming || !input.trim()}
          className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary hover:bg-primary/85 hover:shadow-[0_0_18px_rgba(16,185,129,0.4)] disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer"
          style={{ pointerEvents: "auto" }}>
          {isStreaming ? <Loader2 className="w-3.5 h-3.5 animate-spin text-black" /> : <Send className="w-3.5 h-3.5 text-black" />}
        </button>
      </div>

      {/* Footer */}
      <div className="px-4 pb-3 flex items-center gap-1.5 shrink-0">
        <Zap className="w-2.5 h-2.5 text-muted-foreground/15" />
        <span className="text-[8px] font-mono text-muted-foreground/20">
          GhostAI SSI Intelligence Engine · llama-3.3-70b · SoSoValue data · FHE strategy encrypted
        </span>
      </div>
    </div>
  );
}
