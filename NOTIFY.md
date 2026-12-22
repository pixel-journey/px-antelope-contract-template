# Transfer notify hygiene

> **Trust:** `educational-reference`. `invariants/notify.ts` is pure TypeScript. Not wasm. Not deployed.

A contract that credits balances on `eosio.token::transfer` notification must filter hard. Otherwise any token, any symbol, or a self-transfer can fake a deposit.

## Gate order

| Step | Check | Fail means |
| --- | --- | --- |
| 1 | `first_receiver === contract` | This notification was forwarded; ignore. |
| 2 | `from !== contract` | Self-outbound (contract sending out); ignore. |
| 3 | `to === contract` | Tokens did not land on the contract. |
| 4 | `tokenCode` allowlisted (default `eosio.token`) | Random token contract. |
| 5 | `symbol === expected` (e.g. WAX) | Wrong asset. |
| 6 | Memo is **not** an action name | User text never becomes `eosio::action_name`. |

`acceptDeposit` runs 1–5. `refusesMemoAsActionName()` is always true — product verbs use a fixed switch ([px-memo-action-router](https://github.com/pixel-journey/px-memo-action-router)).

## Locked scene

| Case | Result |
| --- | --- |
| alice → mycontract, eosio.token, WAX, first_receiver mycontract | Accept |
| first_receiver other | Reject |
| from mycontract | Reject |
| tokenCode fake.token | Reject |
| symbol USD expected WAX | Reject |
| to alice | Reject |

## What this page will not claim

- That the C++ mirror was recompiled in this pass.
- A live notify on chain.
- That every product should only accept `eosio.token` — the allowlist is an argument; default is the usual mainnet token contract.
