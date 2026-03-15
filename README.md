# White Hat Lab - Backend API

Backend server for the White Hat Lab platform. Handles AI-powered DeFi security analysis through Claude Haiku, gated behind on-chain payment verification on Base mainnet.

The frontend is a separate 3D interactive world where users navigate between security modules. Each module calls this API after the user pays 0.0001 ETH per query.

## What it does

This is the off-chain brain of White Hat Lab. The frontend collects user input and a payment transaction hash, sends both to this server. The server verifies the payment happened on Base, then calls Claude Haiku to generate the response.

Three endpoints, three use cases:

- **POST /api/exploit** - Exploit Reasoning Engine. Users describe a vulnerability pattern or ask a security question. Claude analyzes it from a strictly defensive/white-hat perspective. This is the chatbot module with quick prompts.

- **POST /api/knowledge** - Knowledge Archive. Users click a security topic (reentrancy, bridge exploits, MEV, etc.) and get an AI-generated educational overview of that topic.

- **POST /api/threat** - Threat Modeling Lab. Users fill in protocol details (name, type, admin model, dependencies, trust assumptions) and get back a structured threat model with attack surfaces, risk classification, and mitigation priorities.

All responses come from Claude Haiku 4.5. No data is stored. No exploit generation - defensive analysis only.

## How payment verification works

Every request must include a `txHash` and `senderAddress`. Before calling Claude, the server:

1. Fetches the transaction from Base mainnet via RPC
2. Checks the sender matches `senderAddress`
3. Checks the recipient matches the configured treasury address
4. Checks the value is at least 0.0001 ETH
5. Checks the transaction succeeded (receipt status)
6. Checks the tx hash hasn't been used before (replay protection)

If any check fails, the request is rejected with 402. Used tx hashes are kept in memory.

## API

### GET /api/health

Returns `{ "status": "ok" }`.

### POST /api/exploit

```json
{
  "prompt": "Explain reentrancy risk in DeFi lending protocols",
  "txHash": "0x...",
  "senderAddress": "0x..."
}
```

Returns `{ "result": "..." }` with Claude's analysis.

### POST /api/knowledge

```json
{
  "topic": "Reentrancy Attack Patterns",
  "category": "Smart Contracts",
  "txHash": "0x...",
  "senderAddress": "0x..."
}
```

Returns `{ "result": "..." }` with an educational overview.

### POST /api/threat

```json
{
  "protocolData": {
    "protocolName": "Aave V3",
    "type": "Lending",
    "adminModel": "Multisig",
    "dependencies": "Chainlink, USDC",
    "criticalAssets": "User deposits",
    "trustAssumptions": "Oracle feeds are accurate"
  },
  "txHash": "0x...",
  "senderAddress": "0x..."
}
```

Returns `{ "result": { "System Summary": "...", "Trust Assumptions": "...", ... } }` as a structured threat model.

## Setup

```bash
npm install
cp .env.example .env
```

Fill in the `.env` file with your Anthropic API key and treasury address, then:

```bash
npm run dev
```

Server starts on port 3001 by default.

## Deployment

This is a standard Express server. Deploy it anywhere that runs Node.js (Railway, Render, Fly.io, a VPS, etc.). Set the environment variables from `.env.example` in your deployment platform.

## Tech

- Express + TypeScript
- Anthropic SDK (Claude Haiku 4.5)
- viem for Base mainnet transaction verification
- No database, no auth, no state beyond the tx hash replay cache
