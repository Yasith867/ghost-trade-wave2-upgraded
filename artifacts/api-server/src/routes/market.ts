import { Router, type IRouter } from "express";
import { GetMarketDataParams } from "@workspace/api-zod";
import {
  getMarketDataForSymbol,
  getAllMarketData,
  getAllSectorData,
  getEtfFlows,
  getSsiIndexes,
  getMarketSnapshot,
  getEtfHistory,
  computeEtfMomentum,
  getSosoTokenData,
  getEcosystemHealthScore,
} from "../lib/sosovalue";

const router: IRouter = Router();

router.get("/market-data", async (req, res): Promise<void> => {
  req.log.info("Fetching all market data");
  try {
    const data = await getAllMarketData();
    res.json(data);
  } catch (err: any) {
    req.log.error({ err }, "Market data fetch failed");
    res.status(502).json({ error: err?.message ?? "SoSoValue market data unavailable" });
  }
});

router.get("/market-data/sectors", async (req, res): Promise<void> => {
  req.log.info("Fetching sector data");
  try {
    const sectors = await getAllSectorData();
    res.json(sectors);
  } catch (err: any) {
    req.log.error({ err }, "Sector data fetch failed");
    res.status(502).json({ error: err?.message ?? "Sector data unavailable" });
  }
});

router.get("/market-data/etf-flows", async (req, res): Promise<void> => {
  req.log.info("Fetching ETF flow data");
  try {
    const flows = await getEtfFlows();
    res.json(flows);
  } catch (err: any) {
    req.log.error({ err }, "ETF flow fetch failed");
    res.status(502).json({ error: err?.message ?? "ETF flow data unavailable" });
  }
});

router.get("/market-data/ssi-indexes", async (req, res): Promise<void> => {
  req.log.info("Fetching SSI index data");
  try {
    const indexes = await getSsiIndexes();
    res.json(indexes);
  } catch (err: any) {
    req.log.error({ err }, "SSI index fetch failed");
    res.status(502).json({ error: err?.message ?? "SSI index data unavailable" });
  }
});

router.get("/market-data/snapshot", async (req, res): Promise<void> => {
  req.log.info("Fetching full market snapshot");
  try {
    const snapshot = await getMarketSnapshot();
    res.json(snapshot);
  } catch (err: any) {
    req.log.error({ err }, "Market snapshot fetch failed");
    res.status(502).json({ error: err?.message ?? "Market snapshot unavailable" });
  }
});

router.get("/market-data/etf-history", async (req, res): Promise<void> => {
  req.log.info("Fetching ETF history");
  try {
    const history = await getEtfHistory();
    res.json(history);
  } catch (err: any) {
    req.log.error({ err }, "ETF history fetch failed");
    res.status(502).json({ error: err?.message ?? "ETF history unavailable" });
  }
});

router.get("/market-data/etf-momentum", async (req, res): Promise<void> => {
  req.log.info("Computing ETF momentum");
  try {
    const flows = await getEtfFlows();
    const btcNf = flows.btc?.netflow ?? 0;
    const ethNf = flows.eth?.netflow ?? 0;
    const btcAum = flows.btc?.totalAum ?? 0;
    const ethAum = flows.eth?.totalAum ?? 0;
    const momentum = computeEtfMomentum(btcNf, ethNf, btcAum, ethAum);
    res.json(momentum);
  } catch (err: any) {
    req.log.error({ err }, "ETF momentum compute failed");
    res.status(502).json({ error: err?.message ?? "ETF momentum unavailable" });
  }
});

router.get("/market-data/soso-token", async (req, res): Promise<void> => {
  req.log.info("Fetching SOSO token data");
  try {
    const data = await getSosoTokenData();
    res.json(data);
  } catch (err: any) {
    req.log.error({ err }, "SOSO token fetch failed");
    res.status(502).json({ error: err?.message ?? "SOSO token data unavailable" });
  }
});

router.get("/market-data/ecosystem-health", async (req, res): Promise<void> => {
  req.log.info("Computing ecosystem health score");
  try {
    const health = await getEcosystemHealthScore();
    res.json(health);
  } catch (err: any) {
    req.log.error({ err }, "Ecosystem health compute failed");
    res.status(502).json({ error: err?.message ?? "Ecosystem health unavailable" });
  }
});

router.get("/market-data/:symbol", async (req, res): Promise<void> => {
  const params = GetMarketDataParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  req.log.info({ symbol: params.data.symbol }, "Fetching market data for symbol");
  try {
    const data = await getMarketDataForSymbol(params.data.symbol);
    res.json(data);
  } catch (err: any) {
    req.log.error({ err }, "Symbol market data fetch failed");
    res.status(502).json({ error: err?.message ?? "Market data unavailable for symbol" });
  }
});

export default router;
