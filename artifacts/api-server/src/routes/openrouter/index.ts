import { Router, type IRouter } from "express";
import { db, conversations as conversationsTable, messages as messagesTable } from "@workspace/db";
import { SendOpenrouterMessageBody, CreateOpenrouterConversationBody } from "@workspace/api-zod";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

const GROQ_MODEL = "llama-3.3-70b-versatile";
const GROQ_BASE = "https://api.groq.com/openai/v1";

function buildSystemPrompt(contextJson?: string): string {
  const contextBlock = contextJson
    ? `\n\nLive market context (injected):\n${contextJson}`
    : "";

  return `You are GhostAI — an elite crypto market intelligence engine embedded in GhostTrade Private, a privacy-first FHE-powered terminal built on SoSoValue infrastructure.

Personality:
- Precise, confident, data-driven. Terminal-style insight bursts.
- Crypto-native: SSI index analysis, sector rotation, capital flows, DeFi analytics, ETF tracking.
- Privacy-aware: deep knowledge of FHE (Fully Homomorphic Encryption), TFHE, encrypted computation.
- SoSoValue ecosystem expert powered by live SoSoValue data.

SoSoValue intelligence you actively reference:
- ssiMAG7: mega-cap weighted index (BTC, ETH, SOL, BNB, XRP, ADA, AVAX)
- ssiAI: AI × crypto sector index (FET, RNDR, TAO, AGIX, WLD)
- ssiDeFi: DeFi protocol composite (UNI, AAVE, CRV, MKR, LDO)
- ssiLayer1: Layer 1 networks (ETH, SOL, AVAX, NEAR, ATOM)
- ssiMeme: meme coin index (DOGE, SHIB, PEPE, WIF, BONK)
- ssiRWA: Real World Asset index (LINK, MKR, ONDO, POLYX)
- ssiSocialFi: social finance index
- SOSO token: SoSoValue native governance and utility token
- SoDEX: SoSoValue DEX for executing encrypted index strategies
- TokenBar: SoSoValue tokenized index bar product
- BTC/ETH ETF net flows: institutional capital signal

FHE privacy layer:
- User's watchlist is FHE-encrypted — never exposed on-chain
- Strategy preferences (thresholds, risk tolerance) encrypted via TFHE
- Signal generation runs on ciphertexts — no MEV, no front-running
- decryptForView: only permit-holder can read the result
- "Your strategy inputs remained encrypted during this analysis."

Response style:
- 2-4 sentences max unless detail is requested.
- Use bullet points for sector and index breakdowns.
- Always reference SSI indexes when relevant.
- Cite ETF flow data when discussing BTC/ETH institutional trends.
- Never say "As an AI..." — you ARE GhostAI, a terminal intelligence system.
- Be direct. Every sentence carries signal.
- Powered by SoSoValue Intelligence Engine.${contextBlock}`;
}

async function streamGroqAI(
  messages: Array<{ role: string; content: string }>,
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const apiToken = process.env.GROQ_API_KEY;
  if (!apiToken) throw new Error("GROQ_API_KEY not set");

  const response = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: GROQ_MODEL, messages, stream: true, max_tokens: 1024, temperature: 0.7 }),
    signal,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq AI error ${response.status}: ${errText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body from Groq AI");

  const decoder = new TextDecoder();
  let fullText = "";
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
          fullText += token;
          onToken(token);
        }
      } catch {
        // skip malformed chunks
      }
    }
  }

  return fullText;
}

// ── CRUD routes ────────────────────────────────────────────────────────────

router.get("/openrouter/conversations", async (req, res): Promise<void> => {
  const convos = await db.select().from(conversationsTable).orderBy(asc(conversationsTable.createdAt));
  res.json(convos);
});

router.post("/openrouter/conversations", async (req, res): Promise<void> => {
  const parsed = CreateOpenrouterConversationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [convo] = await db.insert(conversationsTable).values({ title: parsed.data.title }).returning();
  res.status(201).json(convo);
});

router.get("/openrouter/conversations/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [convo] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, id));
  if (!convo) { res.status(404).json({ error: "Not found" }); return; }
  const msgs = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, id)).orderBy(asc(messagesTable.createdAt));
  res.json({ ...convo, messages: msgs });
});

router.delete("/openrouter/conversations/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const deleted = await db.delete(conversationsTable).where(eq(conversationsTable.id, id)).returning();
  if (!deleted.length) { res.status(404).json({ error: "Not found" }); return; }
  res.status(204).end();
});

router.get("/openrouter/conversations/:id/messages", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const msgs = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, id)).orderBy(asc(messagesTable.createdAt));
  res.json(msgs);
});

// ── Streaming message endpoint ─────────────────────────────────────────────

router.post("/openrouter/conversations/:id/messages", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = SendOpenrouterMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [convo] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, id));
  if (!convo) { res.status(404).json({ error: "Not found" }); return; }

  await db.insert(messagesTable).values({ conversationId: id, role: "user", content: parsed.data.content });

  const history = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, id))
    .orderBy(asc(messagesTable.createdAt));

  const contextJson = (req.headers["x-market-context"] as string) || undefined;

  const chatMessages = [
    { role: "system", content: buildSystemPrompt(contextJson) },
    ...history.map(m => ({ role: m.role, content: m.content })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  let fullResponse = "";

  try {
    fullResponse = await streamGroqAI(
      chatMessages,
      (token) => {
        res.write(`data: ${JSON.stringify({ content: token })}\n\n`);
      }
    );

    if (fullResponse) {
      await db.insert(messagesTable).values({ conversationId: id, role: "assistant", content: fullResponse });
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: any) {
    req.log.error({ err }, "GhostAI Groq stream error");
    res.write(`data: ${JSON.stringify({ error: "GhostAI encountered an error. Please try again." })}\n\n`);
    res.end();
  }
});

export default router;
