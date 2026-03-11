export const CHAIN_ALIASES = Object.freeze({
  '1': 'ethereum',
  '501': 'solana',
  '8453': 'base',
  '56': 'bsc',
  '42161': 'arbitrum',
  '137': 'polygon',
  ethereum: 'ethereum',
  solana: 'solana',
  base: 'base',
  bsc: 'bsc',
  arbitrum: 'arbitrum',
  polygon: 'polygon',
});

export function normalizeChain(input) {
  const key = String(input || '').toLowerCase().trim();
  return CHAIN_ALIASES[key] || key || 'base';
}

export function toChainMeta(input) {
  const normalized = normalizeChain(input);
  const ids = {
    ethereum: '1',
    solana: '501',
    base: '8453',
    bsc: '56',
    arbitrum: '42161',
    polygon: '137',
  };
  return { key: normalized, chainIndex: ids[normalized] || '' };
}
