import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODE_FILE = join(__dirname, '..', 'data', 'mode.json');

const DEFAULT_MODE_SETTINGS = Object.freeze({
  mode: 'manual', // manual | semi-auto | auto
  allowRealExecution: false,
  updatedAt: 0,
});

export function getModeSettings() {
  try {
    if (!existsSync(MODE_FILE)) return { ...DEFAULT_MODE_SETTINGS };
    const raw = readFileSync(MODE_FILE, 'utf-8');
    const data = JSON.parse(raw);
    const mode = ['manual', 'semi-auto', 'auto'].includes(data.mode) ? data.mode : 'manual';
    return {
      mode,
      allowRealExecution: Boolean(data.allowRealExecution),
      updatedAt: Number(data.updatedAt || 0),
    };
  } catch {
    return { ...DEFAULT_MODE_SETTINGS };
  }
}

export function setModeSettings(next) {
  const normalized = {
    mode: ['manual', 'semi-auto', 'auto'].includes(next?.mode) ? next.mode : 'manual',
    allowRealExecution: Boolean(next?.allowRealExecution),
    updatedAt: Date.now(),
  };
  writeFileSync(MODE_FILE, JSON.stringify(normalized, null, 2) + '\n');
  return normalized;
}
