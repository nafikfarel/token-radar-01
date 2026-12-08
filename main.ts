import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-board.ts';
import { rankProtocols } from './lib/model.ts';
import type { Snapshot } from './lib/model.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const preview = args[2] === '--preview';
if (args.length && (args.length < 2 || args.length > 3 || (args.length === 3 && !preview))) {
  throw new Error('Usage: node main.ts [snapshot.json output-directory [--preview]]');
}
const [input = '/input/snapshot.json', output = '/output'] = args;
const snapshot: Snapshot = JSON.parse(readFileSync(input, 'utf8'));
const rows = rankProtocols(snapshot);
const board = { as_of: snapshot.as_of, floor_usd: snapshot.floor_usd, source: snapshot.source, rows };
mkdirSync(output, { recursive: true });
cpSync(join(root, 'dashboard'), join(output, 'dashboard'), { recursive: true });
writeFileSync(join(output, 'board.json'), JSON.stringify(board, null, 2) + '\n');
const payload = JSON.stringify(board).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
writeFileSync(join(output, 'data.js'), 'window.RADAR = ' + payload + ';\n');
if (!preview) {
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, { text_max_bytes: 65536 }));
}
