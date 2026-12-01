/**
 * Builds the muscle models for the muscular system simulator.
 *
 *   node tools/anatomy/build-muscles.mjs --names names.json
 *     (writes the list of Z-Anatomy meshes for export-zanatomy.py)
 *   node tools/anatomy/build-muscles.mjs <folder with the FJ*.obj files> <Z-Anatomy OBJ folder>
 *
 * It writes two files, kept apart because their licences differ:
 *
 * public/models/muscles.bin: from BodyParts3D, © The Database Center for Life
 *   Science, licensed under CC Attribution 4.0 International.
 *   Changes made: simplified, rotated to Y-up metres, second copies removed,
 *   the swapped left and right labels of flexor pollicis brevis corrected,
 *   and the right longus colli made by mirroring the left one.
 *
 * public/models/muscles-zanatomy.bin: from Z-Anatomy, the libre 3D atlas of
 *   anatomy, CC BY-SA 4.0 (itself based on BodyParts3D). This file is shared
 *   under the same licence, CC BY-SA 4.0.
 *   Changes made: simplified, rotated to Y-up metres, and reshaped to fit the
 *   BodyParts3D skeleton, using matching bones as landmarks.
 */
import { closeSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { align, spread, warp } from './fit.mjs';
import { BP, BP_LEFT, BP_MIRROR, BP_SKIP, BP_SWAPPED, BP_UNNAMED, FIT, FIT_MUSCLES, ZA } from './muscle-parts.mjs';
import { readObj, readPack, simplify, tendons, writePack } from './pack.mjs';

if (process.argv[2] === '--names') {
  const names = [...Object.values(ZA).flatMap((z) => z.parts), ...Object.values(FIT).flatMap(Object.keys), ...Object.values(FIT_MUSCLES).flatMap(Object.keys)];
  writeFileSync(process.argv[3], JSON.stringify([...new Set(names)]));
  process.exit();
}
const [bpDir, zaDir] = process.argv.slice(2);
const models = new URL('../../public/models/', import.meta.url);

/** Error limit in mm: small muscles keep more detail. */
const limit = (m, id) => {
  if (/intercostals|levatores/.test(id)) return 1.2;
  if (/eyeball|iris|lens/.test(id)) return 0.05;
  const size = [0, 1, 2].map((k) => {
    let lo = 1e9;
    let hi = -1e9;
    for (let i = k; i < m.pos.length; i += 3) (lo = Math.min(lo, m.pos[i])), (hi = Math.max(hi, m.pos[i]));
    return hi - lo;
  });
  return Math.max(0.2, Math.min(0.8, Math.hypot(...size) * 4));
};

/** Long limb muscles, whose thin ends are coloured as tendons. */
const CORDS = /^(biceps-brachii|flexor-(carpi|digitorum-(super|prof)|pollicis-longus|digitorum-longus|hallucis-longus)|palmaris|brachioradialis|extensor-(carpi|digitorum$|digiti|pollicis|indicis|hallucis|digitorum-longus)|abductor-pollicis-longus|sartorius|gracilis|rectus-femoris|semi(tend|memb)|biceps-femoris|tibialis|fibularis|gastrocnemius|plantaris|digastric|omohyoid)/;
/** Flat strap muscles are thin all along, so only this much of the lower end (m) can be tendon. */
const STRAPS = { sartorius: 0.07, gracilis: 0.13 };
const finish = (part) => {
  const { id } = part.meta;
  if (!CORDS.test(id)) return part;
  const ten = tendons(part);
  if (STRAPS[id]) {
    const low = part.pos.reduce((m, v, i) => (i % 3 === 1 ? Math.min(m, v) : m), 9);
    ten.forEach((_, i) => {
      if (part.pos[i * 3 + 1] > low + STRAPS[id]) ten[i] = 0;
    });
  }
  return { ...part, ten };
};

/* ---------- BodyParts3D ---------- */
const title = (file) => {
  const fd = openSync(join(bpDir, file), 'r');
  const b = Buffer.alloc(1200);
  readSync(fd, b, 0, 1200, 0);
  closeSync(fd);
  return /# English name : (.*)/.exec(b.toString())?.[1].trim().toLowerCase() ?? '';
};
const owner = new Map();
for (const table of [BP, BP_MIRROR]) for (const [id, names] of Object.entries(table)) for (const n of names) owner.set(n, id);
const bp = [];
const full = {};
const used = new Set();
const unused = [];
for (const f of readdirSync(bpDir).sort()) {
  const file = /^(FJ\d+M?)\.obj$/.exec(f)?.[1];
  if (!file || BP_SKIP.has(file)) continue;
  const name = BP_UNNAMED[file] ?? (BP_LEFT.test(file) ? 'left ' : '') + title(f);
  const base = name.replace(/\b(left|right)\b ?/g, '').trim();
  const id = owner.get(base);
  const n = parseInt(file.slice(2));
  if (!id) {
    if (n >= 1382 && n <= 1601) unused.push(`${file} ${name}`);
    continue;
  }
  used.add(base);
  const mid = ['linea-alba', 'diaphragm', 'thyroid-cartilage', 'cricoid-cartilage'].includes(id);
  let s = mid ? '' : /\bleft\b/.test(name) ? 'L' : /\bright\b/.test(name) ? 'R' : '';
  if (BP_SWAPPED.has(file)) s = s === 'L' ? 'R' : 'L';
  if (!mid && !s) throw new Error(`no side: ${file} ${name}`);
  const mesh = readObj(join(bpDir, f));
  // Check the side against the mesh itself: the person's right is −X
  let x = 0;
  for (let i = 0; i < mesh.pos.length; i += 3) x += mesh.pos[i];
  if (!mid && x > 0 !== (s === 'L')) throw new Error(`wrong side? ${file} ${name}`);
  full[base + s] = mesh;
  bp.push(finish({ name: file, meta: { id, ...(s && { s }) }, ...simplify(mesh, limit(mesh, id)) }));
  if (BP_MIRROR[id]) {
    const m = { pos: mesh.pos.map((v, i) => (i % 3 ? v : -v)), idx: mesh.idx.slice() };
    for (let i = 0; i < m.idx.length; i += 3) [m.idx[i], m.idx[i + 1]] = [m.idx[i + 1], m.idx[i]];
    bp.push({ name: file, meta: { id, s: 'R' }, ...simplify(m, limit(m, id)) });
  }
}
const never = [...owner.keys()].filter((n) => !used.has(n));
if (never.length) throw new Error('not found in BodyParts3D: ' + never.join('; '));
console.log('BodyParts3D muscle files not used:', unused.join('; ') || 'none');

/* ---------- Z-Anatomy, fitted to the BodyParts3D skeleton ---------- */
const zaFiles = new Set(readdirSync(zaDir));
const zaFile = (name) => name.replace(/[^A-Za-z0-9]+/g, '_') + '.obj';
const sides = (base) =>
  [['.r', 'R'], ['.l', 'L'], ['', '']].filter(([e]) => zaFiles.has(zaFile(base + e))).map(([e, s]) => [zaFile(base + e), s]);
const skeleton = readPack(new URL('skeleton.bin', models)).parts;
const bone = (id, s) => {
  const [a, p] = id.split(':');
  return skeleton.find((b) => b.meta.id === a && (b.meta.s ?? '') === s && (!p || b.meta.p === p));
};
const cache = new Map();
const maps = {};
for (const [name, bones] of Object.entries(FIT)) {
  const pairs = [];
  const worst = [];
  const use = (file, target, count) => {
    if (!cache.has(file)) cache.set(file, align(readObj(join(zaDir, file)), target));
    const { map, left, find, src } = cache.get(file);
    worst.push([+(left * 1000).toFixed(2), file]);
    for (const p of spread(src, count)) pairs.push([p, find(map(p))]);
  };
  for (const [source, id] of Object.entries(bones)) {
    const found = sides(source);
    if (!found.length) throw new Error('no Z-Anatomy mesh: ' + source);
    for (const [file, s] of found) {
      const target = bone(id, s);
      if (target) use(file, target, /hip|scapula|humerus|femur|tibia|rib|sacrum|mandible|parietal|frontal|occipital/.test(id) ? 14 : 8);
      else console.log('no matching bone for', source, s);
    }
  }
  for (const [source, id] of Object.entries(FIT_MUSCLES[name] ?? {})) {
    for (const [file, s] of sides(source)) use(file, full[id + s], 50);
  }
  worst.sort((a, b) => b[0] - a[0]);
  maps[name] = warp(pairs);
  const err = pairs.map(([a, b]) => Math.hypot(...maps[name](a).map((v, k) => v - b[k])) * 1000).sort((a, b) => a - b);
  console.log(
    `fit ${name}: ${pairs.length} landmarks, off by ${err[err.length >> 1].toFixed(2)} mm (median) or ${err[Math.floor(err.length * 0.95)].toFixed(2)} mm (95%) after the warp.`,
    'Least similar shapes:', worst.slice(0, 5).map((w) => w.join(' ')).join(', '),
  );
}
const za = [];
for (const [id, { fit, parts }] of Object.entries(ZA)) {
  for (const base of parts) {
    const found = sides(base);
    if (!found.length) throw new Error('no Z-Anatomy mesh: ' + base);
    for (const [file, s] of found) {
      const mesh = readObj(join(zaDir, file));
      for (let i = 0; i < mesh.pos.length; i += 3) mesh.pos.set(maps[fit]([mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]]), i);
      za.push({ name: file, meta: { id, ...(s && { s }) }, ...simplify(mesh, limit(mesh, id)) });
    }
  }
}
const save = (name, parts, extra) => {
  const r = writePack(parts, new URL(name, models), extra);
  console.log(`${name}: ${r.kb} KB, ${r.tris} triangles, ${parts.length} parts`);
};
save('muscles.bin', bp, { license: 'CC BY 4.0. BodyParts3D, (c) The Database Center for Life Science' });
save('muscles-zanatomy.bin', za, { license: 'CC BY-SA 4.0. Adapted from Z-Anatomy, the libre 3D atlas of anatomy, which is based on BodyParts3D' });
