/**
 * Score onchain signal strength.
 * Independent scoring module for the decision engine.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('score-signal');

/**
 * Score a candidate signal's onchain strength (0-100).
 * @param {object} candidate - CandidateSignal object
 * @param {object} config - runtime config
 * @returns {number} score 0-100
 */
export function scoreSignal(candidate, config) {
  let score = 0;

  // 1. Base signal strength from candidate builder (max 40)
  score += Math.min(candidate.signalStrength * 0.4, 40);

  // 2. Buy count relative to minimum resonance (max 20)
  const resonanceRatio = candidate.observedBuyCount / Math.max(config.MIN_RESONANCE_COUNT, 1);
  score += Math.min(resonanceRatio * 10, 20);

  // 3. Wallet diversity (max 15)
  const walletCount = candidate.uniqueWallets?.length || 0;
  score += Math.min(walletCount * 5, 15);

  // 4. Wallet type quality (max 15)
  const types = candidate.walletTypes || [];
  if (types.includes('SMART_MONEY')) score += 15;
  else if (types.includes('WHALE')) score += 10;
  else if (types.includes('INFLUENCER')) score += 7;

  // 5. Amount-weighted bonus (max 10)
  const amountUsd = candidate.totalAmountUsd || 0;
  if (amountUsd > 100000) score += 10;
  else if (amountUsd > 50000) score += 7;
  else if (amountUsd > 10000) score += 4;
  else if (amountUsd > 1000) score += 2;

  const finalScore = Math.min(Math.round(score), 100);
  log.info(`${candidate.token} 链上信号得分: ${finalScore}`);
  return finalScore;
}
