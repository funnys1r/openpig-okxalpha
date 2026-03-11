/**
 * Decision engine — final arbiter.
 * Combines signal score + narrative score + risk signals to produce
 * a BUY / SMALL_BUY / WATCH / SKIP decision with Chinese explanations.
 */
import { createDecision } from '../core/types.js';
import { createLogger } from '../core/logger.js';
import { scoreSignal } from './score-signal.js';
import { scoreNarrative } from './score-narrative.js';

const log = createLogger('decision');

/**
 * Produce a trading decision.
 * @param {object} candidate - CandidateSignal
 * @param {object} narrative - NarrativeContext
 * @param {object} riskResult - { passed, reasons[] } from risk manager
 * @param {object} config - runtime config
 * @returns {object} Decision
 */
export function decideAction(candidate, narrative, riskResult, config) {
  const sigScore = scoreSignal(candidate, config);
  const narScore = scoreNarrative(narrative);

  // Combined score (weighted: signal 60%, narrative 40%)
  const combined = Math.round(sigScore * 0.6 + narScore * 0.4);

  const reasons = [];
  const warnings = [];

  // --- Build reasons ---
  if (sigScore >= 70) reasons.push('链上共振信号强劲，多个聪明钱包买入');
  else if (sigScore >= 50) reasons.push('链上有一定的买入共振信号');
  else if (sigScore >= 30) reasons.push('链上信号偏弱，买入共振不足');
  else reasons.push('链上信号非常弱，缺乏有效共振');

  if (narScore >= 70) reasons.push('新闻与社交叙事支撑强');
  else if (narScore >= 50) reasons.push('叙事有一定支撑，但不够强烈');
  else if (narScore >= 30) reasons.push('叙事支撑偏弱');
  else reasons.push('缺乏叙事支撑');

  // --- Build warnings ---
  if (narrative.heatLevel > config.OVERHEAT_THRESHOLD) {
    warnings.push('⚠️ 社交舆情已过热，存在FOMO风险');
  }
  if (narrative.cautionSignals?.length) {
    for (const c of narrative.cautionSignals) warnings.push(c);
  }
  if (!riskResult.passed) {
    for (const r of riskResult.reasons) warnings.push(`🛑 ${r}`);
  }

  // --- Determine action ---
  let action = 'SKIP';
  let amountMode = 'none';

  if (!riskResult.passed) {
    action = 'SKIP';
    reasons.push('风控检查未通过，不建议买入');
  } else if (combined >= 70 && narrative.heatLevel <= config.OVERHEAT_THRESHOLD) {
    action = 'BUY';
    amountMode = 'normal';
    reasons.push('链上与叙事信号同步看好，建议正常仓位买入');
  } else if (combined >= 55 || (sigScore >= 60 && narScore >= 40)) {
    if (narrative.heatLevel > config.OVERHEAT_THRESHOLD) {
      action = 'SMALL_BUY';
      amountMode = 'small';
      reasons.push('链上共振强，但舆情已过热，建议小仓位试单');
    } else {
      action = 'SMALL_BUY';
      amountMode = 'small';
      reasons.push('信号综合偏正面，建议小仓位试探');
    }
  } else if (combined >= 40) {
    action = 'WATCH';
    reasons.push('信号不足以立即行动，建议继续观察');
  } else {
    action = 'SKIP';
    reasons.push('综合信号不足，暂不建议参与');
  }

  const decision = createDecision({
    action,
    confidence: combined,
    reasons,
    warnings,
    recommendedAmountMode: amountMode,
    signalScore: sigScore,
    narrativeScore: narScore,
  });

  // Log decision in Chinese
  const emoji = { BUY: '🟢', SMALL_BUY: '🟡', WATCH: '👀', SKIP: '⛔' }[action];
  log.decision(
    `${emoji} ${candidate.token} → ${action} (信心=${combined}%)\n` +
    `   信号得分: ${sigScore} | 叙事得分: ${narScore}\n` +
    `   理由: ${reasons.join('；')}\n` +
    (warnings.length ? `   警告: ${warnings.join('；')}` : '')
  );

  return decision;
}
