/**
 * Turns anatomical meshes (OBJ) into one small file for the website.
 *  - simplify(): removes triangles while keeping every point of the surface
 *    within a set distance (in mm) of the original, and keeps the original
 *    model's surface normals so the shading still shows its detail
 *  - writePack(): 16-bit positions, 8+8-bit octahedral normals, optional
 *    per-point tendon values (0 = muscle, 255 = tendon) and optional named
 *    one-byte channels per point (p.ch, e.g. activation times for the
 *    heart), delta-coded and gzipped. Read in the browser by
 *    src/simulators/anatomy/model.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
const lib = new URL('../../node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js', import.meta.url);
const { MeshoptSimplifier: M } = await import(lib);
await M.ready;
/** Read OBJ -> welded positions in metres, Y up, front = +Z. Source: X = body's left, Y = back, Z = up, in mm. */
export function readObj(file) {
  const pos = [], idx = [], map = new Map(), remap = [];
  for (const l of readFileSync(file, 'utf8').split('\n')) {
    if (l.startsWith('v ')) {
      const [, x, y, z] = l.trim().split(/\s+/).map(Number);
      const k = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
      let i = map.get(k);
      if (i === undefined) { i = pos.length / 3; map.set(k, i); pos.push(x / 1000, z / 1000, -y / 1000); }
      remap.push(i);
    } else if (l.startsWith('f ')) {
      const v = l.trim().split(/\s+/).slice(1).map((s) => remap[parseInt(s) - 1]);
      for (let i = 2; i < v.length; i++) if (v[0] !== v[i - 1] && v[i] !== v[i - 1] && v[0] !== v[i]) idx.push(v[0], v[i - 1], v[i]);
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}
export function normalsOf(P, idx) {
  const n = new Float32Array(P.length);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const k of [a, b, c]) for (let q = 0; q < 3; q++) n[k + q] += x[q];
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
export function simplify(m, errMm, minTris = 60) {
  const N = m.nor ?? normalsOf(m.pos, m.idx);
  let ext = 0;
  for (let a = 0; a < 3; a++) { let lo = 1e9, hi = -1e9; for (let i = a; i < m.pos.length; i += 3) { lo = Math.min(lo, m.pos[i]); hi = Math.max(hi, m.pos[i]); } ext = Math.max(ext, hi - lo); }
  const [out, err] = M.simplify(m.idx, m.pos, 3, Math.min(m.idx.length, minTris * 3), errMm / 1000, ['ErrorAbsolute']);
  const used = new Map(), pos = [], nor = [];
  const idx = new Uint32Array(out.length);
  out.forEach((v, i) => { let n = used.get(v); if (n === undefined) { n = used.size; used.set(v, n); for (let q = 0; q < 3; q++) { pos.push(m.pos[v * 3 + q]); nor.push(N[v * 3 + q]); } } idx[i] = n; });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx, err: err * 1000, ext: ext * 1000 };
}
/** Quantise to 16 bits, delta-code, split high/low bytes, gzip. */
export function writePack(parts, outFile, extra = {}) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const p of parts) for (let i = 0; i < p.pos.length; i++) { const a = i % 3; min[a] = Math.min(min[a], p.pos[i]); max[a] = Math.max(max[a], p.pos[i]); }
  const step = Math.max(...max.map((v, a) => v - min[a])) / 65535;
  const u16 = [], man = [], oct = [[], []], ten = [], chans = [];
  for (const p of parts) {
    const nv = p.pos.length / 3, ni = p.idx.length;
    if (nv > 65535) throw new Error('too many vertices in ' + p.name);
    for (let a = 0; a < 3; a++) { let prev = 0; for (let i = 0; i < nv; i++) { const q = Math.round((p.pos[i * 3 + a] - min[a]) / step); const d = ((q - prev + 98304) & 65535) - 32768; u16.push(d < 0 ? (-d * 2 - 1) & 65535 : (d * 2) & 65535); prev = q; } }
    for (let i = 0; i < nv; i++) {
      let [x, y, z] = [p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]];
      const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; z /= l;
      if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
      oct[0].push(Math.round((x * 0.5 + 0.5) * 255)); oct[1].push(Math.round((y * 0.5 + 0.5) * 255));
    }
    let hi = 0; // indices: distance back from the highest vertex seen so far
    for (let i = 0; i < ni; i++) { const v = p.idx[i]; u16.push(hi - v); if (v === hi) hi++; }
    if (p.ten) ten.push(...p.ten);
    if (p.ch) for (const a of Object.values(p.ch)) { if (a.length !== nv) throw new Error('channel length in ' + p.name); for (const x of a) chans.push(Math.max(0, Math.min(255, Math.round(x)))); }
    man.push({ ...p.meta, ...(p.ten && { t: 1 }), ...(p.ch && { c: Object.keys(p.ch) }), v: nv, i: ni });
  }
  const bytes = new Uint8Array(u16.length * 2);
  u16.forEach((v, i) => { bytes[i] = v & 255; bytes[u16.length + i] = v >> 8; });
  const json = Buffer.from(JSON.stringify({ ...extra, min: min.map((v) => +v.toFixed(6)), step: +step.toPrecision(9), parts: man }));
  const head = Buffer.alloc(4); head.writeUInt32LE(json.length);
  const gz = gzipSync(Buffer.concat([head, json, bytes, Buffer.from(oct[0]), Buffer.from(oct[1]), Buffer.from(ten), Buffer.from(chans)]), { level: 9 });
  writeFileSync(outFile, gz);
  return { kb: Math.round(gz.length / 1024), tris: man.reduce((s, p) => s + p.i / 3, 0), verts: man.reduce((s, p) => s + p.v, 0) };
}
/**
 * How tendon-like each point of a muscle is (0-255), judged from its shape:
 * measure the thickness straight through the mesh, take the largest value
 * nearby so that the edge of a belly is not counted, then compare it with the
 * thickest part of the same muscle.
 */
export function tendons({ pos, nor, idx }, reach = 0.009) {
  const n = pos.length / 3, thick = new Float32Array(n);
  for (let v = 0; v < n; v++) {
    const d = [-nor[v * 3], -nor[v * 3 + 1], -nor[v * 3 + 2]], o = [0, 1, 2].map((k) => pos[v * 3 + k] + d[k] * 1e-4);
    let best = 0.04;
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
      if (a === v * 3 || b === v * 3 || c === v * 3) continue;
      const e1 = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), e2 = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]);
      const px = d[1] * e2[2] - d[2] * e2[1], py = d[2] * e2[0] - d[0] * e2[2], pz = d[0] * e2[1] - d[1] * e2[0];
      const det = e1[0] * px + e1[1] * py + e1[2] * pz;
      if (Math.abs(det) < 1e-14) continue;
      const tx = o[0] - pos[a], ty = o[1] - pos[a + 1], tz = o[2] - pos[a + 2], u = (tx * px + ty * py + tz * pz) / det;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1[2] - tz * e1[1], qy = tz * e1[0] - tx * e1[2], qz = tx * e1[1] - ty * e1[0], w = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
      if (w < 0 || u + w > 1) continue;
      const t = (e2[0] * qx + e2[1] * qy + e2[2] * qz) / det;
      if (t > 0 && t < best) best = t;
    }
    thick[v] = best;
  }
  const wide = thick.map((_, v) => {
    const near = [];
    for (let w = 0; w < n; w++) if (Math.hypot(pos[v * 3] - pos[w * 3], pos[v * 3 + 1] - pos[w * 3 + 1], pos[v * 3 + 2] - pos[w * 3 + 2]) < reach) near.push(thick[w]);
    return near.sort((a, b) => a - b)[Math.floor((near.length - 1) * 0.8)];
  });
  const top = [...wide].sort((a, b) => a - b)[Math.floor(n * 0.9)];
  const lo = Math.min(0.0055, top * 0.4), hi = Math.min(0.008, top * 0.6);
  return Array.from(wide, (t) => { const k = Math.max(0, Math.min(1, (hi - t) / (hi - lo))); return Math.round(255 * k * k * (3 - 2 * k)); });
}
/** Read a file made by writePack(). */
export function readPack(file) {
  const buf = gunzipSync(readFileSync(file));
  const len = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + len).toString()), data = buf.subarray(4 + len);
  const words = head.parts.reduce((s, p) => s + p.v * 3 + p.i, 0);
  let w = 0;
  const next = () => { const v = data[w] | (data[words + w] << 8); w++; return v; };
  const parts = head.parts.map((meta) => {
    const pos = new Float32Array(meta.v * 3), idx = new Uint32Array(meta.i);
    for (let a = 0; a < 3; a++) { let q = 0; for (let i = 0; i < meta.v; i++) { const z = next(); q = (q + (z & 1 ? -(z + 1) / 2 : z / 2) + 65536) & 65535; pos[i * 3 + a] = head.min[a] + q * head.step; } }
    let hi = 0;
    for (let i = 0; i < meta.i; i++) { const v = hi - next(); idx[i] = v; if (v === hi) hi++; }
    return { meta, pos, idx };
  });
  return { ...head, parts };
}
