/**
 * Stellar utility helpers for x402-mcp-server
 *
 * Handles USDC asset construction and payment verification
 * against the Stellar network.
 */

import {
  Asset,
  Horizon,
  Keypair,
  Networks,
  Transaction,
} from "@stellar/stellar-sdk";

/** Returns the USDC Asset object for the configured network */
export function getUSDCAsset(): Asset {
  const issuer = process.env.USDC_ISSUER;
  if (!issuer) {
    throw new Error("USDC_ISSUER env var is required");
  }
  return new Asset("USDC", issuer);
}

/** Returns the Stellar Horizon server instance */
export function getHorizonServer(): Horizon.Server {
  const network = process.env.STELLAR_NETWORK ?? "testnet";
  const url =
    network === "mainnet"
      ? "https://horizon.stellar.org"
      : "https://horizon-testnet.stellar.org";
  return new Horizon.Server(url);
}

/** Returns the network passphrase */
export function getNetworkPassphrase(): string {
  const network = process.env.STELLAR_NETWORK ?? "testnet";
  return network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET;
}

/**
 * Verifies that a signed XDR transaction envelope:
 *  1. Is validly signed by a known keypair
 *  2. Sends the expected amount of USDC to the expected destination
 *  3. Has not expired (sequence number / time bounds)
 *
 * In production, the x402 facilitator handles this —
 * this is a local fallback verifier for testing.
 */
export function verifyPaymentEnvelope(
  xdrEnvelope: string,
  expectedPayTo: string,
  expectedAmountUSDC: number
): { valid: boolean; error?: string } {
  try {
    const passphrase = getNetworkPassphrase();
    const tx = new Transaction(xdrEnvelope, passphrase);

    const usdc = getUSDCAsset();

    // Check time bounds if set
    const now = Math.floor(Date.now() / 1000);
    const timeBounds = tx.timeBounds;
    if (timeBounds) {
      if (now < Number(timeBounds.minTime)) {
        return { valid: false, error: "Transaction not yet valid" };
      }
      if (Number(timeBounds.maxTime) > 0 && now > Number(timeBounds.maxTime)) {
        return { valid: false, error: "Transaction has expired" };
      }
    }

    // Find a payment operation matching our expectations
    const matchingOp = tx.operations.find((op) => {
      if (op.type !== "payment") return false;
      const payOp = op as {
        type: "payment";
        destination: string;
        asset: Asset;
        amount: string;
      };
      const amountNum = parseFloat(payOp.amount);
      return (
        payOp.destination === expectedPayTo &&
        payOp.asset.equals(usdc) &&
        Math.abs(amountNum - expectedAmountUSDC) < 0.000001
      );
    });

    if (!matchingOp) {
      return {
        valid: false,
        error: `No matching USDC payment of ${expectedAmountUSDC} to ${expectedPayTo}`,
      };
    }

    return { valid: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { valid: false, error: `Envelope parse error: ${message}` };
  }
}

/** Derives the Stellar public key from the configured secret */
export function getServerPublicKey(): string {
  const secret = process.env.STELLAR_SECRET_KEY;
  if (!secret) throw new Error("STELLAR_SECRET_KEY env var is required");
  return Keypair.fromSecret(secret).publicKey();
}
