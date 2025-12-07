import axios from 'axios';
import { TokenData, TokenInfo } from './types';

const DEXSCREENER_API_BASE = 'https://api.dexscreener.com';
const MAX_BATCH_SIZE = 30;

/**
 * Fetches detailed token data from DexScreener including price, liquidity, volume, etc.
 *
 * @param tokenAddress - Solana token mint address
 * @returns TokenData with all available market information
 */
export async function fetchTokenData(tokenAddress: string): Promise<TokenData> {
  const url = `${DEXSCREENER_API_BASE}/latest/dex/tokens/${tokenAddress}`;

  try {
    const response = await axios.get(url);
    if (response.status === 200) {
      const data = response.data;
      const pairs = data.pairs || [];

      if (pairs.length > 0) {
        const pair = pairs[0];
        return {
          priceUsd: pair.priceUsd || -1,
          liquidityUsd: pair.liquidity?.usd || -1,
          fdv: pair.fdv || -1,
          volume_5m: pair.volume?.m5 ?? -1,
          volume_1h: pair.volume?.h1 ?? -1,
          volume_6h: pair.volume?.h6 ?? -1,
          volume_24h: pair.volume?.h24 ?? -1,
          ticker: pair.baseToken?.symbol || 'MISSING',
          success: true,
        };
      }
    }
  } catch (error) {
  }

  return {
    priceUsd: -1,
    liquidityUsd: -1,
    fdv: -1,
    volume_5m: -1,
    volume_1h: -1,
    volume_6h: -1,
    volume_24h: -1,
    ticker: 'MISSING',
    success: false,
  };
}

/**
 * Fetches basic token information (symbol and price) from DexScreener
 * Note: decimals field is set to 0 as DexScreener doesn't provide it
 *
 * @param tokenAddress - Solana token mint address
 * @returns TokenInfo or null if not found
 */
export async function fetchTokenInfo(tokenAddress: string): Promise<TokenInfo | null> {
  const tokenData = await fetchTokenData(tokenAddress);

  if (tokenData.success && tokenData.ticker !== 'MISSING' && tokenData.priceUsd > 0) {
    return {
      symbol: tokenData.ticker,
      price: tokenData.priceUsd.toString(),
      decimals: 0,
    };
  }

  return null;
}

/**
 * Fetches current prices for multiple tokens in a single batch request
 * Maximum of 30 addresses per request (DexScreener limit)
 *
 * @param tokenAddresses - Array of Solana token mint addresses (max 30)
 * @returns Record mapping token address to price in USD
 */
export async function fetchMultipleTokenPrices(
  tokenAddresses: string[]
): Promise<Record<string, number>> {
  if (tokenAddresses.length === 0) {
    return {};
  }

  const addresses = tokenAddresses.slice(0, MAX_BATCH_SIZE);
  const url = `${DEXSCREENER_API_BASE}/tokens/v1/solana/${addresses.join(',')}`;
  const priceMap: Record<string, number> = {};

  try {
    const response = await axios.get(url);
    if (response.status === 200 && response.data) {
      const pairs = Array.isArray(response.data)
        ? response.data
        : response.data.pairs || [];

      for (const pair of pairs) {
        const baseTokenAddress = pair.baseToken?.address;
        const priceUsd = parseFloat(pair.priceUsd);

        if (baseTokenAddress && !isNaN(priceUsd) && priceUsd > 0) {
          if (!priceMap[baseTokenAddress] || pair.liquidity?.usd > 0) {
            priceMap[baseTokenAddress] = priceUsd;
          }
        }
      }
    }
  } catch (error) {
  }

  return priceMap;
}
