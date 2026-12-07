/**
 * Builds public/models/heart.bin from BodyParts3D 4.0 for the cardiac
 * conduction (ECG) simulator.
 *
 *   node tools/anatomy/build-heart.mjs <folder with the FJ*.obj files>
 *
 * Source: BodyParts3D, © The Database Center for Life Science, licensed under
 * CC Attribution 4.0 International (isa_BP3D_4.0_obj_99.zip).
 *
 * Besides simplifying the meshes, this script works out when each point of
 * the heart muscle is electrically activated. It fills the walls with 0.75 mm
 * cubes (voxels) and spreads activation through them with Dijkstra's
 * shortest-path method, using textbook conduction speeds:
 *  - atria: from the SA node at about 1 m/s, with Bachmann's bundle as a fast
 *    route to the left atrium
 *  - ventricles: the left and right bundle branches start the Purkinje
 *    network on the inner (endocardial) surface, which conducts at about
 *    2–3 m/s (slower near the base, where Purkinje fibres are sparse); the
 *    wall then activates from the inside out at about 0.5 m/s
 *  - ectopic beats: from a single point through the muscle, which is slower
 *    and gives a wide QRS
 * It also stores the outer-to-inner position of each point (for the order of
 * repolarisation), a phase for atrial flutter, landmarks and the paths of the
 * conduction system.
 */
import { openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { readObj, simplify, writePack } from './pack.mjs';

const dir = process.argv[2];
if (!dir) throw new Error('Give the folder with the BodyParts3D FJ*.obj files.');
const title = (id) => {
  const fd = openSync(join(dir, id + '.obj'), 'r');
  const b = Buffer.alloc(1200);
  readSync(fd, b, 0, 1200, 0);
  closeSync(fd);
  return /# English name : (.*)/.exec(b.toString())?.[1].trim() ?? '';
};
const read = (id) => readObj(join(dir, id + '.obj'));

/** Keep only the largest connected piece of a mesh. */
function largest(m) {
  const n = m.pos.length / 3;
  const par = Int32Array.from({ length: n }, (_, i) => i);
  const f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let i = 0; i < m.idx.length; i += 3) { par[f(m.idx[i])] = f(m.idx[i + 1]); par[f(m.idx[i + 1])] = f(m.idx[i + 2]); }
  const count = new Map();
  for (let i = 0; i < n; i++) count.set(f(i), (count.get(f(i)) ?? 0) + 1);
  const big = [...count].sort((a, b) => b[1] - a[1])[0][0];
  const idx = [];
  for (let i = 0; i < m.idx.length; i += 3) if (f(m.idx[i]) === big) idx.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]);
  return { pos: m.pos, idx: new Uint32Array(idx) };
}
const merge = (list) => {
  let off = 0;
  const pos = [], idx = [];
  for (const m of list) { pos.push(...m.pos); for (const v of m.idx) idx.push(v + off); off += m.pos.length / 3; }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
};
/** Cut a vessel off cleanly at height y (m): points below it are moved up onto the cut. */
const above = (m, y) => {
  const pos = Float32Array.from(m.pos);
  for (let i = 1; i < pos.length; i += 3) pos[i] = Math.max(pos[i], y);
  return { pos, idx: m.idx };
};
const pts = (m) => { const o = []; for (let i = 0; i < m.pos.length; i += 3) o.push([m.pos[i], m.pos[i + 1], m.pos[i + 2]]); return o; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));
const dist = (a, b) => len(sub(a, b));
const mean = (P) => P.reduce((s, p) => add(s, mul(p, 1 / P.length)), [0, 0, 0]);
const argmin = (P, f) => P.reduce((m, p) => (f(p) < f(m) ? p : m));
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

/* ---------- Source meshes ---------- */
const src = {
  ventricles: largest(read('FJ2428')),
  ra: read('FJ2439'),
  la: read('FJ2438'),
  lvCav: read('FJ2422'),
  rvCav: read('FJ2423'),
  raCav: read('FJ2424'),
  laCav: read('FJ2425'),
  papLvA: read('FJ2418'), // anterolateral head of the lateral papillary muscle
  papLvP: read('FJ2429'), // lateral papillary muscle of the left ventricle
  papRvA: read('FJ2419'),
  papRvP: read('FJ2430'),
  papRvS: read('FJ2437'),
  svc: read('FJ3645'),
  cs: read('FJ2655'),
  tricSeptal: read('FJ2436'),
  tric: merge(['FJ2421', 'FJ2433', 'FJ2436'].map(read)),
  mitral: merge(['FJ2420', 'FJ2432'].map(read)),
  ncc: read('FJ2431'), // right posterior (non-coronary) aortic cusp
  rcc: read('FJ2435'), // anterior (right coronary) aortic cusp
};

/* ---------- Voxel grid ---------- */
const H = 0.00075;
const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
for (const k of ['ventricles', 'ra', 'la', 'lvCav', 'rvCav', 'raCav', 'laCav']) {
  const P = src[k].pos;
  for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
}
const O = lo.map((v) => v - 4 * H + 0.0000123);
const NX = Math.ceil((hi[0] - O[0]) / H) + 5, NY = Math.ceil((hi[1] - O[1]) / H) + 5, NZ = Math.ceil((hi[2] - O[2]) / H) + 5;
const NV = NX * NY * NZ;
console.log('grid', NX, NY, NZ, (NV / 1e6).toFixed(1) + 'M voxels');
const at = (i, j, k) => i + NX * (j + NY * k);
const centre = (v) => { const i = v % NX, j = Math.floor(v / NX) % NY, k = Math.floor(v / (NX * NY)); return [O[0] + (i + 0.5) * H, O[1] + (j + 0.5) * H, O[2] + (k + 0.5) * H]; };
const voxelOf = (p) => at(Math.floor((p[0] - O[0]) / H), Math.floor((p[1] - O[1]) / H), Math.floor((p[2] - O[2]) / H));

// Labels
const VW = 1, LVC = 2, RVC = 3, RAW = 4, LAW = 5, RAC = 6, LAC = 7, PAP = 8;
const label = new Uint8Array(NV);
/** Fill the inside of a closed mesh by casting rays along Z through each column. */
function voxelize(m, lab) {
  const P = m.pos, I = m.idx, cols = new Map();
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], cx = P[c], cy = P[c + 1];
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(d) < 1e-18) continue;
    const i0 = Math.ceil((Math.min(ax, bx, cx) - O[0]) / H - 0.5), i1 = Math.floor((Math.max(ax, bx, cx) - O[0]) / H - 0.5);
    const j0 = Math.ceil((Math.min(ay, by, cy) - O[1]) / H - 0.5), j1 = Math.floor((Math.max(ay, by, cy) - O[1]) / H - 0.5);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const x = O[0] + (i + 0.5) * H, y = O[1] + (j + 0.5) * H;
      const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d;
      const l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d;
      const l3 = 1 - l1 - l2;
      if (l1 < 0 || l2 < 0 || l3 < 0) continue;
      const z = l1 * P[a + 2] + l2 * P[b + 2] + l3 * P[c + 2];
      const key = i + NX * j;
      (cols.get(key) ?? cols.set(key, []).get(key)).push(z);
    }
  }
  let bad = 0, n = 0;
  for (const [key, zs] of cols) {
    if (zs.length % 2) { bad++; continue; }
    zs.sort((p, q) => p - q);
    const i = key % NX, j = Math.floor(key / NX);
    for (let q = 0; q < zs.length; q += 2) {
      const k0 = Math.ceil((zs[q] - O[2]) / H - 0.5), k1 = Math.floor((zs[q + 1] - O[2]) / H - 0.5);
      for (let k = k0; k <= k1; k++) { label[at(i, j, k)] = lab; n++; }
    }
  }
  return { n, bad };
}
for (const [k, lab] of [['lvCav', LVC], ['rvCav', RVC], ['raCav', RAC], ['laCav', LAC], ['ventricles', VW], ['ra', RAW], ['la', LAW], ['papLvA', PAP], ['papLvP', PAP], ['papRvA', PAP], ['papRvP', PAP], ['papRvS', PAP]]) {
  const r = voxelize(src[k], lab);
  console.log('voxelised', k.padEnd(11), r.n, 'voxels', r.bad ? `(${r.bad} odd columns skipped)` : '');
}

/* ---------- Shortest paths through the voxels ---------- */
const NB = [];
for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
  if (dx || dy || dz) NB.push([dx + NX * (dy + NY * dz), H * Math.hypot(dx, dy, dz)]);
}
class Heap {
  constructor() { this.k = new Float64Array(1 << 20); this.v = new Int32Array(1 << 20); this.n = 0; }
  push(key, val) {
    if (this.n === this.k.length) { const k = new Float64Array(this.n * 2); k.set(this.k); this.k = k; const v = new Int32Array(this.n * 2); v.set(this.v); this.v = v; }
    let i = this.n++;
    while (i > 0) { const p = (i - 1) >> 1; if (this.k[p] <= key) break; this.k[i] = this.k[p]; this.v[i] = this.v[p]; i = p; }
    this.k[i] = key; this.v[i] = val;
  }
  pop() {
    const top = this.v[0], key = this.k[--this.n], val = this.v[this.n];
    let i = 0;
    for (;;) { let c = 2 * i + 1; if (c >= this.n) break; if (c + 1 < this.n && this.k[c + 1] < this.k[c]) c++; if (this.k[c] >= key) break; this.k[i] = this.k[c]; this.v[i] = this.v[c]; i = c; }
    this.k[i] = key; this.v[i] = val;
    return top;
  }
}
/**
 * Arrival time (s) at every voxel where ok(v), from seeds [[voxel, time]],
 * moving at speed(v) m/s. Also returns the previous voxel on each path.
 */
function spread(ok, seeds, speed, extra) {
  const t = new Float64Array(NV).fill(Infinity);
  const prev = new Int32Array(NV).fill(-1);
  const h = new Heap();
  for (const [v, t0] of seeds) if (ok(v) && t0 < t[v]) { t[v] = t0; h.push(t0, v); }
  while (h.n) {
    const v = h.pop(), tv = t[v];
    const sv = speed(v);
    for (const [d, l] of NB) {
      const w = v + d;
      if (!ok(w)) continue;
      const tw = tv + (2 * l) / (sv + speed(w));
      if (tw < t[w]) { t[w] = tw; prev[w] = v; h.push(tw, w); }
    }
    if (extra) for (const [w, dt] of extra(v)) if (tv + dt < t[w]) { t[w] = tv + dt; prev[w] = v; h.push(tv + dt, w); }
  }
  return { t, prev };
}
const isMyo = (v) => label[v] === VW || label[v] === PAP;
const isAtr = (v) => label[v] === RAW || label[v] === LAW;
const touches = (v, lab) => label[v + 1] === lab || label[v - 1] === lab || label[v + NX] === lab || label[v - NX] === lab || label[v + NX * NY] === lab || label[v - NX * NY] === lab;
/** The voxel of a given kind nearest to a point. */
function nearestVoxel(p, ok, r = 6) {
  const i0 = Math.floor((p[0] - O[0]) / H), j0 = Math.floor((p[1] - O[1]) / H), k0 = Math.floor((p[2] - O[2]) / H);
  let best = -1, bd = Infinity;
  for (let k = k0 - r; k <= k0 + r; k++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
    if (i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ) continue;
    const v = at(i, j, k);
    if (!ok(v)) continue;
    const d = dist(centre(v), p);
    if (d < bd) { bd = d; best = v; }
  }
  if (best < 0 && r < 40) return nearestVoxel(p, ok, r * 2);
  return best;
}
const myoVox = [], atrVox = [];
for (let v = 0; v < NV; v++) { if (isMyo(v)) myoVox.push(v); else if (isAtr(v)) atrVox.push(v); }

/* ---------- Ventricular geometry ---------- */
const lvEndo = [], rvEndo = [];
for (const v of myoVox) { if (touches(v, LVC)) lvEndo.push([v, 0]); if (touches(v, RVC)) rvEndo.push([v, 0]); }
const one = () => 1;
const dL = spread(isMyo, lvEndo, one).t; // distance (m) from the left ventricular cavity
const dR = spread(isMyo, rvEndo, one).t;
const outside = [];
for (const v of myoVox) if (touches(v, 0)) outside.push([v, 0]);
const dEpi = spread(isMyo, outside, one).t;

const base = mean([...pts(src.mitral), ...pts(src.tric)]);
const apex = argmin(myoVox.map(centre), (p) => -dist(p, base));
const axisLen = dist(apex, base);
const axis = norm(sub(apex, base));
const hOf = (p) => dot(sub(p, base), axis) / axisLen; // 0 at the base, 1 at the apex
const septal = (v) => dL[v] + dR[v] < 0.017;
console.log('long axis', (axisLen * 1000).toFixed(0), 'mm');

/* ---------- Landmarks ---------- */
const raP = pts(src.ra), svcP = pts(src.svc);
const nearSvc = raP.filter((p) => svcP.some((q) => dist(p, q) < 0.005));
const sa = argmin(nearSvc, (p) => p[0] - 0.4 * p[2]); // lateral and slightly anterior at the cavo-atrial junction
// AV node: at the apex of the triangle of Koch, in the septal wall of the right atrium, in front of and above the
// opening of the coronary sinus, next to the central fibrous body where the non-coronary aortic cusp sits
const csP = pts(src.cs), raCavP = pts(src.raCav);
const csOs = argmin(csP, (p) => Math.min(...raCavP.filter((_, i) => i % 3 === 0).map((q) => dist(p, q))));
const ncc = pts(src.ncc);
const nccBase = argmin(ncc, (p) => p[1]);
const avGuess = add(csOs, mul(sub(nccBase, csOs), 0.55));
const avVox = nearestVoxel(avGuess, (v) => label[v] === RAW && touches(v, RAC));
const av = centre(avVox);
// His bundle: through the central fibrous body to the crest of the muscular septum, just below the membranous
// septum, which lies under the junction of the non-coronary and right coronary aortic cusps
const rcc = pts(src.rcc);
const commissure = mean([nccBase, argmin(rcc, (p) => p[1])]);
const crestCands = myoVox.filter((v) => septal(v) && dL[v] > 0.002 && dR[v] > 0.002).map(centre);
const hisEnd = argmin(crestCands, (p) => dist(p, add(commissure, [0, -0.008, 0])));
console.log('landmarks (mm): CS opening to AV node', (dist(csOs, av) * 1000).toFixed(1), '; AV node to end of His bundle', (dist(av, hisEnd) * 1000).toFixed(1), '; His end below the commissure', ((commissure[1] - hisEnd[1]) * 1000).toFixed(1));
// Sources of the Purkinje network
const lvSeptCands = lvEndo.map(([v]) => v).filter((v) => septal(v)).map(centre);
const sL = argmin(lvSeptCands, (p) => Math.abs(hOf(p) - 0.42) + 0.4 * Math.abs(dot(sub(p, hisEnd), [0, 0, 1])) / axisLen);
const rvSeptCands = rvEndo.map(([v]) => v).filter((v) => septal(v)).map(centre);
const sR = argmin(rvSeptCands, (p) => Math.abs(hOf(p) - 0.55) + 0.4 * Math.abs(dot(sub(p, hisEnd), [0, 0, 1])) / axisLen);
const papBase = (m) => argmin(pts(m), (p) => -hOf(p));
const papA = papBase(src.papLvA), papP = papBase(src.papLvP), papRA = papBase(src.papRvA);
// Ectopic foci: a high lateral left ventricular focus (positive in lead II) and a low septal / apical escape focus (negative in lead II)
const lvFree = myoVox.filter((v) => !septal(v) && dL[v] < 0.02 && dR[v] > 0.03).map(centre);
const focusE = argmin(lvFree, (p) => Math.abs(hOf(p) - 0.3) * 2 - p[0] / axisLen - 0.3 * dEpi[voxelOf(p)]);
const focusX = argmin(myoVox.filter((v) => septal(v)).map(centre), (p) => -hOf(p) + 0.2 * Math.abs(p[2] - sR[2]) / axisLen);

/* ---------- Ventricular activation ---------- */
const subendo = (v) => isMyo(v) && (label[v] === PAP || Math.min(dL[v], dR[v]) <= 0.0016);
const hV = new Float32Array(NV);
for (const v of myoVox) hV[v] = hOf(centre(v));
const purkSpeed = (v) => 3.0 * (0.2 + 0.8 * smooth(0.05, 0.4, hV[v]));
const vox = (p, ok) => nearestVoxel(p, ok);
const seeds = [
  [vox(sL, subendo), 0],
  [vox(papA, subendo), 0.006],
  [vox(papP, subendo), 0.008],
  [vox(sR, subendo), 0.006],
  [vox(papRA, subendo), 0.010],
];
const purk = spread(subendo, seeds, purkSpeed);
const purkSeeds = [];
for (const v of myoVox) if (purk.t[v] < Infinity) purkSeeds.push([v, purk.t[v]]);
const MYO = 0.6;
const MYO_E = 0.45; // ectopic beats spread mostly through the muscle itself
const tV = spread(isMyo, purkSeeds, () => MYO).t;
const tE = spread(isMyo, [[vox(focusE, isMyo), 0]], (v) => (subendo(v) ? 0.9 : MYO_E)).t;
const tX = spread(isMyo, [[vox(focusX, isMyo), 0]], (v) => (subendo(v) ? 0.9 : MYO_E)).t;
const maxOf = (t, list) => list.reduce((m, v) => (t[v] < Infinity ? Math.max(m, t[v]) : m), 0);
console.log('ventricles: normal QRS', (maxOf(tV, myoVox) * 1000).toFixed(0), 'ms; ectopic', (maxOf(tE, myoVox) * 1000).toFixed(0), 'ms; escape', (maxOf(tX, myoVox) * 1000).toFixed(0), 'ms');

/* ---------- Atrial activation ---------- */
const laP = pts(src.la);
// Bachmann's bundle: from the right atrium near the SVC across the roof to the left atrial appendage region
const bbStart = argmin(nearSvc, (p) => -p[0] - p[2] * 0.5);
const bbEnd = argmin(laP, (p) => -p[2] * 1.0 - p[1] * 1.0 + Math.abs(p[0] - 0.025) * 0.5);
const bbS = vox(bbStart, isAtr), bbE = vox(bbEnd, isAtr), bbDt = dist(bbStart, bbEnd) / 1.7;
const bachmann = (v) => (v === bbS ? [[bbE, bbDt]] : v === bbE ? [[bbS, bbDt]] : []);
const ATR = 1.25;
const tA = spread(isAtr, [[vox(sa, isAtr), 0]], () => ATR, bachmann).t;
const tRetro = spread(isAtr, [[avVox, 0]], () => ATR, bachmann).t;
console.log('atria: P wave', (maxOf(tA, atrVox) * 1000).toFixed(0), 'ms; SA to AV node', (tA[avVox] * 1000).toFixed(0), 'ms; retrograde', (maxOf(tRetro, atrVox) * 1000).toFixed(0), 'ms');
// Atrial flutter: a wave circling the tricuspid valve, up the septum and down the lateral wall
const tricC = mean(pts(src.tric));
const nT = norm(sub(mean(raCavP), tricC));
const e1 = norm(sub(sub(sa, tricC), mul(nT, dot(sub(sa, tricC), nT))));
const e2 = cross(nT, e1);
let flSign = 1;
const ang = (p) => { const q = sub(p, tricC); return (Math.atan2(dot(q, e2), dot(q, e1)) / (2 * Math.PI) + 1) % 1; };
{
  // going up the septum from the AV node, the phase should increase
  const up = add(av, mul([0, 1, 0], 0.015));
  const d = ((ang(up) - ang(av) + 1.5) % 1) - 0.5;
  if (d < 0) flSign = -1;
}
const flPhase = (p) => (flSign > 0 ? ang(p) : (1 - ang(p)) % 1);
const CL = 0.2;
const flSeeds = [];
for (const v of atrVox) if (label[v] === RAW) flSeeds.push([v, flPhase(centre(v)) * CL]);
const tFlLA = spread((v) => label[v] === LAW || label[v] === RAW, flSeeds.filter(([v]) => touches(v, LAW) || v === bbS), () => ATR, bachmann).t;

/* ---------- Conduction system paths ---------- */
/** Follow the previous-voxel chain from a voxel back to a seed. */
function trace(prev, v) { const out = []; while (v >= 0) { out.push(v); v = prev[v]; } return out; }
function smoothPath(points, every = 0.0025) {
  const s = points.map((_, i) => { const w = points.slice(Math.max(0, i - 3), i + 4); return mean(w); });
  s[0] = points[0]; s[s.length - 1] = points[points.length - 1];
  const out = [s[0]];
  let acc = 0;
  for (let i = 1; i < s.length; i++) { acc += dist(s[i], s[i - 1]); if (acc >= every || i === s.length - 1) { out.push(s[i]); acc = 0; } }
  return out;
}
const r4 = (p) => p.map((x) => +x.toFixed(5));
const ms = (t) => +(t * 1000).toFixed(1);
/** A path with a time (ms) at each point, linearly between t0 and t1 by length. */
function timed(points, t0, t1) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += dist(points[i], points[i - 1]);
  let acc = 0;
  return points.map((p, i) => { if (i) acc += dist(p, points[i - 1]); return [...r4(p), +(t0 + (t1 - t0) * (acc / (total || 1))).toFixed(1)]; });
}
// The His bundle and the bundle branches, along the endocardium (times in ms relative to the start of the QRS)
const lvLayer = (v) => subendo(v) && (label[v] === PAP ? dL[v] < dR[v] : dL[v] <= 0.0016);
const rvLayer = (v) => subendo(v) && (label[v] === PAP ? dR[v] <= dL[v] : dR[v] <= 0.0016);
const fromSL = spread(lvLayer, [[vox(sL, lvLayer), 0]], one);
const fromSR = spread(rvLayer, [[vox(sR, rvLayer), 0]], one);
const pathTo = (res, p, ok) => trace(res.prev, vox(p, ok)).map(centre);
const lbb = smoothPath([hisEnd, ...pathTo(fromSL, hisEnd, lvLayer)]);
const lbbA = smoothPath(pathTo(fromSL, papA, lvLayer).reverse());
const lbbP = smoothPath(pathTo(fromSL, papP, lvLayer).reverse());
const rbb = smoothPath([hisEnd, ...pathTo(fromSR, hisEnd, rvLayer)]);
const paths = {
  his: timed(smoothPath([av, mean([av, hisEnd]), hisEnd]), -42, -28),
  lbb: timed(lbb, -28, 0),
  lbbA: timed(lbbA, 0, 6),
  lbbP: timed(lbbP, 0, 8),
  rbb: timed(rbb, -28, 6),
  mb: timed([sR, papRA], 6, 10), // moderator band (septomarginal trabecula), crossing the right ventricle
  bb: timed(smoothPath([bbStart, mean([bbStart, bbEnd]), bbEnd]), +(tA[bbS] * 1000).toFixed(1), +(tA[bbS] * 1000 + bbDt * 1000).toFixed(1)),
  purk: [],
};
// Purkinje fibres: branches of the shortest-path tree, to well-spread points
{
  const cands = myoVox.filter((v) => subendo(v) && label[v] !== PAP && purk.t[v] < Infinity && hV[v] > 0.12);
  const chosen = [cands[0]];
  const dmin = new Float64Array(cands.length).fill(Infinity);
  const C = cands.map(centre);
  for (let n = 1; n < 90; n++) {
    const last = centre(chosen[chosen.length - 1]);
    let bi = 0;
    for (let i = 0; i < C.length; i++) { dmin[i] = Math.min(dmin[i], dist(C[i], last)); if (dmin[i] > dmin[bi]) bi = i; }
    chosen.push(cands[bi]);
  }
  for (const v of chosen) {
    const chain = trace(purk.prev, v).reverse();
    if (chain.length < 6) continue;
    const P = smoothPath(chain.map(centre), 0.003);
    paths.purk.push(P.map((p) => [...r4(p), ms(purk.t[vox(p, subendo)])]));
  }
}

/* ---------- Simplify the meshes and give each point its values ---------- */
const lookup = (p, ok) => nearestVoxel(p, ok, 3);
function channelsFor(part, kind) {
  const nv = part.pos.length / 3;
  const ch = { a: new Uint8Array(nv), e: new Uint8Array(nv), x: new Uint8Array(nv), d: new Uint8Array(nv) };
  let miss = 0;
  for (let i = 0; i < nv; i++) {
    const p = [part.pos[i * 3], part.pos[i * 3 + 1], part.pos[i * 3 + 2]];
    if (kind === 'v') {
      const v = lookup(p, isMyo);
      if (v < 0 || tV[v] === Infinity) { miss++; continue; }
      ch.a[i] = tV[v] * 1000;
      ch.e[i] = tE[v] * 1000;
      ch.x[i] = tX[v] * 1000;
      const inner = Math.min(dL[v], dR[v]), outer = dEpi[v];
      ch.d[i] = label[v] === PAP ? 0 : (255 * inner) / (inner + outer || 1);
    } else {
      const v = lookup(p, isAtr);
      if (v < 0 || tA[v] === Infinity) { miss++; continue; }
      ch.a[i] = tA[v] * 1000;
      ch.e[i] = tRetro[v] * 1000;
      ch.x[i] = label[v] === RAW ? flPhase(centre(v)) * 255 : ((tFlLA[v] / CL) % 1) * 255;
      ch.d[i] = label[v] === RAW ? 0 : 255; // 0 = right atrium, 255 = left atrium
    }
  }
  if (miss) console.log('  points without a voxel:', miss);
  return ch;
}

const parts = [];
const addPart = (id, k, m, err, kind) => {
  const s = simplify(m, err);
  const part = { name: id, meta: { id, k }, ...s };
  if (kind) part.ch = channelsFor(s, kind);
  parts.push(part);
  console.log(id.padEnd(16), k.padEnd(7), 'tris', s.idx.length / 3);
};
addPart('ventricles', 'myo', src.ventricles, 0.12, 'v');
addPart('ra', 'myo', src.ra, 0.1, 'a');
addPart('la', 'myo', src.la, 0.1, 'a');
for (const [id, key] of [['pap-lv-a', 'papLvA'], ['pap-lv-p', 'papLvP'], ['pap-rv-a', 'papRvA'], ['pap-rv-p', 'papRvP'], ['pap-rv-s', 'papRvS']]) addPart(id, 'myo', src[key], 0.12, 'v');
const valves = { mitral: ['FJ2420', 'FJ2432'], tricuspid: ['FJ2421', 'FJ2433', 'FJ2436'], aortic: ['FJ2435', 'FJ2426', 'FJ2431'], pulmonary: ['FJ2417', 'FJ2427', 'FJ2434'] };
for (const [id, list] of Object.entries(valves)) addPart(id, 'valve', merge(list.map(read)), 0.12);
const vessels = {
  aorta: ['FJ3413', 'FJ3411'],
  'pulmonary-trunk': ['FJ2966', 'FJ2924', 'FJ3019'],
  svc: ['FJ3645'],
  ivc: ['FJ3441'],
  'pulmonary-veins': ['FJ2925', 'FJ2944', 'FJ3020', 'FJ3040'],
};
for (const [id, list] of Object.entries(vessels)) addPart(id, 'vessel', id === 'ivc' ? above(merge(list.map(read)), 1.163) : merge(list.map(read)), 0.2);
// Coronary arteries and cardiac veins
const art = [], vein = [];
for (let n = 2631; n <= 2737; n++) {
  const id = `FJ${n}`;
  let name;
  try { name = title(id).toLowerCase(); } catch { continue; }
  if (/vein|sinus/.test(name)) vein.push(id);
  else if (/coronary|interventricular|conus|ventricular branch/.test(name)) art.push(id);
}
addPart('coronary-arteries', 'artery', merge(art.map(read)), 0.15);
addPart('cardiac-veins', 'vein', merge(vein.map(read)), 0.15);
console.log('coronary pieces', art.length, 'arteries,', vein.length, 'veins');

const marks = {
  sa: r4(sa), av: r4(av), hisEnd: r4(hisEnd), sL: r4(sL), sR: r4(sR), papA: r4(papA), papP: r4(papP), papRA: r4(papRA),
  apex: r4(apex), base: r4(base), focusE: r4(focusE), focusX: r4(focusX), csOs: r4(csOs), tricC: r4(tricC),
  lvc: r4(mean(pts(src.lvCav))), rvc: r4(mean(pts(src.rvCav))), rac: r4(mean(raCavP)), lac: r4(mean(pts(src.laCav))),
  avAt: ms(tA[avVox]),
};
const extra = {
  marks,
  paths,
  times: { qrs: ms(maxOf(tV, myoVox)), qrsE: ms(maxOf(tE, myoVox)), qrsX: ms(maxOf(tX, myoVox)), p: ms(maxOf(tA, atrVox)), pRetro: ms(maxOf(tRetro, atrVox)) },
};
console.log(JSON.stringify(marks));
const res = writePack(parts, new URL('../../public/models/heart.bin', import.meta.url), extra);
console.log(res);
