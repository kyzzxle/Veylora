/**
 * Algebra tiles: multiplying and factoring with areas.
 *   expand   (px + a)(qx + b) as a rectangle of tiles: x² squares, x strips and
 *            unit squares. Negative tiles are red; a red and a green x strip
 *            cancel as a zero pair.
 *   factor   Pick the numbers for (px + m)(x + n) and see whether your rectangle
 *            uses exactly the tiles of the target expression.
 *   special  (a + b)² and a² − b² as pictures of squares and rectangles.
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { withAlpha } from '../shared/draw';
import { stage2d } from '../shared/stage2d';

type View = 'expand' | 'factor' | 'special';
type Kind = 'sq' | 'diff';
const C_X2 = '#1c7ed6';
const C_X = '#2f9e44';
const C_1 = '#f59f00';
const C_NEG = '#e03131';
const C_AB = '#7950f2';
const XL = 3.3; // the drawn length of "x" in unit lengths: deliberately not a whole number
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const seg = (m: number, a: number, b: number) => ease((m - a) / (b - a));
const MINUS = '−';

/** "2x² − 3x + 1" from coefficients. */
export function polyText(A: number, B: number, C: number) {
  const parts: string[] = [];
  const term = (c: number, v: string) => {
    if (!c) return;
    const abs = Math.abs(c);
    const body = v ? `${abs === 1 ? '' : abs}${v}` : String(abs);
    parts.push(parts.length ? `${c < 0 ? MINUS : '+'} ${body}` : `${c < 0 ? MINUS : ''}${body}`);
  };
  term(A, 'x²');
  term(B, 'x');
  term(C, '');
  return parts.length ? parts.join(' ') : '0';
}
/** "(2x + 3)" from p and a. */
export function factorText(p: number, a: number) {
  const x = `${p === 1 ? '' : p}x`;
  return a === 0 ? x : `(${x} ${a < 0 ? MINUS : '+'} ${Math.abs(a)})`;
}

/** "(x + 3)(x − 2)", "x(x + 2)" or "x × 2x" for (px + a)(qx + b). */
export function productText(p: number, a: number, q: number, b: number) {
  const f1 = factorText(p, a), f2 = factorText(q, b);
  if (!a && !b) return `${f1} × ${f2}`;
  if (!a) return `${f1}${f2}`;
  if (!b) return `${f2}${f1}`;
  return `${f1}${f2}`;
}

const PUZZLES: Record<string, { p: number; A: number; B: number; C: number }> = {
  '1': { p: 1, A: 1, B: 5, C: 6 },
  '2': { p: 1, A: 1, B: 7, C: 12 },
  '3': { p: 1, A: 1, B: 6, C: 9 },
  '4': { p: 1, A: 1, B: 2, C: -8 },
  '5': { p: 1, A: 1, B: -5, C: 6 },
  '6': { p: 1, A: 1, B: 0, C: -9 },
  '7': { p: 2, A: 2, B: 7, C: 3 },
};

export function initTiles(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const puzzleSel = root.querySelector<HTMLSelectElement>('[data-puzzle]')!;
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1000] : [1000, 600]));
  const { ctx } = S;

  const st = { view: 'expand' as View, p: 1, a: 3, q: 1, b: 2, puzzle: '1', m: 1, n: 1, kind: 'sq' as Kind, sa: 5, sb: 2 };
  /** Animation progress 0–1. */
  let t = 1;

  /* ---------- Layout ---------- */
  let u = 30, ox = 0, oy = 0;
  const X = (x: number) => ox + x * u;
  const Y = (y: number) => oy + y * u; // y grows downward here, like reading a table
  function region() {
    const P = S.portrait();
    return {
      P,
      R: P ? { x0: 30, x1: 650, y0: 60, y1: 640 } : { x0: 24, x1: 640, y0: 56, y1: 580 },
      panel: P ? { x: 40, y: 670, w: 600 } : { x: 670, y: 60, w: 300 },
    };
  }
  function fitBox(w: number, h: number, R: { x0: number; x1: number; y0: number; y1: number }, cap = 60) {
    u = Math.min((R.x1 - R.x0) / w, (R.y1 - R.y0) / h, cap);
    ox = (R.x0 + R.x1) / 2 - (w * u) / 2;
    oy = (R.y0 + R.y1) / 2 - (h * u) / 2;
  }

  /* ---------- Tiles ---------- */
  function tile(x: number, y: number, w: number, h: number, color: string, alpha: number, txt: string, faded = false) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha * (faded ? 0.28 : 1);
    const px = X(x) + 1.5, py = Y(y) + 1.5, pw = w * u - 3, ph = h * u - 3;
    ctx.fillStyle = withAlpha(color, 0.88);
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, Math.min(5, u * 0.15));
    ctx.fill();
    const g = ctx.createLinearGradient(0, py, 0, py + ph);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = withAlpha('#000000', 0.25);
    ctx.lineWidth = 1;
    ctx.stroke();
    const fs = Math.min(18, Math.min(pw, ph) * 0.55);
    if (txt && fs * S.k >= 7) {
      ctx.fillStyle = '#fff';
      ctx.font = `750 ${fs}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, px + pw / 2, py + ph / 2 + 1);
    }
    if (faded) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = S.pal['sim-text'];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 4, py + 4);
      ctx.lineTo(px + pw - 4, py + ph - 4);
      ctx.moveTo(px + pw - 4, py + 4);
      ctx.lineTo(px + 4, py + ph - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  interface Model {
    A: number;
    Bh: number; // x strips from (unit rows) × (x columns)
    Bv: number; // x strips from (x rows) × (unit columns)
    C: number;
    pairs: number;
  }
  function counts(p: number, a: number, q: number, b: number): Model {
    const Bh = a * q, Bv = p * b;
    const pairs = Bh * Bv < 0 ? Math.min(Math.abs(Bh), Math.abs(Bv)) : 0;
    return { A: p * q, Bh, Bv, C: a * b, pairs };
  }

  /** Draw the area model of (px + a)(qx + b) in region R, animated by t. */
  function areaModel(p: number, a: number, q: number, b: number, R: { x0: number; x1: number; y0: number; y1: number }, tt: number) {
    const W = 1.4 + q * XL + Math.abs(b), H = 1.4 + p * XL + Math.abs(a);
    fitBox(W + 0.4, H + 0.4, R, 56);
    ox += 0.2 * u;
    oy += 0.2 * u;
    const gx = 1.4, gy = 1.4;
    // Factor tiles along the top (second factor) and the left (first factor)
    const cols: { w: number; sign: number; isX: boolean }[] = [];
    for (let i = 0; i < q; i++) cols.push({ w: XL, sign: 1, isX: true });
    for (let i = 0; i < Math.abs(b); i++) cols.push({ w: 1, sign: Math.sign(b), isX: false });
    const rows: { h: number; sign: number; isX: boolean }[] = [];
    for (let i = 0; i < p; i++) rows.push({ h: XL, sign: 1, isX: true });
    for (let i = 0; i < Math.abs(a); i++) rows.push({ h: 1, sign: Math.sign(a), isX: false });
    let cx = gx;
    for (const c of cols) {
      tile(cx, 0, c.w, 1, c.isX ? C_X : c.sign < 0 ? C_NEG : C_1, 1, c.isX ? 'x' : c.sign < 0 ? '−1' : '1');
      cx += c.w;
    }
    let ry = gy;
    for (const r of rows) {
      tile(0, ry, 1, r.h, r.isX ? C_X : r.sign < 0 ? C_NEG : C_1, 1, r.isX ? 'x' : r.sign < 0 ? '−1' : '1');
      ry += r.h;
    }
    // Frame lines
    ctx.strokeStyle = withAlpha(S.pal['text-faint'], 0.6);
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(X(gx), Y(gy), (cx - gx) * u, (ry - gy) * u);
    ctx.setLineDash([]);
    S.text('×', X(0.5), Y(0.75), { px: 22, weight: 800, color: S.pal['text-muted'], base: 'middle' });
    // Product tiles, in order: x², x strips, units
    const { pairs } = counts(p, a, q, b);
    let fadedH = 0, fadedV = 0;
    const cancel = seg(tt, 0.86, 0.98) > 0.5;
    const groupAlpha = (kind: 'x2' | 'x' | '1', idx: number, total: number) => {
      const [s0, s1] = kind === 'x2' ? [0.08, 0.38] : kind === 'x' ? [0.38, 0.66] : [0.66, 0.84];
      const per = (s1 - s0) / Math.max(1, total);
      return Math.max(0, Math.min(1, (tt - (s0 + idx * per)) / Math.max(per, 0.02)));
    };
    const tally = { x2: 0, x: 0, one: 0 };
    const totals = { x2: p * q, x: p * Math.abs(b) + Math.abs(a) * q, one: Math.abs(a * b) };
    let y = gy;
    for (const r of rows) {
      let x = gx;
      for (const c of cols) {
        const sign = r.sign * c.sign;
        if (r.isX && c.isX) tile(x, y, c.w, r.h, C_X2, groupAlpha('x2', tally.x2++, totals.x2), 'x²');
        else if (r.isX || c.isX) {
          const vertical = r.isX; // x rows × unit columns
          let faded = false;
          if (cancel && pairs) {
            if (vertical && fadedV < pairs) faded = (fadedV++, true);
            if (!vertical && fadedH < pairs) faded = (fadedH++, true);
          }
          tile(x, y, c.w, r.h, sign < 0 ? C_NEG : C_X, groupAlpha('x', tally.x++, totals.x), sign < 0 ? '−x' : 'x', faded);
        } else tile(x, y, c.w, r.h, sign < 0 ? C_NEG : C_1, groupAlpha('1', tally.one++, totals.one), '', false);
        x += c.w;
      }
      y += r.h;
    }
  }

  /* ---------- Special products ---------- */
  function special(R: { x0: number; x1: number; y0: number; y1: number }) {
    const { sa: a, sb: b } = st;
    if (st.kind === 'sq') {
      const s = a + b;
      fitBox(s + 2.4, s + 2.4, R, 60);
      const gap = (1 - seg(t, 0.1, 0.8)) * 0.8;
      const piece = (x: number, y: number, w: number, h: number, col: string, txt: string, dx: number, dy: number) => {
        const px = X(1.2 + x + dx * gap), py = Y(1.2 + y + dy * gap);
        ctx.fillStyle = withAlpha(col, 0.75);
        ctx.fillRect(px, py, w * u, h * u);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, w * u, h * u);
        S.text(txt, px + (w * u) / 2, py + (h * u) / 2, { px: 18, weight: 800, color: '#fff', base: 'middle' });
      };
      piece(0, 0, a, a, C_X2, `a² = ${a * a}`, -1, -1);
      piece(a, 0, b, a, C_AB, `ab`, 1, -1);
      piece(0, a, a, b, C_AB, `ab = ${a * b}`, -1, 1);
      piece(a, a, b, b, C_1, `b²`, 1, 1);
      S.text(`a = ${a}`, X(1.2 + a / 2), Y(1.2) - 16 - gap * u, { px: 15, weight: 750, color: C_X2 });
      S.text(`b = ${b}`, X(1.2 + a + b / 2) + gap * u, Y(1.2) - 16 - gap * u, { px: 15, weight: 750, color: C_1 });
      S.text(`a + b = ${a + b}`, X(1.2 + s / 2), Y(1.2 + s) + 30 + gap * u, { px: 15, weight: 750, color: S.pal['text-muted'] });
      return;
    }
    // a² − b²: an L shape cut and rearranged into (a + b)(a − b)
    const d = a - b;
    fitBox(a + b + 2, a + 2.2, R, 60);
    const e = seg(t, 0.15, 0.9);
    const x0 = 1, y0 = 1.2;
    // Missing corner
    ctx.save();
    ctx.globalAlpha = 1 - e;
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = withAlpha(C_NEG, 0.8);
    ctx.lineWidth = 2;
    ctx.strokeRect(X(x0 + d), Y(y0), b * u, b * u);
    ctx.restore();
    if (e < 0.1) S.text(`b² = ${b * b} removed`, X(x0 + d + b / 2), Y(y0 + b / 2), { px: 14, weight: 750, color: C_NEG, base: 'middle' });
    // Bottom part: a wide, d tall (stays)
    ctx.fillStyle = withAlpha(C_X2, 0.75);
    ctx.fillRect(X(x0), Y(y0 + b), a * u, d * u);
    ctx.strokeStyle = C_X2;
    ctx.lineWidth = 2;
    ctx.strokeRect(X(x0), Y(y0 + b), a * u, d * u);
    // Moving part: d wide, b tall at the top left → turned a quarter turn to the right end
    const c0 = [x0 + d / 2, y0 + b / 2], c1 = [x0 + a + b / 2, y0 + b + d / 2];
    const cx = c0[0] + (c1[0] - c0[0]) * e, cy = c0[1] + (c1[1] - c0[1]) * e;
    ctx.save();
    ctx.translate(X(cx), Y(cy));
    ctx.rotate((Math.PI / 2) * e);
    ctx.fillStyle = withAlpha(C_AB, 0.8);
    ctx.fillRect((-d / 2) * u, (-b / 2) * u, d * u, b * u);
    ctx.strokeStyle = C_AB;
    ctx.strokeRect((-d / 2) * u, (-b / 2) * u, d * u, b * u);
    ctx.restore();
    if (e >= 1) {
      S.text(`a + b = ${a + b}`, X(x0 + (a + b) / 2), Y(y0 + a) + 28, { px: 15, weight: 750, color: S.pal['text-muted'] });
      S.text(`a − b = ${d}`, X(x0) - 10, Y(y0 + b + d / 2), { px: 15, weight: 750, color: S.pal['text-muted'], align: 'right', base: 'middle' });
    } else {
      S.text(`a = ${a}`, X(x0 + a / 2), Y(y0 + a) + 28, { px: 15, weight: 750, color: S.pal['text-muted'] });
      S.text(`a = ${a}`, X(x0) - 10, Y(y0 + a / 2), { px: 15, weight: 750, color: S.pal['text-muted'], align: 'right', base: 'middle' });
    }
  }

  /* ---------- Story panel ---------- */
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
  function factorState() {
    const pz = PUZZLES[st.puzzle];
    const mine = counts(pz.p, st.m, 1, st.n);
    const B = mine.Bh + mine.Bv;
    const ok = mine.A === pz.A && B === pz.B && mine.C === pz.C;
    return { pz, mine, B, ok };
  }
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    if (st.view === 'expand') {
      const { p, a, q, b } = st;
      const k = counts(p, a, q, b);
      const B = k.Bh + k.Bv;
      const lines = [
        'The two factors are the sides of a rectangle. Every tile inside is one side tile times one top tile.',
        'x × x makes an x² square, x × 1 makes an x strip, and 1 × 1 makes a unit square. A negative times a positive is negative (red).',
      ];
      if (k.pairs) lines.push(`A green x strip and a red x strip cancel: ${k.pairs} zero pair${k.pairs > 1 ? 's' : ''}.`);
      return {
        title: productText(p, a, q, b),
        lines,
        result: t >= 0.86 ? `= ${polyText(k.A, B, k.C)}` : '= ?',
        tone: C_X,
      };
    }
    if (st.view === 'factor') {
      const { pz, mine, B, ok } = factorState();
      const lines = [`Build a rectangle that uses exactly the tiles of ${polyText(pz.A, pz.B, pz.C)}.`];
      if (ok) lines.push('It fits: every tile is used and the shape is a rectangle, so the sides are the factors.');
      else {
        if (mine.C !== pz.C) lines.push(`The unit squares make ${mine.C}, but ${pz.C} are needed. Which two numbers multiply to ${pz.C}${pz.p > 1 ? ' (with the 2)' : ''}?`);
        if (B !== pz.B) lines.push(`The x strips add to ${B}, but ${pz.B} are needed.`);
      }
      return { title: polyText(pz.A, pz.B, pz.C), lines, result: ok ? `= ${productText(pz.p, st.m, 1, st.n)}` : `≠ ${productText(pz.p, st.m, 1, st.n)}`, tone: ok ? C_X : S.pal.warning };
    }
    const { sa: a, sb: b } = st;
    if (st.kind === 'sq')
      return {
        title: '(a + b)² = a² + 2ab + b²',
        lines: [
          'A square with side a + b splits into four pieces: one a², one b² and two ab rectangles.',
          'A common mistake is (a + b)² = a² + b². The picture shows what it forgets: the two ab rectangles.',
        ],
        result: `${(a + b) ** 2} = ${a * a} + ${2 * a * b} + ${b * b}`,
        tone: C_X,
      };
    return {
      title: 'a² − b² = (a + b)(a − b)',
      lines: [
        'Cut a b × b square from the corner of an a × a square. What is left has area a² − b².',
        'Cut off one strip, give it a quarter turn and move it to the end: it becomes a rectangle a + b long and a − b tall.',
      ],
      result: `${a * a} − ${b * b} = ${a + b} × ${a - b}`,
      tone: C_X,
    };
  }

  function render() {
    S.begin();
    const { P, R, panel } = region();
    if (st.view === 'expand') areaModel(st.p, st.a, st.q, st.b, R, t);
    else if (st.view === 'factor') areaModel(PUZZLES[st.puzzle].p, st.m, 1, st.n, R, t);
    else special(R);
    const s = story();
    let y = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 19);
    y += 62;
    if (st.view === 'factor') {
      // Target tiles against your rectangle
      const { pz, mine, B } = factorState();
      const rowsT: [string, number, number][] = [
        ['x² tiles', pz.A, mine.A],
        ['x strips (net)', pz.B, B],
        ['unit squares (net)', pz.C, mine.C],
      ];
      S.text('needed', panel.x + panel.w * 0.66, y, { px: 13, color: S.pal['text-faint'], weight: 700 });
      S.text('yours', panel.x + panel.w * 0.88, y, { px: 13, color: S.pal['text-faint'], weight: 700 });
      y += 26;
      for (const [lab, need, have] of rowsT) {
        S.text(lab, panel.x, y, { px: 15, align: 'left', color: S.pal['text-muted'] });
        S.text(String(need), panel.x + panel.w * 0.66, y, { px: 17, weight: 800 });
        S.text(String(have), panel.x + panel.w * 0.88, y, { px: 17, weight: 800, color: need === have ? C_X : C_NEG });
        y += 28;
      }
      y += 10;
    }
    s.lines.forEach((l, i) => (y = wrap(l, panel.x, y, panel.w, 15, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 3));
    const fs = P ? 24 : 21;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (P ? 975 : 548) - (parts.length - 1 - i) * 30, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'expand') return 'Choose the two factors. Press Start to watch the rectangle fill: x² squares first, then x strips, then unit squares, and finally zero pairs cancel.';
    if (st.view === 'factor') return 'Factoring runs multiplication backwards: find the side lengths of the rectangle. Change m and n until the needed and yours columns match.';
    return st.kind === 'sq'
      ? 'Press Start to push the four pieces together. Try numbers: with a = 5 and b = 2, (5 + 2)² = 49, but 5² + 2² is only 29.'
      : 'Press Start to watch the strip move. With a = 5 and b = 2: 25 − 4 = 21 = 7 × 3. This is a quick mental-maths trick, too: 21 × 19 = 20² − 1² = 399.';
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
    if (st.view === 'expand') {
      const k = counts(st.p, st.a, st.q, st.b);
      r('t1', 'x² tiles', String(k.A));
      r('t2', 'x strips (net)', String(k.Bh + k.Bv));
      r('t3', 'Unit squares (net)', String(k.C));
      r('t4', 'Zero pairs', String(k.pairs));
    } else if (st.view === 'factor') {
      const { pz, ok, mine } = factorState();
      r('t1', 'Target', polyText(pz.A, pz.B, pz.C));
      r('t2', 'Your rectangle', productText(pz.p, st.m, 1, st.n));
      r('t3', 'Match?', ok ? 'Yes' : 'Not yet', ok ? 'ok' : 'warn');
      r('t4', 'Zero pairs', String(mine.pairs));
    } else {
      const { sa: a, sb: b } = st;
      r('t1', 'a', String(a));
      r('t2', 'b', String(b));
      r('t3', st.kind === 'sq' ? '(a + b)²' : 'a² − b²', String(st.kind === 'sq' ? (a + b) ** 2 : a * a - b * b), 'ok');
      r('t4', st.kind === 'sq' ? 'a² + b² (the mistake)' : '(a + b)(a − b)', String(st.kind === 'sq' ? a * a + b * b : (a + b) * (a - b)), st.kind === 'sq' ? 'warn' : 'ok');
    }
    canvas.setAttribute('aria-label', `Algebra tiles, ${viewSel.selectedOptions[0]?.textContent ?? ''}. ${story().title} ${story().result}`);
  }

  /* ---------- Controls ---------- */
  function showView() {
    root.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => (el.hidden = !el.dataset.views!.split(' ').includes(st.view)));
  }
  const tCtl = ui.range('tl-t', (v) => `${Math.round(v)}%`, (v) => {
    t = v / 100;
    sim.pause();
    sim.requestRender();
  });
  const setT = (v: number) => {
    t = v;
    tCtl.set(Math.round(v * 100), false);
  };
  const replay = () => {
    setT(0);
    sim.play();
  };
  const pCtl = ui.range('tl-p', (v) => String(v), (v) => ((st.p = v), replay()));
  const aCtl = ui.range('tl-a', (v) => (v < 0 ? `−${-v}` : String(v)), (v) => ((st.a = v), replay()));
  const qCtl = ui.range('tl-q', (v) => String(v), (v) => ((st.q = v), replay()));
  const bCtl = ui.range('tl-b', (v) => (v < 0 ? `−${-v}` : String(v)), (v) => ((st.b = v), replay()));
  const mCtl = ui.range('tl-m', (v) => (v < 0 ? `−${-v}` : String(v)), (v) => {
    st.m = v;
    setT(1);
    sim.requestRender();
    if (factorState().ok) sim.announce('It fits. The rectangle matches the target.');
  });
  const nCtl = ui.range('tl-n', (v) => (v < 0 ? `−${-v}` : String(v)), (v) => {
    st.n = v;
    setT(1);
    sim.requestRender();
    if (factorState().ok) sim.announce('It fits. The rectangle matches the target.');
  });
  const kindCtl = ui.choice<Kind>('tl-kind', (v) => ((st.kind = v), replay()));
  const saCtl = ui.range('tl-sa', (v) => String(v), (v) => {
    st.sa = v;
    if (st.sb >= v) {
      st.sb = v - 1;
      sbCtl.set(st.sb, false);
    }
    replay();
  });
  const sbCtl = ui.range('tl-sb', (v) => String(v), (v) => {
    st.sb = Math.min(v, st.sa - 1);
    if (st.sb !== v) sbCtl.set(st.sb, false);
    replay();
  });
  puzzleSel.addEventListener('change', () => {
    st.puzzle = puzzleSel.value;
    st.m = 1;
    st.n = 1;
    mCtl.set(1, false);
    nCtl.set(1, false);
    setT(1);
    sim.requestRender();
  });
  root.querySelector('[data-hint]')?.addEventListener('click', () => {
    const pz = PUZZLES[st.puzzle];
    const pairs: string[] = [];
    for (let m = -6; m <= 6; m++)
      for (let n = -6; n <= 6; n++) if (m * n === pz.C && (pz.p === 1 ? m <= n : true)) pairs.push(`${m} × ${n}`);
    noteEl.textContent = `Hint: the unit squares come from m × n = ${pz.C}. Pairs to try: ${pairs.slice(0, 6).join(', ')}. Then check the x strips.`;
  });
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    if (st.view === 'factor') {
      setT(1);
      sim.pause();
      sim.requestRender();
    } else replay();
  });

  function step(dt: number) {
    setT(Math.min(1, t + dt / 3.2));
    if (t >= 1) sim.pause();
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (on && t >= 1) setT(0);
    },
    reset() {
      Object.assign(st, { view: 'expand', p: 1, a: 3, q: 1, b: 2, puzzle: '1', m: 1, n: 1, kind: 'sq', sa: 5, sb: 2 });
      viewSel.value = 'expand';
      puzzleSel.value = '1';
      pCtl.set(1, false);
      aCtl.set(3, false);
      qCtl.set(1, false);
      bCtl.set(2, false);
      mCtl.set(1, false);
      nCtl.set(1, false);
      kindCtl.set('sq', false);
      saCtl.set(5, false);
      sbCtl.set(2, false);
      setT(1);
      showView();
    },
  });
  showView();
  sim.requestRender();
}
