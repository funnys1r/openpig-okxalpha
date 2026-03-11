/**
 * openpig-okxalpha — Main Entry Point
 *
 * OpenClaw-native narrative-aware auto trading agent.
 * Combines OKX OnchainOS + 6551 opennews/opentwitter + AI decision engine.
 */
import { config } from './config/env.js';
import { createLogger } from './core/logger.js';
import { verifyOnchainosCli } from './core/runtime-checks.js';
import { normalizeMode, shouldExecute, modeDescriptionCn } from './execution-engine/modes.js';
import { getModeSettings } from './openclaw/mode-control.js';
import { buildOpenClawDecisionPayload } from './openclaw/adapter.js';
import { saveOpenClawPayload } from './openclaw/payload-store.js';
import { loadMonitoredWallets, fetchSignals, detectResonance } from './signal-monitor/wallet-resonance.js';
import { buildCandidates } from './signal-monitor/candidate-builder.js';
import { fetchNarrative } from './narrative-fetcher/narrative-summary.js';
import { decideAction } from './decision-engine/decide-action.js';
import { runRiskChecks } from './risk-manager/run-risk-checks.js';
import { executePaperTrade } from './execution-engine/paper-executor.js';
import { buildSemiAutoProposal, printSemiAutoProposal } from './execution-engine/semi-auto.js';
import { buildDemoQuote } from './execution-engine/okx-trade-adapter.js';
import { updateAllPnL, printPortfolioSummary } from './portfolio-panel/pnl.js';
import { updateLastRun } from './portfolio-panel/position-store.js';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const log = createLogger('main');

// ─── Banner ───
function printBanner() {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║         🐷 openpig-okxalpha — 叙事感知自动交易        ║
║    OpenClaw + OKX OnchainOS + 6551 News/Twitter       ║
╚═══════════════════════════════════════════════════════╝
  `);
}

// ─── Main Loop ───
async function main() {
  printBanner();

  // 1. Load config
  const modeSettings = getModeSettings();
  const mode = normalizeMode(modeSettings.mode || config.TRADE_MODE);
  const runtime = verifyOnchainosCli();
  log.info('当前配置:');
  log.info(`  模式: ${modeDescriptionCn(mode)}`);
  log.info(`  默认链: ${config.DEFAULT_CHAIN}`);
  log.info(`  最大滑点: ${config.MAX_SLIPPAGE_BPS} bps`);
  log.info(`  单笔预算: $${config.MAX_BUDGET_PER_TRADE}`);
  log.info(`  最小共振数: ${config.MIN_RESONANCE_COUNT}`);
  log.info(`  信号窗口: ${config.SIGNAL_WINDOW_MINUTES} 分钟`);
  log.info(`  onchainos CLI: ${runtime.available ? '可用' : '不可用（将使用回退/桩数据）'}`);
  log.info(`  OpenClaw模式: ${modeSettings.mode} | allowRealExecution=${modeSettings.allowRealExecution}`);
  log.info(`  OKX凭证状态: apiKey=${config.OKX_API_KEY ? 'Y' : 'N'} secret=${config.OKX_SECRET_KEY ? 'Y' : 'N'} passphrase=${config.OKX_PASSPHRASE ? 'Y' : 'N'}`);
  console.log('');

  // 2. Load monitored wallets
  const walletsPath = join(__dirname, 'data', 'monitored-wallets.json');
  const monitoredWallets = loadMonitoredWallets(walletsPath);

  // 3. Fetch smart-money signals
  log.info(`🔍 正在扫描 ${config.DEFAULT_CHAIN} 链上的聪明钱信号...`);
  const signals = fetchSignals(config.DEFAULT_CHAIN, {
    walletType: '1,2,3', // smart money + KOL + whale
    minAmountUsd: config.DEFAULT_CHAIN === 'solana' ? 1000 : undefined,
  });

  // 4. Detect resonance
  const tokenGroups = detectResonance(signals, monitoredWallets, config.SIGNAL_WINDOW_MINUTES);

  // 5. Build candidates
  const candidates = buildCandidates(tokenGroups, config.MIN_RESONANCE_COUNT);

  if (candidates.length === 0) {
    log.info('本轮未发现符合条件的候选代币');
    log.info('提示: 可尝试调低 MIN_RESONANCE_COUNT 或扩大 SIGNAL_WINDOW_MINUTES');
  }

  // 6. For each candidate: fetch narrative → score → decide → risk check → execute
  const tokens = {
    opennewsToken: config.OPENNEWS_TOKEN,
    twitterToken: config.OPENTWITTER_TOKEN,
  };

  const results = [];
  const openclawPayloads = [];

  for (const candidate of candidates) {
    log.info(`\n━━━ 分析候选: ${candidate.token} (${candidate.contractAddress.slice(0, 10)}...) ━━━`);

    // Fetch narrative context
    const narrative = await fetchNarrative(candidate.token, tokens);

    // Run risk checks
    const riskResult = runRiskChecks(candidate, narrative, config);

    // Make decision
    const decision = decideAction(candidate, narrative, riskResult, config);

    const quote = buildDemoQuote(candidate.chain);

    // Execute based on mode (OpenClaw-controlled)
    if (mode === 'paper' && shouldExecute(mode) && (decision.action === 'BUY' || decision.action === 'SMALL_BUY')) {
      const position = executePaperTrade(candidate, decision, config);
      results.push({ candidate, decision, position, quote });
    } else if (mode === 'semi-auto') {
      const proposal = buildSemiAutoProposal(candidate, decision, quote);
      printSemiAutoProposal(proposal);
      results.push({ candidate, decision, position: null, proposal, quote });
    } else {
      // manual/auto in this stage are suggestion-first, OpenClaw decides next orchestration step
      results.push({ candidate, decision, position: null, quote });
    }

    openclawPayloads.push(buildOpenClawDecisionPayload({
      candidate,
      narrative,
      decision,
      riskResult,
      modeSettings,
      quote,
      position: results[results.length - 1]?.position || null,
    }));
  }

  // 7. Update portfolio PnL
  console.log('\n');
  log.info('📊 更新持仓盈亏...');
  const updatedPositions = updateAllPnL();
  printPortfolioSummary(updatedPositions);

  // 8. Save OpenClaw-compatible payload output
  const payloadPath = saveOpenClawPayload({
    project: 'openpig-okxalpha',
    generatedAt: Date.now(),
    mode: modeSettings.mode,
    items: openclawPayloads,
  });
  log.info(`OpenClaw兼容输出已写入: ${payloadPath}`);

  // 9. Update last run
  updateLastRun();

  // 10. Print summary
  printRunSummary(results, mode);
}

function printRunSummary(results, mode) {
  console.log('\n┌─────────── 🏁 本轮运行摘要 ───────────┐');
  console.log(`│ 模式: ${mode}`);
  console.log(`│ 候选数: ${results.length}`);

  const actions = { BUY: 0, SMALL_BUY: 0, WATCH: 0, SKIP: 0 };
  for (const r of results) {
    actions[r.decision.action] = (actions[r.decision.action] || 0) + 1;
  }

  console.log(`│ 决策: 🟢买入=${actions.BUY} 🟡小仓=${actions.SMALL_BUY} 👀观察=${actions.WATCH} ⛔跳过=${actions.SKIP}`);

  for (const r of results) {
    const emoji = { BUY: '🟢', SMALL_BUY: '🟡', WATCH: '👀', SKIP: '⛔' }[r.decision.action];
    console.log(`│ ${emoji} ${r.candidate.token.padEnd(10)} → ${r.decision.action.padEnd(10)} 信心=${r.decision.confidence}%`);
    if (r.decision.reasons[0]) {
      console.log(`│    ${r.decision.reasons[0]}`);
    }
  }

  console.log(`└───────────────────────────────────────┘\n`);
}

// ─── Run ───
main().catch(err => {
  log.error('运行出错', err);
  process.exit(1);
});
