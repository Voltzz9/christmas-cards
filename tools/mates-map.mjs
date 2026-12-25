// Makes the map used by the "mates" cards (assets/mates.json + mates.bin) from the family map: it opens on the beach and has no marked house.
import fs from 'node:fs'; import path from 'node:path';
const A = path.resolve(import.meta.dirname, '../assets'), M = JSON.parse(fs.readFileSync(path.join(A, 'world.json'))), b = fs.readFileSync(path.join(A, 'world.bin')), raw = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const S = {}; for (const [n, o, l, t] of M.secs) S[n] = Array.from(t === 'i16' ? new Int16Array(raw, o, l) : new Uint8Array(raw, o, l));
const [cx, cz, IS, IN] = M.inner, G = [-226, -662], F = [-222, -688], N1 = IN + 1, st = IS / IN;
const hx = (x, z) => { const u = (x - cx + IS / 2) / st, v = (z - cz + IS / 2) / st, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, h = (a, c) => S.hi[(j + c) * N1 + i + a] / 10; return p + q < 1 ? h(0, 0) + (h(1, 0) - h(0, 0)) * p + (h(0, 1) - h(0, 0)) * q : h(1, 1) + (h(0, 1) - h(1, 1)) * (1 - p) + (h(1, 0) - h(1, 1)) * (1 - q); };
// ordinary houses fill the gap, somewhere in the middle of the list
{ const at = 700; let o = 0; for (let i = 0; i < at; i++) o += S.bn[i]; for (const poly of M.homePoly) { const h = poly.map(p => hx(...p)), lo = Math.min(...h), hi = Math.max(...h), p = poly; S.bn.splice(at, 0, p.length); S.bk.splice(at, 0, 0); S.bh.splice(at * 2, 0, Math.round((lo - .6) * 10), Math.round((hi + 5.5) * 10)); S.bv.splice(o * 2, 0, ...p.flat().map(v => Math.round(v * 10))); } }
// level sand under the gym
const y = 8; for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) { const x = cx - IS / 2 + i * st, z = cz - IS / 2 + j * st, m = Math.max(0, Math.min(1, 1 - (Math.hypot(x - G[0], z - G[1]) - 26) / 22)); S.hi[j * N1 + i] = Math.round(S.hi[j * N1 + i] * (1 - m) + y * 10 * m); }
const near = (x, z) => Math.hypot(x - G[0], z - G[1]) < 16; { const t = []; for (let i = 0; i < S.tr.length; i += 4) if (!near(S.tr[i] / 10, S.tr[i + 2] / 10)) t.push(...S.tr.slice(i, i + 4)); S.tr = t; }
const parts = [], secs = []; let off = 0; for (const [n, , , t] of M.secs) { const a = t === 'i16' ? Int16Array.from(S[n]) : Uint8Array.from(S[n]), q = Buffer.from(a.buffer), pad = Buffer.alloc((4 - q.length % 4) % 4); secs.push([n, off, a.length, t]); parts.push(q, pad); off += q.length + pad.length; }
fs.writeFileSync(path.join(A, 'mates.bin'), Buffer.concat(parts)); fs.writeFileSync(path.join(A, 'mates.json'), JSON.stringify({ inner: M.inner, outer: M.outer, sun: M.sun, gym: [G[0], y, G[1]], focus: [F[0], y, F[1]], secs }));
console.log('mates map', off, 'beach y', hx(...G), hx(...F));
