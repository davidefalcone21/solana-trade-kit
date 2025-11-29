import { Connection } from '@solana/web3.js';

export interface ConfirmationResult {
  result: boolean;
  message: string;
}

export interface ConfirmationOptions {
  timeoutSeconds?: number;
  intervalSeconds?: number;
}

const DEFAULT_TIMEOUT = 60; // seconds
const DEFAULT_INTERVAL = 6; // seconds

/**
 * Polls transaction status until confirmed or timeout
 * Detects specific error codes like slippage exceeded (6000, 6001)
 *
 * @param txId - Transaction signature to check
 * @param rpcUrl - Solana RPC URL
 * @param options - Optional timeout and interval configuration
 * @returns ConfirmationResult with success status and error message if failed
 */
export async function checkConfirmation(
  txId: string,
  rpcUrl: string,
  options?: ConfirmationOptions
): Promise<ConfirmationResult> {
  const connection = new Connection(rpcUrl);
  const timeoutMs = (options?.timeoutSeconds || DEFAULT_TIMEOUT) * 1000;
  const intervalMs = (options?.intervalSeconds || DEFAULT_INTERVAL) * 1000;
  const startTime = Date.now();

  while (Date.now() - startTime < timeoutMs) {
    try {
      const signatureStatuses = await connection.getSignatureStatuses([txId]);
      const status = signatureStatuses.value[0];

      if (status) {
        if (status.confirmationStatus === 'confirmed') {
          if (!status.err) {
            return { result: true, message: '' };
          } else {
            if (status.err && typeof status.err === 'object' && 'InstructionError' in status.err) {
              const instructionError = status.err.InstructionError;
              const errorCode = (instructionError as [number, { Custom: number }])?.[1]?.Custom;

              if (errorCode === 6001 || errorCode === 6000) {
                return { result: false, message: 'Slippage Tolerance Exceeded' };
              } else {
                return {
                  result: false,
                  message: `Transaction failed with custom error: ${JSON.stringify(instructionError)}`,
                };
              }
            }
            return {
              result: false,
              message: `Transaction failed with error: ${JSON.stringify(status.err)}`,
            };
          }
        }
      }
    } catch (error) {
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  return {
    result: false,
    message: `Transaction not confirmed within ${options?.timeoutSeconds || DEFAULT_TIMEOUT} seconds`,
  };
}

/**
 * Quick check if a transaction exists and its status
 * Does not poll, just checks once
 *
 * @param txId - Transaction signature to check
 * @param rpcUrl - Solana RPC URL
 * @returns ConfirmationResult with current status
 */
export async function quickConfirmationCheck(
  txId: string,
  rpcUrl: string
): Promise<ConfirmationResult> {
  const connection = new Connection(rpcUrl);

  try {
    const signatureStatuses = await connection.getSignatureStatuses([txId]);
    const status = signatureStatuses.value[0];

    if (!status) {
      return { result: false, message: 'Transaction not found' };
    }

    if (status.confirmationStatus === 'confirmed') {
      if (!status.err) {
        return { result: true, message: '' };
      } else {
        return { result: false, message: `Transaction failed: ${JSON.stringify(status.err)}` };
      }
    }

    return { result: false, message: 'Transaction pending' };
  } catch (error) {
    return { result: false, message: `Error checking transaction: ${error}` };
  }
}
