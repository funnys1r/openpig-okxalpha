/**
 * Position store.
 * JSON-file-based persistence for paper and real positions.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLogger } from '../core/logger.js';

const log = createLogger('position-store');
const __dirname = dirname(fileURLToPath(import.meta.url));
const STATE_PATH = join(__dirname, '..', 'data', 'state.json');

let state = null;

/** Initialize or load state from disk */
function ensureState() {
  if (state) return state;

  try {
    if (existsSync(STATE_PATH)) {
      const raw = readFileSync(STATE_PATH, 'utf-8');
      state = JSON.parse(raw);
      log.info(`已加载状态: ${state.positions?.length || 0} 个持仓`);
    } else {
      state = { positions: [], lastRun: null };
      save();
      log.info('初始化空状态文件');
    }
  } catch (err) {
    log.error('状态文件加载失败，使用空状态', err.message);
    state = { positions: [], lastRun: null };
  }

  return state;
}

/** Save state to disk */
function save() {
  try {
    writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    log.error('状态文件写入失败', err.message);
  }
}

/** Add a new position */
export function addPosition(position) {
  ensureState();
  state.positions.push(position);
  state.lastRun = new Date().toISOString();
  save();
  log.info(`新增持仓: ${position.token} (${position.id})`);
}

/** Get all open positions */
export function getOpenPositions() {
  ensureState();
  return state.positions.filter(p => p.status === 'open');
}

/** Get all positions */
export function getAllPositions() {
  ensureState();
  return state.positions || [];
}

/** Update a position by ID */
export function updatePosition(id, updates) {
  ensureState();
  const idx = state.positions.findIndex(p => p.id === id);
  if (idx === -1) {
    log.warn(`持仓不存在: ${id}`);
    return null;
  }
  Object.assign(state.positions[idx], updates);
  save();
  return state.positions[idx];
}

/** Close a position */
export function closePosition(id, exitPrice) {
  return updatePosition(id, {
    status: 'closed',
    currentPrice: exitPrice,
    pnl: 0, // Will be recalculated by PnL module
  });
}

/** Update last run timestamp */
export function updateLastRun() {
  ensureState();
  state.lastRun = new Date().toISOString();
  save();
}
