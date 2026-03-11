import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'data', 'last-openclaw-payload.json');

export function saveOpenClawPayload(payload) {
  writeFileSync(OUT, JSON.stringify(payload, null, 2) + '\n');
  return OUT;
}
