import axios from 'axios';
import { TokenInfo } from './types';

const BASE_URL = 'https://data.solanatracker.io';

export interface SolanaTrackerConfig {
  apiKey: string;
}

/**
 * Fetches token information from Solana Tracker API
 * Returns token symbol, price (USD), and decimals
 *
 * @param tokenAddress - Solana token mint address
 * @param config - API configuration with API key
 * @returns TokenInfo or null if not found
 */
export async function fetchTokenInfo(
  tokenAddress: string,
  config: SolanaTrackerConfig
): Promise<TokenInfo | null> {
  const apiUrl = `${BASE_URL}/tokens/${tokenAddress}`;
  const headers = {
    'x-api-key': config.apiKey,
    'accept': 'application/json',
  };

  try {
    const response = await axios.get(apiUrl, { headers });

    if (response.status === 200 && response.data) {
      const data = response.data;

      const symbol = data.token?.symbol || 'MISSING';
      const decimals = data.token?.decimals ?? 6;

      let price = '0.0';
      if (data.pools && data.pools.length > 0) {
        const poolWithPrice = data.pools.find((pool: any) => pool.price?.usd > 0);
        if (poolWithPrice) {
          price = poolWithPrice.price.usd.toString();
        }
      }

      return { symbol, price, decimals };
    }

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Fetches only the decimals for a token from Solana Tracker
 *
 * @param tokenAddress - Solana token mint address
 * @param config - API configuration with API key
 * @returns Token decimals (defaults to 6 if not found)
 */
export async function fetchTokenDecimals(
  tokenAddress: string,
  config: SolanaTrackerConfig
): Promise<number> {
  const apiUrl = `${BASE_URL}/tokens/${tokenAddress}`;
  const headers = {
    'x-api-key': config.apiKey,
    'accept': 'application/json',
  };

  try {
    const response = await axios.get(apiUrl, { headers });

    if (response.status === 200 && response.data) {
      const decimals = response.data.token?.decimals ?? 6;
      return decimals;
    }

    return 6;
  } catch (error) {
    return 6;
  }
}
