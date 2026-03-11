# Progress Report — 2026-03-11

## Completed this round

1. Set real `signal-list` as the primary path in project runtime.
2. Added retry/backoff wrapper for OKX CLI JSON commands.
3. Reduced unnecessary fallback by trying multiple real command variants before demo stub fallback.
4. Stabilized quote/price adapter path with shared retry utility.
5. Solidified the exact CLI command paths already proven manually.

## Real command paths now treated as canonical

- `onchainos market signal-list <chain> --wallet-type "1,2,3"`
- `onchainos market price <token> --chain <chain>`
- `onchainos swap quote --from <from> --to <to> --amount <amount> --chain <chain>`

## Notes

- Base signal-list can work, but may be rate-limited depending on timing.
- Solana signal-list with `--min-amount-usd 1000` is a good fallback/validation path.
- Project still keeps deterministic stub fallback only when all real paths fail.

## Next likely step

- Wire a real quote into semi-auto proposal more reliably under project runtime conditions.
- Add explicit startup diagnostics for OKX credential presence and CLI mode.
- Start replacing demo candidate sources with real signal-derived candidates where safe.
