import { Keypair, Connection, VersionedTransaction } from '@solana/web3.js';
import axios from 'axios';
import bs58 from 'bs58';
import { Quote, SwapResponse, JupiterConfig, SwapOptions } from './types';
import { multiplyByDecimal } from '../utils/formatting';

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const DEFAULT_QUOTE_URL = 'https://quote-api.jup.ag/v6/quote';
const DEFAULT_SWAP_URL = 'https://quote-api.jup.ag/v6/swap';

async function sendRawTransaction(
  connection: Connection,
  serializedTransaction: Buffer
): Promise<string> {
  const txid = await connection.sendRawTransaction(serializedTransaction, {
    skipPreflight: true,
  });
  return txid;
}

/**
 * Buys a token using SOL through Jupiter DEX aggregator
 *
 * @param tokenAddress - The token mint address to buy
 * @param privateKeyStr - Base58 encoded private key
 * @param buySizeLamports - Amount of SOL to spend in lamports
 * @param options - Swap options including slippage and priority fee
 * @param config - Jupiter configuration (RPC URL, API endpoints)
 * @returns SwapResponse containing quote, txId, and transaction details
 */
export async function buyToken(
  tokenAddress: string,
  privateKeyStr: string,
  buySizeLamports: number,
  options: SwapOptions,
  config: JupiterConfig
): Promise<SwapResponse> {
  const keypair = Keypair.fromSecretKey(bs58.decode(privateKeyStr));
  const userPublicKey = keypair.publicKey.toBase58();
  const connection = new Connection(config.rpcUrl);

  const quoteUrl = config.quoteUrl || DEFAULT_QUOTE_URL;
  const swapUrl = config.swapUrl || DEFAULT_SWAP_URL;

  const quoteParams = {
    inputMint: SOL_MINT,
    outputMint: tokenAddress,
    amount: buySizeLamports.toString(),
    slippageBps: options.slippageBps,
    userPublicKey: userPublicKey,
  };

  const quoteResponse = await axios.get(quoteUrl, { params: quoteParams });
  const quote = quoteResponse.data;

  if (quote.error) {
    throw new Error(`Quote error: ${quote.error}`);
  }

  const swapData: any = {
    quoteResponse: quote,
    userPublicKey: userPublicKey,
  };

  if (options.priorityFeeLamports) {
    swapData.prioritizationFeeLamports = {
      jitoTipLamports: options.priorityFeeLamports,
    };
  }

  const swapResponse = await axios.post(swapUrl, swapData, {
    headers: { 'Content-Type': 'application/json' },
  });

  const swapTx = Buffer.from(swapResponse.data.swapTransaction, 'base64');

  const transaction = VersionedTransaction.deserialize(swapTx);
  transaction.sign([keypair]);

  const serializedTransaction = Buffer.from(transaction.serialize());
  const blockhash = transaction.message.recentBlockhash;
  const txId = await sendRawTransaction(connection, serializedTransaction);

  return {
    quote: quoteResponse.data,
    txId: txId,
    serializedTransaction: serializedTransaction,
    blockhash: blockhash,
    lastValidBlockHeight: swapResponse.data.lastValidBlockHeight,
  };
}

/**
 * Sells a specified amount of tokens for SOL through Jupiter DEX aggregator
 *
 * @param tokenAddress - The token mint address to sell
 * @param amount - Amount of tokens to sell (in human-readable format, e.g., 100.5)
 * @param decimals - Token decimals (e.g., 6 for USDC, 9 for most SPL tokens)
 * @param privateKeyStr - Base58 encoded private key
 * @param options - Swap options including slippage and priority fee
 * @param config - Jupiter configuration (RPC URL, API endpoints)
 * @returns SwapResponse containing quote, txId, and transaction details
 */
export async function sellToken(
  tokenAddress: string,
  amount: number,
  decimals: number,
  privateKeyStr: string,
  options: SwapOptions,
  config: JupiterConfig
): Promise<SwapResponse> {
  const keypair = Keypair.fromSecretKey(bs58.decode(privateKeyStr));
  const userPublicKey = keypair.publicKey.toBase58();
  const connection = new Connection(config.rpcUrl);

  const tokenAmount = multiplyByDecimal(amount, decimals);

  const quoteUrl = config.quoteUrl || DEFAULT_QUOTE_URL;
  const swapUrl = config.swapUrl || DEFAULT_SWAP_URL;

  const quoteParams = {
    inputMint: tokenAddress,
    outputMint: SOL_MINT,
    amount: tokenAmount.toString(),
    slippageBps: options.slippageBps,
    userPublicKey: userPublicKey,
  };

  const quoteResponse = await axios.get(quoteUrl, { params: quoteParams });
  const quote = quoteResponse.data;

  if (quote.error) {
    throw new Error(`Quote error: ${quote.error}`);
  }

  const swapData: any = {
    quoteResponse: quote,
    userPublicKey: userPublicKey,
  };

  if (options.priorityFeeLamports) {
    swapData.prioritizationFeeLamports = {
      jitoTipLamports: options.priorityFeeLamports,
    };
  }

  const swapResponse = await axios.post(swapUrl, swapData, {
    headers: { 'Content-Type': 'application/json' },
  });

  const swapTx = Buffer.from(swapResponse.data.swapTransaction, 'base64');

  const transaction = VersionedTransaction.deserialize(swapTx);
  transaction.sign([keypair]);

  const serializedTransaction = Buffer.from(transaction.serialize());
  const blockhash = transaction.message.recentBlockhash;
  const txId = await sendRawTransaction(connection, serializedTransaction);

  return {
    quote: quoteResponse.data,
    txId: txId,
    serializedTransaction: serializedTransaction,
    blockhash: blockhash,
    lastValidBlockHeight: swapResponse.data.lastValidBlockHeight,
  };
}
