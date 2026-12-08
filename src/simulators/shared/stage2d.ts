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
