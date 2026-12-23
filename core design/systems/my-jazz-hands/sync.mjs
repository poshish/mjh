#!/usr/bin/env node
// This folder is the one source of the look. The app keeps a copy, so the site never depends on this folder.
//   node "core design/systems/my-jazz-hands/sync.mjs"            copy into app/system
//   node "core design/systems/my-jazz-hands/sync.mjs" --check    say whether the copy is current; changes nothing
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = fileURLToPath(new URL('./', import.meta.url)), APP = fileURLToPath(new URL('../../../app/system/', import.meta.url));
export function sync({ from = HERE, to = APP, check = false } = {}) {
  const files = [...readdirSync(from).filter((f) => f.endsWith('.css')), ...readdirSync(join(from, 'fonts')).filter((f) => /\.(woff2|txt|json)$/.test(f)).map((f) => 'fonts/' + f)];
  const stale = files.filter((f) => !existsSync(join(to, f)) || !readFileSync(join(to, f)).equals(readFileSync(join(from, f))));
  if (!check && stale.length) { mkdirSync(join(to, 'fonts'), { recursive: true }); for (const f of stale) writeFileSync(join(to, f), readFileSync(join(from, f))); }
  return stale;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes('--check'), s = sync({ check }); console.log(s.length ? `${check ? 'Out of date' : 'Updated'}: ${s.join(', ')}` : 'The app has the current design.'); if (check && s.length) process.exitCode = 1;
}
