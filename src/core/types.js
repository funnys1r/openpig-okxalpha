/**
 * Shared data type factory functions.
 * Each factory returns a plain object conforming to the project's schema.
 */

/** Normalized candidate signal from wallet resonance detection */
export function createCandidateSignal(overrides = {}) {
  return {
    token:            '',          // token symbol/name
    contractAddress:  '',          // contract address
    chain:            '',          // chain name (e.g. 'base')
    observedBuyCount: 0,           // how many buy events
    uniqueWallets:    [],          // wallet addresses involved
    walletTypes:      [],          // SMART_MONEY / WHALE / INFLUENCER
    totalAmountUsd:   0,           // total USD amount
    firstSeenTs:      0,           // unix ms
    lastSeenTs:       0,           // unix ms
    signalStrength:   0,           // 0-100 heuristic score
    ...overrides,
  };
}

/** Structured narrative context from news + social */
export function createNarrativeContext(overrides = {}) {
  return {
    token:           '',           // token/project name
    narrativeTags:   [],           // e.g. ['AI', 'meme', 'infra']
    positiveSignals: [],           // positive signals found
    cautionSignals:  [],           // caution/warning signals
    heatLevel:       0,            // 0-100 social heat
    newsCoverage:    0,            // number of recent articles
    tweetCount:      0,            // number of relevant tweets
    avgAiScore:      0,            // average AI rating from opennews
    sentiment:       'neutral',    // positive / neutral / negative
    summaryCn:       '',           // concise Chinese summary
    ...overrides,
  };
}

/** Decision output */
export function createDecision(overrides = {}) {
  return {
    action:               'SKIP',   // BUY | SMALL_BUY | WATCH | SKIP
    confidence:           0,        // 0-100
    reasons:              [],       // Chinese reason strings
    warnings:             [],       // Chinese warning strings
    recommendedAmountMode:'none',   // normal / small / none
    signalScore:          0,
    narrativeScore:       0,
    ...overrides,
  };
}

/** Position record */
export function createPosition(overrides = {}) {
  return {
    id:            '',
    token:         '',
    contractAddress: '',
    chain:         '',
    entryReason:   '',
    entryPrice:    0,
    entryAmountUsd:0,
    entryTime:     0,              // unix ms
    currentPrice:  0,
    pnl:           0,
    pnlPercent:    0,
    status:        'open',         // open | closed
    mode:          'paper',        // paper | real
    ...overrides,
  };
}
