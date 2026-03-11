/**
 * Paper trading executor.
 * Simulates trade execution and records paper positions.
 */
import { createPosition } from '../core/types.js';
import { createLogger } from '../core/logger.js';
import { addPosition } from '../portfolio-panel/position-store.js';
import { getMarketPrice } from './okx-trade-adapter.js';

const log = createLogger('paper-executor');

/**
 * Execute a paper trade.
 * @param {object} candidate - CandidateSignal
 * @param {object} decision - Decision object
 * @param {object} config - runtime config
 * @returns {object} created Position
 */
export function executePaperTrade(candidate, decision, config) {
  // Determine trade amount based on decision
  let tradeAmountUsd;
  if (decision.recommendedAmountMode === 'normal') {
    tradeAmountUsd = config.MAX_BUDGET_PER_TRADE;
  } else if (decision.recommendedAmountMode === 'small') {
    tradeAmountUsd = Math.round(config.MAX_BUDGET_PER_TRADE * 0.3);
  } else {
    tradeAmountUsd = 0;
  }

  // Try to get real price, fallback to signal data
  let entryPrice = null;
  try {
    entryPrice = getMarketPrice(candidate.contractAddress, candidate.chain);
  } catch {
    // ignore
  }
  if (!entryPrice) {
    // Use a stub price
    entryPrice = 0.01;
    log.warn('无法获取实时价格，使用模拟价格');
  }

  const position = createPosition({
    id: `paper_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    token: candidate.token,
    contractAddress: candidate.contractAddress,
    chain: candidate.chain,
    entryReason: decision.reasons.join('；'),
    entryPrice,
    entryAmountUsd: tradeAmountUsd,
    entryTime: Date.now(),
    currentPrice: entryPrice,
    pnl: 0,
    pnlPercent: 0,
    status: 'open',
    mode: 'paper',
  });

  // Persist position
  addPosition(position);

  log.success(
    `📝 模拟买入 ${candidate.token}\n` +
    `   金额: $${tradeAmountUsd} | 入场价: $${entryPrice}\n` +
    `   模式: ${decision.recommendedAmountMode} | 理由: ${decision.reasons[0] || '—'}`
  );

  return position;
}
