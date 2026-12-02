// Run: node docs/clinical/check-quotes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const errs = [];
for (const f of fs.readdirSync(dir)) {
  if (!/\.(md|json)$/.test(f)) continue;
  const t = fs.readFileSync(path.join(dir, f), 'utf8');
  if (t.includes('\uFFFD')) errs.push(`${f}: contains U+FFFD`);
}
const q = JSON.parse(fs.readFileSync(path.join(dir, 'quotes.json'), 'utf8').replace(/^\uFEFF/, ''));
const req = ['id', 'source_id', 'url', 'locator', 'derivation', 'accessed', 'verified', 'verifier_note'];
const ids = new Set();
for (const r of q) {
  for (const k of req) if (r[k] === undefined || r[k] === null || r[k] === '') errs.push(`${r.id}: missing ${k}`);
  if (ids.has(r.id)) errs.push(`${r.id}: duplicate id`);
  ids.add(r.id);
  if (r.verified === true && (typeof r.quote !== 'string' || !r.quote)) errs.push(`${r.id}: verified without quote`);
  if (r.verified === true && !/^\d{4}-\d{2}-\d{2}$/.test(r.accessed ?? '')) errs.push(`${r.id}: verified without accessed date`);
  if (r.parent_id && !ids.has(r.parent_id) && !q.some((x) => x.id === r.parent_id)) errs.push(`${r.id}: bad parent_id`);
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`ok: ${q.length} quotes, ${q.filter((r) => r.verified).length} verified`);