/**
 * Where area formulas come from.
 *   rect     Count unit squares row by row: h rows of b squares = b × h.
 *   para     Cut the triangle off one end and slide it to the other: a rectangle.
 *   tri      Copy the triangle and turn the copy half a turn: a parallelogram, so ½ b × h.
 *   trap     Copy the trapezoid and turn it: a parallelogram with base b₁ + b₂.
 *   circle   Cut into slices and lay them top-to-tail: almost a πr × r rectangle.
 *   fence    The same perimeter can hold very different areas.
 * "Rearrange" (0–1) drives every animation; Start plays it.
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { withAlpha } from '../shared/draw';
import { num, stage2d } from '../shared/stage2d';

type Shape = 'rect' | 'para' | 'tri' | 'trap' | 'circle' | 'fence';
type Pt = [number, number];
const C_A = '#1c7ed6';
const C_B = '#e8590c';
const C_R = '#2f9e44';
const FENCE = 24;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const seg = (m: number, a: number, b: number) => ease((m - a) / (b - a));
const hyp = (x: number, y: number) => Math.hypot(x, y);

const NAMES: Record<Shape, string> = {
  rect: 'Rectangle',
  para: 'Parallelogram',
  tri: 'Triangle',
  trap: 'Trapezoid',
  circle: 'Circle',
  fence: 'Same fence, different areas',
};
const FORMULA: Record<Shape, string> = {
  rect: 'A = b × h',
  para: 'A = b × h',
  tri: 'A = ½ × b × h',
  trap: 'A = ½ (b₁ + b₂) × h',
  circle: 'A = π × r²',
  fence: 'A = w × (12 − w)',
};
/** Worst-case width and height in units, so the grid size stays fixed for a shape. */
const EXTENT: Record<Shape, [number, number]> = {
  rect: [12.5, 8],
  para: [14, 8],
  tri: [14, 8],
  trap: [22, 8],
  circle: [20, 10],
  fence: [11, 11],
};

export function initArea(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const shapeSel = root.querySelector<HTMLSelectElement>('[data-shape]')!;
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1000] : [1000, 600]));
  const { ctx } = S;

  const st = { shape: 'rect' as Shape, b: 6, h: 4, s: 2, t: 3, r: 3, n: 12, w: 4, grid: true };
  /** Rearrange progress, 0 (start) to 1 (finished). */
  let m = 1;

  /* ---------- Geometry ---------- */
  const se = () => Math.min(st.s, st.b);
  function area() {
    const { b, h, t, r, w } = st;
    switch (st.shape) {
      case 'rect':
      case 'para':
        return b * h;
      case 'tri':
        return (b * h) / 2;
      case 'trap':
        return ((b + t) * h) / 2;
      case 'circle':
        return Math.PI * r * r;
      default:
        return w * (FENCE / 2 - w);
    }
  }
  function perimeter() {
    const { b, h, s, t, r } = st;
    switch (st.shape) {
      case 'rect':
        return 2 * (b + h);
      case 'para':
        return 2 * b + 2 * hyp(se(), h);
      case 'tri':
        return b + hyp(s, h) + hyp(b - s, h);
      case 'trap':
        return b + t + hyp(s, h) + hyp(s + t - b, h);
      case 'circle':
        return 2 * Math.PI * r;
      default:
        return FENCE;
    }
  }
  /** Width and height (units) this shape uses, start and end of the animation together. */
  function used(): [number, number] {
    const { b, h, s, t } = st;
    switch (st.shape) {
      case 'rect':
        // Extra room on the right for the row labels
        return [b + 2.5, h];
      case 'para':
        return [b + se(), h];
      case 'tri':
        return [b + s, h];
      case 'trap':
        return [b + t + s, h];
      case 'fence':
        return [st.w, FENCE / 2 - st.w];
      default:
        return [0, 0];
    }
  }

  /* ---------- Layout ---------- */
  let u = 40, ox = 0, base = 0;
  const X = (x: number) => ox + x * u;
  const Y = (y: number) => base - y * u;
  function layout() {
    const P = S.portrait();
    const R = P ? { x0: 40, x1: 640, y0: 70, y1: 600 } : { x0: 30, x1: 690, y0: 60, y1: 560 };
    const [ew, eh] = EXTENT[st.shape];
    u = Math.min((R.x1 - R.x0) / (ew + 1), (R.y1 - R.y0 - 70) / (eh + 1), P ? 52 : 46);
    const [w, h] = used();
    ox = (R.x0 + R.x1) / 2 - (w * u) / 2;
    base = (R.y0 + R.y1) / 2 + (h * u) / 2;
    return { P, R };
  }

  /* ---------- Drawing helpers ---------- */
  function path(pts: Pt[]) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.closePath();
  }
  function shapeFill(pts: Pt[], color: string, alpha = 0.78) {
    path(pts);
    ctx.fillStyle = withAlpha(color, alpha);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function dashed(x1: number, y1: number, x2: number, y2: number, color = S.pal['sim-text']) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(X(x1), Y(y1));
    ctx.lineTo(X(x2), Y(y2));
    ctx.stroke();
    ctx.restore();
  }
  function label(s: string, x: number, y: number, color = S.pal['sim-text'], px = 17) {
    S.text(s, x, y, { px, weight: 750, color, base: 'middle', bg: true });
  }
  function rightAngle(x: number, y: number, dir = 1) {
    const q = Math.min(14, u * 0.35);
    ctx.strokeStyle = S.pal['sim-text'];
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(X(x) + dir * q, Y(y));
    ctx.lineTo(X(x) + dir * q, Y(y) - q);
    ctx.lineTo(X(x), Y(y) - q);
    ctx.stroke();
  }
  function grid(x0: number, x1: number, y0: number, y1: number) {
    if (!st.grid) return;
    ctx.strokeStyle = withAlpha(S.pal['text-faint'], 0.22);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      ctx.moveTo(X(x), Y(y0));
      ctx.lineTo(X(x), Y(y1));
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      ctx.moveTo(X(x0), Y(y));
      ctx.lineTo(X(x1), Y(y));
    }
    ctx.stroke();
  }
  function rot(p: Pt, c: Pt, a: number): Pt {
    const dx = p[0] - c[0], dy = p[1] - c[1];
    return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  /** Wrapped text, returns the y after the last line. */
  function wrap(s: string, x: number, y: number, maxW: number, px: number, color: string, lh = px * 1.45, weight = 600) {
    const words = s.split(' ');
    let line = '';
    for (const w of words) {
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

  /* ---------- Shapes ---------- */
  function drawRect() {
    const { b, h } = st;
    grid(-1, b + 1, -0.6, h + 1);
    const rows = m >= 0.999 ? h : Math.floor(m * h + 1e-6);
    const part = m >= 0.999 ? 0 : m * h - rows;
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < b; col++) {
        const counted = row < rows || (row === rows && col < Math.floor(part * (b + 1)));
        ctx.fillStyle = counted ? withAlpha(row % 2 ? C_A : '#4dabf7', 0.85) : withAlpha(S.pal['surface-2'], 0.85);
        ctx.fillRect(X(col) + 1.5, Y(row + 1) + 1.5, u - 3, u - 3);
      }
      if (row < rows) S.text(`row ${row + 1}: ${b}`, X(b) + 12, Y(row + 0.5), { px: 14, align: 'left', base: 'middle', color: S.pal['text-muted'] });
    }
    ctx.strokeStyle = C_A;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(X(0), Y(h), b * u, h * u);
    label(`b = ${b}`, X(b / 2), Y(0) + 24);
    label(`h = ${h}`, X(0) - 34, Y(h / 2));
  }

  function drawPara() {
    const { b, h } = st;
    const s = se();
    grid(-1, b + s + 1, -0.6, h + 1);
    const k = seg(m, 0.1, 0.9) * b;
    const body: Pt[] = [[s, 0], [b, 0], [b + s, h], [s, h]];
    const tri: Pt[] = [[k, 0], [s + k, 0], [s + k, h]];
    if (m <= 0.001) {
      shapeFill([[0, 0], [b, 0], [b + s, h], [s, h]], C_A);
    } else {
      if (s < b) shapeFill(body, C_A);
      else shapeFill([[s, 0], [b + s, h], [s, h]], C_A);
      if (s > 0) shapeFill(tri, C_B);
    }
    if (s > 0) {
      dashed(s, 0, s, h);
      rightAngle(s, 0);
      label(`h = ${h}`, X(s) + 34, Y(h / 2));
    } else label(`h = ${h}`, X(0) - 34, Y(h / 2));
    label(`b = ${b}`, X(m > 0.95 ? s + b / 2 : b / 2), Y(0) + 24);
    if (s > 0 && m < 0.05) S.text('slanted side (not the height)', X(s / 2) - 12, Y(h * 0.55), { px: 13, align: 'right', color: S.pal['text-faint'], base: 'middle' });
  }

  function copyTurn(pts: Pt[], pivot: Pt) {
    const appear = Math.min(1, m / 0.15);
    const a = Math.PI * seg(m, 0.15, 0.95);
    if (m <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = appear;
    shapeFill(pts.map((p) => rot(p, pivot, a)), C_B, 0.6);
    ctx.restore();
    if (m < 0.95) {
      ctx.fillStyle = S.pal['sim-text'];
      ctx.beginPath();
      ctx.arc(X(pivot[0]), Y(pivot[1]), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTri() {
    const { b, h, s } = st;
    grid(-1, b + s + 1, -0.6, h + 1);
    const pts: Pt[] = [[0, 0], [b, 0], [s, h]];
    if (m >= 0.95) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = C_R;
      ctx.lineWidth = 2;
      path([[0, 0], [b, 0], [b + s, h], [s, h]]);
      ctx.stroke();
      ctx.restore();
    }
    shapeFill(pts, C_A);
    copyTurn(pts, [(b + s) / 2, h / 2]);
    if (s > b) dashed(b, 0, s, 0, S.pal['text-faint']);
    dashed(s, 0, s, h);
    rightAngle(s, 0, s > b ? -1 : 1);
    label(`h = ${h}`, X(s) + (s > b ? 34 : -34), Y(h * 0.4));
    label(`b = ${b}`, X(b / 2), Y(0) + 24);
    if (m >= 0.95) label(`parallelogram: ${b} × ${h} = ${b * h}`, X((b + s) / 2), Y(h) - 24, C_R, 15);
  }

  function drawTrap() {
    const { b, h, s, t } = st;
    grid(-1, b + t + s + 1, -0.6, h + 1);
    const pts: Pt[] = [[0, 0], [b, 0], [s + t, h], [s, h]];
    if (m >= 0.95) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = C_R;
      ctx.lineWidth = 2;
      path([[0, 0], [b + t, 0], [b + t + s, h], [s, h]]);
      ctx.stroke();
      ctx.restore();
    }
    shapeFill(pts, C_A);
    copyTurn(pts, [(b + s + t) / 2, h / 2]);
    dashed(s, 0, s, h);
    rightAngle(s, 0);
    label(`h = ${h}`, X(s) + (s > 0.8 ? -34 : 34), Y(h * 0.45));
    label(`b₁ = ${b}`, X(b / 2), Y(0) + 24, C_A);
    label(`b₂ = ${t}`, X(s + t / 2), Y(h) - 22, C_A);
    if (m >= 0.95) {
      label(`b₂ = ${t}`, X(b + t / 2), Y(0) + 24, C_B);
      label(`base b₁ + b₂ = ${b + t}`, X((b + t + s) / 2 + 1), Y(0) + 58, C_R, 15);
    }
  }

  function drawCircle(R: { x0: number; x1: number; y0: number; y1: number }) {
    const { r, n } = st;
    const cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2 - 10;
    const Rp = r * u;
    const th = (Math.PI * 2) / n;
    const c = 2 * Rp * Math.sin(th / 2);
    const half = n / 2;
    const rowW = half * c + c / 2;
    const xs = cx - rowW / 2 + c / 2;
    const yt = cy - (Rp * Math.cos(th / 2)) / 2;
    const e = seg(m, 0.05, 0.95);
    // Faint outline of the original circle while it unrolls
    if (m > 0.02 && m < 0.98) {
      ctx.strokeStyle = withAlpha(S.pal['text-faint'], 0.35);
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(cx, cy, Rp, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (let i = 0; i < n; i++) {
      const phi0 = (i + 0.5) * th;
      const lower = i < half;
      const j = lower ? half - 1 - i : i - half;
      const ax = lower ? xs + j * c : xs + j * c + c / 2;
      const ay = lower ? yt : yt + Rp * Math.cos(th / 2);
      const phi1 = lower ? Math.PI / 2 : (3 * Math.PI) / 2;
      const px = cx + (ax - cx) * e, py = cy + (ay - cy) * e;
      const phi = phi0 + (phi1 - phi0) * e;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, Rp, phi - th / 2, phi + th / 2);
      ctx.closePath();
      ctx.fillStyle = withAlpha(lower ? C_A : C_B, 0.85);
      ctx.fill();
      ctx.strokeStyle = S.pal['sim-bg'];
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (m < 0.05) {
      ctx.strokeStyle = S.pal['sim-text'];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Rp, cy);
      ctx.stroke();
      label(`r = ${r}`, cx + Rp / 2, cy - 16);
      S.text(`circumference = 2πr ≈ ${num(2 * Math.PI * r, 1)}`, cx, cy - Rp - 18, { px: 15, color: S.pal['text-muted'] });
    }
    if (m >= 0.95) {
      const top = yt + Rp * Math.cos(th / 2) - Rp;
      const x0 = cx - rowW / 2, x1 = cx + rowW / 2;
      ctx.strokeStyle = C_B;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0 + c / 2, top - 12);
      ctx.lineTo(x1, top - 12);
      ctx.stroke();
      label(`≈ half the circumference = πr ≈ ${num(Math.PI * r, 2)}`, cx, top - 34, C_B, 15);
      ctx.strokeStyle = C_A;
      ctx.beginPath();
      ctx.moveTo(x0 - 12, yt);
      ctx.lineTo(x0 - 12, yt + Rp);
      ctx.stroke();
      label(`r = ${r}`, x0 - 46, yt + Rp / 2, C_A, 15);
      S.text(`bottom ≈ πr too`, cx, yt + Rp + 26, { px: 14, color: S.pal['text-faint'] });
    }
  }

  function drawFence() {
    const w = st.w, h = FENCE / 2 - w;
    grid(-1, w + 1, -0.6, h + 1);
    for (let row = 0; row < h; row++)
      for (let col = 0; col < w; col++) {
        ctx.fillStyle = withAlpha(w === 6 ? C_R : C_A, 0.75);
        ctx.fillRect(X(col) + 1.5, Y(row + 1) + 1.5, u - 3, u - 3);
      }
    ctx.strokeStyle = C_B;
    ctx.lineWidth = 4;
    ctx.strokeRect(X(0), Y(h), w * u, h * u);
    label(`w = ${w}`, X(w / 2), Y(0) + 24);
    label(`${h}`, X(0) - 26, Y(h / 2));
    label(`fence = ${w} + ${h} + ${w} + ${h} = ${FENCE}`, X(w / 2), Y(h) - 24, C_B, 15);
  }

  function fenceChart(x: number, y: number, W: number, H: number, axisLabel: boolean) {
    const max = 36;
    S.text('Area for every width', x, y - 12, { px: 14, align: 'left', weight: 750, color: S.pal['text-muted'] });
    const bw = W / 11;
    for (let w = 1; w <= 11; w++) {
      const a = w * (FENCE / 2 - w);
      const bh = (a / max) * H;
      ctx.fillStyle = w === st.w ? (w === 6 ? C_R : C_B) : withAlpha(S.pal['text-faint'], 0.45);
      ctx.fillRect(x + (w - 1) * bw + 2, y + H - bh, bw - 4, bh);
      S.text(String(w), x + (w - 0.5) * bw, y + H + 18, { px: 12, color: S.pal['text-faint'] });
      if (w === st.w) S.text(String(a), x + (w - 0.5) * bw, y + H - bh - 8, { px: 13, weight: 750 });
    }
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.beginPath();
    ctx.moveTo(x, y + H);
    ctx.lineTo(x + W, y + H);
    ctx.stroke();
    if (axisLabel) S.text('width w', x + W / 2, y + H + 38, { px: 12, color: S.pal['text-faint'] });
  }

  /* ---------- Story panel ---------- */
  function steps(): string[] {
    const { b, h, t, n } = st;
    const A = area();
    switch (st.shape) {
      case 'rect': {
        const out = ['Area counts how many unit squares cover a shape.', `Each row holds ${b} squares.`];
        if (m >= 0.999) out.push(`There are ${h} rows of ${b}, so ${h} × ${b} = ${A} squares.`);
        return out;
      }
      case 'para': {
        if (se() === 0) return ['With no slant, this parallelogram is already a rectangle: b × h.'];
        const out = ['Cut the triangle off one end along the dashed height line…'];
        if (m > 0.15) out.push('…and slide it to the other end.');
        if (m >= 0.95) out.push(`Nothing was added or lost. It is now a rectangle ${b} wide and ${h} tall.`);
        return out;
      }
      case 'tri': {
        const out = ['Make an identical copy of the triangle…'];
        if (m > 0.15) out.push('…and turn it half a turn around the dot.');
        if (m >= 0.95) out.push(`Together they make a parallelogram of area ${b} × ${h} = ${b * h}. One triangle is exactly half.`);
        return out;
      }
      case 'trap': {
        const out = ['Make an identical copy of the trapezoid…'];
        if (m > 0.15) out.push('…and turn it half a turn around the dot.');
        if (m >= 0.95) out.push(`Together they make a parallelogram with base ${b} + ${t} = ${b + t} and height ${h}, area ${(b + t) * h}. One trapezoid is half.`);
        return out;
      }
      case 'circle': {
        const out = [`Cut the circle into ${n} equal slices…`];
        if (m > 0.1) out.push('…and lay them out top-to-tail.');
        if (m >= 0.95)
          out.push(`It is almost a rectangle: πr long and r tall, so A = πr × r = πr². ${n < 20 ? 'More slices make the edges straighter.' : 'With this many slices it is very close.'}`);
        return out;
      }
      default:
        return [
          `The fence is always ${FENCE} units long, so width + height = 12.`,
          st.w === 6 ? 'A 6 × 6 square holds the most: 36 square units.' : `This ${st.w} × ${FENCE / 2 - st.w} rectangle holds ${A}. Can you find more?`,
        ];
    }
  }
  function working() {
    const { b, h, t, r } = st;
    const A = area();
    const done = m >= 0.95 || st.shape === 'fence' || (st.shape === 'para' && se() === 0);
    if (!done) return '';
    switch (st.shape) {
      case 'rect':
      case 'para':
        return `A = ${b} × ${h} = ${A}`;
      case 'tri':
        return `A = ½ × ${b} × ${h} = ${num(A, 2)}`;
      case 'trap':
        return `A = ½ × (${b} + ${t}) × ${h} = ${num(A, 2)}`;
      case 'circle':
        return `A = π × ${r}² ≈ ${num(A, 2)}`;
      default:
        return `A = ${st.w} × ${FENCE / 2 - st.w} = ${A}`;
    }
  }

  function render() {
    S.begin();
    const { P, R } = layout();
    S.text(NAMES[st.shape], P ? 340 : (R.x0 + R.x1) / 2, P ? 40 : 34, { px: 20, weight: 800 });
    switch (st.shape) {
      case 'rect':
        drawRect();
        break;
      case 'para':
        drawPara();
        break;
      case 'tri':
        drawTri();
        break;
      case 'trap':
        drawTrap();
        break;
      case 'circle':
        drawCircle(R);
        break;
      default:
        drawFence();
    }
    // Story panel
    const px = P ? 40 : 720, pw = P ? 600 : 260;
    let y = P ? 650 : 70;
    S.pill(FORMULA[st.shape], px + pw / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 20);
    y += 70;
    const lines = steps();
    lines.forEach((s, i) => {
      y = wrap(s, px, y, pw, 16, i === lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4;
    });
    if (st.shape === 'fence') {
      if (P) fenceChart(px + 10, y + 16, pw - 20, 64, false);
      else fenceChart(px + 10, 300, pw - 20, 160, true);
    }
    const wk = working();
    if (wk) {
      const wy = P ? 955 : st.shape === 'fence' ? 545 : 520;
      const fs = P ? 22 : 21;
      const parts = S.splitAtEquals(wk, pw, fs);
      parts.forEach((l, i) => S.text(l, px + pw / 2, wy - (parts.length - 1 - i) * 30, { px: fs, weight: 800, mono: true, color: C_R }));
      S.text('square units', px + pw / 2, wy + (P ? 28 : 26), { px: 13, color: S.pal['text-faint'] });
    }
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    const { b, s, shape } = st;
    if (shape === 'rect') return 'A unit square is 1 unit by 1 unit. Press Start to count the squares row by row, then notice the shortcut: rows × squares in each row.';
    if (shape === 'para')
      return s > b
        ? 'The slant is limited to the length of the base here, so one straight cut still works. Notice the height is measured straight up, not along the slanted side.'
        : 'Press Start or drag Rearrange. The height is the straight-up distance (the dashed line), not the slanted side, which is longer.';
    if (shape === 'tri') return 'Any triangle, however it leans, is exactly half of a parallelogram with the same base and height. Try moving the top corner: the area does not change.';
    if (shape === 'trap') return 'Two copies of any trapezoid fit together into a parallelogram whose base is the two parallel sides added together.';
    if (shape === 'circle') return 'Increase the number of slices and watch the wavy shape become a rectangle. Its length is half the circumference, πr, and its height is the radius, r.';
    return 'Every rectangle here uses the same 24 units of fence. Change the width (or press Start) and watch the area change. Same perimeter does not mean same area.';
  }
  const ui = controls(root);
  function updateUi() {
    const msg = note();
    if (noteEl.textContent !== msg) noteEl.textContent = msg;
    const A = area();
    ui.readout('ar-formula', FORMULA[st.shape]);
    ui.readout('ar-area', `${num(A, 2)} sq units`, 'ok');
    ui.readout('ar-perim', `${num(perimeter(), 2)} units`);
    ui.readout(
      'ar-into',
      {
        rect: 'rows of unit squares',
        para: 'a rectangle',
        tri: 'half a parallelogram',
        trap: 'half a parallelogram',
        circle: 'about a πr × r rectangle',
        fence: st.w === 6 ? 'a square: the most area' : 'a rectangle',
      }[st.shape],
    );
    canvas.setAttribute('aria-label', `${NAMES[st.shape]}. ${steps().join(' ')} ${working()}`);
  }

  /* ---------- Controls ---------- */
  function showShape() {
    root.querySelectorAll<HTMLElement>('[data-shapes]').forEach((el) => (el.hidden = !el.dataset.shapes!.split(' ').includes(st.shape)));
  }
  const mCtl = ui.range('ar-m', (v) => `${Math.round(v)}%`, (v) => {
    m = v / 100;
    sim.pause();
    sim.requestRender();
  });
  const setM = (v: number) => {
    m = v;
    mCtl.set(Math.round(v * 100), false);
  };
  const bCtl = ui.range('ar-b', (v) => String(v), (v) => ((st.b = v), sim.requestRender()));
  const hCtl = ui.range('ar-h', (v) => String(v), (v) => ((st.h = v), sim.requestRender()));
  const sCtl = ui.range('ar-s', (v) => String(v), (v) => ((st.s = v), sim.requestRender()));
  const tCtl = ui.range('ar-t', (v) => String(v), (v) => ((st.t = v), sim.requestRender()));
  const rCtl = ui.range('ar-r', (v) => String(v), (v) => ((st.r = v), sim.requestRender()));
  const nCtl = ui.range('ar-n', (v) => String(v), (v) => ((st.n = v), sim.requestRender()));
  const wCtl = ui.range('ar-w', (v) => String(v), (v) => {
    st.w = v;
    sim.pause();
    sim.requestRender();
  });
  const gridCtl = ui.toggle('ar-grid', (v) => ((st.grid = v), sim.requestRender()));
  shapeSel.addEventListener('change', () => {
    st.shape = shapeSel.value as Shape;
    showShape();
    setM(0);
    sim.play();
  });

  let fenceT = 0;
  function step(dt: number) {
    if (st.shape === 'fence') {
      fenceT += dt;
      const w = 1 + Math.min(10, Math.floor(fenceT / 0.55));
      if (w !== st.w) {
        st.w = w;
        wCtl.set(w, false);
      }
      if (fenceT >= 0.55 * 11) {
        // Finish on the best answer, so the sweep ends with the square
        st.w = 6;
        wCtl.set(6, false);
        sim.pause();
      }
      return;
    }
    const dur = st.shape === 'rect' ? Math.max(2, st.h * 0.55) : 3.2;
    setM(Math.min(1, m + dt / dur));
    if (m >= 1) sim.pause();
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (!on) return;
      if (st.shape === 'fence') fenceT = 0;
      else if (m >= 1) setM(0);
    },
    reset() {
      Object.assign(st, { shape: 'rect', b: 6, h: 4, s: 2, t: 3, r: 3, n: 12, w: 4, grid: true });
      shapeSel.value = 'rect';
      bCtl.set(6, false);
      hCtl.set(4, false);
      sCtl.set(2, false);
      tCtl.set(3, false);
      rCtl.set(3, false);
      nCtl.set(12, false);
      wCtl.set(4, false);
      gridCtl.set(true, false);
      setM(1);
      showShape();
    },
  });
  showShape();
  sim.requestRender();
}
