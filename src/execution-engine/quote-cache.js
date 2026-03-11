import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CACHE_FILE = join(__dirname, '..', 'data', 'last-real-quote.json');

export function saveLastRealQuote(quote) {
  writeFileSync(CACHE_FILE, JSON.stringify({ savedAt: Date.now(), quote }, null, 2) + '\n');
}

export function loadLastRealQuote() {
  if (!existsSync(CACHE_FILE)) return null;
  try {
    const raw = readFileSync(CACHE_FILE, 'utf-8');
    const data = JSON.parse(raw);
    return data?.quote || null;
  } catch {
    return null;
  }
}
