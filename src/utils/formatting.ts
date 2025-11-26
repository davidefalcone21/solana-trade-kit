/**
 * Multiplies an amount by 10^decimal
 * Used to convert human-readable amounts to token's smallest unit (e.g., SOL to lamports)
 *
 * @param amount - The amount to multiply
 * @param decimal - The decimal places (e.g., 9 for SOL, 6 for USDC)
 * @returns The multiplied amount
 */
export function multiplyByDecimal(amount: number, decimal: number): number {
  const multiplier = Math.pow(10, decimal);
  return Math.floor(amount * multiplier);
}

/**
 * Divides an amount by 10^decimal
 * Used to convert token's smallest unit to human-readable format (e.g., lamports to SOL)
 *
 * @param amount - The amount to divide
 * @param decimal - The decimal places (e.g., 9 for SOL, 6 for USDC)
 * @returns The divided amount
 */
export function divisionByDecimal(amount: number, decimal: number): number {
  const multiplier = Math.pow(10, decimal);
  return amount / multiplier;
}

/**
 * Formats large numbers into human-readable format with k, m, b, t suffixes
 *
 * @param value - The value to format (number or string)
 * @returns Formatted string (e.g., "1.5m", "2.3b") or original value if invalid
 */
export function formatMarketCap(value: number | string): string | number {
  let numValue: number;

  try {
    numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) {
      return value;
    }
  } catch (error) {
    return value;
  }

  if (numValue < 1_000) {
    return `${numValue}`;
  } else if (numValue < 1_000_000) {
    return `${(numValue / 1_000).toFixed(1)}k`;
  } else if (numValue < 1_000_000_000) {
    return `${(numValue / 1_000_000).toFixed(1)}m`;
  } else if (numValue < 1_000_000_000_000) {
    return `${(numValue / 1_000_000_000).toFixed(1)}b`;
  } else {
    return `${(numValue / 1_000_000_000_000).toFixed(1)}t`;
  }
}

/**
 * Formats a ticker symbol to standard format ($SYMBOL)
 *
 * @param inputString - The ticker string to format
 * @returns Formatted ticker with $ prefix and uppercase
 */
export function formatTicker(inputString: string): string {
  let formattedString = inputString.replace(/^\$/, '');
  formattedString = formattedString.toUpperCase();
  return `$${formattedString}`;
}

/**
 * Converts percentage to basis points (for slippage calculations)
 *
 * @param percentage - Percentage value (e.g., 5 for 5%)
 * @returns Basis points (e.g., 500 for 5%)
 */
export function percentageToBasisPoints(percentage: number): number {
  return percentage * 100;
}

/**
 * Converts basis points to percentage
 *
 * @param basisPoints - Basis points value (e.g., 500 for 5%)
 * @returns Percentage (e.g., 5 for 5%)
 */
export function basisPointsToPercentage(basisPoints: number): number {
  return basisPoints / 100;
}

/**
 * Converts SOL amount to lamports (smallest unit)
 *
 * @param sol - SOL amount
 * @returns Lamports (SOL * 10^9)
 */
export function solToLamports(sol: number): number {
  return sol * 1e9;
}

/**
 * Converts lamports to SOL
 *
 * @param lamports - Lamports amount
 * @returns SOL (lamports / 10^9)
 */
export function lamportsToSol(lamports: number): number {
  return lamports / 1e9;
}
