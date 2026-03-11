import { execSync } from 'node:child_process';
import { createLogger } from './logger.js';

const log = createLogger('runtime');

export function verifyOnchainosCli() {
  try {
    const which = execSync('which onchainos', { encoding: 'utf-8', timeout: 5000 }).trim();
    const help = execSync('onchainos --help', { encoding: 'utf-8', timeout: 5000 });
    log.info(`onchainos CLI 可用: ${which}`);
    return { available: true, path: which, helpOk: help.includes('onchainOS CLI') };
  } catch (err) {
    log.warn('onchainos CLI 不可用，真实 OKX 调用将回退/不可执行', err.message);
    return { available: false, path: '', helpOk: false, error: err.message };
  }
}
