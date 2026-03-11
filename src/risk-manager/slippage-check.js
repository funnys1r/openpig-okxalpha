/**
 * Slippage check.
 * Validates that estimated slippage is within configured limits.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('risk:slippage');

/**
 * Check if slippage is acceptable.
 * @param {number} estimatedSlippageBps - estimated slippage in basis points
 * @param {number} maxSlippageBps - max allowed slippage in basis points
 * @returns {{ passed: boolean, reason?: string }}
 */
export function checkSlippage(estimatedSlippageBps, maxSlippageBps) {
  if (estimatedSlippageBps > maxSlippageBps) {
    const msg = `滑点过高: 预估 ${estimatedSlippageBps}bps > 上限 ${maxSlippageBps}bps`;
    log.warn(msg);
    return { passed: false, reason: msg };
  }

  log.info(`滑点检查通过: ${estimatedSlippageBps}bps <= ${maxSlippageBps}bps`);
  return { passed: true };
}
