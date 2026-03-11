import { execSync } from 'node:child_process';

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

let lastExecAt = 0;

function enforceMinInterval(minIntervalMs) {
  const now = Date.now();
  const wait = minIntervalMs - (now - lastExecAt);
  if (wait > 0) sleep(wait);
  lastExecAt = Date.now();
}

export function execJsonWithRetry(command, options = {}) {
  const {
    timeout = 30000,
    retries = 2,
    backoffMs = 1200,
    minIntervalMs = 1100,
    env = process.env,
  } = options;

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      enforceMinInterval(minIntervalMs);
      const output = execSync(command, {
        encoding: 'utf-8',
        timeout,
        env,
      });
      return JSON.parse(output);
    } catch (err) {
      lastError = err;
      const stderr = String(err?.stderr || '');
      const stdout = String(err?.stdout || '');
      const text = `${err?.message || ''} ${stderr} ${stdout}`.toLowerCase();
      const retryable = text.includes('rate limited') || text.includes('429') || text.includes('timeout') || text.includes('too many requests');
      if (attempt < retries && retryable) {
        sleep(backoffMs * (attempt + 1));
        continue;
      }
      // attach richer diagnostics for caller logs
      err._stdout = stdout;
      err._stderr = stderr;
      throw err;
    }
  }
  throw lastError;
}
