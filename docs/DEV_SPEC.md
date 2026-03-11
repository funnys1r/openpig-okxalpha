# openpig-okxalpha — Development Spec

## 1. Project Goal

Build an **OpenClaw-native narrative-aware auto trading agent** using:

- **OpenClaw** as the agent host / orchestration runtime
- **OKX OnchainOS skills** as the onchain market / swap / wallet / gateway capability layer
- **6551 skills** (`opennews`, `opentwitter`) as the narrative and social signal layer

The agent should NOT be a simple copy-trader.
It should detect onchain wallet resonance, pull narrative/news/social context, evaluate whether the token is worth buying, and then decide whether to execute under configurable trading modes.

---

## 2. Installed Skills / Runtime Assumptions

### 2.1 6551 skills already installed in project
- `opennews`
- `opentwitter`

### 2.2 OKX skills already installed in project
- `okx-dex-market`
- `okx-dex-swap`
- `okx-dex-token`
- `okx-onchain-gateway`
- `okx-wallet-portfolio`

### 2.3 Project path
`/Users/funny/.openclaw/workspace/projects/openpig-okxalpha`

### 2.4 Naming
Project name is fixed as:
**openpig-okxalpha**

---

## 3. Core Product Definition

### 3.1 One-line definition
An OpenClaw + OKX OnchainOS narrative-aware auto trader for Chinese users.

### 3.2 Core loop
1. detect smart-money / KOL wallet resonance
2. identify candidate token / contract
3. fetch token/project narrative from 6551 news + X/Twitter context
4. evaluate sentiment / narrative / overheat risk
5. produce decision: `BUY | SMALL_BUY | WATCH | SKIP`
6. optionally execute trade based on configured mode
7. track positions, exits, and PnL

### 3.3 Product philosophy
- Not blind copy-trading
- Not quote-only best-route tooling
- Not pure narrative analysis
- Must combine **onchain signal + narrative context + AI decision + execution path**

---

## 4. User Personas

### Primary
Chinese Web3 retail users who:
- want intelligent auto trading assistance
- care about smart money / KOL signals
- want low-friction automation
- need Chinese-readable explanation and guardrails

### Secondary
Operators / power users who want:
- configurable signal thresholds
- configurable risk management
- configurable auto / semi-auto execution

---

## 5. MVP Scope

## 5.1 MUST HAVE

### A. Signal monitor
Detect candidate buy opportunities from wallet resonance.

Expected inputs:
- monitored wallets list
- candidate buy events
- time window
- threshold count

Expected outputs:
- token candidate
- signal metadata
- wallet resonance strength

### B. Narrative fetcher
Pull token/project context from:
- 6551 `opennews`
- 6551 `opentwitter`

Expected outputs:
- recent summary
- narrative keywords
- social heat estimate
- sentiment clues

### C. Decision engine
Combine:
- onchain signal strength
- narrative summary
- sentiment / overheat heuristics
- simple risk rules

Output enum:
- `BUY`
- `SMALL_BUY`
- `WATCH`
- `SKIP`

### D. Execution mode abstraction
Support these modes in architecture:
- `observe`
- `paper`
- `semi-auto`
- `auto`

MVP may implement `observe` and `paper` first, but architecture must cleanly support `semi-auto` and `auto` next.

### E. Risk manager
Minimum checks:
- max slippage
- per-chain max budget
- anti-overheat / anti-FOMO check
- optional minimum signal score before execution

### F. Position tracking
Track at least:
- token
- entry reason
- entry price
- current price
- pnl
- status

---

## 5.2 NICE TO HAVE (not blocking MVP)
- multi-stage take-profit rules
- dynamic stop-loss
- sell-signal based exits
- route comparison explanation
- UI dashboard
- strategy templates per chain
- social signal weighting

---

## 6. Out of Scope for initial MVP
- full production-grade real-money automated trading
- advanced quant execution
- high-frequency execution
- multi-user auth system
- polished frontend app
- cloud deployment complexity

---

## 7. Proposed Code Structure

```txt
openpig-okxalpha/
  src/
    index.js
    config/
      env.js
      defaults.js
    core/
      types.js
      logger.js
    signal-monitor/
      wallet-resonance.js
      candidate-builder.js
    narrative-fetcher/
      opennews-client.js
      opentwitter-client.js
      narrative-summary.js
    decision-engine/
      score-signal.js
      score-narrative.js
      decide-action.js
    execution-engine/
      modes.js
      okx-trade-adapter.js
      paper-executor.js
    risk-manager/
      slippage-check.js
      budget-check.js
      overheat-check.js
    portfolio-panel/
      position-store.js
      pnl.js
    data/
      state.json
      monitored-wallets.json
  docs/
    DEV_SPEC.md
    integration-notes.md
    secrets-setup.md
```

This exact structure can be adjusted, but the same responsibilities should remain.

---

## 8. Module Responsibilities

### 8.1 `signal-monitor`
Responsibilities:
- load monitored wallets
- detect recent resonance events
- build a normalized candidate signal object

A normalized candidate signal object should include:
- token symbol/name if known
- contract address if known
- chain
- observed buy count
- unique wallets involved
- first seen timestamp
- last seen timestamp
- signal strength score (simple heuristic ok)

### 8.2 `narrative-fetcher`
Responsibilities:
- query opennews
- query opentwitter
- summarize findings into structured narrative context

Structured narrative context should include:
- token/project name
- narrative tags (e.g. AI / meme / infra / rwa / l2)
- positive signals
- caution signals
- heat level
- concise Chinese summary

### 8.3 `decision-engine`
Responsibilities:
- merge signal + narrative + risk signals
- decide BUY / SMALL_BUY / WATCH / SKIP
- explain why in Chinese

Decision object should include:
- action
- confidence
- reasons[]
- warnings[]
- recommendedAmountMode (`normal` / `small` / `none`)

### 8.4 `execution-engine`
Responsibilities:
- abstract execution modes
- support paper execution first
- prepare clean adapter boundary for OKX real execution later

### 8.5 `risk-manager`
Responsibilities:
- reject trades if too hot / too risky
- enforce configured budget/slippage rules

### 8.6 `portfolio-panel`
Responsibilities:
- persist position state
- compute pnl for paper mode
- prepare data for future UI/log display

---

## 9. Configuration Requirements

Create and use environment variables or config for at least:

- `OPENNEWS_TOKEN`
- `OPENTWITTER_TOKEN`
- `OKX_API_KEY`
- `OKX_SECRET_KEY`
- `TRADE_MODE`
- `DEFAULT_CHAIN`
- `MAX_SLIPPAGE_BPS`
- `MAX_BUDGET_PER_TRADE`
- `MIN_RESONANCE_COUNT`
- `SIGNAL_WINDOW_MINUTES`

Also support a JSON file for monitored wallets, e.g.:

`src/data/monitored-wallets.json`

Suggested format:
```json
[
  {
    "label": "smart-money-1",
    "address": "0x...",
    "chain": "base"
  }
]
```

---

## 10. Chinese-User Product Requirements

The project must be friendly to Chinese users:
- decision explanations should be Chinese-first
- warnings should be direct and human-readable
- avoid only returning raw technical data
- output should say whether it is suitable to buy, observe, or skip

Example decision summary style:
- `链上共振强，但推特舆情已过热，建议小仓位试单。`
- `新闻叙事不足，虽然有地址买入，但暂不建议跟单。`
- `链上与舆情同步升温，可观察后择机进入。`

---

## 11. Acceptance Criteria for MVP

A build is acceptable when the following are all true:

### Functional
1. can load monitored wallets config
2. can produce at least one normalized candidate signal object
3. can query or stub `opennews` and `opentwitter` integration points cleanly
4. can generate a structured narrative summary
5. can output `BUY | SMALL_BUY | WATCH | SKIP`
6. can run in `observe` or `paper` mode without crashing
7. can store positions and compute simple paper PnL

### Code quality
1. module boundaries are clear
2. no hardcoded secrets in committed files
3. execution logic is isolated from narrative logic
4. logs are understandable
5. README and setup docs match reality

### Product quality
1. output is understandable by Chinese users
2. it is clearly more than a basic copy-trader
3. it demonstrates OpenClaw + OKX + 6551 combination meaningfully

---

## 12. Deliverables Expected from the Other AI

The other AI should produce:

1. project module skeleton
2. working config loading
3. initial data structures
4. first-pass signal monitor implementation
5. first-pass narrative fetcher wrappers or stubs
6. first-pass decision engine
7. paper mode executor
8. updated README with actual run instructions

Optional bonus:
- sample run log
- example monitored wallets file
- example decision output JSON

---

## 13. Important Constraints

- Do not commit real API keys / tokens
- Keep real execution behind a clean adapter boundary
- MVP should prioritize architecture correctness over premature polish
- If a real skill call is unclear, stub the adapter but keep the interface clean
- Build for continuation: another agent should be able to pick up the repo and continue

---

## 14. Reviewer Notes (for acceptance)

The final reviewer (me) will check:
- whether the code structure matches the product idea
- whether the project is still OpenClaw-native
- whether OKX + 6551 are reflected in design, not just mentioned in README
- whether the product is truly narrative-aware and not only smart-money copy-trading
- whether future real auto-trading can be plugged in cleanly
