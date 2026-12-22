import { test } from "node:test";
import assert from "node:assert/strict";
import {
  acceptDeposit,
  isAllowedTokenCode,
  isExpectedSymbol,
  refusesMemoAsActionName,
  shouldHandleNotify,
} from "./notify.ts";

test("handles only when first receiver is the contract and from is not self", () => {
  assert.equal(shouldHandleNotify("mycontract", "mycontract", "alice"), true);
});

test("ignores when first receiver is another contract", () => {
  assert.equal(shouldHandleNotify("other", "mycontract", "alice"), false);
});

test("ignores outgoing transfer from self", () => {
  assert.equal(shouldHandleNotify("mycontract", "mycontract", "mycontract"), false);
});

test("ignores when both receiver and from are wrong", () => {
  assert.equal(shouldHandleNotify("other", "mycontract", "mycontract"), false);
});

test("acceptDeposit requires allowlisted token and expected symbol", () => {
  const base = {
    firstReceiver: "mycontract",
    contract: "mycontract",
    from: "alice",
    to: "mycontract",
    tokenCode: "eosio.token",
    symbol: "WAX",
  };
  assert.equal(acceptDeposit(base, "WAX").ok, true);
  assert.equal(acceptDeposit({ ...base, tokenCode: "fake.token" }, "WAX").ok, false);
  assert.equal(acceptDeposit({ ...base, symbol: "USD" }, "WAX").ok, false);
  assert.equal(acceptDeposit({ ...base, to: "alice" }, "WAX").ok, false);
  assert.equal(acceptDeposit({ ...base, from: "mycontract" }, "WAX").ok, false);
  assert.equal(isAllowedTokenCode("eosio.token"), true);
  assert.equal(isExpectedSymbol("WAX", "WAX"), true);
  assert.equal(refusesMemoAsActionName(), true);
});
