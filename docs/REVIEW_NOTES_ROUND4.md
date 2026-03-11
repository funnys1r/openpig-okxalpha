# REVIEW_NOTES_ROUND4.md

## Round 4 verdict

Status: **accepted as MVP skeleton / demo-ready prototype**.

This round finally fixes the most important blocker:
- the demo now produces a real candidate
- the demo enters narrative analysis
- the demo produces a final decision
- the demo reaches paper execution and portfolio update

That means the core product loop is now demonstrated end-to-end.

---

## What now passes

### 1. Demo core loop works
Observed in review:
- `npm run demo` now produces:
  - `候选数: 1`
  - narrative analysis stage
  - final decision (`SMALL_BUY`)
  - paper trade execution
  - portfolio update

This is the biggest success of round 4.

### 2. Candidate generation bug is fixed
The resonance qualification now uses effective wallet resonance instead of only raw grouped signal count.
This is the right fix for the fallback demo shape.

### 3. Docs are now much more honest
README now better reflects:
- designed support for OKX CLI integration
- fallback demo mode when unavailable
- current 6551 REST-adapter usage
- real trading still not implemented

### 4. Naming consistency improved
`OPENTWITTER_TOKEN` wording was corrected in the remaining log message.

### 5. README module tree was updated
It now includes the risk aggregator entry.

---

## Remaining non-blocking issues

These do not block MVP acceptance, but should be improved next:

### 1. Chain value is still using `chainIndex`
Observed in logs:
- price lookup tries `--chain 8453`

This may or may not match the expected runtime interface for real OKX integration.
In future, prefer storing both:
- logical chain key (`base`)
- chain id/index (`8453`)

### 2. Real OKX execution remains unverified
Still true:
- real market/price/trade path is not verified in this environment
- current acceptance is for **MVP skeleton + deterministic demo**, not production-grade real trading

### 3. 6551 still uses REST adapters
This is acceptable for MVP, but later it would be nice to either:
- actually wire MCP/skill invocation
- or document the long-term intended runtime path more explicitly

---

## Acceptance statement

I accept this revision as:

> a valid MVP skeleton and demo-capable prototype for `openpig-okxalpha`

It is **not** accepted as:
- production-ready real auto trader
- fully verified OKX runtime integration

But it **is** accepted as:
- structurally sound
- demo-complete enough
- handoff-friendly
- suitable for next-stage feature work

---

## Recommended next development priorities

1. verify real OKX invocation path
2. improve chain identifier handling
3. implement semi-auto mode
4. enrich narrative quality filters
5. add real monitored wallet source management
6. improve paper price simulation quality
