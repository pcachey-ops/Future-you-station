// Locks a briefing for the station. Usage:
//   FY_BRIEF_KEY=<key> node tools/lock-briefing.mjs /path/to/briefing.json
// Writes briefing.enc.json (AES-256-GCM). The plain briefing and the key must never be committed.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';
const key = process.env.FY_BRIEF_KEY;
if (!key) { console.error('Set FY_BRIEF_KEY'); process.exit(1); }
const b = s => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const plain = readFileSync(process.argv[2]);
JSON.parse(plain); // must be valid JSON
const k = await c.subtle.importKey('raw', b(key), 'AES-GCM', false, ['encrypt']);
const iv = c.getRandomValues(new Uint8Array(12));
const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, k, plain));
const out = { v: 1, iv: Buffer.from(iv).toString('base64'), ct: Buffer.from(ct).toString('base64') };
writeFileSync(new URL('../briefing.enc.json', import.meta.url), JSON.stringify(out) + '\n');
console.log('Wrote briefing.enc.json');
