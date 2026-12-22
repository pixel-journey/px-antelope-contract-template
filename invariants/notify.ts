/**
 * Educational transfer-notify hygiene.
 * Mirrors the gates a contract should apply before crediting a deposit.
 * This is not wasm and does not broadcast.
 *
 * Order matters:
 * 1. first_receiver is this contract (we are the notified party, not a forward).
 * 2. from is not this contract (ignore self-outbound).
 * 3. token contract is an allowlisted code (usually eosio.token).
 * 4. quantity symbol matches what the product accepts.
 * 5. memo is never used as an Antelope action name.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const SYMBOL = /^[A-Z]{1,7}$/;

export function shouldHandleNotify(
  firstReceiver: string,
  contract: string,
  from: string
): boolean {
  if (firstReceiver !== contract) return false;
  if (from === contract) return false;
  return true;
}

/** Only accept transfers whose code is on the allowlist. */
export function isAllowedTokenCode(code: string, allowlist: readonly string[] = ["eosio.token"]): boolean {
  if (!NAME.test(code)) return false;
  return allowlist.includes(code);
}

/** Symbol must match the product (WAX or PXJ in these labs are precision 8). */
export function isExpectedSymbol(symbol: string, expected: string): boolean {
  if (!SYMBOL.test(symbol) || !SYMBOL.test(expected)) return false;
  return symbol === expected;
}

/**
 * Never dispatch an inline action whose name is the user-typed memo.
 * Known product verbs are handled by a fixed switch, not by memo → action.
 */
export function refusesMemoAsActionName(): true {
  return true;
}

export type NotifyTransfer = {
  firstReceiver: string;
  contract: string;
  from: string;
  to: string;
  tokenCode: string;
  symbol: string;
};

/**
 * Full deposit gate. to must be the contract. token allowlist defaults to eosio.token.
 * expectedSymbol is required so a random AIRDROP cannot credit as WAX.
 */
export function acceptDeposit(
  tx: NotifyTransfer,
  expectedSymbol: string,
  tokenAllowlist: readonly string[] = ["eosio.token"]
): { ok: false; reason: string } | { ok: true } {
  if (!shouldHandleNotify(tx.firstReceiver, tx.contract, tx.from)) {
    return { ok: false, reason: "first_receiver or self-outbound check failed" };
  }
  if (tx.to !== tx.contract) {
    return { ok: false, reason: "transfer to must be the contract" };
  }
  if (!isAllowedTokenCode(tx.tokenCode, tokenAllowlist)) {
    return { ok: false, reason: "token code is not allowlisted" };
  }
  if (!isExpectedSymbol(tx.symbol, expectedSymbol)) {
    return { ok: false, reason: "symbol is not the expected deposit symbol" };
  }
  return { ok: true };
}
