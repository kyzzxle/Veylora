/**
 * Fractions you can see.
 *   build    One fraction as bars, circles and a point on a number line, with
 *            its mixed-number, decimal and percent forms.
 *   equiv    Cut every piece into k smaller pieces: the shaded amount stays the
 *            same while the numbers change (equivalent fractions, simplifying).
 *   compare  Predict which of two fractions is bigger, then check with bars,
 *            a number line and a common denominator.
 *   add      Add or subtract with an animation: both bars are cut into the
 *            least common denominator, then the pieces are joined or taken away.
 */
import { clamp } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { withAlpha } from '../shared/draw';
import { gcd, lcm, num, stage2d } from '../shared/stage2d';

type View = 'build' | 'equiv' | 'compare' | 'add';
type Op = '+' | '-';
const C_A = '#1c7ed6';
const C_B = '#e8590c';
const C_R = '#2f9e44';
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function mixed(n: number, d: number) {
  const w = Math.floor(n / d);
  const r = n - w * d;
  if (!r) return String(w);
  return w ? `${w} ${r}/${d}` : `${r}/${d}`;
}
export function simplest(n: number, d: number): [number, number] {
  const g = gcd(n, d);
  return n === 0 ? [0, 1] : [n / g, d / g];
}

export function initFractions(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1000] : [1000, 600]));
  const { ctx } = S;

  const st = {
    view: 'build' as View,
    n: 3,
    d: 4,
    n2: 2,
    d2: 3,
    k: 2,
    op: '+' as Op,
    mistake: false,
    guess: '' as '' | 'A' | 'B' | '=',
    revealed: false,
  };
  /** Animation time in seconds (meaning depends on the view). */
  let t = 99;
  /** Seconds per piece when Build counts the shaded pieces. */
  const buildPer = () => Math.min(0.5, 4 / Math.max(1, st.n));

  /* ---------- Drawing helpers ---------- */
  function fracGlyph(n: number | string, d: number | string, x: number, y: number, px: number, color = S.pal['sim-text']) {
    const ns = String(n), ds = String(d);
    const w = Math.max(S.textWidth(ns, px, 750), S.textWidth(ds, px, 750)) + px * 0.3;
    S.text(ns, x, y - px * 0.18, { px, weight: 750, color });
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y - px * 0.02, w, Math.max(2, px * 0.07));
    S.text(ds, x, y + px * 0.86, { px, weight: 750, color });
    return w;
  }
  function piece(x: number, y: number, w: number, h: number, fill: string | null, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill ?? withAlpha(S.pal['surface-2'], 0.7);
    ctx.fillRect(x, y, w, h);
    if (fill) {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }
  /** One whole as a bar of `den` pieces with `shade` of them coloured. Optional extra cuts animate in. */
  function bar(x: number, y: number, W: number, h: number, den: number, shade: number, color: string, cut = 1, cutT = 1) {
    const pw = W / den;
    for (let i = 0; i < den; i++) piece(x + i * pw, y, pw, h, i < shade ? color : null);
    ctx.strokeStyle = S.pal['sim-bg'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 1; i < den; i++) {
      ctx.moveTo(x + i * pw, y);
      ctx.lineTo(x + i * pw, y + h);
    }
    ctx.stroke();
    if (cut > 1 && cutT > 0) {
      // New cut lines grow from the middle of the bar
      const half = (h / 2) * ease(cutT);
      ctx.strokeStyle = withAlpha(S.pal['sim-bg'], 0.95);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < den; i++)
        for (let j = 1; j < cut; j++) {
          const cx = x + (i + j / cut) * pw;
          ctx.moveTo(cx, y + h / 2 - half);
          ctx.lineTo(cx, y + h / 2 + half);
        }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, W, h);
  }
  function pieceLabels(x: number, y: number, W: number, h: number, den: number, color: string) {
    const pw = W / den;
    if (pw < 34) return;
    for (let i = 0; i < den; i++) S.text(`1/${den}`, x + (i + 0.5) * pw, y + h / 2 + 5, { px: pw < 50 ? 11 : 13, color, weight: 700 });
  }
  function circle(cx: number, cy: number, r: number, den: number, shade: number, color: string) {
    for (let i = 0; i < den; i++) {
      const a0 = -Math.PI / 2 + (i / den) * Math.PI * 2;
      const a1 = -Math.PI / 2 + ((i + 1) / den) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i < shade ? color : withAlpha(S.pal['surface-2'], 0.7);
      ctx.fill();
      if (den > 1) {
        ctx.strokeStyle = S.pal['sim-bg'];
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  /** A number line from 0 to `max` wholes, with tick marks every 1/den. */
  function numberLine(x: number, y: number, W: number, max: number, den: number, points: { v: number; label: string; color: string; up?: boolean }[]) {
    ctx.strokeStyle = S.pal['text-muted'];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + W + 14, y);
    ctx.stroke();
    ctx.fillStyle = S.pal['text-muted'];
    ctx.beginPath();
    ctx.moveTo(x + W + 22, y);
    ctx.lineTo(x + W + 12, y - 6);
    ctx.lineTo(x + W + 12, y + 6);
    ctx.fill();
    const fine = den * max <= 48;
    if (fine)
      for (let i = 0; i <= den * max; i++) {
        const px = x + (i / (den * max)) * W;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, y - 7);
        ctx.lineTo(px, y + 7);
        ctx.stroke();
      }
    for (let wv = 0; wv <= max; wv++) {
      const px = x + (wv / max) * W;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, y - 12);
      ctx.lineTo(px, y + 12);
      ctx.stroke();
      S.text(String(wv), px, y + 32, { px: 16, weight: 700, color: S.pal['text-muted'] });
    }
    points.forEach((p, i) => {
      const px = x + (clamp(p.v, 0, max) / max) * W;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = S.pal['sim-bg'];
      ctx.lineWidth = 2;
      ctx.stroke();
      const up = p.up ?? i % 2 === 0;
      S.text(p.label, px, up ? y - 22 - (i >> 1) * 22 : y + 56 + (i >> 1) * 22, { px: 15, weight: 750, color: p.color, bg: true });
    });
  }

  /* ---------- Views ---------- */
  function drawBuild() {
    const P = S.portrait();
    const { n, d } = st;
    const wholes = Math.max(1, Math.ceil(n / d));
    // While playing, shade the pieces one at a time: 1/d, 2/d, 3/d …
    const cnt = t >= 99 ? n : clamp(Math.floor(t / buildPer()), 0, n);
    const bx = P ? 50 : 50;
    const W = P ? 580 : 560;
    const by = P ? 250 : 70;
    const bh = P ? 58 : 54;
    S.text('Bars: each bar is one whole', bx, by - 14, { px: 14, align: 'left', color: S.pal['text-faint'] });
    for (let b = 0; b < wholes; b++) {
      const y = by + b * (bh + 14);
      bar(bx, y, W, bh, d, clamp(cnt - b * d, 0, d), C_A);
      pieceLabels(bx, y, W, bh, d, '#fff');
    }
    // Circles
    const cy = P ? 600 : 380;
    const r = P ? 78 : 64;
    const gapC = P ? 200 : 170;
    const c0 = bx + r + 6;
    S.text('Circles', bx, cy - r - 16, { px: 14, align: 'left', color: S.pal['text-faint'] });
    for (let b = 0; b < wholes; b++) circle(c0 + b * gapC, cy, r, d, clamp(cnt - b * d, 0, d), C_A);
    // Number line
    const ly = P ? 820 : 520;
    const max = Math.max(1, wholes);
    numberLine(bx, ly, W - 20, max, d, [{ v: cnt / d, label: `${cnt}/${d}`, color: C_A, up: true }]);
    if (t < 99) S.text(`Counting the pieces: ${cnt} of ${n}`, bx + W / 2, ly - 62, { px: 16, weight: 750, color: C_A });
    // Big fraction and other forms
    const fx = P ? 140 : 815;
    const fy = P ? 92 : 150;
    fracGlyph(n, d, fx, fy, P ? 54 : 64);
    const [sn, sd] = simplest(n, d);
    const lines = [
      `${n} out of ${d} equal parts`,
      `Mixed number: ${mixed(n, d)}`,
      `Decimal: ${num(n / d, 4)}`,
      `Percent: ${num((n / d) * 100, 2)}%`,
      `Simplest form: ${sn === n && sd === d ? `${n}/${d} (already)` : `${sn}/${sd}`}`,
    ];
    lines.forEach((s, i) => S.text(s, P ? 300 : 815, (P ? 50 : 270) + i * (P ? 34 : 38), { px: P ? 17 : 17, align: P ? 'left' : 'center', color: i ? S.pal['text-muted'] : S.pal['sim-text'], weight: i ? 600 : 750 }));
  }

  function drawEquiv() {
    const P = S.portrait();
    const { n, d, k } = st;
    const prop = Math.min(n, d);
    const bx = 50;
    const W = P ? 580 : 560;
    const bh = P ? 62 : 58;
    const cutT = clamp(t / 1.2, 0, 1);
    const [sn, sd] = simplest(prop, d);
    const rows: { y: number; den: number; shade: number; label: string; color: string; cut?: number }[] = [];
    const y0 = P ? 160 : 70;
    const dy = P ? 120 : 112;
    rows.push({ y: y0, den: d, shade: prop, label: `${prop}/${d}`, color: C_A, cut: k });
    rows.push({ y: y0 + dy, den: d * k, shade: prop * k, label: `${prop * k}/${d * k}`, color: C_B });
    if (sd !== d) rows.push({ y: y0 + dy * 2, den: sd, shade: sn, label: `${sn}/${sd}`, color: C_R });
    rows.forEach((r, i) => {
      const reveal = i === 1 ? ease(clamp((t - 1.0) / 0.6, 0, 1)) : i === 2 ? ease(clamp((t - 1.8) / 0.6, 0, 1)) : 1;
      if (reveal <= 0) return;
      ctx.save();
      ctx.globalAlpha = reveal;
      bar(bx, r.y, W, bh, r.den, r.shade, r.color, i === 0 ? r.cut : 1, i === 0 ? cutT : 1);
      if (i < 2) pieceLabels(bx, r.y, W, bh, r.den, '#fff');
      const note = i === 0 ? 'Start' : i === 1 ? `Cut every piece into ${k}` : 'Simplest form (fewest, biggest pieces)';
      S.text(`${r.label}  ·  ${note}`, bx, r.y - 12, { px: 15, align: 'left', weight: 700, color: r.color });
      ctx.restore();
    });
    // Line showing the shaded amount is the same
    const edge = bx + (prop / d) * W;
    ctx.strokeStyle = withAlpha(S.pal.success, 0.9);
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(edge, y0 - 6);
    ctx.lineTo(edge, rows[rows.length - 1].y + bh + 8);
    ctx.stroke();
    ctx.setLineDash([]);
    // Number line
    const ly = P ? 590 : 470;
    numberLine(bx, ly, W - 20, 1, d * k, [{ v: prop / d, label: rows.map((r) => r.label).join(' = '), color: C_A, up: true }]);
    // Ladder of equivalent fractions
    const lx = P ? 50 : 700;
    const ly0 = P ? 720 : 90;
    S.text(P ? 'The same amount, many names' : 'Same amount, many names', lx, ly0, { px: 16, align: 'left', weight: 750 });
    const names: string[] = [];
    for (let m = 1; m <= 6; m++) names.push(`${sn * m}/${sd * m}`);
    names.forEach((s, i) => {
      const yy = ly0 + 40 + (P ? Math.floor(i / 3) * 40 : i * 44);
      const xx = P ? lx + (i % 3) * 200 : lx;
      const here = sn * (i + 1) === prop * k && sd * (i + 1) === d * k;
      const start = sn * (i + 1) === prop && sd * (i + 1) === d;
      S.text(`${i ? '= ' : ''}${s}`, xx, yy, { px: 22, align: 'left', weight: 750, mono: true, color: here ? C_B : start ? C_A : i === 0 ? C_R : S.pal['text-muted'] });
      if (!P) S.text(`× ${i + 1}`, xx + 150, yy, { px: 14, align: 'left', color: S.pal['text-faint'] });
    });
  }

  function drawCompare() {
    const P = S.portrait();
    const A = [Math.min(st.n, st.d), st.d] as const;
    const B = [Math.min(st.n2, st.d2), st.d2] as const;
    const va = A[0] / A[1], vb = B[0] / B[1];
    const bx = 50;
    const W = P ? 580 : 560;
    const bh = P ? 62 : 58;
    const y1 = P ? 420 : 120;
    const y2 = P ? 530 : 230;
    const show = st.revealed;
    // While playing, the bars fill and the points slide along the number line
    const f = t >= 99 ? 1 : ease(clamp(t / 1.8, 0, 1));
    S.text(`A = ${A[0]}/${A[1]}`, bx, y1 - 12, { px: 16, align: 'left', weight: 750, color: C_A });
    S.text(`B = ${B[0]}/${B[1]}`, bx, y2 - 12, { px: 16, align: 'left', weight: 750, color: C_B });
    if (show) {
      bar(bx, y1, W, bh, A[1], Math.round(f * A[0]), C_A);
      bar(bx, y2, W, bh, B[1], Math.round(f * B[0]), C_B);
      pieceLabels(bx, y1, W, bh, A[1], '#fff');
      pieceLabels(bx, y2, W, bh, B[1], '#fff');
      for (const [v, c] of [
        [va, C_A],
        [vb, C_B],
      ] as const) {
        ctx.strokeStyle = c;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(bx + v * f * W, y1 - 4);
        ctx.lineTo(bx + v * f * W, y2 + bh + 6);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const ly = P ? 720 : 420;
      numberLine(bx, ly, W - 20, 1, lcm(A[1], B[1]), [
        { v: va * f, label: `A ${A[0]}/${A[1]}`, color: C_A, up: true },
        { v: vb * f, label: `B ${B[0]}/${B[1]}`, color: C_B, up: false },
      ]);
    } else {
      for (const y of [y1, y2]) {
        ctx.fillStyle = withAlpha(S.pal['surface-2'], 0.8);
        ctx.beginPath();
        ctx.roundRect(bx, y, W, bh, 8);
        ctx.fill();
        S.text('?', bx + W / 2, y + bh / 2 + 9, { px: 28, weight: 800, color: S.pal['text-faint'] });
      }
      S.text('Make a prediction with the buttons, then check.', bx + W / 2, (P ? 680 : 400), { px: 17, color: S.pal['text-muted'] });
    }
    // Common denominator working
    const L = lcm(A[1], B[1]);
    const rx = P ? 340 : 820;
    const ry = P ? 60 : 120;
    fracGlyph(A[0], A[1], rx - 90, ry + 20, 46, C_A);
    S.text('or', rx, ry + 36, { px: 20, color: S.pal['text-faint'] });
    fracGlyph(B[0], B[1], rx + 90, ry + 20, 46, C_B);
    if (show && f >= 1) {
      const rel = Math.abs(va - vb) < 1e-12 ? '=' : va > vb ? '>' : '<';
      const lines = [
        `Common denominator: ${L}`,
        `A = ${A[0]}/${A[1]} = ${(A[0] * L) / A[1]}/${L}`,
        `B = ${B[0]}/${B[1]} = ${(B[0] * L) / B[1]}/${L}`,
        `So A ${rel} B`,
        `Decimals: ${num(va, 3)} and ${num(vb, 3)}`,
      ];
      lines.forEach((s, i) => S.text(s, P ? 340 : 820, (P ? 170 : 240) + i * 34, { px: i === 3 ? 22 : 16, weight: i === 3 ? 800 : 650, color: i === 3 ? S.pal.success : S.pal['text-muted'] }));
      if (st.guess) {
        const right = (st.guess === '=' && rel === '=') || (st.guess === 'A' && rel === '>') || (st.guess === 'B' && rel === '<');
        S.pill(right ? 'Your prediction was right' : 'Your prediction was not right', P ? 340 : 820, P ? 150 + 5 * 34 + 26 : 240 + 5 * 34 + 10, withAlpha(right ? S.pal.success : S.pal.danger, 0.16), right ? S.pal.success : S.pal.danger, 14);
      }
    } else if (!show) S.text('Which is bigger?', rx, P ? 200 : 260, { px: 22, weight: 800 });
  }

  function addInfo() {
    const A = [Math.min(st.n, st.d), st.d] as const;
    const B = [Math.min(st.n2, st.d2), st.d2] as const;
    const L = lcm(A[1], B[1]);
    const a = (A[0] * L) / A[1];
    const b = (B[0] * L) / B[1];
    const r = st.op === '+' ? a + b : a - b;
    return { A, B, L, a, b, r };
  }
  function drawAdd() {
    const P = S.portrait();
    const { A, B, L, a, b, r } = addInfo();
    const bx = 50;
    const W = P ? 580 : 560;
    const bh = P ? 56 : 50;
    const yA = P ? 150 : 74;
    const yB = P ? 260 : 164;
    const yR = P ? 400 : 290;
    const cutT = clamp(t / 1.0, 0, 1);
    const move = ease(clamp((t - 1.3) / 1.3, 0, 1));
    const fade = ease(clamp((t - 2.8) / 0.6, 0, 1));
    const cutA = L / A[1], cutB = L / B[1];
    S.text(`${A[0]}/${A[1]}${cutT >= 1 ? ` = ${a}/${L}` : ''}`, bx, yA - 12, { px: 16, align: 'left', weight: 750, color: C_A });
    S.text(`${st.op === '+' ? '+' : '−'} ${B[0]}/${B[1]}${cutT >= 1 ? ` = ${b}/${L}` : ''}`, bx, yB - 12, { px: 16, align: 'left', weight: 750, color: C_B });
    bar(bx, yA, W, bh, A[1], A[0], C_A, cutA, cutT);
    if (cutT < 1) pieceLabels(bx, yA, W, bh, A[1], '#fff');
    // B's bar: its shaded pieces leave as they move
    const pw = W / L;
    bar(bx, yB, W, bh, B[1], 0, C_B, cutB, cutT);
    for (let i = 0; i < b; i++) piece(bx + i * pw, yB, pw, bh, C_B, move < 1 ? 1 - move * 0.75 : 0.25);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, yB, W, bh);
    if (r < 0) {
      S.text(`${A[0]}/${A[1]} is smaller than ${B[0]}/${B[1]}, so the answer would be negative.`, bx + W / 2, yR + 30, { px: 16, color: S.pal.danger });
      S.text('Choose a bigger first fraction to see the pieces taken away.', bx + W / 2, yR + 56, { px: 15, color: S.pal['text-muted'] });
      return;
    }
    // Result: up to two wholes, cut into L pieces
    const wholes = Math.max(1, Math.ceil((st.op === '+' ? a + b : a) / L));
    S.text(t > 3.2 ? 'Result' : 'Result: put the pieces together', bx, yR - 12, { px: 15, align: 'left', weight: 700, color: C_R });
    const rowY = (w: number) => yR + w * (bh + 14);
    for (let w = 0; w < wholes; w++) bar(bx, rowY(w), W, bh, L, 0, C_R);
    const slot = (i: number) => [bx + (i % L) * pw, rowY(Math.floor(i / L))] as const;
    // A's pieces are copied into the result straight away
    for (let i = 0; i < a; i++) {
      const [x, y] = slot(i);
      const gone = st.op === '-' && i >= a - b ? fade : 0;
      piece(x, y, pw, bh, C_A, 1 - gone);
    }
    // B's pieces slide from their bar into place
    for (let i = 0; i < b; i++) {
      const target = st.op === '+' ? a + i : a - b + i;
      const [tx, ty] = slot(target);
      const sx = bx + i * pw, sy = yB;
      const x = sx + (tx - sx) * move, y = sy + (ty - sy) * move;
      const alpha = move <= 0 ? 0 : st.op === '-' ? 1 - fade : 1;
      if (st.op === '-' && move >= 1 && fade < 1) {
        // Take-away: B's pieces sit on top of A's, then both vanish
        piece(x, y, pw, bh, C_B, alpha * 0.85);
        ctx.strokeStyle = withAlpha('#fff', alpha);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 4);
        ctx.lineTo(x + pw - 4, y + bh - 4);
        ctx.stroke();
      } else if (alpha > 0) piece(x, y, pw, bh, C_B, alpha);
    }
    for (let w = 0; w < wholes; w++) {
      ctx.strokeStyle = S.pal['sim-bg'];
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 1; i < L; i++) {
        ctx.moveTo(bx + i * pw, rowY(w));
        ctx.lineTo(bx + i * pw, rowY(w) + bh);
      }
      ctx.stroke();
      ctx.strokeStyle = S.pal['border-strong'];
      ctx.strokeRect(bx, rowY(w), W, bh);
    }
    // Working on the right
    const [sn, sd] = simplest(r, L);
    const wx = P ? 340 : 820;
    const wy = P ? 640 : 90;
    const lines = [
      `${A[0]}/${A[1]} ${st.op === '+' ? '+' : '−'} ${B[0]}/${B[1]}`,
      cutT >= 1 ? `= ${a}/${L} ${st.op === '+' ? '+' : '−'} ${b}/${L}` : 'Different-sized pieces…',
      t > 3.2 ? `= ${r}/${L}` : '',
      t > 3.2 && (sn !== r || sd !== L) ? `= ${sn}/${sd}` : '',
      t > 3.2 && r > L ? `= ${mixed(sn, sd)}` : '',
    ].filter(Boolean);
    lines.forEach((s, i) => S.text(s, wx, wy + i * 40, { px: 24, weight: 750, mono: true, color: i === lines.length - 1 && t > 3.2 ? C_R : S.pal['sim-text'] }));
    if (cutT >= 1 && L !== A[1] && L !== B[1]) {
      const yy = wy + lines.length * 40 + 6;
      if (P) S.text(`Both cut into ${pieces(L)}: the least common denominator`, wx, yy, { px: 14, color: S.pal['text-faint'] });
      else {
        S.text(`Both cut into ${pieces(L)}:`, wx, yy, { px: 14, color: S.pal['text-faint'] });
        S.text('the least common denominator', wx, yy + 24, { px: 14, color: S.pal['text-faint'] });
      }
    }
    // The common mistake: add tops and bottoms
    if (st.mistake && st.op === '+') {
      const my = P ? 860 : 530;
      const mn = A[0] + B[0], md = A[1] + B[1];
      const yy = P ? my : rowY(wholes) + 34;
      const shown = Math.min(yy, P ? 900 : 540);
      S.text(`Common mistake: ${A[0]}/${A[1]} + ${B[0]}/${B[1]} = ${mn}/${md}?`, bx, shown - 10, { px: 15, align: 'left', weight: 750, color: S.pal.danger });
      bar(bx, shown, W, bh * 0.75, md, Math.min(mn, md), withAlpha(S.pal.danger, 0.85));
      const smaller = mn / md < A[0] / A[1];
      S.text(
        smaller ? `✗ ${mn}/${md} is less than ${A[0]}/${A[1]} on its own: adding cannot make it smaller` : `✗ ${mn}/${md} = ${num(mn / md, 3)}, but the true sum is ${num(r / L, 3)}`,
        bx,
        shown + bh * 0.75 + 22,
        { px: 14, align: 'left', color: S.pal.danger },
      );
    }
  }

  function render() {
    S.begin();
    if (st.view === 'build') drawBuild();
    else if (st.view === 'equiv') drawEquiv();
    else if (st.view === 'compare') drawCompare();
    else drawAdd();
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function pieces(d: number) {
    const names = ['', 'wholes', 'halves', 'thirds', 'quarters', 'fifths', 'sixths', 'sevenths', 'eighths', 'ninths', 'tenths', 'elevenths', 'twelfths'];
    if (names[d]) return names[d];
    const t = d % 100, u = d % 10;
    return `${d}${t > 10 && t < 14 ? 'ths' : u === 1 ? 'sts' : u === 2 ? 'nds' : u === 3 ? 'rds' : 'ths'}`;
  }
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
  function note() {
    const { n, d } = st;
    if (st.view === 'build') {
      if (n === 0) return `0/${d} means none of the ${d} parts: it is zero.`;
      if (n === d) return `${n}/${d} means all ${d} parts of the whole: it equals 1.`;
      if (n > d) return `${n}/${d} is an improper fraction: more parts than make one whole. ${Math.floor(n / d)} whole${n >= 2 * d ? 's' : ''} and ${n % d}/${d} more, which is the mixed number ${mixed(n, d)}.`;
      return `The denominator ${d} says the whole is cut into ${d} equal parts; the numerator ${n} says how many of them we have. A bigger denominator means smaller pieces. Press Start to count the pieces one by one.`;
    }
    if (st.view === 'equiv') {
      const p = Math.min(n, d);
      const [sn, sd] = simplest(p, d);
      return `Cutting every piece into ${st.k} makes ${st.k} times as many pieces, each ${st.k} times smaller, so ${p}/${d} = ${p * st.k}/${d * st.k}. The shaded amount never changes. Dividing top and bottom by their greatest common factor ${gcd(p, d)} gives the simplest form ${sn}/${sd}.`;
    }
    if (st.view === 'compare') {
      if (!st.revealed) return 'Think first: compare the sizes of the pieces (the denominators) and how many pieces there are (the numerators). Which fraction covers more of the bar? Predict with the buttons, then press Start to watch the bars fill.';
      const A = [Math.min(st.n, st.d), st.d], B = [Math.min(st.n2, st.d2), st.d2];
      const L = lcm(A[1], B[1]);
      return `With the same size pieces (${pieces(L)}), compare the numerators: ${(A[0] * L) / A[1]} and ${(B[0] * L) / B[1]}. A shortcut is cross-multiplying: ${A[0]} × ${B[1]} = ${A[0] * B[1]} and ${B[0]} × ${A[1]} = ${B[0] * A[1]}.`;
    }
    const { A, B, L, r } = addInfo();
    if (r < 0) return 'The second fraction is larger, so the difference is negative. On a bar, you cannot take away more than you have.';
    return `You can only add or subtract pieces of the same size. ${A[1] === B[1] ? `Both are already ${pieces(L)}, so just ${st.op === '+' ? 'add' : 'subtract'} the numerators.` : `${cap(pieces(A[1]))} and ${pieces(B[1])} are different sizes, so both bars are cut into ${pieces(L)} first (the least common multiple of ${A[1]} and ${B[1]}).`} The denominator stays ${L}: it names the size of the pieces, and joining pieces does not change their size. Press Start to watch again.`;
  }
  const ui = controls(root);
  function updateUi() {
    const msg = note();
    if (noteEl.textContent !== msg) noteEl.textContent = msg;
    const r = (name: string, label: string, s: string, tone: 'ok' | 'warn' | 'bad' | null = null) => {
      ui.readout(name, s, tone);
      const dt = root.querySelector(`[data-readout="${name}"]`)?.closest('div')?.querySelector('dt');
      if (dt && dt.textContent !== label) dt.textContent = label;
    };
    const { n, d } = st;
    if (st.view === 'build' || st.view === 'equiv') {
      const p = st.view === 'equiv' ? Math.min(n, d) : n;
      const [sn, sd] = simplest(p, d);
      r('f1', 'Fraction', `${p}/${d}`);
      r('f2', st.view === 'equiv' ? 'Equivalent' : 'Mixed number', st.view === 'equiv' ? `${p * st.k}/${d * st.k}` : mixed(p, d));
      r('f3', 'Simplest form', `${sn}/${sd}`);
      r('f4', 'Decimal', num(p / d, 4));
      r('f5', 'Percent', `${num((p / d) * 100, 2)}%`);
    } else if (st.view === 'compare') {
      const va = Math.min(st.n, st.d) / st.d, vb = Math.min(st.n2, st.d2) / st.d2;
      r('f1', 'A', `${Math.min(st.n, st.d)}/${st.d}`);
      r('f2', 'B', `${Math.min(st.n2, st.d2)}/${st.d2}`);
      r('f3', 'Bigger', st.revealed ? (Math.abs(va - vb) < 1e-12 ? 'Equal' : va > vb ? 'A' : 'B') : '?', st.revealed ? 'ok' : null);
      r('f4', 'A as a decimal', st.revealed ? num(va, 3) : '?');
      r('f5', 'B as a decimal', st.revealed ? num(vb, 3) : '?');
    } else {
      const { L, r: res } = addInfo();
      const [sn, sd] = simplest(Math.max(0, res), L);
      r('f1', 'Common denominator', String(L));
      r('f2', 'Answer', res < 0 ? 'negative' : `${res}/${L}`, res < 0 ? 'bad' : null);
      r('f3', 'Simplest form', res < 0 ? '—' : `${sn}/${sd}`);
      r('f4', 'Mixed number', res < 0 ? '—' : mixed(sn, sd));
      r('f5', 'Decimal', res < 0 ? '—' : num(res / L, 4));
    }
    canvas.setAttribute('aria-label', `Fraction models, ${viewSel.selectedOptions[0]?.textContent ?? ''}. ${msg}`);
  }

  /* ---------- Controls ---------- */
  function showView() {
    root.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => (el.hidden = !el.dataset.views!.split(' ').includes(st.view)));
    // In compare and add, the first fraction is at most one whole
    const cap = st.view === 'build' ? 3 * st.d : st.d;
    nCtl.input.max = String(cap);
    if (st.n > cap) nCtl.set(cap, false), (st.n = cap);
    (window as unknown as { paintRange?: (i: HTMLInputElement) => void }).paintRange?.(nCtl.input);
  }
  function changed(replay = false) {
    if (st.view === 'compare') {
      st.revealed = false;
      st.guess = '';
    }
    t = replay ? 0 : 99;
    if (replay) sim.play();
    sim.requestRender();
  }
  const nCtl = ui.range('fr-n', (v) => String(v), (v) => {
    st.n = v;
    changed();
  });
  const dCtl = ui.range('fr-d', (v) => String(v), (v) => {
    st.d = v;
    const cap = st.view === 'build' ? 3 * v : v;
    nCtl.input.max = String(cap);
    if (st.n > cap) {
      st.n = cap;
      nCtl.set(cap, false);
    }
    (window as unknown as { paintRange?: (i: HTMLInputElement) => void }).paintRange?.(nCtl.input);
    changed(st.view === 'equiv' || st.view === 'add');
  });
  const n2Ctl = ui.range('fr-n2', (v) => String(v), (v) => {
    st.n2 = v;
    if (st.n2 > st.d2) n2Ctl.set(st.d2, false), (st.n2 = st.d2);
    changed();
  });
  const d2Ctl = ui.range('fr-d2', (v) => String(v), (v) => {
    st.d2 = v;
    n2Ctl.input.max = String(v);
    if (st.n2 > v) n2Ctl.set(v, false), (st.n2 = v);
    (window as unknown as { paintRange?: (i: HTMLInputElement) => void }).paintRange?.(n2Ctl.input);
    changed(st.view === 'add');
  });
  const kCtl = ui.range('fr-k', (v) => String(v), (v) => {
    st.k = v;
    changed(true);
  });
  const opCtl = ui.choice<Op>('fr-op', (v) => {
    st.op = v;
    changed(true);
  });
  const mistakeCtl = ui.toggle('fr-mistake', (v) => {
    st.mistake = v;
    sim.requestRender();
  });
  root.querySelectorAll<HTMLButtonElement>('[data-guess]').forEach((b) =>
    b.addEventListener('click', () => {
      st.guess = b.dataset.guess as 'A' | 'B' | '=';
      st.revealed = true;
      sim.announce(`You predicted ${b.textContent}.`);
      t = 0;
      sim.play();
    }),
  );
  root.querySelector('[data-reveal]')?.addEventListener('click', () => {
    st.revealed = true;
    t = 0;
    sim.play();
  });
  root.querySelector('[data-simplify]')?.addEventListener('click', () => {
    const [sn, sd] = simplest(st.n, st.d);
    st.n = sn;
    st.d = sd;
    dCtl.set(sd, false);
    nCtl.set(sn, false);
    showView();
    changed();
  });
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    changed(st.view === 'equiv' || st.view === 'add');
  });

  function step(dt: number) {
    t += dt;
    const end = st.view === 'add' ? 3.6 : st.view === 'equiv' ? 2.6 : st.view === 'compare' ? 2 : st.n * buildPer() + 0.8;
    if (t >= end) {
      t = 99;
      sim.pause();
    }
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (on && t >= 99) t = 0;
      // In Compare, Start reveals the answer and animates it
      if (on && st.view === 'compare' && !st.revealed) st.revealed = true;
    },
    reset() {
      Object.assign(st, { view: 'build', n: 3, d: 4, n2: 2, d2: 3, k: 2, op: '+', mistake: false, guess: '', revealed: false });
      viewSel.value = 'build';
      dCtl.set(4, false);
      nCtl.set(3, false);
      d2Ctl.set(3, false);
      n2Ctl.set(2, false);
      kCtl.set(2, false);
      opCtl.set('+', false);
      mistakeCtl.set(false, false);
      t = 99;
      showView();
    },
  });
  showView();
  sim.requestRender();
}
