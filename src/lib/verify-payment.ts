import { createPublicClient, http, parseEther, type Hash, type Address } from "viem";
import { base } from "viem/chains";

const client = createPublicClient({
  chain: base,
  transport: http(process.env.BASE_RPC_URL || "https://mainnet.base.org"),
});

const TREASURY = (process.env.TREASURY_ADDRESS || "") as Address;
const REQUIRED_AMOUNT = parseEther(process.env.PAYMENT_AMOUNT_ETH || "0.0001");

const usedTxHashes = new Set<string>();

export async function verifyPayment(
  txHash: Hash,
  senderAddress: Address
): Promise<{ valid: boolean; error?: string }> {
  if (!TREASURY) {
    return { valid: false, error: "Treasury address not configured" };
  }

  if (usedTxHashes.has(txHash)) {
    return { valid: false, error: "Transaction already used" };
  }

  try {
    const tx = await client.getTransaction({ hash: txHash });

    if (!tx) {
      return { valid: false, error: "Transaction not found" };
    }

    if (tx.from.toLowerCase() !== senderAddress.toLowerCase()) {
      return { valid: false, error: "Sender mismatch" };
    }

    if (!tx.to || tx.to.toLowerCase() !== TREASURY.toLowerCase()) {
      return { valid: false, error: "Wrong recipient" };
    }

    if (tx.value < REQUIRED_AMOUNT) {
      return { valid: false, error: "Insufficient payment amount" };
    }

    const receipt = await client.getTransactionReceipt({ hash: txHash });
    if (receipt.status !== "success") {
      return { valid: false, error: "Transaction failed" };
    }

    usedTxHashes.add(txHash);
    return { valid: true };
  } catch (err: any) {
    return { valid: false, error: err.message || "Verification failed" };
  }
}
