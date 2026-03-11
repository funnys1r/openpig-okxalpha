# Handoff Prompt for Another AI

You are continuing development of `openpig-okxalpha`.

Read these files first:
1. `docs/DEV_SPEC.md`
2. `README.md`
3. `docs/integration-notes.md`
4. `docs/secrets-setup.md`
5. `package.json`

## Mission
Implement the first real MVP code skeleton for an OpenClaw-native narrative-aware auto trader that combines:
- OKX OnchainOS skills
- 6551 opennews
- 6551 opentwitter
- signal scoring
- paper/semi-auto-ready execution flow

## Important constraints
- No real secrets committed
- Keep real trading behind a clean adapter boundary
- Prioritize clean architecture over polish
- Chinese-user-readable outputs are required
- Do not collapse everything into one file

## What to build first
1. project module directories
2. config/env loader
3. normalized signal object
4. narrative summary object
5. decision engine returning BUY / SMALL_BUY / WATCH / SKIP
6. paper executor
7. state persistence for positions
8. sample monitored-wallets config

## Output expectation
When done, summarize:
- what files were created/changed
- what is runnable now
- what still needs real OKX/6551 integration work
