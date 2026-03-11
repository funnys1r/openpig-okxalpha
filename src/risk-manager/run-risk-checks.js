/**
 * Risk check aggregator.
 * Runs all individual risk checks and combines results.
 */
import { checkSlippage } from './slippage-check.js';
import { checkBudget } from './budget-check.js';
import { checkOverheat } from './overheat-check.js';

/**
 * Run all risk checks and return combined result.
 * @param {object} candidate - CandidateSignal
 * @param {object} narrative - NarrativeContext
 * @param {object} config - runtime config
 * @returns {{ passed: boolean, reasons: string[] }}
 */
export function runRiskChecks(candidate, narrative, config) {
  const reasons = [];

  // Budget check (use a heuristic trade amount for paper mode)
  const tradeAmount = candidate.totalAmountUsd > 0
    ? Math.min(candidate.totalAmountUsd * 0.1, config.MAX_BUDGET_PER_TRADE)
    : config.MAX_BUDGET_PER_TRADE;

  const budgetResult = checkBudget(tradeAmount, config.MAX_BUDGET_PER_TRADE);
  if (!budgetResult.passed) reasons.push(budgetResult.reason);

  // Slippage check (stub — real slippage comes from swap quote)
  const slippageResult = checkSlippage(100, config.MAX_SLIPPAGE_BPS);
  if (!slippageResult.passed) reasons.push(slippageResult.reason);

  // Overheat check
  const heatResult = checkOverheat(narrative, candidate, config);
  if (!heatResult.passed) reasons.push(heatResult.reason);

  return {
    passed: reasons.length === 0,
    reasons,
  };
}
