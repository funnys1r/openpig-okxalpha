# Go-Live Checklist

## A. Config
- [ ] `.env` exists and includes:
  - `OKX_API_KEY`
  - `OKX_SECRET_KEY`
  - `OKX_PASSPHRASE` (quoted if contains `#`)
- [ ] `src/data/mode.json` set to:
  - `mode: semi-auto`
  - `allowRealExecution: false`

## B. Health checks
- [ ] `onchainos --help` works
- [ ] `onchainos market signal-list base --wallet-type "1,2,3"` returns data
- [ ] `onchainos swap quote ... --chain base` returns data

## C. App checks
- [ ] Run `scripts/run-openpig.sh`
- [ ] `src/data/last-openclaw-payload.json` generated
- [ ] `items[0].quote != null`
- [ ] No fallback spam in logs for normal runs

## D. OpenClaw checks
- [ ] OpenClaw reads payload and performs final decision
- [ ] semi-auto confirmation prompt works
- [ ] user can reject/approve proposal

## E. Launch policy
- [ ] First 24h: semi-auto only
- [ ] small budget only
- [ ] monitor every run logs
- [ ] only then consider `allowRealExecution=true`
