import { BlockhashWithExpiryBlockHeight, VersionedTransactionResponse } from '@solana/web3.js';

export interface TransactionSenderOptions {
  serializedTransaction: Buffer;
  blockhashWithExpiryBlockHeight: BlockhashWithExpiryBlockHeight;
  rpcUrl: string;
}

export interface TransactionConfirmationResult {
  response: VersionedTransactionResponse | null;
  confirmed: boolean;
}
