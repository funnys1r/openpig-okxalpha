/**
 * Budget check.
 * Enforces per-trade and per-chain budget limits.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('risk:budget');

/**
 * Check if the trade amount is within budget.
 * @param {number} tradeAmountUsd - planned trade amount in USD
 * @param {number} maxBudget - max budget per trade in USD
 * @param {object} opts - optional context
 * @param {number} [opts.currentChainExposure] - current total exposure on this chain
 * @param {number} [opts.maxChainExposure] - max per-chain exposure
 * @returns {{ passed: boolean, reason?: string }}
 */
export function checkBudget(tradeAmountUsd, maxBudget, opts = {}) {
  if (tradeAmountUsd > maxBudget) {
    const msg = `交易金额 $${tradeAmountUsd} 超出单笔预算上限 $${maxBudget}`;
    log.warn(msg);
    return { passed: false, reason: msg };
  }

  if (opts.maxChainExposure && opts.currentChainExposure) {
    const newExposure = opts.currentChainExposure + tradeAmountUsd;
    if (newExposure > opts.maxChainExposure) {
      const msg = `链上总敞口 $${newExposure} 将超出上限 $${opts.maxChainExposure}`;
      log.warn(msg);
      return { passed: false, reason: msg };
    }
  }

  log.info(`预算检查通过: $${tradeAmountUsd} <= $${maxBudget}`);
  return { passed: true };
}
