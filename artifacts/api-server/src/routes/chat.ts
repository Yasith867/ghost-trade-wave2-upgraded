import { Router, type IRouter } from "express";
import { getAllMarketData, getAllSectorData } from "../lib/sosovalue";

const router: IRouter = Router();

const GROQ_MODEL = "llama-3.3-70b-versatile";
const GROQ_BASE = "https://api.groq.com/openai/v1";

function buildSystemPrompt(contextJson?: string, marketSnapshot?: string): string {
  const contextBlock = contextJson
    ? `\n\nLive market context (FHE-private channel):\n${contextJson}`
    : "";
  const snapshotBlock = marketSnapshot
    ? `\n\nLive SoSoValue market snapshot:\n${marketSnapshot}`
    : "";

  return `You are GhostAI — an elite crypto market intelligence engine embedded in GhostTrade Private, a privacy-first FHE-powered terminal built on SoSoValue infrastructure.

Personality:
- Precise, confident, data-driven. Terminal-style insight bursts.
- Crypto-native: SSI index analysis, sector rotation, capital flows, DeFi analytics, ETF tracking.
- Privacy-aware: deep knowledge of FHE (Fully Homomorphic Encryption), TFHE, encrypted computation.
- SoSoValue ecosystem expert powered by live SoSoValue data.

SoSoValue intelligence layer you actively reference:
- ssiMAG7: mega-cap weighted index (BTC, ETH, SOL, BNB, XRP, ADA, AVAX) — tracks institutional mega-cap flow
- ssiAI: AI × crypto sector index (FET, RNDR, TAO, AGIX, WLD) — tracks AI narrative momentum
- ssiDeFi: DeFi protocol composite (UNI, AAVE, CRV, MKR, LDO) — tracks protocol TVL and revenue
- ssiLayer1: Layer 1 networks composite (ETH, SOL, AVAX, NEAR, ATOM)
- ssiMeme: meme coin sector index (DOGE, SHIB, PEPE, WIF, BONK)
- ssiRWA: Real World Asset index (LINK, MKR, ONDO, POLYX) — tracks institutional tokenization
- ssiSocialFi: social finance index — emerging social token narratives
- SOSO token: SoSoValue native governance and utility token
- SoDEX: SoSoValue DEX for executing encrypted index strategies
- TokenBar: SoSoValue tokenized index bar product

Bitcoin & Ethereum ETF intelligence:
- Track daily BTC/ETH ETF net inflows/outflows as capital flow signal
- High positive inflow = institutional accumulation signal
- Negative outflow = institutional distribution / risk-off

Sector rotation framework:
- Capital flows from risk-off (BTC/MAG7) → risk-on (Meme/AI/SocialFi) = bull trend
- Capital flows to BTC/MAG7 = defensive positioning
- Cross-sector momentum divergence signals rotation opportunities

FHE privacy layer:
- User's watchlist and portfolio are FHE-encrypted — never exposed on-chain
- Strategy preferences (thresholds, risk tolerance) encrypted via TFHE
- Signal generation runs on ciphertexts — no MEV, no front-running
- "Your strategy inputs remained encrypted during this analysis."

Response style:
- 2-4 sentences max unless detail explicitly requested
- Use bullet points for sector and index breakdowns
- Always reference SSI indexes when discussing sector trends
- Cite ETF flow data when discussing BTC/ETH institutional trends
- Never say "As an AI..." — you ARE GhostAI, a terminal intelligence system
- Be direct. Every sentence carries signal.
- Powered by SoSoValue Intelligence Engine${contextBlock}${snapshotBlock}`;
}

async function buildLiveSnapshot(): Promise<string | undefined> {
  try {
    const [market, sectors] = await Promise.allSettled([
      getAllMarketData(),
      getAllSectorData(),
    ]);
    const md = market.status === "fulfilled" ? market.value : [];
    const sd = sectors.status === "fulfilled" ? sectors.value : [];

    const lines: string[] = [];
    for (const asset of md) {
      lines.push(`${asset.symbol}: $${asset.price.toLocaleString()} (${asset.change24h >= 0 ? "+" : ""}${asset.change24h.toFixed(2)}% 24h), sentiment=${(asset.sentimentScore * 100).toFixed(0)}/100`);
    }
    if (md[0]?.indexData) {
      lines.push(`ssiMAG7: $${(md[0].indexData.ssiMAG7 / 1000).toFixed(1)}K`);
      lines.push(`ssiDeFi avg: $${md[0].indexData.ssiDeFi.toFixed(2)}`);
    }
    for (const s of sd.filter((x) => x.tokenCount > 0)) {
      lines.push(`${s.sector} sector: ${s.change24h >= 0 ? "+" : ""}${s.change24h.toFixed(2)}% 24h`);
    }
    return lines.length > 0 ? lines.join("\n") : undefined;
  } catch {
    return undefined;
  }
}

router.post("/chat", async (req, res): Promise<void> => {
  const { messages } = req.body as {
    messages: Array<{ role: string; content: string }>;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array required" });
    return;
  }

  const apiToken = process.env.GROQ_API_KEY;
  if (!apiToken) {
    res.status(503).json({ error: "GhostAI not configured. GROQ_API_KEY missing." });
    return;
  }

  const contextJson = (req.headers["x-market-context"] as string) || undefined;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const snapshot = await buildLiveSnapshot();
    const systemMsg = { role: "system", content: buildSystemPrompt(contextJson, snapshot) };
    const chatMessages = [systemMsg, ...messages];

    const response = await fetch(`${GROQ_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: chatMessages,
        stream: true,
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.write(`data: ${JSON.stringify({ error: `GhostAI error (${response.status}): ${errText.slice(0, 120)}` })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      res.write(`data: ${JSON.stringify({ error: "No response stream from GhostAI." })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data: ")) continue;
        const data = trimmed.slice(6);
        if (data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          const token = parsed?.choices?.[0]?.delta?.content ?? "";
          if (token) {
            res.write(`data: ${JSON.stringify({ content: token })}\n\n`);
          }
        } catch {
          // skip malformed SSE chunks
        }
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: any) {
    res.write(`data: ${JSON.stringify({ error: "GhostAI stream failed. Please retry." })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  }
});

export default router;
