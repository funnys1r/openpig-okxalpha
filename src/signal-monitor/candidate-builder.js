/**
 * Build normalized CandidateSignal objects from raw resonance data.
 */
import { createCandidateSignal } from '../core/types.js';
import { createLogger } from '../core/logger.js';
import { toChainMeta } from '../config/chains.js';

const log = createLogger('candidate-builder');

/**
 * Build candidate signal objects from grouped resonance data.
 * @param {Map<string, object[]>} tokenGroups - from detectResonance
 * @param {number} minResonanceCount - minimum buy count to qualify
 * @returns {Array} normalized CandidateSignal objects
 */
export function buildCandidates(tokenGroups, minResonanceCount) {
  const candidates = [];

  for (const [tokenAddr, signals] of tokenGroups) {
    const firstSig = signals[0];

    // Use unique trigger wallets / matched monitored wallets as the real resonance basis.
    // This fixes demo and real-world cases where one grouped signal can contain multiple wallets.
    const matchedWalletSet = new Set();
    const triggerWalletSet = new Set();
    for (const sig of signals) {
      for (const addr of sig.matchedMonitoredWallets || []) matchedWalletSet.add(addr);
      for (const addr of sig.triggerAddresses || []) triggerWalletSet.add(addr);
    }

    const effectiveResonanceCount = matchedWalletSet.size || triggerWalletSet.size || signals.length;
    if (effectiveResonanceCount < minResonanceCount) continue;
    const token = firstSig.token || {};

    // Collect unique wallets
    const allWallets = new Set();
    const walletTypes = new Set();
    let totalAmountUsd = 0;
    let firstTs = Infinity;
    let lastTs = 0;

    for (const sig of signals) {
      for (const addr of sig.triggerAddresses || []) {
        allWallets.add(addr);
      }
      walletTypes.add(sig.walletType || 'UNKNOWN');
      totalAmountUsd += Number(sig.amountUsd || 0);

      const ts = Number(sig.timestamp || 0);
      if (ts < firstTs) firstTs = ts;
      if (ts > lastTs) lastTs = ts;
    }

    // Compute signal strength heuristic (0-100)
    const strength = computeSignalStrength({
      buyCount: signals.length,
      uniqueWalletCount: allWallets.size,
      walletTypes: [...walletTypes],
      totalAmountUsd,
      timespanMs: lastTs - firstTs,
    });

    const chainMeta = toChainMeta(firstSig.chain || firstSig.chainName || firstSig.chainIndex || 'base');

    const candidate = createCandidateSignal({
      token:            token.symbol || token.name || tokenAddr.slice(0, 10),
      contractAddress:  tokenAddr,
      chain:            chainMeta.key,
      observedBuyCount: effectiveResonanceCount,
      uniqueWallets:    [...allWallets],
      walletTypes:      [...walletTypes],
      totalAmountUsd,
      firstSeenTs:      firstTs === Infinity ? Date.now() : firstTs,
      lastSeenTs:       lastTs || Date.now(),
      signalStrength:   strength,
    });

    candidates.push(candidate);
  }

  // Sort by signal strength descending
  candidates.sort((a, b) => b.signalStrength - a.signalStrength);

  log.info(`构建了 ${candidates.length} 个候选信号（最低共振数: ${minResonanceCount}）`);
  return candidates;
}

/**
 * Simple heuristic to score signal strength.
 */
function computeSignalStrength({ buyCount, uniqueWalletCount, walletTypes, totalAmountUsd, timespanMs }) {
  let score = 0;

  // Buy count contribution (max 30)
  score += Math.min(buyCount * 10, 30);

  // Unique wallet diversity (max 20)
  score += Math.min(uniqueWalletCount * 7, 20);

  // Wallet type quality (max 20)
  if (walletTypes.includes('SMART_MONEY')) score += 20;
  else if (walletTypes.includes('WHALE')) score += 12;
  else if (walletTypes.includes('INFLUENCER')) score += 8;

  // Amount contribution (max 15)
  if (totalAmountUsd >= 50000) score += 15;
  else if (totalAmountUsd >= 10000) score += 10;
  else if (totalAmountUsd >= 1000) score += 5;

  // Time concentration bonus (max 15) — shorter timespan = more conviction
  const hours = timespanMs / (1000 * 60 * 60);
  if (hours <= 0.5) score += 15;
  else if (hours <= 1) score += 10;
  else if (hours <= 4) score += 5;

  return Math.min(score, 100);
}
