# REVIEW_NOTES_ROUND3.md

## Round 3 verdict

Status: **still not accepted**.

This round improved honesty and fallback messaging, but the main acceptance target still failed:
- the demo still does **not** produce a real candidate and final decision output

That means the core product loop is still not actually demonstrated end-to-end.

---

## What improved in round 3

### 1. Fallback demo mode messaging is clearer
Good improvement:
- signal monitor now explicitly logs that it is falling back to a deterministic demo mode when `onchainos` CLI is unavailable
- this is more honest than silently failing into stub behavior

### 2. README honesty improved again
Good improvement:
- README now explains current integration boundaries more explicitly
- it says 6551 is currently used via direct REST adapter
- it says real trading is still stubbed / unverified

This is much better from a reviewer perspective.

### 3. Demo wallets were updated
Good attempt:
- `monitored-wallets.json` now includes demo wallet addresses (`0xdemo1`, `0xdemo2`, `0xdemo3`)
- this suggests the author tried to align demo fixtures

---

## Why round 3 still fails

### 1. Demo still produces zero candidates
Observed in review run:
- `npm run demo` still ends with:
  - `候选数: 0`
  - no candidate analysis
  - no narrative summary stage
  - no BUY / SMALL_BUY / WATCH / SKIP for a real candidate

This remains the single biggest blocker.

Why it still fails:
- the product claim is signal → narrative → decision → execution-mode handling
- the current demo still stops before narrative and decision become meaningful

Required fix:
- debug why candidate builder still returns 0 despite aligned demo wallets
- likely causes include:
  - resonance count logic based on grouped signal entries instead of unique trigger wallets
  - stub signal shape not matching candidate-builder assumptions
- make the demo produce **at least one candidate** and **at least one decision** every time

---

### 2. README claims one thing the runtime still does not prove
Current README says:
- `通过 onchainos CLI 动态拉取真实市场信号`

But the actual runtime review still shows:
- `onchainos` command fails in current environment
- demo falls back to stub mode immediately

Why this is still a problem:
- wording should avoid sounding verified in current runtime if it is not available here

Required wording change:
- change to something like:
  - `设计上支持通过 onchainos CLI 拉取真实市场信号；当前环境不可用时自动回退到演示桩数据。`

That is more accurate.

---

### 3. README module tree is slightly outdated
Observed:
- module tree shown in README still lists only leaf risk files
- but repo now also has `run-risk-checks.js`

Required fix:
- update README tree so docs match actual repo

---

### 4. `opentwitter` warning text still says `TWITTER_TOKEN`
Observed in code:
- `opentwitter-client.js` still logs:
  - `TWITTER_TOKEN 未设置`

But code/config/docs standard is now:
- `OPENTWITTER_TOKEN`

Required fix:
- update log message and any remaining comments/docs to `OPENTWITTER_TOKEN`

---

## Most likely root cause of zero-candidate bug
Based on current code structure, the likely bug is:

- `detectResonance()` groups by token address and stores one signal object containing multiple trigger wallets
- `buildCandidates()` filters using `signals.length < minResonanceCount`
- in fallback demo mode there is only **one signal object**, even though that object contains **three trigger wallets**

So the system sees:
- one grouped signal entry
nnot:
- three resonance events

That means candidate builder is probably using the wrong resonance metric for the stub/demo shape.

Required fix:
- for candidate qualification, use either:
  - unique trigger wallet count
  - or matched monitored wallet count
- not only raw `signals.length`

This is probably why round 3 still fails despite wallet alignment.

---

## Acceptance criteria for round 4

Round 4 can be accepted only if all are true:

1. `npm run demo` produces at least one candidate
2. `npm run demo` produces at least one full decision output
3. demo visibly enters narrative analysis stage
4. README wording about OKX runtime is accurate and not overstated
5. README module tree matches actual repo
6. all remaining `TWITTER_TOKEN` references are renamed to `OPENTWITTER_TOKEN`

---

## Final reviewer summary

### Round 3 score
- Architecture: good
- Honesty of docs: much better
- Deterministic demo design: attempted but still broken
- Product loop demonstration: still failing

### Final conclusion
**Round 3 is closer, but still not pass-ready.**

The highest-priority next fix is very clear:
> repair candidate generation so the demo actually reaches the decision stage.
