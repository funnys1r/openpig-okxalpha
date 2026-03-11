import { buildSemiAutoProposal } from '../execution-engine/semi-auto.js';

export function buildOpenClawDecisionPayload({ candidate, narrative, decision, riskResult, modeSettings, position = null, quote = null }) {
  return {
    project: 'openpig-okxalpha',
    compatibleWith: 'openclaw',
    mode: modeSettings?.mode || 'manual',
    allowRealExecution: Boolean(modeSettings?.allowRealExecution),
    candidate,
    narrative,
    risk: riskResult,
    suggestion: {
      suggestedAction: decision.action,
      confidence: decision.confidence,
      reasons: decision.reasons,
      warnings: decision.warnings,
      recommendedAmountMode: decision.recommendedAmountMode,
      signalScore: decision.signalScore,
      narrativeScore: decision.narrativeScore,
    },
    quote,
    position,
    semiAutoProposal: buildSemiAutoProposal(candidate, decision, quote),
  };
}
