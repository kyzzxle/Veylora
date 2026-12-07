/** Small canvas drawing helpers shared by simulators. */

export function arrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 3,
  head = 10,
) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = Math.min(head, len * 0.6);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(a - 0.45) * h, y2 - Math.sin(a - 0.45) * h);
  ctx.lineTo(x2 - Math.cos(a + 0.45) * h, y2 - Math.sin(a + 0.45) * h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Text on a rounded "pill" background, clamped inside the canvas. */
export function pill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  colors: { bg: string; fg: string },
  bounds?: { w: number; h: number },
  align: 'center' | 'left' = 'center',
) {
  ctx.save();
  ctx.font = '600 12px "Inter Variable", system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  let bx = align === 'center' ? x - tw / 2 - 8 : x;
  let by = y - 11;
  if (bounds) {
    bx = Math.max(4, Math.min(bounds.w - tw - 20, bx));
    by = Math.max(4, Math.min(bounds.h - 26, by));
  }
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = colors.bg;
  ctx.beginPath();
  ctx.roundRect(bx, by, tw + 16, 22, 11);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = colors.fg;
  ctx.fillText(text, bx + 8, by + 15);
  ctx.restore();
}

export function gridLines(ctx: CanvasRenderingContext2D, w: number, h: number, step: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < w; x += step) ctx.moveTo(x + 0.5, 0), ctx.lineTo(x + 0.5, h);
  for (let y = 0; y < h; y += step) ctx.moveTo(0, y + 0.5), ctx.lineTo(w, y + 0.5);
  ctx.stroke();
  ctx.restore();
}

/** Mix a CSS hex colour with alpha, e.g. withAlpha('#ff0000', 0.3). Non-hex colours are returned unchanged. */
export function withAlpha(color: string, a: number) {
  const m = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export const font = (size: number, weight = 600, family: 'body' | 'mono' = 'body') =>
  `${weight} ${size}px ${family === 'mono' ? '"JetBrains Mono Variable", ui-monospace, monospace' : '"Inter Variable", system-ui, sans-serif'}`;

/** Proportions for humanOutline(), in the caller's design units. */
export interface BodyShape {
  cx: number;
  headY: number;
  headR: number;
  neckHalf: number;
  shoulderY: number;
  shoulderHalf: number;
  waistY: number;
  waistHalf: number;
  hipY: number;
  hipHalf: number;
  crotchY: number;
  footY: number;
  /** Arms hang beside the body down to this height; omit for no arms. */
  handY?: number;
  /** How far the arms sit out from the shoulders (default 26). */
  armOut?: number;
}

type Seg = [c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number];

/**
 * A smooth, neutral human silhouette (front view) made of cubic curves:
 * returns the head and the body as separate paths so callers can fill and
 * stroke them. The right half is built once and mirrored, so it is symmetric.
 */
export function humanOutline(b: BodyShape) {
  const { cx, headY, headR, neckHalf, shoulderY, shoulderHalf, waistY, waistHalf, hipY, hipHalf, crotchY, footY } = b;
  const sx = shoulderHalf;
  const out = b.armOut ?? 26;
  const start: [number, number] = [neckHalf, headY + headR * 0.8];
  const L = (x: number, y: number): Seg => [x, y, x, y, x, y];
  const segs: Seg[] = [L(neckHalf, shoulderY - 10), [neckHalf + 4, shoulderY + 2, sx - 16, shoulderY - 6, sx, shoulderY + 22]];
  if (b.handY !== undefined) {
    const hy = b.handY;
    segs.push(
      [sx + out * 0.55, shoulderY + 40, sx + out, hy - 110, sx + out + 2, hy - 22], // outer arm
      [sx + out + 8, hy + 12, sx + out - 18, hy + 16, sx + out - 22, hy - 16], // hand
      [sx + out - 24, hy - 90, sx - 6, shoulderY + 120, sx - 10, shoulderY + 64], // inner arm up to the armpit
      [sx - 12, shoulderY + 120, waistHalf, waistY - 60, waistHalf, waistY], // side of the chest to the waist
    );
  } else {
    segs.push([sx + 2, shoulderY + 80, waistHalf, waistY - 60, waistHalf, waistY]);
  }
  segs.push(
    [waistHalf, waistY + 30, hipHalf, hipY - 34, hipHalf, hipY], // hip
    [hipHalf + 2, hipY + 80, hipHalf * 0.62, footY - 90, hipHalf * 0.56, footY - 14], // outer leg
    L(hipHalf * 0.64, footY), // foot
    L(12, footY),
    [12, footY - 90, 10, crotchY + 24, 0, crotchY], // inner leg up to the crotch
  );
  const body = new Path2D();
  body.moveTo(cx + start[0], start[1]);
  for (const s of segs) body.bezierCurveTo(cx + s[0], s[1], cx + s[2], s[3], cx + s[4], s[5]);
  // Mirror: walk the same segments backwards on the other side
  const pts: [number, number][] = [start, ...segs.map((s) => [s[4], s[5]] as [number, number])];
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    const p = pts[i];
    body.bezierCurveTo(cx - s[2], s[3], cx - s[0], s[1], cx - p[0], p[1]);
  }
  body.closePath();
  const head = new Path2D();
  head.ellipse(cx, headY, headR * 0.86, headR, 0, 0, Math.PI * 2);
  return { head, body };
}
