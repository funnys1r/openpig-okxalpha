/**
 * Execution mode abstraction.
 * Defines the four execution modes and routing logic.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('execution');

export const MODES = Object.freeze({
  OBSERVE:   'observe',    // Log-only, no trade actions
  PAPER:     'paper',      // Simulate trades, record paper positions
  SEMI_AUTO: 'semi-auto',  // Prompt for user confirmation before execution
  AUTO:      'auto',       // Execute automatically (not implemented in MVP)
});

/**
 * Validate and normalize the execution mode.
 * @param {string} mode - raw mode string
 * @returns {string} normalized mode
 */
export function normalizeMode(mode) {
  const normalized = (mode || '').toLowerCase().trim();
  const validModes = Object.values(MODES);

  if (validModes.includes(normalized)) return normalized;

  log.warn(`未知执行模式 "${mode}"，默认使用 paper 模式`);
  return MODES.PAPER;
}

/**
 * Should this mode execute trades (even simulated)?
 */
export function shouldExecute(mode) {
  return mode === MODES.PAPER || mode === MODES.SEMI_AUTO || mode === MODES.AUTO;
}

/**
 * Should this mode require user confirmation?
 */
export function requiresConfirmation(mode) {
  return mode === MODES.SEMI_AUTO;
}

/**
 * Get a Chinese description of the current mode.
 */
export function modeDescriptionCn(mode) {
  const desc = {
    [MODES.OBSERVE]:   '👁 观察模式 — 仅记录信号和决策，不执行任何交易',
    [MODES.PAPER]:     '📝 模拟模式 — 模拟执行交易，记录虚拟持仓和盈亏',
    [MODES.SEMI_AUTO]: '⚡ 半自动模式 — 需要用户确认后执行真实交易',
    [MODES.AUTO]:      '🤖 自动模式 — 自动执行真实交易（需谨慎配置）',
  };
  return desc[mode] || desc[MODES.PAPER];
}
