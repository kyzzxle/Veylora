/**
 * stage2d — a 2D canvas drawn in fixed "design units" that scale to fit.
 *
 * Simulators draw in a design box (for example 1000 × 600 on wide screens and
 * 680 × 1000 on phones), so layouts stay the same at every size.
 *
 *   const S = stage2d(canvas, () => sim.requestRender(), (portrait) => (portrait ? [680, 1000] : [1000, 600]));
 *   S.begin();             // clears, then scales to the design box
 *   S.text('Hello', 500, 40, { px: 20 });
 *   S.end();
 *   const [x, y] = S.toBox(pointerX, pointerY);
 */
import { fitCanvas, readPalette } from './index';
import { font, withAlpha } from './draw';

export const PALETTE = ['sim-bg', 'sim-text', 'text-faint', 'text-muted', 'bg-elev', 'border', 'border-strong', 'accent', 'warning', 'danger', 'success', 'surface-2'] as const;
export type Palette = Record<(typeof PALETTE)[number], string>;

export interface TextOpts {
  px?: number;
  color?: string;
  align?: CanvasTextAlign;
  weight?: number;
  base?: CanvasTextBaseline;
  mono?: boolean;
  /** Draw a translucent background behind the text so it stays readable. */
  bg?: boolean;
}

export function stage2d(canvas: HTMLCanvasElement, onChange: () => void, box: (portrait: boolean) => [number, number]) {
  const { ctx, size } = fitCanvas(canvas, onChange);
  const S = {
    ctx,
    size,
    pal: readPalette(PALETTE) as Palette,
    /** Design units → pixels. */
    k: 1,
    ox: 0,
    oy: 0,
    bw: 1000,
    bh: 600,
    portrait: () => size.h > size.w * 1.05,
    measure() {
      const [bw, bh] = box(S.portrait());
      S.bw = bw;
      S.bh = bh;
      S.k = Math.min(size.w / bw, size.h / bh);
      S.ox = (size.w - bw * S.k) / 2;
      S.oy = (size.h - bh * S.k) / 2;
    },
    begin() {
      S.measure();
      ctx.fillStyle = S.pal['sim-bg'];
      ctx.fillRect(0, 0, size.w, size.h);
      ctx.save();
      ctx.translate(S.ox, S.oy);
      ctx.scale(S.k, S.k);
    },
    end() {
      ctx.restore();
    },
    /** Canvas pixel position (relative to the canvas) → design units. */
    toBox(x: number, y: number): [number, number] {
      S.measure();
      return [(x - S.ox) / S.k, (y - S.oy) / S.k];
    },
    /** A font whose size never drops below about 11 screen pixels, however small the canvas. */
    font(px: number, weight = 650, mono = false) {
      const min = 10.5 / Math.max(S.k, 0.01);
      return font(Math.max(px, Math.min(min, px * 1.6)), weight, mono ? 'mono' : 'body');
    },
    text(s: string, x: number, y: number, o: TextOpts = {}) {
      const { px = 14, color = S.pal['sim-text'], align = 'center', weight = 650, base = 'alphabetic', mono = false, bg = false } = o;
      ctx.font = S.font(px, weight, mono);
      ctx.textAlign = align;
      ctx.textBaseline = base;
      if (bg) {
        const w = ctx.measureText(s).width;
        const fs = parseFloat(ctx.font.split('px')[0].split(' ').pop()!);
        const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
        const y0 = base === 'middle' ? y - fs * 0.62 : base === 'top' ? y - fs * 0.15 : y - fs * 0.95;
        ctx.fillStyle = withAlpha(S.pal['sim-bg'], 0.85);
        ctx.beginPath();
        ctx.roundRect(x0 - 5, y0, w + 10, fs * 1.3, 5);
        ctx.fill();
      }
      ctx.fillStyle = color;
      ctx.fillText(s, x, y);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      return ctx.measureText(s).width;
    },
    textWidth(s: string, px = 14, weight = 650, mono = false) {
      ctx.font = S.font(px, weight, mono);
      return ctx.measureText(s).width;
    },
    /**
     * Split a worked answer such as "A = ½ × 9 × 4 = 18" into lines that fit
     * maxW, breaking before an "=" sign (the last one first).
     */
    splitAtEquals(s: string, maxW: number, px: number, weight = 800, mono = true): string[] {
      if (S.textWidth(s, px, weight, mono) <= maxW) return [s];
      const i = s.lastIndexOf(' = ');
      if (i <= 0) return [s];
      return [...S.splitAtEquals(s.slice(0, i), maxW, px, weight, mono), s.slice(i + 1)];
    },
    /** Left-aligned text wrapped to maxW. Returns the y for the next line. */
    wrap(s: string, x: number, y: number, maxW: number, px: number, color: string, weight = 600) {
      // Line height follows the size the text is really drawn at (see font()).
      const lh = Math.max(px, Math.min(10.5 / Math.max(S.k, 0.01), px * 1.6)) * 1.4;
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
    },
    /** Rounded label "pill" centred on (x, y). */
    pill(s: string, x: number, y: number, bg: string, fg: string, px = 13) {
      ctx.font = S.font(px, 750);
      const w = ctx.measureText(s).width;
      const h = px * 1.75;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(x - w / 2 - px * 0.7, y - h / 2, w + px * 1.4, h, h / 2);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s, x, y + px * 0.05);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    },
  };
  S.measure();
  window.addEventListener('themechange', () => {
    S.pal = readPalette(PALETTE) as Palette;
    onChange();
  });
  return S;
}

export type Stage2D = ReturnType<typeof stage2d>;

/** Greatest common divisor of two whole numbers. */
export const gcd = (a: number, b: number): number => {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a || 1;
};
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

/** A number as a simple fraction when it is one ("7/2"), otherwise a short decimal. Uses a proper minus sign. */
export function fracText(v: number, maxDen = 12): string {
  const neg = v < 0;
  const a = Math.abs(v);
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(a * d);
    if (Math.abs(a * d - n) < 1e-9) return `${neg && n ? '−' : ''}${d === 1 ? n : `${n}/${d}`}`;
  }
  return `${neg ? '−' : ''}${+a.toFixed(2)}`;
}
/** Number with a proper minus sign and at most `dp` decimals. */
export const num = (v: number, dp = 2) => `${v < 0 ? '−' : ''}${+Math.abs(v).toFixed(dp)}`;

/** A "nice" tick step (1, 2 or 5 × 10ⁿ) giving about `n` ticks over `range`. */
export function niceStep(range: number, n = 5) {
  const raw = Math.max(range, 1e-9) / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}

export interface GraphSeries {
  pts: [number, number][];
  color: string;
  width?: number;
  dash?: number[];
  /** Draw a dot on the last point. */
  head?: boolean;
}
export interface GraphOpts {
  x0?: number;
  x1: number;
  y0: number;
  y1: number;
  xLabel: string;
  yLabel: string;
  series: GraphSeries[];
}

/** A small line graph with axes, grid and labels inside box b (design units). Returns the axis mappings. */
export function graph(S: Stage2D, b: { x: number; y: number; w: number; h: number }, o: GraphOpts) {
  const { ctx, pal } = S;
  const x0 = o.x0 ?? 0;
  const L = b.x + 46, R = b.x + b.w - 10, T = b.y + 34, B = b.y + b.h - 34;
  const X = (v: number) => L + ((v - x0) / (o.x1 - x0 || 1)) * (R - L);
  const Y = (v: number) => B - ((v - o.y0) / (o.y1 - o.y0 || 1)) * (B - T);
  ctx.fillStyle = withAlpha(pal['surface-2'], 0.55);
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  const xs = niceStep(o.x1 - x0, 5), ys = niceStep(o.y1 - o.y0, 4);
  const lab = (v: number, st: number) => String(+v.toFixed(st < 1 ? (st < 0.1 ? 2 : 1) : 0)).replace('-', '−');
  ctx.lineWidth = 1;
  ctx.strokeStyle = withAlpha(pal['text-faint'], 0.28);
  ctx.beginPath();
  for (let v = Math.ceil(x0 / xs) * xs; v <= o.x1 + 1e-9; v += xs) {
    ctx.moveTo(X(v), T);
    ctx.lineTo(X(v), B);
  }
  for (let v = Math.ceil(o.y0 / ys) * ys; v <= o.y1 + 1e-9; v += ys) {
    ctx.moveTo(L, Y(v));
    ctx.lineTo(R, Y(v));
  }
  ctx.stroke();
  for (let v = Math.ceil(x0 / xs) * xs; v <= o.x1 + 1e-9; v += xs) S.text(lab(v, xs), X(v), B + 16, { px: 11, color: pal['text-faint'] });
  for (let v = Math.ceil(o.y0 / ys) * ys; v <= o.y1 + 1e-9; v += ys) S.text(lab(v, ys), L - 6, Y(v), { px: 11, color: pal['text-faint'], align: 'right', base: 'middle' });
  ctx.strokeStyle = pal['border-strong'];
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const zy = o.y0 <= 0 && o.y1 >= 0 ? Y(0) : B;
  ctx.moveTo(L, T);
  ctx.lineTo(L, B);
  ctx.moveTo(L, zy);
  ctx.lineTo(R, zy);
  ctx.stroke();
  S.text(o.xLabel, R, B + 30, { px: 12, color: pal['text-muted'], align: 'right', weight: 700 });
  S.text(o.yLabel, L - 40, b.y + 14, { px: 12, color: pal['text-muted'], align: 'left', weight: 700 });
  ctx.save();
  ctx.beginPath();
  ctx.rect(L, T - 6, R - L + 4, B - T + 12);
  ctx.clip();
  for (const s of o.series) {
    if (!s.pts.length) continue;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width ?? 2.5;
    ctx.setLineDash(s.dash ?? []);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
    ctx.setLineDash([]);
    if (s.head) {
      const [x, y] = s.pts[s.pts.length - 1];
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(X(x), Y(y), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  return { X, Y, L, R, T, B };
}
