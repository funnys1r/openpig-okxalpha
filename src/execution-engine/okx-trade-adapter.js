/**
 * OKX trade adapter.
 * Clean interface boundary for real OKX swap execution via onchainos CLI.
 * MVP: quote-only, no actual execution.
 */
import { createLogger } from '../core/logger.js';
import { execJsonWithRetry } from '../core/exec.js';
import { saveLastRealQuote, loadLastRealQuote } from './quote-cache.js';

const DEMO_BASE_USDC = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913';
const EVM_NATIVE = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';

const log = createLogger('okx-adapter');

/**
 * Get a swap quote from OKX DEX aggregator.
 * @param {object} params
 * @param {string} params.fromToken - source token address
 * @param {string} params.toToken - destination token address
 * @param {string} params.amount - amount in minimal units
 * @param {string} params.chain - chain name
 * @returns {object|null} quote data or null on failure
 */
export function getSwapQuote(params) {
  const cmd = [
    'onchainos swap quote',
    `--from ${params.fromToken}`,
    `--to ${params.toToken}`,
    `--amount ${params.amount}`,
    `--chain ${params.chain}`,
  ].join(' ');

  log.info(`获取报价: ${cmd}`);

  try {
    const data = execJsonWithRetry(cmd, { timeout: 15000, retries: 2, backoffMs: 1200 });
    log.info('报价成功获取');
    return data;
  } catch (err) {
    const detail = err?._stderr || err?._stdout || err.message;
    log.error('报价获取失败', detail);
    return null;
  }
}

/**
 * Get current market price for a token.
 * @param {string} tokenAddress
 * @param {string} chain
 * @returns {number|null} price in USD
 */
export function getMarketPrice(tokenAddress, chain) {
  const attempts = [
    `onchainos market price ${tokenAddress} --chain ${chain}`,
  ];

  // Deterministic demo fallback: if the token is our demo token on Base, use real ETH spot as proxy price.
  if (tokenAddress === '0xdemo_token_address' && chain === 'base') {
    attempts.push(`onchainos market price ${EVM_NATIVE} --chain base`);
  }

  for (const cmd of attempts) {
    try {
      const data = execJsonWithRetry(cmd, { timeout: 10000, retries: 1, backoffMs: 1000 });
      const row = Array.isArray(data?.data) ? data.data[0] : data?.data || data;
      const price = parseFloat(row?.price || data?.price || '0');
      if (price) return price;
    } catch (err) {
      const detail = err?._stderr || err?._stdout || err.message;
      log.warn(`价格获取失败 (${tokenAddress} on ${chain})`, detail);
    }
  }

  return null;
}

/**
 * (STUB) Execute a real swap.
 * This function is currently an UNVERIFIED STUB and placeholder.
 * MVP only supports paper/observe modes. Real trading logic (constructing
 * OKX swap + gateway broadcast) must be implemented and tested here.
 */
export function buildDemoQuote(chain = 'base') {
  const real = getSwapQuote({
    fromToken: EVM_NATIVE,
    toToken: DEMO_BASE_USDC,
    amount: '1000000000000000',
    chain,
  });

  if (real?.ok && real?.data?.length) {
    saveLastRealQuote(real);
    return { ...real, _source: 'real-time' };
  }

  const cached = loadLastRealQuote();
  if (cached?.ok && cached?.data?.length) {
    return { ...cached, _source: 'cached-real' };
  }

  return null;
}

export function executeSwap(/* params */) {
  throw new Error(
    '真实交易执行尚未实现 (UNVERIFIED STUB)。当前仅支持 observe、paper 与 semi-auto 提案模式。' +
    '若要启用，请在 okx-trade-adapter.js 中完整实现并测试 onchainos swap + gateway broadcast 流程。'
  );
}
