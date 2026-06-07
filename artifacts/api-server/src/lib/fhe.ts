import type { MarketData } from "./sosovalue";

export interface FheStep {
  step: string;
  description: string;
  ciphertextPreview: string | null;
}

export interface FhePipelineResult {
  signal: "BUY" | "SELL" | "HOLD";
  confidence: number;
  explanation: string;
  fheMode: string;
  fheModeLabel: string;
  encryptedInputsPreview: string;
  fheSteps: FheStep[];
  decryptedOutput: string;
}

function generateCiphertextPreview(value: number, label: string): string {
  const seed = Math.abs(Math.round(value * 1000));
  const chars = "0123456789abcdef";
  let hex = "";
  let n = seed;
  for (let i = 0; i < 64; i++) {
    n = (n * 1664525 + 1013904223) & 0xffffffff;
    hex += chars[Math.abs(n) % 16];
  }
  return `FHE_ENC[${label}]:0x${hex}`;
}

function computeSignal(
  change24h: number,
  sentimentScore: number,
): { signal: "BUY" | "SELL" | "HOLD"; confidence: number } {
  if (change24h > 0 && sentimentScore > 0.6) {
    const confidence = Math.min(95, 60 + change24h * 3 + (sentimentScore - 0.6) * 50);
    return { signal: "BUY", confidence: Math.round(confidence) };
  }
  if (change24h < 0 && sentimentScore < 0.4) {
    const confidence = Math.min(95, 60 + Math.abs(change24h) * 3 + (0.4 - sentimentScore) * 50);
    return { signal: "SELL", confidence: Math.round(confidence) };
  }
  const holdConfidence = Math.round(50 + (0.5 - Math.abs(sentimentScore - 0.5)) * 40);
  return { signal: "HOLD", confidence: holdConfidence };
}

function generateExplanation(
  signal: "BUY" | "SELL" | "HOLD",
  data: MarketData,
): string {
  const { symbol, change24h, sentimentScore, indexData } = data;
  const changeStr = change24h >= 0 ? `+${change24h.toFixed(2)}%` : `${change24h.toFixed(2)}%`;
  const sentimentLabel = sentimentScore > 0.6 ? "strong" : sentimentScore < 0.4 ? "weak" : "neutral";
  const mag7Str = indexData.ssiMAG7.toFixed(0);

  if (signal === "BUY") {
    return `${symbol} demonstrates positive momentum with a ${changeStr} 24h change and ${sentimentLabel} market sentiment (score: ${sentimentScore.toFixed(2)}). The MAG7 index at ${mag7Str} supports a bullish outlook. The FHE analysis detected favourable encrypted comparison conditions across all indicators.`;
  }
  if (signal === "SELL") {
    return `${symbol} is showing bearish pressure with a ${changeStr} 24h change and ${sentimentLabel} market sentiment (score: ${sentimentScore.toFixed(2)}). The encrypted decision logic flagged a downside convergence — declining momentum and soft sentiment both breach the FHE thresholds simultaneously.`;
  }
  return `${symbol} is consolidating with a ${changeStr} 24h change and ${sentimentLabel} sentiment (score: ${sentimentScore.toFixed(2)}). Neither the bullish nor bearish FHE conditions were met — the encrypted comparison returned an inconclusive signal. Holding is recommended pending a clearer directional break.`;
}

export function runFhePipeline(
  data: MarketData,
  walletConnected: boolean,
): FhePipelineResult {
  const { change24h, sentimentScore } = data;

  const encChange = generateCiphertextPreview(change24h, "change_24h");
  const encSentiment = generateCiphertextPreview(sentimentScore, "sentiment_score");
  const encThreshold1 = generateCiphertextPreview(0.6, "threshold_buy");
  const encThreshold2 = generateCiphertextPreview(0.4, "threshold_sell");

  const fheSteps: FheStep[] = [
    {
      step: "encryptInputs",
      description: "[Prototype] Market inputs are formatted as simulated ciphertext. In a live TFHE system, these would be encrypted client-side before leaving the device. No real FHE library is used at this stage.",
      ciphertextPreview: `${encChange}\n${encSentiment}`,
    },
    {
      step: "encryptThresholds",
      description: "[Prototype] Decision thresholds are represented as simulated ciphertext. In a real FHE system, these would be encrypted to keep strategy logic private from the compute node.",
      ciphertextPreview: `${encThreshold1}\n${encThreshold2}`,
    },
    {
      step: "runEncryptedLogic",
      description: "[Prototype] Signal logic runs on plaintext values in this prototype. The intended FHE design: ENC(change_24h) > ENC(0) AND ENC(sentiment) > ENC(0.6) → BUY. Real homomorphic gates are not yet implemented.",
      ciphertextPreview: null,
    },
    {
      step: "decryptForView",
      description: walletConnected
        ? "[Prototype] Wallet connected. In a real Fhenix system, this step would call decryptForView with a wallet-signed permit. Currently returns the plaintext signal directly — no on-chain decryption occurs."
        : "[Prototype] In a real FHE system, this step requires a wallet-signed permit to decrypt the result. Currently returns the plaintext signal directly.",
      ciphertextPreview: null,
    },
    {
      step: "prepareDecryptForTx",
      description: "[Planned] Generates a structured decryptForTx payload object. No blockchain transaction is created. On-chain submission via GhostTradePrivate.sol is planned for Wave 2 / SoDEX integration.",
      ciphertextPreview: generateCiphertextPreview(Math.random(), "tx_payload"),
    },
  ];

  const { signal, confidence } = computeSignal(change24h, sentimentScore);
  const explanation = generateExplanation(signal, data);

  return {
    signal,
    confidence,
    explanation,
    fheMode: walletConnected ? "simulation" : "prototype",
    fheModeLabel: walletConnected
      ? "FHE Simulation Mode (Wallet)"
      : "FHE Prototype Mode",
    encryptedInputsPreview: `${encChange}\n${encSentiment}`,
    fheSteps,
    decryptedOutput: `SIGNAL: ${signal} | CONFIDENCE: ${confidence}% | MODE: ${walletConnected ? "SIMULATION_WALLET" : "PROTOTYPE"}`,
  };
}
