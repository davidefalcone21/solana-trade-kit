# Solana Trade Kit



[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Solana](https://img.shields.io/badge/Solana-Web3.js-9945FF?logo=solana)](https://solana.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![npm](https://img.shields.io/badge/npm-latest-red?logo=npm)](https://www.npmjs.com/)

<img width="1500" height="500" alt="Image" src="https://github.com/user-attachments/assets/a150d0ed-0bd3-415d-b759-f98c10cd7e72" />

Lightweight TypeScript utilities for Solana DEX trading. 

Built for developers who need clean, minimal dependencies for Jupiter DEX integration, transaction management, and price data.

## Features

- **Jupiter DEX** - Buy/sell tokens with automatic routing
- **Transaction Management** - Smart retry logic and confirmation polling
- **Price Feeds** - DexScreener & SolanaTracker integration
- **Utilities** - Lamports conversion, decimal handling, formatting

## Installation

```bash
npm install solana-trade-kit
```

## Functions Reference

### Jupiter Functions

| Function | Description |
|----------|-------------|
| `buyToken(tokenAddress, privateKey, lamports, options, config)` | Buy token with SOL |
| `sellToken(tokenAddress, amount, decimals, privateKey, options, config)` | Sell token for SOL |

### Transaction Functions

| Function | Description |
|----------|-------------|
| `sendRawTransaction(connection, serializedTx)` | Send transaction |
| `transactionSenderAndConfirmationWaiter(options)` | Send with auto-retry |
| `checkConfirmation(txId, rpcUrl, options?)` | Poll transaction status |
| `quickConfirmationCheck(txId, rpcUrl)` | One-time status check |

### Price Functions

**DexScreener (Free, no auth)**
- `fetchTokenData(address)` - Full market data
- `fetchTokenInfo(address)` - Basic info (symbol, price)
- `fetchMultipleTokenPrices(addresses[])` - Batch prices (max 30)

**SolanaTracker (Requires API key)**
- `fetchTokenInfoSolanaTracker(address, config)` - Info with decimals
- `fetchTokenDecimals(address, config)` - Just decimals

### Formatting Utilities

- `solToLamports(sol)` / `lamportsToSol(lamports)`
- `multiplyByDecimal(amount, decimals)` / `divisionByDecimal(amount, decimals)`
- `formatMarketCap(value)` - Returns "1.5m", "2.3b", etc.
- `formatTicker(string)` - Returns "$SYMBOL"
- `percentageToBasisPoints(pct)` / `basisPointsToPercentage(bps)`

## Notes

- **RPC**: Use paid RPC providers (Helius, QuickNode) for production
- **DexScreener**: Rate limits apply, no auth required
- **SolanaTracker**: Requires API key, provides accurate decimals
- **Jupiter**: Uses v6 API (URLs configurable via `JupiterConfig`)

## License

MIT

## Contributing

Issues and PRs welcome! This library was extracted from a production trading bot to help the Solana developer community.
