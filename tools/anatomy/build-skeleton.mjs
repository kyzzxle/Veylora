/**
 * Builds public/models/skeleton.bin from BodyParts3D 4.0.
 *
 *   node tools/anatomy/build-skeleton.mjs <folder with the FJ*.obj files>
 *
 * Source: BodyParts3D, © The Database Center for Life Science, licensed under
 * CC Attribution 4.0 International (isa_BP3D_4.0_obj_99.zip).
 * Changes made: simplified, rotated to Y-up metres, the coccyx separated from
 * the sacrum at their joint, and the three parts of the sternum grouped.
 */
import { readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { normalsOf, readObj, simplify, writePack } from './pack.mjs';

const dir = process.argv[2];
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const num = (w) => ORD.indexOf(w) + 1;
const title = (file) => {
  const fd = openSync(join(dir, file), 'r');
  const b = Buffer.alloc(1200);
  readSync(fd, b, 0, 1200, 0);
  closeSync(fd);
  return /# English name : (.*)/.exec(b.toString())?.[1].trim().toLowerCase() ?? '';
};

/** Turn a BodyParts3D name into { id, s: side, k: kind }. */
function classify(name) {
  const s = /\bleft\b/.test(name) ? 'L' : /\bright\b/.test(name) ? 'R' : '';
  const n = name.replace(/\b(left|right)\b ?/g, '').trim();
  let m;
  if (/tooth$/.test(n)) return { id: 'teeth', s, k: 'tooth', up: /upper/.test(n) ? 1 : 0 };
  if ((m = /^(\w+) costal cartilage$/.exec(n))) return { id: `cartilage-${num(m[1])}`, s, k: 'cartilage' };
  if (/intervertebral dis[ck]/.test(n)) {
    if (n === 'intervertebral disk') return { id: 'disc-T12', s, k: 'disc' }; // unnamed in the source; it lies between T12 and L1
    if ((m = /of (\w+) (cervical|thoracic|lumbar) vertebra/.exec(n))) return { id: `disc-${m[2][0].toUpperCase()}${num(m[1])}`, s, k: 'disc' };
    if (/axis/.test(n)) return { id: 'disc-C2', s, k: 'disc' };
    throw new Error('disc? ' + name);
  }
  if (n === 'atlas') return { id: 'C1', s };
  if (n === 'axis') return { id: 'C2', s };
  if ((m = /^(\w+) (cervical|thoracic|lumbar) vertebra$/.exec(n))) return { id: `${m[2][0].toUpperCase()}${num(m[1])}`, s };
  if ((m = /^(\w+) rib$/.exec(n))) return { id: `rib-${num(m[1])}`, s };
  if ((m = /^(\w+) (metacarpal|metatarsal) bone$/.exec(n))) return { id: `${m[2]}-${num(m[1])}`, s };
  if ((m = /^(proximal|middle|distal) phalanx of (.+)$/.exec(n))) {
    const toe = /toe/.test(m[2]);
    const digit = { thumb: 1, 'index finger': 2, 'middle finger': 3, 'ring finger': 4, 'little finger': 5, 'big toe': 1, 'second toe': 2, 'third toe': 3, 'fourth toe': 4, 'little toe': 5 }[m[2]];
    return { id: `${toe ? 'toe' : 'finger'}-${digit}-${m[1]}`, s };
  }
  if (['manubrium', 'body of sternum', 'xiphoid process'].includes(n)) return { id: 'sternum', s, p: n };
  if (/^sesamoid bone of foot$/.test(n)) return { id: 'sesamoids', s, k: 'extra' };
  if (/^navicular/.test(n)) return { id: 'navicular', s };
  return { id: n.replace(/ bone$/, '').replace(/ /g, '-'), s };
}

/** Split a mesh into the parts above and below y. */
function splitAt(m, y) {
  const nor = normalsOf(m.pos, m.idx);
  const take = (want) => {
    const idx = [];
    for (let i = 0; i < m.idx.length; i += 3) {
      const cy = (m.pos[m.idx[i] * 3 + 1] + m.pos[m.idx[i + 1] * 3 + 1] + m.pos[m.idx[i + 2] * 3 + 1]) / 3;
      if (cy < y === want) idx.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]);
    }
    return { pos: m.pos, nor, idx: new Uint32Array(idx) };
  };
  return [take(false), take(true)];
}

const parts = [];
const full = {};
const COCCYX_Y = 0.817; // the narrowest level between the sacrum and the coccyx
for (const f of readdirSync(dir).sort()) {
  const n = +/^FJ(\d+)\.obj$/.exec(f)?.[1];
  if (!((n >= 3152 && n <= 3395) || (n >= 1254 && n <= 1281))) continue;
  const c = classify(title(f));
  const meta = { id: c.id, ...(c.s && { s: c.s }), ...(c.k && { k: c.k }), ...(c.up !== undefined && { up: c.up }), ...(c.p && { p: c.p }) };
  const mesh = readObj(join(dir, f));
  const err = c.k === 'tooth' ? 0.2 : 0.3;
  if (c.id === 'sacrum') {
    const [sacrum, coccyx] = splitAt(mesh, COCCYX_Y);
    parts.push({ name: 'sacrum', meta, ...simplify(sacrum, err) }, { name: 'coccyx', meta: { id: 'coccyx' }, ...simplify(coccyx, err) });
    continue;
  }
  full[`${c.id}${c.s}${c.p ?? ''}`] = mesh;
  parts.push({ name: f, meta, ...simplify(mesh, err) });
}

/* ---------- Joint centres and axes, measured on the right side ---------- */
const P = (key) => {
  const m = full[key];
  if (!m) throw new Error('no mesh ' + key);
  const out = [];
  for (let i = 0; i < m.pos.length; i += 3) out.push([m.pos[i], m.pos[i + 1], m.pos[i + 2]]);
  return out;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mean = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
const mid = (a, b) => mean([a, b]);
/** The points of A within d metres of B. */
const near = (A, B, d) => A.filter((a) => B.some((b) => Math.abs(a[0] - b[0]) < d && Math.abs(a[1] - b[1]) < d && dist(a, b) < d));
/** Midpoint of the closest approach of two bones. */
function closest(A, B) {
  let best = 9;
  let out = null;
  for (const a of A) for (const b of B) { const d = dist(a, b); if (d < best) (best = d), (out = mid(a, b)); }
  return out;
}
/** Least-squares sphere through points: returns [centre, radius]. */
function sphere(pts) {
  const A = Array.from({ length: 4 }, () => [0, 0, 0, 0, 0]);
  const o = mean(pts);
  for (const p of pts) {
    const q = [p[0] - o[0], p[1] - o[1], p[2] - o[2], 1];
    const r = q[0] ** 2 + q[1] ** 2 + q[2] ** 2;
    for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) A[i][j] += q[i] * q[j]; A[i][4] += q[i] * r; }
  }
  for (let i = 0; i < 4; i++) {
    let k = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(A[r][i]) > Math.abs(A[k][i])) k = r;
    [A[i], A[k]] = [A[k], A[i]];
    for (let r = 0; r < 4; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 5; c++) A[r][c] -= f * A[i][c]; }
  }
  const s = A.map((row, i) => row[4] / row[i]);
  const c = [s[0] / 2, s[1] / 2, s[2] / 2];
  return [[c[0] + o[0], c[1] + o[1], c[2] + o[2]], Math.sqrt(s[3] + c[0] ** 2 + c[1] ** 2 + c[2] ** 2)];
}
const byMin = (pts, f) => pts.reduce((m, p) => (f(p) < f(m) ? p : m));

const j = {};
const log = (n, v) => console.log(n.padEnd(14), JSON.stringify(v, (_, x) => (typeof x === 'number' ? +x.toFixed(4) : x)));
const hum = P('humerusR'), uln = P('ulnaR'), rad = P('radiusR'), sca = P('scapulaR'), cla = P('clavicleR');
const fem = P('femurR'), hip = P('hipR'), tib = P('tibiaR'), fib = P('fibulaR'), man = P('mandible');

const [hipC, hipR] = sphere(near(fem, hip, 0.006));
j.hip = hipC; log('hip (radius)', [hipC, hipR]);
const [shC, shR] = sphere(near(hum, sca, 0.012).filter((p) => p[1] > Math.max(...hum.map((q) => q[1])) - 0.06));
j.shoulder = shC; log('shoulder (r)', [shC, shR]);
j.sc = closest(cla, P('sternummanubrium'));
j.ac = closest(cla, sca);
// Elbow: the line through the two epicondyles of the humerus
const humLow = Math.min(...hum.map((p) => p[1]));
const distal = hum.filter((p) => p[1] < humLow + 0.05);
j.elbow = [byMin(distal, (p) => p[0]), byMin(distal, (p) => -p[0])];
log('epicondyles', j.elbow);
const joint = near(hum, [...uln, ...rad], 0.005).filter((p) => p[1] < humLow + 0.03);
const jc = mean(joint);
j.elbowC = mid(mid(...j.elbow), jc);
// Forearm rotation: from the centre of the radial head to the head of the ulna
const radTop = Math.max(...rad.map((p) => p[1]));
const ulnLow = Math.min(...uln.map((p) => p[1]));
j.pron = [mean(rad.filter((p) => p[1] > radTop - 0.01)), mean(uln.filter((p) => p[1] > ulnLow + 0.004 && p[1] < ulnLow + 0.014))];
j.wrist = closest(rad, P('lunateR'));
// Knee: the line through the epicondyles of the femur
const femLow = Math.min(...fem.map((p) => p[1]));
const cond = fem.filter((p) => p[1] < femLow + 0.045);
j.knee = [byMin(cond, (p) => p[0]), byMin(cond, (p) => -p[0])];
// Ankle: the line joining the tips of the two malleoli
j.ankle = [byMin(fib, (p) => p[1]), byMin(tib, (p) => p[1])];
// Jaw: the tops of the two condyles (the rearmost high points of the mandible)
const jawBack = Math.min(...man.map((p) => p[2]));
const ram = man.filter((p) => p[2] < jawBack + 0.02);
j.jaw = [byMin(ram.filter((p) => p[0] < 0), (p) => -p[1]), byMin(ram.filter((p) => p[0] > 0), (p) => -p[1])];
// Fingers of the right hand
for (let d = 1; d <= 5; d++) {
  const chain = [`metacarpal-${d}R`, `finger-${d}-proximalR`, ...(d > 1 ? [`finger-${d}-middleR`] : []), `finger-${d}-distalR`];
  for (let i = 1; i < chain.length; i++) {
    const a = P(chain[i - 1]);
    const b = P(chain[i]);
    const [c, r] = sphere(near(a, b, 0.004));
    const touch = closest(a, b);
    j[chain[i]] = r < 0.013 && dist(c, touch) < 0.014 ? c : touch;
  }
}
j['cmc1'] = closest(P('metacarpal-1R'), P('trapeziumR'));
// Centres used for the neck and for joint markers
const V = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1'];
for (let i = 1; i < V.length; i++) j[`${V[i - 1]}-${V[i]}`] = closest(P(V[i - 1]), P(V[i]));
const bx = (pts) => [Math.min(...pts.map((p) => p[2])), Math.max(...pts.map((p) => p[2]))];
const dens = P('C2').sort((a, b) => b[1] - a[1]).slice(0, 25);
j.dens = mean(dens); log('dens', j.dens); log('C2 z range', bx(P('C2')));
j.ao = closest(P('occipitalR'.replace('R', '')), P('C1'));
j.tmj = closest(P('temporalR'), man);
j.disc = mean(P('disc-L3'));
j.pubis = mid(closest(P('hipR'), P('hipL')), closest(P('hipR'), P('hipL')));
j.knee1 = closest(P('femurR'), P('tibiaR'));
j.ankle1 = closest(P('tibiaR'), P('talusR'));
j.subtalar = closest(P('talusR'), P('calcaneusR'));
j.mtp = closest(P('metatarsal-1R'), P('toe-1-proximalR'));
j.midcarpal = closest(P('scaphoidR'), P('trapezoidR'));
j.suture = byMin(P('parietalR'), (p) => -p[1]);
for (const k of Object.keys(j)) j[k] = JSON.parse(JSON.stringify(j[k], (_, x) => (typeof x === 'number' ? +x.toFixed(5) : x)));
for (const k of ['sc', 'ac', 'elbowC', 'pron', 'wrist', 'knee', 'ankle', 'jaw', 'pubis']) log(k, j[k]);

const res = writePack(parts, new URL('../../public/models/skeleton.bin', import.meta.url), { joints: j });
const bones = new Set(parts.filter((p) => !p.meta.k).map((p) => p.meta.id + (p.meta.s ?? '')));
console.log(res, '\nparts', parts.length, 'separate bones', bones.size, '(+ 6 ear bones = ' + (bones.size + 6) + ')');
console.log('ids:', [...new Set(parts.map((p) => p.meta.id))].join(' '));
