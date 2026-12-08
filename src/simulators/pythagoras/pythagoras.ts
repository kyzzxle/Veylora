/**
 * The Pythagorean theorem, seen four ways.
 *   squares   Squares built on each side of a triangle. At exactly 90° the two
 *             small squares add up to the big one; open or close the angle and
 *             they no longer do (the converse).
 *   proof     The rearrangement proof: four copies of the triangle inside an
 *             (a + b) square leave c² uncovered, or a² + b² uncovered.
 *   distance  Drag two points on a grid; the distance is a hypotenuse.
 *   ladder    A ladder against a wall: how high does it reach?
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { withAlpha } from '../shared/draw';
import { num, stage2d } from '../shared/stage2d';

type View = 'squares' | 'proof' | 'distance' | 'ladder';
type Pt = [number, number];
const C_A = '#1c7ed6';
const C_B = '#e8590c';
const C_C = '#2f9e44';
const C_T = '#7950f2';
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const seg = (m: number, a: number, b: number) => ease((m - a) / (b - a));
const sq = (v: number) => v * v;
const fmt = (v: number) => num(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2);

export function initPythagoras(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1000] : [1000, 600]));
  const { ctx } = S;

  const st = {
    view: 'squares' as View,
    a: 3,
    b: 4,
    g: 90,
    grid: true,
    P: [1, 1] as Pt,
    Q: [7, 5] as Pt,
    L: 5,
    d: 1.5,
  };
  /** Animation progress (0–1); its meaning depends on the view. */
  let m = 1;
  let sweep = -1;

  /* ---------- Coordinate system (math units, y up) ---------- */
  let k = 40, ox = 0, oy = 0;
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy - y * k;
  function fit(pts: Pt[], R: { x0: number; x1: number; y0: number; y1: number }, maxK = 60) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    k = Math.min((R.x1 - R.x0) / Math.max(maxX - minX, 1e-6), (R.y1 - R.y0) / Math.max(maxY - minY, 1e-6), maxK);
    ox = (R.x0 + R.x1) / 2 - ((minX + maxX) / 2) * k;
    oy = (R.y0 + R.y1) / 2 + ((minY + maxY) / 2) * k;
  }
  function region() {
    const P = S.portrait();
    return {
      P,
      R: P ? { x0: 50, x1: 630, y0: 80, y1: 600 } : { x0: 40, x1: 640, y0: 60, y1: 560 },
      panel: P ? { x: 40, y: 640, w: 600 } : { x: 680, y: 64, w: 290 },
    };
  }

  /* ---------- Drawing helpers ---------- */
  function poly(pts: Pt[], fill: string | null, stroke: string | null, lw = 2.5) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  function label(s: string, x: number, y: number, color = S.pal['sim-text'], px = 17) {
    S.text(s, x, y, { px, weight: 750, color, base: 'middle', bg: true });
  }
  function rightMark(P: Pt, u1: Pt, u2: Pt, size = 0.45) {
    const q = Math.min(size, 16 / k);
    ctx.strokeStyle = S.pal['sim-text'];
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(X(P[0] + u1[0] * q), Y(P[1] + u1[1] * q));
    ctx.lineTo(X(P[0] + (u1[0] + u2[0]) * q), Y(P[1] + (u1[1] + u2[1]) * q));
    ctx.lineTo(X(P[0] + u2[0] * q), Y(P[1] + u2[1] * q));
    ctx.stroke();
  }
  function wrap(s: string, x: number, y: number, maxW: number, px: number, color: string, weight = 600) {
    const lh = px * 1.45;
    let line = '';
    for (const w of s.split(' ')) {
      const test = line ? `${line} ${w}` : w;
      if (S.textWidth(test, px, weight) > maxW && line) {
        S.text(line, x, y, { px, color, align: 'left', weight });
        y += lh;
        line = w;
      } else line = test;
    }
    if (line) S.text(line, x, y, { px, color, align: 'left', weight });
    return y + lh;
  }
  /** Unit grid inside a square with corner P and side directions u, v (unit vectors), side length len. */
  function squareGrid(P: Pt, u: Pt, v: Pt, len: number, color: string) {
    ctx.strokeStyle = withAlpha(color, 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < len - 1e-6; i++) {
      ctx.moveTo(X(P[0] + u[0] * i), Y(P[1] + u[1] * i));
      ctx.lineTo(X(P[0] + u[0] * i + v[0] * len), Y(P[1] + u[1] * i + v[1] * len));
      ctx.moveTo(X(P[0] + v[0] * i), Y(P[1] + v[1] * i));
      ctx.lineTo(X(P[0] + v[0] * i + u[0] * len), Y(P[1] + v[1] * i + u[1] * len));
    }
    ctx.stroke();
  }

  /* ---------- Squares on the sides ---------- */
  function triangle() {
    const g = (st.g * Math.PI) / 180;
    const C: Pt = [0, 0], B: Pt = [st.a, 0], A: Pt = [st.b * Math.cos(g), st.b * Math.sin(g)];
    const c = Math.hypot(A[0] - B[0], A[1] - B[1]);
    return { A, B, C, c };
  }
  /** Square built outward on side P→Q, away from the third vertex R. */
  function outward(P: Pt, Q: Pt, R: Pt) {
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy);
    let n: Pt = [-dy / len, dx / len];
    const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2;
    if ((R[0] - mx) * n[0] + (R[1] - my) * n[1] > 0) n = [-n[0], -n[1]];
    const pts: Pt[] = [P, Q, [Q[0] + n[0] * len, Q[1] + n[1] * len], [P[0] + n[0] * len, P[1] + n[1] * len]];
    const ctr: Pt = [mx + (n[0] * len) / 2, my + (n[1] * len) / 2];
    return { pts, ctr, u: [dx / len, dy / len] as Pt, n, len };
  }
  function drawSquares(R: { x0: number; x1: number; y0: number; y1: number }) {
    const { A, B, C, c } = triangle();
    const sa = outward(C, B, A), sb = outward(A, C, B), sc = outward(B, A, C);
    fit([...sa.pts, ...sb.pts, ...sc.pts], R, 60);
    const sum = sq(st.a) + sq(st.b), c2 = sq(c);
    const right = Math.abs(st.g - 90) < 1e-6;
    for (const [s, col, nm, side, area] of [
      [sa, C_A, 'a', fmt(st.a), fmt(sq(st.a))],
      [sb, C_B, 'b', fmt(st.b), fmt(sq(st.b))],
      [sc, C_C, 'c', num(c, 2), num(c2, 2)],
    ] as const) {
      poly(s.pts, withAlpha(col, 0.3), col);
      if (st.grid) squareGrid(s.pts[0], s.u, s.n, s.len, col);
      const cx = X(s.ctr[0]), cy = Y(s.ctr[1]);
      if (s.len * k >= 80) {
        label(`${nm} = ${side}`, cx, cy - 13, col, 14);
        label(`${nm}² = ${area}`, cx, cy + 13, col, 17);
      } else label(`${nm}² = ${area}`, cx, cy, col, 14);
    }
    poly([A, B, C], withAlpha(S.pal['sim-text'], 0.12), S.pal['sim-text'], 3);
    // Angle at C
    const gr = (st.g * Math.PI) / 180;
    if (right) rightMark(C, [1, 0], [Math.cos(gr), Math.sin(gr)]);
    else {
      ctx.strokeStyle = S.pal.warning;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(0), Y(0), 24, -gr, 0);
      ctx.stroke();
      const gx = Math.cos(gr / 2), gy = Math.sin(gr / 2);
      label(`${st.g}°`, X(0) + gx * 48, Y(0) - gy * 48, S.pal.warning, 14);
    }
    return { sum, c2, right };
  }

  /* ---------- Rearrangement proof ---------- */
  function drawProof(R: { x0: number; x1: number; y0: number; y1: number }) {
    const { a, b } = st;
    const s = a + b;
    fit([[0, 0], [s, s], [-0.2, -0.6], [s + 0.2, s + 0.6]], R, 52);
    poly([[0, 0], [s, 0], [s, s], [0, s]], withAlpha(S.pal['surface-2'], 0.6), S.pal['border-strong'], 2);
    // Leftover areas
    const f1 = 1 - seg(m, 0, 0.12), f2 = seg(m, 0.88, 1);
    if (f1 > 0) {
      ctx.globalAlpha = f1;
      poly([[a, 0], [s, a], [b, s], [0, b]], withAlpha(C_C, 0.55), C_C);
      label(`c² = ${num(a * a + b * b, 2)}`, X(s / 2), Y(s / 2), C_C, 18);
      ctx.globalAlpha = 1;
    }
    if (f2 > 0) {
      ctx.globalAlpha = f2;
      poly([[0, 0], [a, 0], [a, a], [0, a]], withAlpha(C_A, 0.55), C_A);
      poly([[a, a], [s, a], [s, s], [a, s]], withAlpha(C_B, 0.55), C_B);
      label(`a² = ${fmt(a * a)}`, X(a / 2), Y(a / 2), C_A, 16);
      label(`b² = ${fmt(b * b)}`, X(a + b / 2), Y(a + b / 2), C_B, 16);
      ctx.globalAlpha = 1;
    }
    // Four triangles: right-angle corner P, leg a along ua, leg b along ub (ua turned +90°)
    const tri = (P: Pt, ua: Pt): Pt[] => {
      const ub: Pt = [-ua[1], ua[0]];
      return [P, [P[0] + ua[0] * a, P[1] + ua[1] * a], [P[0] + ub[0] * b, P[1] + ub[1] * b]];
    };
    const moves: { from: Pt; to: Pt; ua: Pt; t0: number }[] = [
      { from: [s, 0], to: [s, 0], ua: [0, 1], t0: 0 },
      { from: [0, 0], to: [0, a], ua: [1, 0], t0: 0.12 },
      { from: [s, s], to: [a, s], ua: [-1, 0], t0: 0.37 },
      { from: [0, s], to: [a, a], ua: [0, -1], t0: 0.62 },
    ];
    for (const mv of moves) {
      const e = seg(m, mv.t0, mv.t0 + 0.26);
      const P: Pt = [mv.from[0] + (mv.to[0] - mv.from[0]) * e, mv.from[1] + (mv.to[1] - mv.from[1]) * e];
      const moving = e > 0 && e < 1;
      const pts = tri(P, mv.ua);
      poly(pts, withAlpha(C_T, moving ? 0.85 : 0.65), C_T, 2);
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      if (Math.min(a, b) >= 1.5) S.text('½ab', X(cx), Y(cy), { px: 13, weight: 700, base: 'middle', color: '#fff' });
    }
    // Side labels of the big square
    S.text(`a + b = ${fmt(s)}`, X(s / 2), Y(0) + 30, { px: 15, weight: 700, color: S.pal['text-muted'] });
    S.text(`a`, X(a / 2), Y(0) + 14, { px: 13, color: C_A, weight: 750 });
    S.text(`b`, X(a + b / 2), Y(0) + 14, { px: 13, color: C_B, weight: 750 });
  }

  /* ---------- Distance on a grid ---------- */
  const GW = 10, GH = 8;
  function drawDistance(R: { x0: number; x1: number; y0: number; y1: number }) {
    fit([[-0.4, -0.8], [GW + 0.4, GH + 0.4]], R, 60);
    ctx.strokeStyle = withAlpha(S.pal['text-faint'], 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= GW; x++) {
      ctx.moveTo(X(x), Y(0));
      ctx.lineTo(X(x), Y(GH));
    }
    for (let y = 0; y <= GH; y++) {
      ctx.moveTo(X(0), Y(y));
      ctx.lineTo(X(GW), Y(y));
    }
    ctx.stroke();
    for (let x = 0; x <= GW; x += 2) S.text(String(x), X(x), Y(0) + 20, { px: 12, color: S.pal['text-faint'] });
    for (let y = 2; y <= GH; y += 2) S.text(String(y), X(0) - 14, Y(y), { px: 12, color: S.pal['text-faint'], base: 'middle' });
    const [P, Q] = [st.P, st.Q];
    const corner: Pt = [Q[0], P[1]];
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    const e1 = seg(m, 0, 0.3), e2 = seg(m, 0.3, 0.6), e3 = seg(m, 0.6, 0.95);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (dx) {
      ctx.strokeStyle = C_A;
      ctx.beginPath();
      ctx.moveTo(X(P[0]), Y(P[1]));
      ctx.lineTo(X(P[0] + dx * e1), Y(P[1]));
      ctx.stroke();
      if (e1 > 0.9) label(`across ${Math.abs(dx)}`, X(P[0] + dx / 2), Y(P[1]) + (dy >= 0 ? 20 : -20), C_A, 14);
    }
    if (dy && e2 > 0) {
      ctx.strokeStyle = C_B;
      ctx.beginPath();
      ctx.moveTo(X(corner[0]), Y(corner[1]));
      ctx.lineTo(X(corner[0]), Y(corner[1] + dy * e2));
      ctx.stroke();
      if (e2 > 0.9) label(`${dy > 0 ? 'up' : 'down'} ${Math.abs(dy)}`, X(corner[0]) + (dx >= 0 ? 38 : -38), Y(P[1] + dy / 2), C_B, 14);
    }
    if (dx && dy && e2 >= 1) rightMark(corner, [dx > 0 ? -1 : 1, 0], [0, dy > 0 ? 1 : -1], 0.35);
    if (e3 > 0) {
      ctx.strokeStyle = C_C;
      ctx.beginPath();
      ctx.moveTo(X(P[0]), Y(P[1]));
      ctx.lineTo(X(P[0] + dx * e3), Y(P[1] + dy * e3));
      ctx.stroke();
      if (e3 > 0.9) label(`d = ${num(Math.hypot(dx, dy), 2)}`, X(P[0] + dx / 2) - (dy * 18) / Math.max(1, Math.hypot(dx, dy)), Y(P[1] + dy / 2) - (dx * 18) / Math.max(1, Math.hypot(dx, dy)), C_C, 15);
    }
    ctx.lineCap = 'butt';
    for (const [pt, name] of [[P, 'A'], [Q, 'B']] as const) {
      ctx.fillStyle = drag && drag === pt ? S.pal.accent : S.pal['sim-text'];
      ctx.beginPath();
      ctx.arc(X(pt[0]), Y(pt[1]), 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = S.pal['sim-bg'];
      ctx.lineWidth = 2;
      ctx.stroke();
      S.text(`${name} (${pt[0]}, ${pt[1]})`, X(pt[0]), Y(pt[1]) - 18, { px: 14, weight: 750, bg: true });
    }
  }

  /* ---------- Ladder ---------- */
  function ladderH() {
    return Math.sqrt(Math.max(0, sq(st.L) - sq(st.d)));
  }
  function drawLadder(R: { x0: number; x1: number; y0: number; y1: number }) {
    const { L, d } = st;
    const h = ladderH();
    const E = Math.max(L, 3);
    fit([[-0.32 * E - 0.6, -0.1 * E - 0.4], [E * 1.05 + 0.4, E * 1.02 + 0.2]], R, 90);
    // Ground and wall
    const gx0 = -0.32 * E - 0.6, gx1 = E * 1.05 + 0.4, wallTop = E * 1.02;
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.25);
    ctx.fillRect(X(gx0), Y(0), (gx1 - gx0) * k, 10);
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.35);
    ctx.fillRect(X(-0.1 * E), Y(wallTop), 0.1 * E * k, wallTop * k);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(X(gx0), Y(0));
    ctx.lineTo(X(gx1), Y(0));
    ctx.moveTo(X(0), Y(0));
    ctx.lineTo(X(0), Y(wallTop));
    ctx.stroke();
    // Ladder: two rails and rungs
    const top: Pt = [0, h], foot: Pt = [d, 0];
    const ux = (top[0] - foot[0]) / L, uy = (top[1] - foot[1]) / L;
    const nx = -uy * 0.035 * E, ny = ux * 0.035 * E;
    ctx.strokeStyle = '#c08a3e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(X(foot[0] + nx), Y(foot[1] + ny));
    ctx.lineTo(X(top[0] + nx), Y(top[1] + ny));
    ctx.moveTo(X(foot[0] - nx), Y(foot[1] - ny));
    ctx.lineTo(X(top[0] - nx), Y(top[1] - ny));
    for (let r = L / Math.round(L / 0.4); r < L - 0.1; r += L / Math.round(L / 0.4)) {
      ctx.moveTo(X(foot[0] + ux * r + nx), Y(foot[1] + uy * r + ny));
      ctx.lineTo(X(foot[0] + ux * r - nx), Y(foot[1] + uy * r - ny));
    }
    ctx.lineWidth = 2.5;
    ctx.stroke();
    rightMark([0, 0], [1, 0], [0, 1], 0.4);
    label(`a = ${num(d, 2)} m`, X(d / 2), Y(0) + 24, C_A, 15);
    label(`b = ${num(h, 2)} m`, X(-0.1 * E) - 54, Y(h / 2), C_B, 15);
    label(`c = ${num(L, 2)} m`, X(d / 2) + 46, Y(h / 2) - 6, C_C, 15);
    const ang = (Math.atan2(h, d) * 180) / Math.PI;
    ctx.strokeStyle = S.pal.warning;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(X(d), Y(0), 30, Math.PI, Math.PI + (ang * Math.PI) / 180);
    ctx.stroke();
    S.text(`${num(ang, 0)}°`, X(d) - 48, Y(0) - 14, { px: 13, weight: 750, color: S.pal.warning });
  }

  /* ---------- Story panel ---------- */
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    const { a, b } = st;
    if (st.view === 'squares') {
      const { c } = triangle();
      const sum = sq(a) + sq(b), c2 = sq(c);
      const diff = Math.abs(sum - c2) < 1e-6 ? 0 : sum - c2;
      return {
        title: 'a² + b² = c²',
        lines: [
          'Build a square on every side of the triangle. Each square’s area is its side length squared.',
          diff === 0
            ? `With a right angle, the two smaller squares exactly fill the largest: ${fmt(sq(a))} + ${fmt(sq(b))} = ${fmt(c2)}.`
            : diff > 0
              ? `The angle is less than 90°, so c is shorter: the small squares add to more than c² (${fmt(sum)} > ${num(c2, 2)}).`
              : `The angle is more than 90°, so c is longer: the small squares add to less than c² (${fmt(sum)} < ${num(c2, 2)}).`,
        ],
        result: diff === 0 ? `${fmt(sq(a))} + ${fmt(sq(b))} = ${fmt(c2)}` : `${fmt(sum)} ${diff > 0 ? '>' : '<'} ${num(c2, 2)}`,
        tone: diff === 0 ? C_C : S.pal.warning,
      };
    }
    if (st.view === 'proof') {
      const lines = ['A big square of side a + b holds four copies of the triangle.'];
      lines.push(m < 0.1 ? 'The uncovered space in the middle is a square of side c: area c².' : m < 0.88 ? 'Slide the triangles into new places. The big square and the four triangles do not change…' : '…so the uncovered space has the same area as before. Now it is two squares: a² and b².');
      return { title: 'Same space, rearranged', lines, result: m >= 0.88 ? 'so  c² = a² + b²' : 'c² = ?', tone: C_C };
    }
    if (st.view === 'distance') {
      const dx = st.Q[0] - st.P[0], dy = st.Q[1] - st.P[1];
      return {
        title: 'd = √(Δx² + Δy²)',
        lines: ['Drag points A and B. Going across and then up makes a right triangle, so the straight-line distance is its hypotenuse.'],
        result: `√(${sq(dx)} + ${sq(dy)}) = ${num(Math.hypot(dx, dy), 2)}`,
        tone: C_C,
      };
    }
    const h = ladderH();
    const ang = (Math.atan2(h, st.d) * 180) / Math.PI;
    return {
      title: 'b = √(c² − a²)',
      lines: [
        'The wall, the ground and the ladder make a right triangle. The ladder is the hypotenuse.',
        ang > 80 ? 'Very steep: the ladder could tip backwards.' : ang < 70 ? 'Too shallow: the foot could slide out.' : 'A safe angle, about 75°: the foot is roughly a quarter of the height away from the wall.',
      ],
      result: `√(${fmt(sq(st.L))} − ${num(sq(st.d), 2)}) = ${num(h, 2)} m`,
      tone: ang > 80 || ang < 70 ? S.pal.warning : C_C,
    };
  }

  function render() {
    S.begin();
    const { P, R, panel } = region();
    if (st.view === 'squares') drawSquares(R);
    else if (st.view === 'proof') drawProof(R);
    else if (st.view === 'distance') drawDistance(R);
    else drawLadder(R);
    const s = story();
    let y = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 20);
    y += 66;
    s.lines.forEach((l, i) => (y = wrap(l, panel.x, y, panel.w, 16, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4));
    const fs = P ? 24 : 22;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (P ? 965 : 530) - (parts.length - 1 - i) * 32, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'squares')
      return st.g === 90
        ? 'Try other side lengths, including the famous whole-number triples 3-4-5, 6-8-10 and 5-12-13. Then change the angle away from 90° and watch the equation break.'
        : 'The theorem only works for right angles. Press Start to sweep the angle and watch the sign change from > to = to <.';
    if (st.view === 'proof') return 'Press Start or drag Rearrange. Nothing is stretched or cut: the four triangles just slide, so the uncovered area cannot change.';
    if (st.view === 'distance') return 'Drag A or B to any grid point (or press New points). Press Start to watch the right triangle being drawn.';
    return 'Change the ladder length and how far its foot is from the wall. Press Start to watch the foot slide out and the top slide down.';
  }
  const ui = controls(root);
  function updateUi() {
    const msg = note();
    if (noteEl.textContent !== msg) noteEl.textContent = msg;
    const r = (name: string, lab: string, s: string, tone: 'ok' | 'warn' | 'bad' | null = null) => {
      ui.readout(name, s, tone);
      const dt = root.querySelector(`[data-readout="${name}"]`)?.closest('div')?.querySelector('dt');
      if (dt && dt.textContent !== lab) dt.textContent = lab;
    };
    const { a, b } = st;
    if (st.view === 'squares') {
      const { c } = triangle();
      const eq = Math.abs(sq(a) + sq(b) - sq(c)) < 1e-6;
      r('py1', 'a² + b²', fmt(sq(a) + sq(b)));
      r('py2', 'c²', num(sq(c), 2), eq ? 'ok' : 'warn');
      r('py3', 'Hypotenuse c', num(c, 3));
      r('py4', 'Angle between a and b', `${st.g}°`, eq ? 'ok' : 'warn');
    } else if (st.view === 'proof') {
      r('py1', 'Big square (a + b)²', fmt(sq(a + b)));
      r('py2', 'Four triangles 4 × ½ab', fmt(2 * a * b));
      r('py3', 'Uncovered area', fmt(sq(a) + sq(b)), 'ok');
      r('py4', 'Hypotenuse c', num(Math.hypot(a, b), 3));
    } else if (st.view === 'distance') {
      const dx = st.Q[0] - st.P[0], dy = st.Q[1] - st.P[1];
      r('py1', 'Across Δx', String(Math.abs(dx)));
      r('py2', 'Up or down Δy', String(Math.abs(dy)));
      r('py3', 'Distance AB', num(Math.hypot(dx, dy), 3), 'ok');
      r('py4', 'Walking along the grid', String(Math.abs(dx) + Math.abs(dy)));
    } else {
      const h = ladderH();
      const ang = (Math.atan2(h, st.d) * 180) / Math.PI;
      r('py1', 'Ladder length c', `${num(st.L, 2)} m`);
      r('py2', 'Foot from wall a', `${num(st.d, 2)} m`);
      r('py3', 'Height reached b', `${num(h, 2)} m`, 'ok');
      r('py4', 'Angle with ground', `${num(ang, 0)}°`, ang > 80 || ang < 70 ? 'warn' : 'ok');
    }
    canvas.setAttribute('aria-label', `${viewSel.selectedOptions[0]?.textContent ?? ''}. ${story().lines.join(' ')} ${story().result}`);
  }

  /* ---------- Controls ---------- */
  function showView() {
    root.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => (el.hidden = !el.dataset.views!.split(' ').includes(st.view)));
    canvas.style.touchAction = st.view === 'distance' ? 'none' : '';
    canvas.style.cursor = st.view === 'distance' ? 'grab' : '';
  }
  const aCtl = ui.range('py-a', (v) => String(v), (v) => ((st.a = v), sim.requestRender()));
  const bCtl = ui.range('py-b', (v) => String(v), (v) => ((st.b = v), sim.requestRender()));
  const gCtl = ui.range('py-g', (v) => `${v}°`, (v) => {
    st.g = v;
    sweep = -1;
    sim.pause();
    sim.requestRender();
  });
  const mCtl = ui.range('py-m', (v) => `${Math.round(v)}%`, (v) => {
    m = v / 100;
    sim.pause();
    sim.requestRender();
  });
  const setM = (v: number) => {
    m = v;
    mCtl.set(Math.round(v * 100), false);
  };
  const gridCtl = ui.toggle('py-grid', (v) => ((st.grid = v), sim.requestRender()));
  const LCtl = ui.range('py-L', (v) => `${v} m`, (v) => {
    st.L = v;
    if (st.d > v - 0.1) {
      st.d = Math.max(0.1, +(v - 0.1).toFixed(1));
      dCtl.set(st.d, false);
    }
    sim.requestRender();
  });
  const dCtl = ui.range('py-d', (v) => `${v} m`, (v) => {
    st.d = Math.min(v, st.L - 0.1);
    if (st.d !== v) dCtl.set(+st.d.toFixed(1), false);
    sim.pause();
    sim.requestRender();
  });
  root.querySelectorAll<HTMLButtonElement>('[data-triple]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const [a, b] = btn.dataset.triple!.split(',').map(Number);
      st.a = a;
      st.b = b;
      st.g = 90;
      aCtl.set(a, false);
      bCtl.set(b, false);
      gCtl.set(90, false);
      sim.requestRender();
    }),
  );
  root.querySelector('[data-random]')?.addEventListener('click', () => {
    const rnd = (n: number) => Math.floor(Math.random() * (n + 1));
    do {
      st.P = [rnd(GW), rnd(GH)];
      st.Q = [rnd(GW), rnd(GH)];
    } while (st.P[0] === st.Q[0] || st.P[1] === st.Q[1]);
    setM(1);
    sim.requestRender();
  });
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    if (st.view === 'proof' || st.view === 'distance') {
      setM(0);
      sim.play();
    } else {
      setM(1);
      sim.pause();
      sim.requestRender();
    }
  });

  /* ---------- Dragging points (distance view) ---------- */
  let drag: Pt | null = null;
  function gridPoint(e: PointerEvent): Pt {
    const rect = canvas.getBoundingClientRect();
    const [bx, by] = S.toBox(e.clientX - rect.left, e.clientY - rect.top);
    return [(bx - ox) / k, (oy - by) / k];
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (st.view !== 'distance') return;
    const [x, y] = gridPoint(e);
    const dP = Math.hypot(x - st.P[0], y - st.P[1]), dQ = Math.hypot(x - st.Q[0], y - st.Q[1]);
    const best = dP <= dQ ? st.P : st.Q;
    if (Math.min(dP, dQ) > 1.2) return;
    drag = best;
    setM(1);
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    sim.requestRender();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const [x, y] = gridPoint(e);
    const nx = Math.max(0, Math.min(GW, Math.round(x))), ny = Math.max(0, Math.min(GH, Math.round(y)));
    const other = drag === st.P ? st.Q : st.P;
    if ((nx !== drag[0] || ny !== drag[1]) && !(nx === other[0] && ny === other[1])) {
      drag[0] = nx;
      drag[1] = ny;
      sim.requestRender();
    }
  });
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    canvas.style.cursor = 'grab';
    sim.announce(`Distance from A to B is ${num(Math.hypot(st.Q[0] - st.P[0], st.Q[1] - st.P[1]), 2)}.`);
    sim.requestRender();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function step(dt: number) {
    if (st.view === 'squares') {
      // Sweep the angle 60° → 120° → 90°
      sweep += dt / 3.2;
      const t = Math.min(1, sweep);
      const g = t < 0.4 ? 60 + (t / 0.4) * 60 : 120 - ((t - 0.4) / 0.6) * 30;
      st.g = Math.round(g);
      gCtl.set(st.g, false);
      if (t >= 1) {
        sweep = -1;
        sim.pause();
      }
      return;
    }
    if (st.view === 'ladder') {
      st.d = Math.min(st.L - 0.1, st.d + dt * 0.8);
      dCtl.set(+st.d.toFixed(1), false);
      if (st.d >= st.L - 0.1) sim.pause();
      return;
    }
    setM(Math.min(1, m + dt / (st.view === 'proof' ? 5 : 2.5)));
    if (m >= 1) sim.pause();
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (!on) return;
      if (st.view === 'squares') sweep = 0;
      else if (st.view === 'ladder') {
        if (st.d >= st.L - 0.2) st.d = 0.5;
      } else if (m >= 1) setM(0);
    },
    reset() {
      Object.assign(st, { view: 'squares', a: 3, b: 4, g: 90, grid: true, P: [1, 1], Q: [7, 5], L: 5, d: 1.5 });
      viewSel.value = 'squares';
      aCtl.set(3, false);
      bCtl.set(4, false);
      gCtl.set(90, false);
      gridCtl.set(true, false);
      LCtl.set(5, false);
      dCtl.set(1.5, false);
      sweep = -1;
      setM(1);
      showView();
    },
  });
  showView();
  sim.requestRender();
}
