import {
  Connection,
  TransactionExpiredBlockheightExceededError,
  VersionedTransactionResponse,
} from '@solana/web3.js';
import promiseRetry from 'promise-retry';
import { TransactionSenderOptions } from './types';

const SEND_OPTIONS = {
  skipPreflight: true,
};

/**
 * Simple wait/sleep utility
 */
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sends a raw transaction to the Solana network
 *
 * @param connection - Solana connection instance
 * @param serializedTransaction - Serialized transaction buffer
 * @returns Transaction ID (signature)
 */
export async function sendRawTransaction(
  connection: Connection,
  serializedTransaction: Buffer
): Promise<string> {
  const txid = await connection.sendRawTransaction(
    serializedTransaction,
    SEND_OPTIONS
  );
  return txid;
}

/**
 * Sends a transaction and waits for confirmation with retry logic
 * Implements an abortable resender that continuously resends the transaction
 * until it's confirmed or the blockhash expires
 *
 * @param options - Transaction sender options
 * @returns VersionedTransactionResponse or null if failed/expired
 */
export async function transactionSenderAndConfirmationWaiter(
  options: TransactionSenderOptions
): Promise<VersionedTransactionResponse | null> {
  const { serializedTransaction, blockhashWithExpiryBlockHeight, rpcUrl } = options;
  const connection = new Connection(rpcUrl);

  let txid = '';

  try {
    txid = await connection.sendRawTransaction(
      serializedTransaction,
      SEND_OPTIONS
    );
  } catch (e) {
    return null;
  }

  const controller = new AbortController();
  const abortSignal = controller.signal;

  const abortableResender = async () => {
    while (true) {
      await wait(2000);
      if (abortSignal.aborted) return;
      try {
        await connection.sendRawTransaction(serializedTransaction, SEND_OPTIONS);
      } catch (e) {
      }
    }
  };

  try {
    abortableResender();
    const lastValidBlockHeight =
      blockhashWithExpiryBlockHeight.lastValidBlockHeight - 150;

    await Promise.race([
      connection.confirmTransaction(
        {
          signature: txid,
          ...blockhashWithExpiryBlockHeight,
          lastValidBlockHeight,
          abortSignal,
        },
        'confirmed'
      ),
      new Promise(async (resolve) => {
        while (!abortSignal.aborted) {
          await wait(2000);
          const tx = await connection.getSignatureStatus(txid, {
            searchTransactionHistory: false,
          });
          if (tx?.value?.confirmationStatus === 'confirmed') {
            resolve(tx);
          }
        }
      }),
    ]);
  } catch (e) {
    if (e instanceof TransactionExpiredBlockheightExceededError) {
      return null;
    } else {
      throw e;
    }
  } finally {
    controller.abort();
  }

  const response = await promiseRetry(
    async (retry) => {
      const response = await connection.getTransaction(txid, {
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0,
      });
      if (!response) {
        retry(response);
      }
      return response;
    },
    {
      retries: 5,
      minTimeout: 1000,
    }
  );

  return response;
}
