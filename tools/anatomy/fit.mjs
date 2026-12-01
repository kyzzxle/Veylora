/**
 * Moves meshes from one body model onto another.
 *  1. align(): finds how each landmark bone maps onto the same bone in the
 *     other body (a best-fit stretch, turn and shift, refined by matching each
 *     point to the nearest point of the other surface)
 *  2. warp(): blends all those matched points into one smooth 3D warp
 *     (a thin-plate spline) and returns a function that moves any point
 */
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/** Points spread evenly over a surface, about `gap` metres apart. */
export function surface({ pos, idx }, gap) {
  const out = [];
  const P = (v) => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [P(idx[i]), P(idx[i + 1]), P(idx[i + 2])];
    const n = Math.max(1, Math.min(60, Math.ceil(Math.sqrt(Math.max(dist2(a, b), dist2(b, c), dist2(a, c))) / gap)));
    for (let u = 0; u < n; u++) {
      for (let v = 0; v < n - u; v++) {
        const s = (u + 1 / 3) / n;
        const t = (v + 1 / 3) / n;
        out.push([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * s + (c[k] - a[k]) * t));
      }
    }
  }
  return out;
}

/** Nearest-point lookup on a grid. */
export function nearest(points, cell = 0.008) {
  const grid = new Map();
  const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
  const c = (v) => Math.floor(v / cell);
  for (const p of points) {
    const k = key(c(p[0]), c(p[1]), c(p[2]));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(p);
  }
  return (q) => {
    let best = Infinity;
    let hit = null;
    for (let r = 0; r < 40; r++) {
      for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) {
        if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== r) continue;
        for (const p of grid.get(key(c(q[0]) + x, c(q[1]) + y, c(q[2]) + z)) ?? []) {
          const d = dist2(p, q);
          if (d < best) (best = d), (hit = p);
        }
      }
      if (hit && Math.sqrt(best) <= r * cell) break;
    }
    return hit;
  };
}

/** Solve A·X = B for several right-hand sides (Gaussian elimination, A is n × (n + m)). */
function solve(A, n) {
  const w = A[0].length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    if (Math.abs(A[c][c]) < 1e-14) throw new Error('cannot solve');
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      if (f) for (let k = c; k < w; k++) A[r][k] -= f * A[c][k];
    }
  }
  for (let c = n - 1; c >= 0; c--) {
    for (let k = n; k < w; k++) {
      let s = A[c][k];
      for (let j = c + 1; j < n; j++) s -= A[c][j] * A[j][k];
      A[c][k] = s / A[c][c];
    }
  }
  return A.slice(0, n).map((r) => r.slice(n));
}

const box = (pts) => [0, 1, 2].map((k) => {
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of pts) (lo = Math.min(lo, p[k])), (hi = Math.max(hi, p[k]));
  return [lo, hi];
});

/** Best affine map from points a to points b, held close to `keep` where a flat or thin shape leaves it unclear. */
function affine(a, b, keep, weight) {
  const c = [0, 1, 2].map((k) => a.reduce((s, p) => s + p[k], 0) / a.length);
  const A = Array.from({ length: 4 }, () => new Float64Array(7));
  const add = (x, y, w) => {
    const row = [...x, 1];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) A[i][j] += w * row[i] * row[j];
      for (let j = 0; j < 3; j++) A[i][4 + j] += w * row[i] * y[j];
    }
  };
  a.forEach((p, i) => add(p.map((v, k) => v - c[k]), b[i], 1 / a.length));
  const h = 0.03;
  for (const s of [[h, 0, 0], [-h, 0, 0], [0, h, 0], [0, -h, 0], [0, 0, h], [0, 0, -h]]) add(s, keep(s.map((v, k) => v + c[k])), weight);
  const X = solve(A, 4);
  return (p) => [0, 1, 2].map((k) => (p[0] - c[0]) * X[0][k] + (p[1] - c[1]) * X[1][k] + (p[2] - c[2]) * X[2][k] + X[3][k]);
}

const quantile = (v, q) => v.slice().sort((a, b) => a - b)[Math.floor((v.length - 1) * q)];

/** Map mesh A onto mesh B. Also returns the typical distance left over (m). */
export function align(A, B, rounds = 40) {
  let src = surface(A, 0.003);
  const step = Math.max(1, Math.floor(src.length / 1500));
  src = src.filter((_, i) => i % step === 0);
  const dst = surface(B, 0.0015);
  const find = nearest(dst);
  const [ba, bb] = [box(src), box(dst)];
  let map = (p) => p.map((v, k) => {
    const size = Math.max(ba[k][1] - ba[k][0], 1e-4);
    const scale = Math.max(0.8, Math.min(1.25, (bb[k][1] - bb[k][0]) / size));
    return (bb[k][0] + bb[k][1]) / 2 + (v - (ba[k][0] + ba[k][1]) / 2) * scale;
  });
  let left = 0;
  for (let i = 0; i < rounds; i++) {
    const moved = src.map(map);
    const hit = moved.map((p) => find(p));
    const d = moved.map((p, j) => Math.sqrt(dist2(p, hit[j])));
    const cut = quantile(d, 0.9); // ignore the worst tenth: detail that only one model has
    const use = [];
    d.forEach((v, j) => v <= cut && use.push(j));
    left = quantile(d, 0.5);
    map = affine(use.map((j) => src[j]), use.map((j) => hit[j]), map, 0.05);
  }
  return { map, left, find, src };
}

/** Up to n points, as far apart from each other as possible. */
export function spread(points, n) {
  const out = [points[0]];
  const d = points.map((p) => dist2(p, points[0]));
  while (out.length < Math.min(n, points.length)) {
    let k = 0;
    for (let i = 1; i < d.length; i++) if (d[i] > d[k]) k = i;
    out.push(points[k]);
    points.forEach((p, i) => (d[i] = Math.min(d[i], dist2(p, points[k]))));
  }
  return out;
}

/** Smooth warp through pairs of points [from, to]. A little smoothing (m) prevents local kinks. */
export function warp(pairs, smooth = 0.002) {
  const n = pairs.length;
  const A = Array.from({ length: n + 4 }, () => new Float64Array(n + 7));
  pairs.forEach(([p, q], i) => {
    for (let j = 0; j < n; j++) A[i][j] = -Math.sqrt(dist2(p, pairs[j][0]));
    A[i][i] += smooth;
    [1, ...p].forEach((v, k) => (A[i][n + k] = A[n + k][i] = v));
    for (let k = 0; k < 3; k++) A[i][n + 4 + k] = q[k] - p[k];
  });
  const X = solve(A, n + 4);
  return (p) => {
    const o = [0, 1, 2].map((k) => p[k] + X[n][k] + X[n + 1][k] * p[0] + X[n + 2][k] * p[1] + X[n + 3][k] * p[2]);
    for (let i = 0; i < n; i++) {
      const r = -Math.sqrt(dist2(p, pairs[i][0]));
      o[0] += X[i][0] * r;
      o[1] += X[i][1] * r;
      o[2] += X[i][2] * r;
    }
    return o;
  };
}
