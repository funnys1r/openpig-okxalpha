export const DEFAULTS = Object.freeze({
  TRADE_MODE:            'paper',
  DEFAULT_CHAIN:         'base',
  MAX_SLIPPAGE_BPS:      '300',      // 3%
  MAX_BUDGET_PER_TRADE:  '100',      // $100 USD
  MIN_RESONANCE_COUNT:   '2',        // min 2 wallets buying same token
  SIGNAL_WINDOW_MINUTES: '60',       // 60 minutes lookback
  OVERHEAT_THRESHOLD:    '80',       // narrative heat > 80 = overheat
  MIN_SIGNAL_SCORE:      '30',       // min signal score to consider
});
