/**
 * Score narrative / sentiment context.
 * Independent scoring module for the decision engine.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('score-narrative');

/**
 * Score narrative context strength (0-100).
 * @param {object} narrative - NarrativeContext object
 * @returns {number} score 0-100
 */
export function scoreNarrative(narrative) {
  let score = 0;

  // 1. News AI score contribution (max 25)
  score += Math.min(narrative.avgAiScore * 0.25, 25);

  // 2. News coverage breadth (max 15)
  score += Math.min(narrative.newsCoverage * 3, 15);

  // 3. Twitter engagement (max 20)
  score += Math.min(narrative.tweetCount * 2, 10);
  if (narrative.heatLevel > 30) score += Math.min((narrative.heatLevel - 30) * 0.2, 10);

  // 4. Sentiment bonus (max 20)
  if (narrative.sentiment === 'positive') score += 20;
  else if (narrative.sentiment === 'neutral') score += 10;
  // negative = no bonus

  // 5. Positive signals count (max 10)
  score += Math.min((narrative.positiveSignals?.length || 0) * 3, 10);

  // 6. Penalty for caution signals (-5 each, min -10)
  const cautionPenalty = Math.min((narrative.cautionSignals?.length || 0) * 5, 10);
  score -= cautionPenalty;

  // 7. Tag quality bonus (max 10)
  const valuableTags = ['AI', 'DeFi', 'Infra', 'RWA', 'L2'];
  const tagBonus = (narrative.narrativeTags || [])
    .filter(t => valuableTags.includes(t)).length;
  score += Math.min(tagBonus * 3, 10);

  const finalScore = Math.max(0, Math.min(Math.round(score), 100));
  log.info(`${narrative.token} 叙事得分: ${finalScore}`);
  return finalScore;
}
