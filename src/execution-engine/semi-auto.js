import { createLogger } from '../core/logger.js';

const log = createLogger('semi-auto');

export function buildSemiAutoProposal(candidate, decision, quote = null) {
  return {
    type: 'semi-auto-proposal',
    token: candidate.token,
    contractAddress: candidate.contractAddress,
    chain: candidate.chain,
    action: decision.action,
    confidence: decision.confidence,
    recommendedAmountMode: decision.recommendedAmountMode,
    reasons: decision.reasons,
    warnings: decision.warnings,
    quote,
    requiresConfirmation: true,
    confirmHintCn: '半自动模式：请确认后再执行真实交易。',
  };
}

export function printSemiAutoProposal(proposal) {
  log.info('⚡ 半自动模式提案已生成');
  console.log('\n┌─────────── ⚡ 半自动交易提案 ───────────┐');
  console.log(`│ 代币: ${proposal.token}`);
  console.log(`│ 动作: ${proposal.action}`);
  console.log(`│ 信心: ${proposal.confidence}%`);
  console.log(`│ 金额模式: ${proposal.recommendedAmountMode}`);
  if (proposal.quote?.data?.[0]?.toTokenAmount) {
    const src = proposal.quote?._source || 'unknown';
    console.log(`│ 参考报价: toTokenAmount=${proposal.quote.data[0].toTokenAmount} (${src})`);
  }
  console.log(`│ 说明: ${proposal.confirmHintCn}`);
  console.log('└───────────────────────────────────────┘\n');
}
