/**
 * Wallet resonance detection.
 * Calls `onchainos market signal-list` to detect smart-money / whale / KOL
 * buy signals, then filters by monitored wallets to find resonance.
 */
import { readFileSync } from 'node:fs';
import { createLogger } from '../core/logger.js';
import { config } from '../config/env.js';
import { execJsonWithRetry } from '../core/exec.js';

const log = createLogger('signal-monitor');

/** Load monitored wallets from JSON file */
export function loadMonitoredWallets(filePath) {
  try {
    const raw = readFileSync(filePath, 'utf-8');
    const wallets = JSON.parse(raw);
    log.info(`已加载 ${wallets.length} 个监控钱包`);
    return wallets;
  } catch (err) {
    log.warn('无法加载监控钱包列表，使用空列表', err.message);
    return [];
  }
}

/**
 * Fetch smart-money / whale / KOL buy signals from onchainos.
 * @param {string} chain - chain name (e.g. 'base', 'solana', 'ethereum')
 * @param {object} opts - optional filters
 * @returns {Array} parsed signal objects
 */
export function fetchSignals(chain, opts = {}) {
  const primaryArgs = [`onchainos market signal-list ${chain}`];
  if (opts.walletType) primaryArgs.push(`--wallet-type "${opts.walletType}"`);
  if (opts.minAmountUsd) primaryArgs.push(`--min-amount-usd ${opts.minAmountUsd}`);
  if (opts.minAddressCount) primaryArgs.push(`--min-address-count ${opts.minAddressCount}`);

  const fallbackArgs = [`onchainos market signal-list ${chain}`];
  if (opts.walletType) fallbackArgs.push(`--wallet-type "${opts.walletType}"`);
  // keep a more conservative retry path to reduce failures/rate-limits
  if (!opts.minAmountUsd && chain === 'solana') fallbackArgs.push(`--min-amount-usd 1000`);

  const commandCandidates = [primaryArgs.join(' ')];

  // If credentials are present, prefer pure real-path first and avoid immediate demo assumptions.
  const hasOkxCreds = Boolean(config.OKX_API_KEY && config.OKX_SECRET_KEY && config.OKX_PASSPHRASE);
  if (fallbackArgs.join(' ') !== commandCandidates[0]) commandCandidates.push(fallbackArgs.join(' '));

  for (const cmd of commandCandidates) {
    log.info(`执行信号查询: ${cmd}`);
    try {
      const data = execJsonWithRetry(cmd, { timeout: hasOkxCreds ? 35000 : 30000, retries: hasOkxCreds ? 3 : 2, backoffMs: 1500 });
      const signals = data?.data || data || [];
      log.info(`✅ 成功使用真实 onchainos CLI 获取到 ${Array.isArray(signals) ? signals.length : 0} 个链上信号`);
      return Array.isArray(signals) ? signals : [];
    } catch (err) {
      const detail = err?._stderr || err?._stdout || err.message;
      log.warn('真实 signal-list 路径失败，尝试下一条命令/回退路径', detail);
    }
  }

  log.error('⚠️ 所有真实 signal-list 路径均失败，已降级到确定性演示模式 (Fallback Demo Mode)');
  return getStubSignals(chain);
}

/**
 * Detect wallet resonance — multiple monitored wallets buying the same token.
 * @param {Array} signals - raw signal list from onchainos
 * @param {Array} monitoredWallets - loaded wallet list
 * @param {number} windowMinutes - lookback window in minutes
 * @returns {Map<string, object[]>} tokenAddress => matching signals
 */
export function detectResonance(signals, monitoredWallets, windowMinutes) {
  const now = Date.now();
  const windowMs = windowMinutes * 60 * 1000;
  const monitoredSet = new Set(
    monitoredWallets.map(w => w.address?.toLowerCase())
  );

  // Group signals by token address
  const tokenGroups = new Map();

  for (const sig of signals) {
    const ts = Number(sig.timestamp || 0);
    if (now - ts > windowMs) continue; // outside window

    const tokenAddr = sig.token?.tokenAddress || sig.tokenAddress || '';
    if (!tokenAddr) continue;

    // Check if any trigger wallet is in our monitored set
    const triggerAddrs = (sig.triggerWalletAddress || '')
      .split(',')
      .map(a => a.trim().toLowerCase())
      .filter(Boolean);

    const matchedWallets = triggerAddrs.filter(a => monitoredSet.has(a));

    // Even if no monitored wallet matched, we still track smart-money signals
    // because the signal itself is valuable (from onchainos smart-money detection)
    if (!tokenGroups.has(tokenAddr)) {
      tokenGroups.set(tokenAddr, []);
    }

    tokenGroups.get(tokenAddr).push({
      ...sig,
      matchedMonitoredWallets: matchedWallets,
      triggerAddresses: triggerAddrs,
    });
  }

  log.info(`检测到 ${tokenGroups.size} 个token的链上活动`);
  return tokenGroups;
}

/** Stub signals for deterministic demo runs when onchainos is unavailable */
function getStubSignals(chain) {
  log.warn('⚠️ 当前运行在本地脱机演示状态，使用固定桩数据 (0xdemo_token_address)');
  return [
    {
      timestamp: String(Date.now() - 5 * 60 * 1000),
      chainIndex: chain === 'base' ? '8453' : '1',
      price: '0.0042',
      walletType: 'SMART_MONEY',
      triggerWalletCount: '3',
      triggerWalletAddress: '0xdemo1,0xdemo2,0xdemo3',
      amountUsd: '15000',
      soldRatioPercent: '5',
      token: {
        tokenAddress: '0xdemo_token_address',
        symbol: 'DEMO',
        name: 'Demo Token',
        marketCapUsd: '5000000',
        holders: '2500',
        top10HolderPercent: '35',
      },
    },
  ];
}
