# Quickstart for Other OpenClaw Users (小龙虾版)

This is for anyone who wants to reuse `openpig-okxalpha` in their own OpenClaw setup.

## 1) Clone project
Place project under your OpenClaw workspace.

## 2) Install deps
```bash
npm install
```

## 3) Prepare env
Create `.env` in project root:
```env
OKX_API_KEY=...
OKX_SECRET_KEY=...
OKX_PASSPHRASE="..."
OPENNEWS_TOKEN=...
OPENTWITTER_TOKEN=...
```

> If passphrase has `#`, wrap it with quotes.

## 4) Set mode
Edit `src/data/mode.json`:
```json
{
  "mode": "semi-auto",
  "allowRealExecution": false,
  "updatedAt": 0
}
```

## 5) Run
```bash
bash scripts/run-openpig.sh
```

## 6) Read output
`src/data/last-openclaw-payload.json`

OpenClaw should consume this payload, make the final decision, and handle user confirmation.

## 7) Safe rollout
- Start with semi-auto
- keep `allowRealExecution=false`
- small budget first
- move to auto only after stable runs
