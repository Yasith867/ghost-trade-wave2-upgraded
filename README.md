# GhostTrade Private

A privacy-focused crypto intelligence platform built around the SoSoValue ecosystem — combining live SSI sector indexes, ETF flow monitoring, AI-powered market research, and an FHE-inspired privacy architecture.

---

## Overview

GhostTrade Private is a full-stack crypto intelligence terminal that aggregates SoSoValue market data, runs AI analysis via a live language model, and demonstrates a conceptual Fully Homomorphic Encryption (FHE) workflow for private trading signal generation.

The platform is built for traders and researchers interested in:

- **SSI sector intelligence** — real-time SoSoValue Smart Sector Indexes
- **ETF flow monitoring** — BTC and ETH ETF net inflows and momentum scoring
- **AI-powered analysis** — GhostAI powered by Groq with live market context injection
- **Privacy-first architecture** — FHE-inspired research prototype exploring encrypted strategy computation
- **SoSoValue ecosystem** — SOSO token, SoDEX, TokenBar, SSI Protocol, and ValueChain analytics

---

## Features

### Available Now

| Feature | Description |
|---|---|
| **GhostAI** | Live streaming AI analysis via Groq (llama-3.3-70b). SoSoValue market context injected per query. |
| **Live market prices** | BTC, ETH, SOL prices via Binance public API. Auto-refresh every 30 seconds. |
| **ETF Intelligence** | BTC & ETH ETF net inflow cards, 30-day trend charts, momentum score, GhostAI ETF analysis. |
| **SSI Indexes** | ssiMAG7, ssiAI, ssiDeFi, ssiL1, ssiL2, ssiMeme, ssiRWA — via SoSoValue API. |
| **SSI Leaderboard** | All SSI indexes ranked by 24h performance with bar chart. |
| **SSI Rotation History** | 14-day area chart, radar snapshot (current vs 7D ago), capital rotation signals. |
| **ETF vs SSI Comparison** | Composed chart, per-index alignment scoring, GhostAI narrative. |
| **Sector Heatmap** | 8-sector rotation heatmap powered by SoSoValue sector data. |
| **SoSoValue Ecosystem page** | Ecosystem Health Score (graded A–F), Protocol Analytics (SoDEX, TokenBar, SSI Protocol, ValueChain). |
| **BUY / SELL / HOLD signals** | Signal generation from 24h price change and computed sentiment score. |
| **Signal history** | Last 10 signals stored in localStorage per session. |
| **MetaMask wallet connection** | Connects via window.ethereum. Enables wallet-specific display context. |

### Partially Working (external API dependency)

| Feature | Limitation |
|---|---|
| **ETF net flow data** | Requires SoSoValue API key quota. Falls back to neutral values when unavailable. |
| **SSI Index values** | SoSoValue API. Returns empty/neutral when endpoint is rate-limited. |
| **Sector rotation data** | SoSoValue API. Falls back to empty array when unavailable. |
| **SOSO Token metrics** | SoSoValue token endpoint. Shows placeholder when unavailable. |
| **30-day ETF history** | Synthetic daily generation used as fallback when SoSoValue historical endpoint fails. |

### Research Prototype

| Feature | Status |
|---|---|
| **FHE pipeline** | Simulated ciphertext (LCG hex generator). Signal computation runs on plaintext. No real FHE library. |
| **Portfolio page** | UI complete. Holdings and P&L data are simulated — no wallet balance sync. |
| **Watchlists page** | UI complete. Live prices for BTC/ETH/SOL only; others show placeholder. |
| **Smart contract** | `GhostTradePrivate.sol` source written. Not deployed. Arbitrum Sepolia target. |
| **decryptForTx payload** | JavaScript object generated. No blockchain transaction submitted. |

### Planned (Wave 2)

- Real TFHE integration via Fhenix co-processor
- On-chain signal submission to `GhostTradePrivate.sol`
- SoDEX Wave 2 private execution routing
- EIP-712 permit signing for `decryptForView`
- Portfolio wallet balance sync

---

## Architecture

```
┌─────────────────────────────────┐   ┌──────────────────────────────────┐
│          Frontend               │   │          API Server               │
│   React + Vite (port 20229)     │◄──►   Express 5 (port 8080)          │
│   Tailwind CSS · shadcn/ui      │   │   TypeScript · esbuild            │
│   React Query · Wouter routing  │   │   Pino logger · Zod validation    │
└─────────────────────────────────┘   └──────────────┬───────────────────┘
                                                      │
                              ┌───────────────────────┼───────────────────────┐
                              │                       │                       │
                    ┌─────────▼────────┐   ┌──────────▼──────────┐  ┌────────▼───────┐
                    │  Binance API     │   │  SoSoValue API      │  │  Groq API      │
                    │  (public)        │   │  ETF flows          │  │  llama-3.3-70b │
                    │  BTC/ETH/SOL     │   │  SSI indexes        │  │  Streaming SSE │
                    │  prices          │   │  Sector rotation    │  │                │
                    └──────────────────┘   └─────────────────────┘  └────────────────┘
```

### Frontend (`artifacts/ghosttrade/`)

- Single-page React application with Wouter client-side routing
- Tailwind CSS + shadcn/ui component library
- JetBrains Mono font for terminal aesthetic
- React Query for data fetching with 30–60s stale times
- Recharts for all data visualization
- Framer-style CSS animations for the FHE trace panel

### Backend (`artifacts/api-server/`)

- Express 5 REST API with Pino structured logging
- In-memory cache (60s TTL) on all SoSoValue endpoints to limit rate limit exposure
- Zod validation on all request bodies
- esbuild CJS bundle for fast startup

### API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/healthz` | Health check |
| `GET` | `/api/market-data` | All assets (BTC, ETH, SOL) |
| `GET` | `/api/market-data/:symbol` | Single asset data |
| `GET` | `/api/market-data/sectors` | Sector rotation data |
| `GET` | `/api/market-data/etf-flows` | BTC/ETH ETF flow data |
| `GET` | `/api/market-data/ssi-indexes` | SSI index list |
| `GET` | `/api/market-data/etf-history` | 30-day ETF flow history |
| `GET` | `/api/market-data/etf-momentum` | ETF momentum score and grade |
| `GET` | `/api/market-data/soso-token` | SOSO token intelligence |
| `GET` | `/api/market-data/ecosystem-health` | Weighted ecosystem health score |
| `GET` | `/api/market-data/snapshot` | Full market snapshot |
| `POST` | `/api/analyze` | Run FHE prototype pipeline, return signal |
| `POST` | `/api/chat` | GhostAI streaming (Groq SSE) |

---

## SoSoValue Integration

GhostTrade Private is built specifically around the SoSoValue data ecosystem:

- **SSI Indexes** — Smart Sector Indexes (MAG7, DeFi, AI, Layer1, Layer2, Meme, RWA) drive sector ranking, leaderboard, and rotation analysis
- **ETF Flows** — BTC and ETH ETF net inflow data powers the ETF Intelligence page, momentum scoring, and ETF vs SSI comparison
- **Sector Rotation** — SoSoValue sector data feeds the heatmap and GhostAI sector analysis
- **Ecosystem Health** — A weighted score computed from ETF flow signal, SSI momentum, sector activity, and market sentiment
- **SOSO Token** — Token intelligence page attempts the SoSoValue token endpoint; shows protocol analytics regardless

All SoSoValue requests are cached server-side with a 60-second TTL to minimize quota usage.

---

## GhostAI

GhostAI is the platform's AI intelligence engine. It combines:

- **Live market context** — BTC/ETH/SOL prices, 24h changes, sentiment scores, SSI MAG7 and DeFi indexes injected with every request
- **Signal awareness** — When a trading signal has been generated, the signal type and confidence are included in the AI context
- **Groq inference** — llama-3.3-70b-versatile via Groq's streaming API (SSE)
- **Persistent conversation** — Last 12 messages retained per session for follow-up questions

Quick prompts cover: signal explanation, strongest sector, market narrative, ETF flow interpretation, FHE explanation, and SOSO ecosystem analysis.

---

## Privacy Model

GhostTrade Private explores a privacy-first architecture inspired by Fully Homomorphic Encryption.

**Current implementation:**

> This project includes an FHE-inspired research prototype and conceptual workflow. Full homomorphic encryption execution is not yet implemented. No TFHE, Fhenix.js, Concrete-ML, or any FHE library is used in this codebase.

The FHE pipeline (`artifacts/api-server/src/lib/fhe.ts`) demonstrates the intended architecture:

1. **encryptInputs** — Market values are formatted as simulated ciphertext using a deterministic hex generator
2. **runEncryptedLogic** — Signal logic runs on plaintext values (intended to use homomorphic gates in Wave 2)
3. **decryptForView** — Returns the signal directly (intended to require a wallet-signed permit in Wave 2)
4. **prepareDecryptForTx** — Generates a payload object for future on-chain submission

The smart contract (`contracts/GhostTradePrivate.sol`) defines the on-chain interface including `submitEncryptedSignal`, `requestPermit`, `decryptForView`, and `decryptForTx` — targeting Arbitrum Sepolia testnet.

**Wave 2 target:** Real TFHE execution via Fhenix co-processor with live permit-gated decryption.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 19 + Vite 7 |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Routing | Wouter |
| Data fetching | TanStack React Query v5 |
| Charts | Recharts |
| Backend | Express 5 + Node.js 24 |
| Language | TypeScript 5.9 |
| Validation | Zod v4 + drizzle-zod |
| API codegen | Orval (from OpenAPI spec) |
| Build | esbuild (CJS bundle) |
| Package manager | pnpm workspaces |
| AI inference | Groq (llama-3.3-70b-versatile) |
| Market data | Binance public API + SoSoValue API |
| Smart contract | Solidity 0.8.19 (Arbitrum Sepolia target) |

---

## Roadmap

### Wave 2

- Enhanced SoSoValue ETF analytics with deeper historical data
- SSI index trend scoring and momentum alerts
- GhostAI improvements: multi-turn strategy sessions, portfolio-aware prompting
- Portfolio research tools with SSI allocation recommendations
- Watchlist expansion beyond BTC/ETH/SOL

### Future

- Real FHE experimentation with Fhenix co-processor
- On-chain signal submission via `GhostTradePrivate.sol`
- Private execution workflows through SoDEX integration
- EIP-712 permit system for `decryptForView`
- Advanced ecosystem intelligence: cross-SSI correlation, rotation prediction

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `SOSOVALUE_API_KEY` | Yes | SoSoValue API key for ETF flows, SSI indexes, sectors |
| `GROQ_API_KEY` | Yes | Groq API key for GhostAI (llama-3.3-70b-versatile) |

---

## Development

```bash
# Install dependencies
pnpm install

# Start both services (API on :8080, Frontend on :20229)
PORT=8080 pnpm --filter @workspace/api-server run dev & \
PORT=20229 BASE_PATH=/ pnpm --filter @workspace/ghosttrade run dev

# Type check all packages
pnpm run typecheck

# Regenerate API client from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen
```

---

## Project Structure

```
├── artifacts/
│   ├── api-server/          # Express backend
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── fhe.ts           # FHE prototype pipeline
│   │       │   └── sosovalue.ts     # SoSoValue data layer
│   │       └── routes/
│   │           ├── market.ts        # Market data endpoints
│   │           └── chat.ts          # GhostAI streaming endpoint
│   └── ghosttrade/          # React frontend
│       └── src/
│           ├── pages/               # Route pages
│           ├── components/          # Shared components
│           └── lib/
│               └── executionEngine.ts  # Trade object preparation
├── contracts/
│   └── GhostTradePrivate.sol        # Solidity smart contract
└── packages/
    └── api-spec/                    # OpenAPI spec + generated client
```
## Midnight Integration

GhostTrade Private uses the Midnight Network as its privacy layer for sensitive
trading and portfolio information.

### Why Midnight

Market data is intentionally public, but a user's portfolio composition,
trading strategy, risk configuration, and private signals can be sensitive.

GhostTrade separates these two types of information:

- Public data
  - Market prices
  - ETF flows
  - Sector intelligence
  - Public crypto metrics
  - Binance and SoSoValue data

- Private data
  - User portfolio information
  - Private trading strategies
  - Risk preferences
  - Private strategy signals
  - User-specific configuration

### Compact Contract

The project includes a Compact smart contract responsible for managing the
private strategy state used by GhostTrade.

The contract demonstrates Midnight private-state management and controlled
disclosure of information required by the application.

### TypeScript Integration

The frontend/backend integrates with Midnight through the Midnight
TypeScript SDK.

The application uses the SDK to interact with the Compact contract and
manage the private application state.

### Privacy Model

GhostTrade does not attempt to make public market data private.

Instead, Midnight is used where privacy provides actual user value:
protecting sensitive user-specific trading and portfolio information while
allowing the application to continue using public market intelligence.
