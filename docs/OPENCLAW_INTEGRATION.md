# OPENCLAW Integration (Production Use)

## Goal
Use OpenClaw as the **final decision and orchestration layer**:
- OpenClaw decides: manual / semi-auto / auto
- openpig-okxalpha provides: real signal, real quote, narrative, risk, suggestion payload

## Runtime contract
- Runner: `scripts/run-openpig.sh`
- Output payload: `src/data/last-openclaw-payload.json`
- Mode control file: `src/data/mode.json`

## Mode control schema
```json
{
  "mode": "manual|semi-auto|auto",
  "allowRealExecution": false,
  "updatedAt": 0
}
```

### Recommended defaults
- `mode=semi-auto`
- `allowRealExecution=false`

## OpenClaw side flow
1. Run openpig script
2. Read payload JSON
3. For each item:
   - read `candidate`, `narrative`, `risk`, `suggestion`, `quote`
4. OpenClaw performs final decision
5. If semi-auto: ask user confirmation
6. If confirmed and policy allows: execute next step

## Expected payload fields
- `project`
- `mode`
- `candidate`
- `narrative`
- `risk`
- `suggestion`
- `quote`
- `semiAutoProposal`

## Safety notes
- Keep `allowRealExecution=false` until stable
- Start with low budget and whitelist only
- Never store wallet private key in repo files
