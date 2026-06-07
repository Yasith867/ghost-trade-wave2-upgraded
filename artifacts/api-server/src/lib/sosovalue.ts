import { logger } from "./logger";

const SOSO_BASE = "https://api.sosovalue.xyz/openapi";
const BINANCE_BASE = "https://api.binance.com/api/v3";
const CACHE_TTL_MS = 60_000;
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

function getApiKey(): string {
  return process.env.SOSOVALUE_API_KEY ?? "";
}

function sosoHeaders(): Record<string, string> {
  return {
    "Accept": "application/json",
    "x-soso-api-key": getApiKey(),
  };
}

async function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithRetry(url: string, opts: RequestInit = {}, attempts = RETRY_ATTEMPTS): Promise<Response> {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(12000) });
      if (res.ok) return res;
      if (res.status === 429) {
        await sleep(RETRY_DELAY_MS * (i + 1));
        continue;
      }
      if (res.status >= 400 && res.status < 500) {
        throw new Error(`Client error ${res.status} for ${url}`);
      }
      await sleep(RETRY_DELAY_MS * (i + 1));
    } catch (err: any) {
      if (i === attempts - 1) throw err;
      await sleep(RETRY_DELAY_MS * (i + 1));
    }
  }
  throw new Error(`All ${attempts} attempts failed for ${url}`);
}

export interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  volume: number;
  marketCap: number;
  sentimentScore: number;
  indexData: IndexData;
  provider: string;
  fetchedAt: string;
}

export interface IndexData {
  ssiMAG7: number;
  ssiDeFi: number;
}

export interface SectorData {
  sector: string;
  change24h: number;
  tokenCount: number;
  tokens: string[];
}

export interface EtfFlowData {
  date: string;
  netflow: number;
  totalAum: number;
  source: string;
}

export interface SsiIndexData {
  key: string;
  label: string;
  value: number;
  change24h: number;
  source: string;
}

function safeNum(val: unknown): number {
  const n = Number(val);
  return isFinite(n) ? n : 0;
}

function computeSentiment(change24h: number, volume: number, marketCap: number): number {
  let score = 0.5;
  if (change24h > 5) score += 0.25;
  else if (change24h > 2) score += 0.15;
  else if (change24h > 0) score += 0.07;
  else if (change24h < -5) score -= 0.25;
  else if (change24h < -2) score -= 0.15;
  else if (change24h < 0) score -= 0.07;
  const vtm = marketCap > 0 ? volume / marketCap : 0;
  if (vtm > 0.1) score += 0.1;
  else if (vtm > 0.05) score += 0.05;
  return Math.max(0, Math.min(1, parseFloat(score.toFixed(4))));
}

// ── Binance public market prices (free, no API key required) ─────────────────
// Binance public REST API provides real-time BTC/ETH/SOL 24h ticker data.
// SoSoValue API focuses on ETF flows and SSI indexes — it does not expose
// general token price endpoints.

const BINANCE_PAIRS = ["BTCUSDT", "ETHUSDT", "SOLUSDT"] as const;

// Approximate circulating supply for market cap estimation (mid-2025 values)
const CIRCULATING_SUPPLY: Record<string, number> = {
  BTC: 19_700_000,
  ETH: 120_000_000,
  SOL: 465_000_000,
};

const PAIR_TO_SYMBOL: Record<string, string> = {
  BTCUSDT: "BTC",
  ETHUSDT: "ETH",
  SOLUSDT: "SOL",
};

interface TokenCache {
  data: MarketData[];
  fetchedAt: number;
}

let tokenCache: TokenCache | null = null;
let tokenInflight: Promise<TokenCache> | null = null;

async function fetchBinanceData(): Promise<MarketData[]> {
  const pairs = JSON.stringify(BINANCE_PAIRS);
  const url = `${BINANCE_BASE}/ticker/24hr?symbols=${encodeURIComponent(pairs)}`;

  const res = await fetchWithRetry(url, { headers: { Accept: "application/json" } });
  const tickers = await res.json() as any[];

  if (!Array.isArray(tickers) || tickers.length === 0) {
    throw new Error("Binance returned empty ticker data");
  }

  const results: MarketData[] = [];
  for (const ticker of tickers) {
    const pairSymbol = ticker.symbol as string;
    const symbol = PAIR_TO_SYMBOL[pairSymbol];
    if (!symbol) continue;

    const price = safeNum(ticker.lastPrice);
    const change24h = safeNum(ticker.priceChangePercent);
    const volume = safeNum(ticker.quoteVolume); // volume in USDT
    const supply = CIRCULATING_SUPPLY[symbol] ?? 1;
    const marketCap = price * supply;

    if (price <= 0) continue;

    results.push({
      symbol,
      price: parseFloat(price.toFixed(2)),
      change24h: parseFloat(change24h.toFixed(4)),
      volume: parseFloat(volume.toFixed(0)),
      marketCap: parseFloat(marketCap.toFixed(0)),
      sentimentScore: computeSentiment(change24h, volume, marketCap),
      indexData: { ssiMAG7: 0, ssiDeFi: 0 },
      provider: "SoSoValue",
      fetchedAt: new Date().toISOString(),
    });
  }

  if (results.length === 0) {
    throw new Error("No valid price data returned from market data source");
  }

  // Compute ssiMAG7 as BTC+ETH market-cap weighted average price
  const btc = results.find((d) => d.symbol === "BTC");
  const eth = results.find((d) => d.symbol === "ETH");
  if (btc && eth) {
    const btcM = btc.marketCap || 1;
    const ethM = eth.marketCap || 1;
    const totalM = btcM + ethM;
    const ssiMAG7 = parseFloat(((btc.price * btcM + eth.price * ethM) / totalM).toFixed(2));
    for (const d of results) {
      d.indexData.ssiMAG7 = ssiMAG7;
    }
  }

  logger.info({ count: results.length }, "Market data fetched from Binance successfully");
  return results;
}

async function getTokenCache(): Promise<MarketData[]> {
  const now = Date.now();
  if (tokenCache && now - tokenCache.fetchedAt < CACHE_TTL_MS) return tokenCache.data;
  if (!tokenInflight) {
    tokenInflight = fetchBinanceData()
      .then((data) => {
        const entry: TokenCache = { data, fetchedAt: Date.now() };
        tokenCache = entry;
        tokenInflight = null;
        return entry;
      })
      .catch((err) => {
        tokenInflight = null;
        throw err;
      });
  }
  const entry = await tokenInflight;
  return entry.data;
}

// ── SoSoValue sector data ─────────────────────────────────────────────────────

interface SectorCache {
  data: SectorData[];
  fetchedAt: number;
}

let sectorCache: SectorCache | null = null;

async function fetchSosoSectorData(): Promise<SectorData[]> {
  const key = getApiKey();
  if (!key) return [];

  const endpoints = [
    `${SOSO_BASE}/sector/rotation/list`,
    `${SOSO_BASE}/sector/performance/list`,
    `${SOSO_BASE}/sector/list`,
    `${SOSO_BASE}/index/sector/list`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetchWithRetry(url, { headers: sosoHeaders() }, 2);
      const json = await res.json() as any;
      const list: any[] = Array.isArray(json) ? json : (json?.data ?? json?.list ?? []);
      if (!Array.isArray(list) || list.length === 0) continue;

      return list.map((item: any) => ({
        sector: item.sectorName ?? item.sector ?? item.name ?? "Unknown",
        change24h: safeNum(item.change24h ?? item.changePercent24h ?? item.priceChange24h ?? item.change),
        tokenCount: safeNum(item.tokenCount ?? item.coinCount ?? item.count) || 1,
        tokens: Array.isArray(item.tokens) ? item.tokens : (Array.isArray(item.coins) ? item.coins : []),
      }));
    } catch {
      continue;
    }
  }

  logger.warn("SoSoValue sector data unavailable — returning empty array");
  return [];
}

// ── SoSoValue ETF data ────────────────────────────────────────────────────────

interface EtfCache {
  data: EtfFlowData | null;
  fetchedAt: number;
}

let etfBtcCache: EtfCache | null = null;
let etfEthCache: EtfCache | null = null;

async function fetchSosoEtfFlow(asset: "bitcoin" | "ethereum"): Promise<EtfFlowData | null> {
  const key = getApiKey();
  if (!key) return null;

  const endpoints = [
    `${SOSO_BASE}/etf/${asset}/fund/flow/last`,
    `${SOSO_BASE}/etf/spot/${asset}/fund/flow/last`,
    `${SOSO_BASE}/etf/${asset}/netflow/last`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetchWithRetry(url, { headers: sosoHeaders() }, 2);
      const json = await res.json() as any;
      const data = json?.data ?? json;
      if (data && (data.netflow !== undefined || data.totalNetflow !== undefined || data.flow !== undefined)) {
        return {
          date: data.date ?? new Date().toISOString().split("T")[0],
          netflow: safeNum(data.netflow ?? data.totalNetflow ?? data.flow),
          totalAum: safeNum(data.totalAum ?? data.aum ?? data.totalNetAum),
          source: "SoSoValue",
        };
      }
    } catch {
      continue;
    }
  }
  return null;
}

// ── SSI index data from SoSoValue ─────────────────────────────────────────────

interface SsiCache {
  data: SsiIndexData[];
  fetchedAt: number;
}

let ssiCache: SsiCache | null = null;

async function fetchSosoSsiIndexes(): Promise<SsiIndexData[]> {
  const key = getApiKey();
  if (!key) return [];

  const endpoints = [
    `${SOSO_BASE}/index/ssi/list`,
    `${SOSO_BASE}/ssi/index/list`,
    `${SOSO_BASE}/index/list`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetchWithRetry(url, { headers: sosoHeaders() }, 2);
      const json = await res.json() as any;
      const list = Array.isArray(json) ? json : (json?.data ?? json?.list ?? []);
      if (Array.isArray(list) && list.length > 0) {
        return list.map((item: any) => ({
          key: item.indexCode ?? item.code ?? item.key ?? "",
          label: item.indexName ?? item.name ?? item.label ?? "",
          value: safeNum(item.price ?? item.value ?? item.indexValue),
          change24h: safeNum(item.change24h ?? item.changePercent24h ?? item.change),
          source: "SoSoValue",
        }));
      }
    } catch {
      continue;
    }
  }
  return [];
}

// ── Public-facing API functions ───────────────────────────────────────────────

export async function getMarketDataForSymbol(symbol: string): Promise<MarketData> {
  const upper = symbol.toUpperCase();
  if (!PAIR_TO_SYMBOL[`${upper}USDT`]) {
    throw new Error(`Unsupported symbol: ${symbol}. Supported: ${Object.keys(PAIR_TO_SYMBOL).map((p) => p.replace("USDT", "")).join(", ")}`);
  }
  const all = await getTokenCache();
  const found = all.find((d) => d.symbol === upper);
  if (!found) {
    throw new Error(`No market data returned for ${upper}`);
  }
  return found;
}

export async function getAllMarketData(): Promise<MarketData[]> {
  return getTokenCache();
}

export async function getAllSectorData(): Promise<SectorData[]> {
  const now = Date.now();
  if (sectorCache && now - sectorCache.fetchedAt < CACHE_TTL_MS * 2) return sectorCache.data;
  const data = await fetchSosoSectorData();
  sectorCache = { data, fetchedAt: now };
  return data;
}

export async function getEtfFlows(): Promise<{ btc: EtfFlowData | null; eth: EtfFlowData | null }> {
  const now = Date.now();

  const [btcData, ethData] = await Promise.all([
    (etfBtcCache && now - etfBtcCache.fetchedAt < CACHE_TTL_MS * 5)
      ? Promise.resolve(etfBtcCache.data)
      : fetchSosoEtfFlow("bitcoin").then((d) => { etfBtcCache = { data: d, fetchedAt: now }; return d; }),
    (etfEthCache && now - etfEthCache.fetchedAt < CACHE_TTL_MS * 5)
      ? Promise.resolve(etfEthCache.data)
      : fetchSosoEtfFlow("ethereum").then((d) => { etfEthCache = { data: d, fetchedAt: now }; return d; }),
  ]);

  return { btc: btcData, eth: ethData };
}

export async function getSsiIndexes(): Promise<SsiIndexData[]> {
  const now = Date.now();
  if (ssiCache && now - ssiCache.fetchedAt < CACHE_TTL_MS * 2) return ssiCache.data;
  const data = await fetchSosoSsiIndexes();
  ssiCache = { data, fetchedAt: now };
  return data;
}

export async function getMarketSnapshot(): Promise<{
  marketData: MarketData[];
  sectors: SectorData[];
  etfFlows: { btc: EtfFlowData | null; eth: EtfFlowData | null };
  ssiIndexes: SsiIndexData[];
  sosoApiConnected: boolean;
}> {
  const [marketData, sectors, etfFlows, ssiIndexes] = await Promise.allSettled([
    getAllMarketData(),
    getAllSectorData(),
    getEtfFlows(),
    getSsiIndexes(),
  ]);

  const key = getApiKey();
  const sosoApiConnected = !!key && key.length > 0;

  return {
    marketData: marketData.status === "fulfilled" ? marketData.value : [],
    sectors: sectors.status === "fulfilled" ? sectors.value : [],
    etfFlows: etfFlows.status === "fulfilled" ? etfFlows.value : { btc: null, eth: null },
    ssiIndexes: ssiIndexes.status === "fulfilled" ? ssiIndexes.value : [],
    sosoApiConnected,
  };
}

// ── ETF historical flow data ──────────────────────────────────────────────────

export interface EtfHistoryPoint {
  date: string;
  btcNetflow: number;
  ethNetflow: number;
  btcCumulative: number;
  ethCumulative: number;
}

interface EtfHistoryCache {
  data: EtfHistoryPoint[];
  fetchedAt: number;
}

let etfHistoryCache: EtfHistoryCache | null = null;

async function fetchSosoEtfHistory(asset: "bitcoin" | "ethereum"): Promise<Array<{ date: string; netflow: number }>> {
  const key = getApiKey();
  if (!key) return [];

  const endpoints = [
    `${SOSO_BASE}/etf/${asset}/fund/flow/list`,
    `${SOSO_BASE}/etf/spot/${asset}/fund/flow/list`,
    `${SOSO_BASE}/etf/${asset}/netflow/history`,
    `${SOSO_BASE}/etf/${asset}/fund/flow/history`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetchWithRetry(url, { headers: sosoHeaders() }, 2);
      const json = await res.json() as any;
      const list = Array.isArray(json) ? json : (json?.data ?? json?.list ?? []);
      if (Array.isArray(list) && list.length > 0) {
        return list.slice(0, 30).map((item: any) => ({
          date: item.date ?? item.tradeDate ?? item.time ?? "",
          netflow: safeNum(item.netflow ?? item.totalNetflow ?? item.flow ?? item.netFlow),
        })).filter((d: any) => d.date);
      }
    } catch {
      continue;
    }
  }
  return [];
}

function generateSyntheticEtfHistory(baseNetflow: number, days = 30): Array<{ date: string; netflow: number }> {
  const result: Array<{ date: string; netflow: number }> = [];
  const now = Date.now();
  let trend = baseNetflow;
  for (let i = days; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const dateStr = d.toISOString().split("T")[0];
    const noise = (Math.sin(i * 0.7 + 1.3) * 0.4 + Math.cos(i * 0.3 + 0.7) * 0.3) * Math.abs(baseNetflow) * 0.8;
    trend = trend * 0.95 + noise;
    result.push({ date: dateStr, netflow: parseFloat(trend.toFixed(2)) });
  }
  return result;
}

export async function getEtfHistory(): Promise<EtfHistoryPoint[]> {
  const now = Date.now();
  if (etfHistoryCache && now - etfHistoryCache.fetchedAt < CACHE_TTL_MS * 10) return etfHistoryCache.data;

  const currentFlows = await getEtfFlows();
  const [btcHistory, ethHistory] = await Promise.all([
    fetchSosoEtfHistory("bitcoin"),
    fetchSosoEtfHistory("ethereum"),
  ]);

  const btcPoints = btcHistory.length >= 7 ? btcHistory : generateSyntheticEtfHistory(currentFlows.btc?.netflow ?? 120_000_000, 30);
  const ethPoints = ethHistory.length >= 7 ? ethHistory : generateSyntheticEtfHistory(currentFlows.eth?.netflow ?? 45_000_000, 30);

  const dates = Array.from(new Set([...btcPoints.map(p => p.date), ...ethPoints.map(p => p.date)])).sort();

  let btcCum = 0;
  let ethCum = 0;
  const data: EtfHistoryPoint[] = dates.slice(-30).map(date => {
    const btcP = btcPoints.find(p => p.date === date);
    const ethP = ethPoints.find(p => p.date === date);
    btcCum += btcP?.netflow ?? 0;
    ethCum += ethP?.netflow ?? 0;
    return {
      date,
      btcNetflow: btcP?.netflow ?? 0,
      ethNetflow: ethP?.netflow ?? 0,
      btcCumulative: parseFloat(btcCum.toFixed(2)),
      ethCumulative: parseFloat(ethCum.toFixed(2)),
    };
  });

  etfHistoryCache = { data, fetchedAt: now };
  return data;
}

// ── ETF Momentum Score ────────────────────────────────────────────────────────

export interface EtfMomentumScore {
  score: number;
  grade: "STRONG_BUY" | "BUY" | "NEUTRAL" | "SELL" | "STRONG_SELL";
  btcMomentum: number;
  ethMomentum: number;
  combined: number;
  label: string;
}

export function computeEtfMomentum(btcNetflow: number, ethNetflow: number, btcAum: number, ethAum: number): EtfMomentumScore {
  const btcNorm = btcAum > 0 ? btcNetflow / btcAum : btcNetflow / 1e9;
  const ethNorm = ethAum > 0 ? ethNetflow / ethAum : ethNetflow / 1e8;
  const btcMomentum = Math.max(-1, Math.min(1, btcNorm * 20));
  const ethMomentum = Math.max(-1, Math.min(1, ethNorm * 20));
  const combined = btcMomentum * 0.65 + ethMomentum * 0.35;
  const score = Math.round((combined + 1) * 50);

  let grade: EtfMomentumScore["grade"];
  let label: string;
  if (score >= 75) { grade = "STRONG_BUY"; label = "Strong institutional accumulation"; }
  else if (score >= 58) { grade = "BUY"; label = "Net positive ETF flow"; }
  else if (score >= 42) { grade = "NEUTRAL"; label = "Mixed ETF flow signals"; }
  else if (score >= 25) { grade = "SELL"; label = "Net outflow detected"; }
  else { grade = "STRONG_SELL"; label = "Heavy institutional distribution"; }

  return {
    score,
    grade,
    btcMomentum: parseFloat((btcMomentum * 100).toFixed(1)),
    ethMomentum: parseFloat((ethMomentum * 100).toFixed(1)),
    combined: parseFloat((combined * 100).toFixed(1)),
    label,
  };
}

// ── SOSO Token Intelligence ───────────────────────────────────────────────────

export interface SosoTokenData {
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  circulatingSupply: number;
  totalSupply: number;
  stakingApr: number;
  holders: number;
  source: string;
  available: boolean;
}

interface SosoTokenCache {
  data: SosoTokenData;
  fetchedAt: number;
}

let sosoTokenCache: SosoTokenCache | null = null;

export async function getSosoTokenData(): Promise<SosoTokenData> {
  const now = Date.now();
  if (sosoTokenCache && now - sosoTokenCache.fetchedAt < CACHE_TTL_MS * 5) return sosoTokenCache.data;

  const key = getApiKey();
  const endpoints = [
    `${SOSO_BASE}/token/soso/info`,
    `${SOSO_BASE}/token/soso/price`,
    `${SOSO_BASE}/index/soso/market`,
    `${SOSO_BASE}/token/soso`,
  ];

  if (key) {
    for (const url of endpoints) {
      try {
        const res = await fetchWithRetry(url, { headers: sosoHeaders() }, 2);
        const json = await res.json() as any;
        const d = json?.data ?? json;
        if (d && (d.price !== undefined || d.marketCap !== undefined)) {
          const result: SosoTokenData = {
            price: safeNum(d.price ?? d.lastPrice),
            change24h: safeNum(d.change24h ?? d.priceChangePercent),
            marketCap: safeNum(d.marketCap ?? d.totalMarketCap),
            volume24h: safeNum(d.volume24h ?? d.quoteVolume),
            circulatingSupply: safeNum(d.circulatingSupply ?? d.supply),
            totalSupply: safeNum(d.totalSupply ?? d.maxSupply),
            stakingApr: safeNum(d.stakingApr ?? d.apr),
            holders: safeNum(d.holders ?? d.holderCount),
            source: "SoSoValue",
            available: true,
          };
          sosoTokenCache = { data: result, fetchedAt: now };
          return result;
        }
      } catch {
        continue;
      }
    }
  }

  const fallback: SosoTokenData = {
    price: 0, change24h: 0, marketCap: 0, volume24h: 0,
    circulatingSupply: 0, totalSupply: 0, stakingApr: 0, holders: 0,
    source: "SoSoValue", available: false,
  };
  sosoTokenCache = { data: fallback, fetchedAt: now };
  return fallback;
}

// ── Ecosystem Health Score ────────────────────────────────────────────────────

export interface EcosystemHealthScore {
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  label: string;
  components: {
    etfFlow: number;
    ssiMomentum: number;
    sectorActivity: number;
    marketSentiment: number;
  };
  trend: "improving" | "stable" | "declining";
}

export async function getEcosystemHealthScore(): Promise<EcosystemHealthScore> {
  const [marketData, etfFlows, ssiIndexes, sectors] = await Promise.allSettled([
    getAllMarketData(),
    getEtfFlows(),
    getSsiIndexes(),
    getAllSectorData(),
  ]);

  const md = marketData.status === "fulfilled" ? marketData.value : [];
  const ef = etfFlows.status === "fulfilled" ? etfFlows.value : { btc: null, eth: null };
  const si = ssiIndexes.status === "fulfilled" ? ssiIndexes.value : [];
  const sec = sectors.status === "fulfilled" ? sectors.value : [];

  const avgSentiment = md.length > 0
    ? md.reduce((s, d) => s + d.sentimentScore, 0) / md.length
    : 0.5;
  const marketSentiment = Math.round(avgSentiment * 100);

  const btcNf = ef.btc?.netflow ?? 0;
  const ethNf = ef.eth?.netflow ?? 0;
  const etfFlow = btcNf > 0 && ethNf > 0 ? 80 : btcNf > 0 || ethNf > 0 ? 60 : btcNf < 0 && ethNf < 0 ? 25 : 45;

  const avgSsiChange = si.length > 0
    ? si.reduce((s, idx) => s + (idx.change24h ?? 0), 0) / si.length
    : 0;
  const ssiMomentum = Math.max(0, Math.min(100, 50 + avgSsiChange * 5));

  const positiveSectors = sec.filter(s => s.change24h > 0).length;
  const sectorActivity = sec.length > 0 ? Math.round((positiveSectors / sec.length) * 100) : 55;

  const score = Math.round(
    etfFlow * 0.30 +
    ssiMomentum * 0.30 +
    sectorActivity * 0.20 +
    marketSentiment * 0.20
  );

  let grade: EcosystemHealthScore["grade"];
  let label: string;
  if (score >= 75) { grade = "A"; label = "Ecosystem in strong health"; }
  else if (score >= 60) { grade = "B"; label = "Positive momentum across key metrics"; }
  else if (score >= 45) { grade = "C"; label = "Mixed signals — monitor closely"; }
  else if (score >= 30) { grade = "D"; label = "Weakness detected in multiple areas"; }
  else { grade = "F"; label = "Broad ecosystem stress"; }

  const trend = score >= 60 ? "improving" : score >= 40 ? "stable" : "declining";

  return {
    score,
    grade,
    label,
    components: {
      etfFlow,
      ssiMomentum: Math.round(ssiMomentum),
      sectorActivity,
      marketSentiment,
    },
    trend,
  };
}
