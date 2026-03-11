import 'dotenv/config';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { DEFAULTS } from './defaults.js';

// Ensure ~/.local/bin is in PATH for onchainos CLI
const localBin = join(homedir(), '.local', 'bin');
if (!process.env.PATH?.includes(localBin)) {
  process.env.PATH = `${localBin}:${process.env.PATH}`;
}

/** Read env var with fallback to defaults */
function get(key) {
  return process.env[key] ?? DEFAULTS[key] ?? '';
}

export const config = Object.freeze({
  // 6551 API tokens
  OPENNEWS_TOKEN:       get('OPENNEWS_TOKEN'),
  OPENTWITTER_TOKEN:    get('OPENTWITTER_TOKEN'),

  // OKX OnchainOS
  OKX_API_KEY:          get('OKX_API_KEY'),
  OKX_SECRET_KEY:       get('OKX_SECRET_KEY'),
  OKX_PASSPHRASE:       get('OKX_PASSPHRASE'),

  // Trading
  TRADE_MODE:           get('TRADE_MODE'),
  DEFAULT_CHAIN:        get('DEFAULT_CHAIN'),
  MAX_SLIPPAGE_BPS:     Number(get('MAX_SLIPPAGE_BPS')),
  MAX_BUDGET_PER_TRADE: Number(get('MAX_BUDGET_PER_TRADE')),

  // Signal
  MIN_RESONANCE_COUNT:  Number(get('MIN_RESONANCE_COUNT')),
  SIGNAL_WINDOW_MINUTES: Number(get('SIGNAL_WINDOW_MINUTES')),

  // Thresholds
  OVERHEAT_THRESHOLD:   Number(get('OVERHEAT_THRESHOLD')),
  MIN_SIGNAL_SCORE:     Number(get('MIN_SIGNAL_SCORE')),
});
