export interface Quote {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  priceImpactPct: string;
}

export interface SwapResponse {
  quote: Quote | null;
  txId: string;
  serializedTransaction: Buffer;
  blockhash: string;
  lastValidBlockHeight: number;
}

export interface JupiterConfig {
  rpcUrl: string;
  quoteUrl?: string;
  swapUrl?: string;
}

export interface SwapOptions {
  slippageBps: number;
  priorityFeeLamports?: number;
}
