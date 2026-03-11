/**
 * Overheat / anti-FOMO check.
 * Flags tokens where social sentiment is too hot or too many signals in a short window.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('risk:overheat');

/**
 * Check for overheat / FOMO conditions.
 * @param {object} narrative - NarrativeContext
 * @param {object} candidate - CandidateSignal
 * @param {object} config - runtime config
 * @returns {{ passed: boolean, reason?: string }}
 */
export function checkOverheat(narrative, candidate, config) {
  const reasons = [];

  // Heat level check
  if (narrative.heatLevel > config.OVERHEAT_THRESHOLD) {
    reasons.push(
      `舆情热度 ${narrative.heatLevel} 超过阈值 ${config.OVERHEAT_THRESHOLD}，存在FOMO风险`
    );
  }

  // Signal concentration check — too many signals in very short time
  const timespanMs = (candidate.lastSeenTs || 0) - (candidate.firstSeenTs || 0);
  const timespanMinutes = timespanMs / (1000 * 60);
  if (candidate.observedBuyCount >= 5 && timespanMinutes < 10) {
    reasons.push(
      `短时间内 ${candidate.observedBuyCount} 个买入信号（${Math.round(timespanMinutes)}分钟），可能是协同操作`
    );
  }

  // Top holder concentration check
  // (This would be enriched with token details from okx-dex-token in production)

  if (reasons.length > 0) {
    const msg = reasons.join('；');
    log.warn(`过热检查警告: ${msg}`);
    // Overheat is a warning but doesn't necessarily block — decision engine decides
    return { passed: true, warning: true, reason: msg };
  }

  log.info('过热检查通过');
  return { passed: true, warning: false };
}


