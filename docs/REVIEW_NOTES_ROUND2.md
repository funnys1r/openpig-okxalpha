# REVIEW_NOTES_ROUND2.md

## Round 2 verdict

Status: **improved, but still not fully accepted**.

This round fixed some structural issues from round 1, especially:
- env naming consistency improved
- risk manager now has a proper aggregator entry
- README is clearer than before

However, the most important acceptance blockers are still unresolved.

---

## What improved in round 2

### 1. Risk manager boundary improved
Good fix:
- `src/risk-manager/run-risk-checks.js` now exists
- `index.js` imports the risk manager through this aggregator

This is better than calling risk logic through `overheat-check.js` directly.

### 2. Env naming improved
Good fix:
- `OPENTWITTER_TOKEN` is now used in `env.js`
- this is more consistent with docs and `.env.example`

### 3. README is clearer
Good fix:
- README now explains current modes more honestly
- it clearly says real trading is not implemented yet
- overall product narrative is easier to understand

---

## Remaining blockers

### 1. Demo still produces zero candidate decisions
This is still the biggest practical problem.

Observed during review:
- `npm run demo` succeeds
- but the system still ends with:
  - `候选数: 0`
  - no BUY / SMALL_BUY / WATCH / SKIP case for a real candidate

Why this still blocks acceptance:
- the product is supposed to demonstrate signal → narrative → decision
- right now the demo does not show that core loop meaningfully
- a strong MVP must produce at least one candidate and at least one decision in demo mode

Required fix:
- add a deterministic demo path
- make stub signal data line up with monitored wallet data, or add a dedicated fixture mode
- ensure `npm run demo` produces at least one candidate, one narrative summary, and one decision

---

### 2. OKX integration is still not verified
Observed:
- code still calls assumed commands like:
  - `onchainos market signal-list ...`
- during demo this still fails
- project then silently falls back to stub data

Why this still blocks acceptance:
- OKX integration remains conceptual rather than verified
- the installed OKX skills are not yet meaningfully connected in a proven way

Required fix:
- clearly document whether runtime depends on a real `onchainos` CLI or not
- if yes: provide a verified setup path and command check
- if no: rewrite adapter/comments so it is clearly a stub abstraction and not presented as working integration
- ideally add a startup check like:
  - `onchainos available: yes/no`
  - `OKX integration mode: verified/stub`

---

### 3. README still overstates current reality in one important area
Problem:
- README says tech stack uses `OKX OnchainOS (onchainos CLI)`
- but the review run shows that CLI path is not actually working in current environment

Required fix:
- README must explicitly state:
  - current demo uses stub fallback when onchainos CLI is unavailable
  - real OKX integration remains pending verification

This wording matters for honesty and handoff quality.

---

### 4. 6551 integration mode is still ambiguous
Current code uses direct HTTP clients for 6551.
That is acceptable as an MVP approach, but the repo still needs to be explicit about it.

Required fix:
- add a note in README or integration docs saying one of:
  1. current MVP uses direct 6551 REST adapters, while installed skills are available for future runtime integration
  2. or actual skill invocation is used elsewhere

Right now that distinction is not explicit enough.

---

### 5. Monitored wallets and stub signals are still mismatched
Observed:
- monitored wallets file contains placeholder addresses
- stub signals use different demo addresses
- this mismatch explains the zero candidate outcome

Required fix:
- align them intentionally for demo mode
- either:
  - edit `monitored-wallets.json` to include stub addresses
  - or edit stub signals to use the wallets already in monitored config

---

## Minor issues

### 6. Token variable naming in README still needs a final pass
README currently says:
- `TWITTER_TOKEN`

But code uses:
- `OPENTWITTER_TOKEN`

Required fix:
- unify README with actual code

---

### 7. OKX adapter comments should be more explicit
Suggested improvement:
- clearly label current adapter as `stub / unverified integration path`
- do not imply real swap quote is already dependable unless tested

---

## Acceptance criteria for round 3

Round 3 can be accepted if all of these are true:

1. `npm run demo` produces at least one candidate
2. `npm run demo` produces at least one final decision object/output
3. README token names match code exactly
4. README clearly marks OKX integration as verified or stubbed
5. README clearly marks 6551 integration path as REST-adapter or skill-driven
6. demo path is deterministic and easy for future reviewers to run

---

## Final reviewer summary

### Round 2 score
- Architecture: good
- Code organization: good
- Documentation honesty: improved but not finished
- Demo usefulness: still insufficient
- Integration truthfulness: still incomplete

### Final conclusion
**Round 2 is better than round 1, but still not pass-ready.**

The single most important next fix is:
> make the demo actually demonstrate the product core loop end-to-end.
