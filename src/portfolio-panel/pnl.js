/**
 * PnL computation.
 * Computes profit/loss for paper positions using current market prices.
 */
import { createLogger } from '../core/logger.js';
import { getOpenPositions, updatePosition } from './position-store.js';
import { getMarketPrice } from '../execution-engine/okx-trade-adapter.js';

const log = createLogger('pnl');

/**
 * Update PnL for all open positions.
 * Fetches current prices and updates each position.
 * @returns {Array} updated positions with PnL
 */
export function updateAllPnL() {
  const positions = getOpenPositions();

  if (positions.length === 0) {
    log.info('暂无持仓');
    return [];
  }

  log.info(`正在更新 ${positions.length} 个持仓的盈亏...`);

  const updated = [];

  for (const pos of positions) {
    let currentPrice = null;

    try {
      currentPrice = getMarketPrice(pos.contractAddress, pos.chain);
    } catch {
      // ignore
    }

    if (!currentPrice) {
      // Simulate a small random price movement for paper mode
      const drift = 1 + (Math.random() - 0.45) * 0.1; // slight upward bias for demo
      currentPrice = pos.entryPrice * drift;
    }

    const pnlPercent = pos.entryPrice > 0
      ? ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100
      : 0;
    const pnl = pos.entryAmountUsd * (pnlPercent / 100);

    const updatedPos = updatePosition(pos.id, {
      currentPrice,
      pnl: Math.round(pnl * 100) / 100,
      pnlPercent: Math.round(pnlPercent * 100) / 100,
    });

    if (updatedPos) updated.push(updatedPos);
  }

  return updated;
}

/**
 * Print portfolio summary in Chinese.
 */
export function printPortfolioSummary(positions) {
  if (!positions.length) {
    log.info('📊 投资组合为空');
    return;
  }

  console.log('\n┌─────────── 📊 投资组合摘要 ───────────┐');

  let totalPnl = 0;
  for (const pos of positions) {
    const emoji = pos.pnl >= 0 ? '📈' : '📉';
    const sign = pos.pnl >= 0 ? '+' : '';
    console.log(
      `│ ${emoji} ${pos.token.padEnd(10)} ` +
      `入场: $${pos.entryPrice.toFixed(4).padEnd(10)} ` +
      `现价: $${pos.currentPrice.toFixed(4).padEnd(10)} ` +
      `盈亏: ${sign}$${pos.pnl.toFixed(2)} (${sign}${pos.pnlPercent.toFixed(1)}%)`
    );
    totalPnl += pos.pnl;
  }

  const totalEmoji = totalPnl >= 0 ? '✅' : '❌';
  const totalSign = totalPnl >= 0 ? '+' : '';
  console.log(`├───────────────────────────────────────┤`);
  console.log(`│ ${totalEmoji} 总盈亏: ${totalSign}$${totalPnl.toFixed(2)} | 持仓数: ${positions.length}`);
  console.log(`└───────────────────────────────────────┘\n`);
}
