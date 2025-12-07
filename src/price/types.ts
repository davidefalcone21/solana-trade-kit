export interface TokenData {
  priceUsd: number;
  liquidityUsd: number;
  fdv: number;
  volume_5m: number;
  volume_1h: number;
  volume_6h: number;
  volume_24h: number;
  ticker: string;
  success: boolean;
}

export interface TokenInfo {
  symbol: string;
  price: string;
  decimals: number;
}
