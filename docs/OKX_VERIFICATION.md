# OKX Verification Notes

## Verified in current environment

The following OKX OnchainOS CLI commands were verified successfully in the current project environment:

### 1. signal chains
```bash
onchainos market signal-chains
```
Result: success

### 2. market price on Base native ETH
```bash
onchainos market price 0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee --chain base
```
Result: success

### 3. swap quote on Base (ETH -> USDC)
```bash
onchainos swap quote --from 0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee --to 0x833589fcd6edb6e08f4c7c32d4f71b54bda02913 --amount 1000000000000000 --chain base
```
Result: success

## Important distinction

What is verified now:
- CLI availability
- market signal chain support query
- real price query
- real quote query

What is NOT fully verified yet:
- project-level real `signal-list` candidate flow on a real token
- real swap execution
- gateway broadcast/signing loop

## Current project policy

- Prefer real OKX price/quote where possible
- Fall back to deterministic demo data only when the current token/address is not queryable
- Keep real execution behind the adapter boundary
