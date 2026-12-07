/**
 * Drawing for the drug levels (pharmacokinetics) simulator.
 *
 * Left (or top on phones): a body with the organs that handle a drug. Drug
 * molecules (violet dots) travel from the gut through the liver (where some
 * are changed: grey) into the blood, spread into the tissues, and leave
 * through the liver and the kidneys. Dot numbers follow the model.
 * Right (or bottom): the blood level over time with the therapeutic range,
 * the predicted future level, the doses and the steady-state average.
 */
import { font, humanOutline, withAlpha } from '../shared/draw';
import type { Dose, Drug, Params, Route } from './model';

export interface Palette {
  bg: string;
  text: string;
  faint: string;
  grid: string;
  elev: string;
  border: string;
}

export interface Pt {
  x: number;
  y: number;
}

export interface DrawInput {
  d: Drug;
  pr: Params;
  route: Route;
  /** Level now (mg/L), amount waiting in the gut (mg). */
  C: number;
  G: number;
  t: number;
  past: Pt[];
  future: Pt[];
  ghost: Pt[] | null;
  doses: Dose[];
  /** Infusion rate changes: rate (mg/h) from time t on. */
  infusion: { t: number; rate: number }[];
  css: number | null;
  ssMark: number | null;
  view: [number, number];
  yMax: number;
  kidney: number;
  liver: number;
  /** Seconds of real time, for gentle motion. */
  clock: number;
  /** 0–1, fades after an injection or a tablet is given. */
  injectFlash: number;
  tabletFlash: number;
  flows: Flows;
  timeLabel: string;
  dark: boolean;
  pal: Palette;
}

export type HitId = 'gut' | 'liver' | 'kidney' | 'blood' | 'tissue' | 'bladder' | 'drip' | 'graph' | 'doses';
export interface Hit {
  id: HitId;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const COL = {
  drug: '#8e5cf0',
  drugDark: '#ab8bff',
  metab: '#98a0aa',
  ok: '#2fa36b',
  toxic: '#e04b4b',
  low: '#9aa3ad',
  css: '#d9902b',
  ghost: '#8d96a0',
  artery: '#d2464b',
  vein: '#4d7fd0',
  liver: '#9c4a3c',
  kidney: '#b5525a',
  gut: '#e3a68c',
  urine: '#e8c547',
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ================= Body geometry (design box 520 × 580) ================= */
const DW = 520;
const DH = 580;
const CX = 260;
const BODY = humanOutline({ cx: CX, headY: 80, headR: 55, neckHalf: 24, shoulderY: 180, shoulderHalf: 100, waistY: 360, waistHalf: 78, hipY: 435, hipHalf: 98, crotchY: 478, footY: 555, handY: 430, armOut: 46 });

const HEART: [number, number] = [274, 240];
const LIVER_C: [number, number] = [228, 306];
const KID_L: [number, number] = [198, 366];
const KID_R: [number, number] = [322, 366];
const GUT_C: [number, number] = [260, 392];
const BLADDER: [number, number] = [260, 452];
const STOMACH: [number, number] = [300, 304];
const BAG: [number, number] = [52, 120];
const ARM_IN: [number, number] = [128, 360];

type Path = [number, number][];
// Particle routes
const P = {
  absorb: [GUT_C, [248, 368], [238, 340], [232, 318]] as Path,
  liverToHeart: [[232, 318], [252, 298], [266, 270], HEART] as Path,
  unabsorbed: [GUT_C, [272, 410], [262, 432], [258, 470]] as Path,
  toLiver: [HEART, [256, 228], [252, 262], [240, 300], [230, 310]] as Path,
  toKidL: [HEART, [256, 228], [252, 262], [252, 360], [212, 364], [200, 372], [214, 404], [248, 446]] as Path,
  toKidR: [HEART, [256, 228], [252, 262], [252, 360], [306, 364], [320, 372], [306, 404], [272, 446]] as Path,
  drip: [[BAG[0], BAG[1] + 34], [52, 200], [70, 300], [104, 352], ARM_IN, [150, 300], [170, 230], [214, 212], [250, 222], HEART] as Path,
  inject: [ARM_IN, [150, 300], [170, 230], [214, 212], [250, 222], HEART] as Path,
  tablet: [[CX, 116], [CX + 2, 190], [282, 262], STOMACH] as Path,
};
// Blood vessels drawn on the body (arteries; veins run beside them)
const VESSELS: Path[] = [
  [HEART, [262, 214], [252, 222], [252, 430], [232, 478], [222, 548]],
  [[252, 430], [272, 478], [296, 548]],
  [[258, 214], [210, 208], [168, 236], [146, 330], [132, 420]],
  [[262, 212], [312, 208], [352, 236], [374, 330], [388, 420]],
  [[256, 214], [250, 150], [252, 110]],
  [[252, 360], [212, 364]],
  [[252, 360], [306, 364]],
  [[252, 290], [236, 300]],
];

function pathLen(p: Path) {
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return L;
}
function along(p: Path, f: number): [number, number] {
  const L = pathLen(p) * clamp(f, 0, 1);
  let acc = 0;
  for (let i = 1; i < p.length; i++) {
    const seg = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (acc + seg >= L) {
      const u = seg ? (L - acc) / seg : 0;
      return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u];
    }
    acc += seg;
  }
  return p[p.length - 1];
}

/* ---------- Moving drug molecules ---------- */
type FlowKind = 'absorb' | 'unabsorbed' | 'liverOut' | 'kidney' | 'drip' | 'inject';
interface Particle {
  path: Path;
  f: number;
  speed: number;
  /** Becomes a metabolite (grey) at this fraction of the path. */
  changeAt: number;
  then: Path | null;
  jitter: number;
  fadeAt: number;
}

export class Flows {
  list: Particle[] = [];
  private acc: Record<FlowKind, number> = { absorb: 0, unabsorbed: 0, liverOut: 0, kidney: 0, drip: 0, inject: 0 };
  private n = 0;
  clear() {
    this.list = [];
    for (const k in this.acc) this.acc[k as FlowKind] = 0;
  }
  /** Add `rate` particles per second of real time (fractional rates accumulate). */
  feed(kind: FlowKind, rate: number, dt: number, firstPassE = 0) {
    this.acc[kind] += Math.min(rate, 45) * dt;
    while (this.acc[kind] >= 1) {
      this.acc[kind] -= 1;
      this.add(kind, firstPassE);
    }
  }
  add(kind: FlowKind, firstPassE = 0) {
    if (this.list.length > 260) return;
    const j = (hash(++this.n) - 0.5) * 8;
    const base = { f: 0, jitter: j, changeAt: 2, then: null as Path | null, fadeAt: 0.9 };
    if (kind === 'absorb') {
      // Through the portal vein into the liver; some are changed on the first pass
      const destroyed = hash(this.n * 3.1) < firstPassE;
      this.list.push({ ...base, path: P.absorb, speed: 0.55, changeAt: destroyed ? 0.96 : 2, then: destroyed ? null : P.liverToHeart, fadeAt: destroyed ? 1.6 : 2 });
    } else if (kind === 'unabsorbed') this.list.push({ ...base, path: P.unabsorbed, speed: 0.5, fadeAt: 0.6 });
    else if (kind === 'liverOut') this.list.push({ ...base, path: P.toLiver, speed: 0.7, changeAt: 0.92, fadeAt: 1.5 });
    else if (kind === 'kidney') this.list.push({ ...base, path: hash(this.n * 7.7) < 0.5 ? P.toKidL : P.toKidR, speed: 0.42, fadeAt: 0.97 });
    else if (kind === 'drip') this.list.push({ ...base, path: P.drip, speed: 0.32, fadeAt: 0.97 });
    else this.list.push({ ...base, path: P.inject, speed: 0.9, fadeAt: 0.95 });
  }
  update(dt: number) {
    for (const p of this.list) {
      p.f += p.speed * dt;
      if (p.f >= 1 && p.then) {
        p.path = p.then;
        p.then = null;
        p.f = 0;
        p.changeAt = 2;
        p.fadeAt = 0.92;
      }
    }
    this.list = this.list.filter((p) => p.f < Math.max(1, p.fadeAt) && !(p.f >= 1 && !p.then && p.fadeAt <= 1));
  }
}

/* ================= Main entry ================= */
export function drawAll(ctx: CanvasRenderingContext2D, w: number, h: number, D: DrawInput): Hit[] {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = D.pal.bg;
  ctx.fillRect(0, 0, w, h);
  const hits: Hit[] = [];
  const wide = w / h >= 1.15;
  if (wide) {
    const bw = Math.min(w * 0.4, h * (DW / DH));
    drawBody(ctx, 0, 0, bw, h, D, hits);
    drawGraph(ctx, bw + 6, 0, w - bw - 6, h, D, hits);
  } else {
    const bh = Math.min(h * 0.47, w * (DH / DW));
    drawBody(ctx, 0, 0, w, bh, D, hits);
    drawGraph(ctx, 0, bh, w, h - bh, D, hits);
  }
  return hits;
}

/* ================= Body ================= */
function drawBody(ctx: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, D: DrawInput, hits: Hit[]) {
  const k = Math.min(W / DW, H / DH);
  const ox = X + (W - DW * k) / 2;
  const oy = Y + (H - DH * k) / 2;
  const pal = D.pal;
  const drugCol = D.dark ? COL.drugDark : COL.drug;
  const fs = (px: number, wt = 650) => font(px / k, wt);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(k, k);
  const hit = (id: HitId, x: number, y: number, ww: number, hh: number) => hits.push({ id, x: ox + x * k, y: oy + y * k, w: ww * k, h: hh * k });

  // Skin
  ctx.fillStyle = D.dark ? 'rgba(230, 185, 150, 0.10)' : 'rgba(230, 185, 150, 0.2)';
  ctx.strokeStyle = D.dark ? 'rgba(220, 170, 135, 0.45)' : 'rgba(190, 135, 100, 0.55)';
  ctx.lineWidth = 2;
  for (const part of [BODY.body, BODY.head]) {
    ctx.fill(part);
    ctx.stroke(part);
  }

  // Lungs (context only)
  ctx.fillStyle = D.dark ? 'rgba(240, 160, 170, 0.08)' : 'rgba(225, 130, 140, 0.12)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(CX + s * 44, 252, 34, 58, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blood vessels: artery in red, vein beside it in blue
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [col, off] of [
    [COL.vein, 5],
    [COL.artery, 0],
  ] as const) {
    ctx.strokeStyle = withAlpha(col, D.dark ? 0.55 : 0.5);
    ctx.lineWidth = off ? 3 : 3.6;
    for (const v of VESSELS) {
      ctx.beginPath();
      v.forEach(([x, y], i) => (i ? ctx.lineTo(x + off, y) : ctx.moveTo(x + off, y)));
      ctx.stroke();
    }
  }

  // Organs
  drawStomachGut(ctx, D);
  drawLiver(ctx, D);
  drawKidneys(ctx, D);
  // Bladder with urine
  ctx.fillStyle = withAlpha(COL.urine, D.dark ? 0.3 : 0.38);
  ctx.strokeStyle = withAlpha('#c9a224', 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(BLADDER[0], BLADDER[1], 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Heart
  drawHeart(ctx, D.clock);

  // Drug in the blood: dots streaming along the vessels, number set by the level
  const bloodN = Math.round(clamp((D.C / D.d.mtc) * 30, 0, 64));
  const vesselLens = VESSELS.map(pathLen);
  const totalLen = vesselLens.reduce((a, b) => a + b, 0);
  ctx.fillStyle = drugCol;
  for (let i = 0; i < bloodN; i++) {
    let u = (hash(i + 0.5) * totalLen + D.clock * 60) % totalLen;
    let vi = 0;
    while (vi < VESSELS.length - 1 && u > vesselLens[vi]) u -= vesselLens[vi++];
    const [x, y] = along(VESSELS[vi], u / vesselLens[vi]);
    dot(ctx, x + (hash(i * 2.3) - 0.5) * 4, y + (hash(i * 5.1) - 0.5) * 4, 3.4);
  }
  // Drug in the tissues: many more dots when the volume of distribution is large
  const ratio = clamp(D.d.Vd / 12, 1.2, 6);
  const tissueN = Math.round(clamp(bloodN * ratio, 0, 170));
  ctx.globalAlpha = 0.8;
  const spots = tissueSpots();
  for (let i = 0; i < tissueN && spots.length; i++) {
    const [x, y] = spots[i % spots.length];
    const wob = Math.sin(D.clock * 1.3 + i) * 1.2;
    dot(ctx, x + wob, y + Math.cos(D.clock * 1.1 + i * 1.7) * 1.2, 2.7);
  }
  ctx.globalAlpha = 1;
  // Drug waiting in the gut
  const gutN = Math.round(clamp((D.G / D.d.dose) * 26, 0, 48));
  for (let i = 0; i < gutN; i++) {
    const a = hash(i * 9.7) * Math.PI * 2;
    const r = Math.sqrt(hash(i * 4.3));
    const x = GUT_C[0] + Math.cos(a) * r * 34 + Math.sin(D.clock * 2 + i) * 1.5;
    const y = GUT_C[1] + Math.sin(a) * r * 18;
    dot(ctx, x, y, 3);
  }

  // Drip or injection
  if (D.route === 'infusion' || D.injectFlash > 0 || D.route === 'bolus') drawDrip(ctx, D, pal);
  // Tablet travelling down to the stomach
  if (D.tabletFlash > 0) {
    const [x, y] = along(P.tablet, 1 - D.tabletFlash);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = drugCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = drugCol;
    ctx.beginPath();
    ctx.roundRect(0, -6, 11, 12, [0, 6, 6, 0]);
    ctx.fill();
    ctx.restore();
  }

  // Moving molecules
  for (const p of D.flows.list) {
    const f = Math.min(p.f, 1);
    const [x, y] = along(p.path, f);
    const changed = p.f >= p.changeAt;
    const fade = p.fadeAt > 1 ? clamp((p.fadeAt - p.f) / (p.fadeAt - 1), 0, 1) : p.f > p.fadeAt ? clamp((1 - p.f) / (1 - p.fadeAt), 0, 1) : 1;
    ctx.globalAlpha = fade;
    ctx.fillStyle = changed ? COL.metab : drugCol;
    const jx = p.jitter * Math.sin(f * 9);
    dot(ctx, x + jx, y, changed ? 3 : 3.4);
  }
  ctx.globalAlpha = 1;

  // Labels in the side gutters
  const kidPct = Math.round(D.kidney * 100);
  const livPct = Math.round(D.liver * 100);
  const fmtC = (c: number) => `${fmtLevel(c * D.d.scale)} ${D.d.unit}`;
  tag(ctx, 'Liver', livPct < 100 ? `${livPct}% working · ${D.pr.CLh.toFixed(1)} L/h` : `clears ${D.pr.CLh.toFixed(1)} L/h`, 10, 300, LIVER_C[0] - 34, 306, 'left', fs, k, pal, livPct < 60);
  tag(ctx, 'Kidneys', kidPct < 100 ? `${kidPct}% working · ${D.pr.CLr.toFixed(1)} L/h` : `clear ${D.pr.CLr.toFixed(1)} L/h`, 10, 400, KID_L[0] - 12, 372, 'left', fs, k, pal, kidPct < 60);
  tag(ctx, 'Tissues', `Vd ${D.d.Vd} L`, 10, 500, 150, 470, 'left', fs, k, pal);
  tag(ctx, 'Heart and blood', fmtC(D.C), 510, 196, HEART[0] + 18, 236, 'right', fs, k, pal);
  tag(ctx, 'Gut', D.G > 0.5 ? `${Math.round(D.G)} mg to absorb` : D.route === 'oral' ? 'empty' : 'not used', 510, 330, GUT_C[0] + 36, 388, 'right', fs, k, pal);
  tag(ctx, 'Bladder', 'urine', 510, 470, BLADDER[0] + 24, 456, 'right', fs, k, pal);
  ctx.restore();

  hit('liver', 180, 280, 106, 52);
  hit('kidney', 180, 340, 36, 56);
  hit('kidney', 304, 340, 36, 56);
  hit('gut', 216, 286, 110, 130);
  hit('blood', 246, 200, 56, 60);
  hit('bladder', 232, 432, 56, 40);
  hit('tissue', 100, 200, 60, 240);
  hit('tissue', 360, 200, 60, 240);
  hit('tissue', 160, 470, 200, 90);
  if (D.route !== 'oral') hit('drip', 20, 84, 70, 110);
}

let TISSUE: [number, number][] | null = null;
/** Spots inside the arms and thighs, where muscle and fat hold the drug. */
function tissueSpots(): [number, number][] {
  if (TISSUE) return TISSUE;
  const out: [number, number][] = [];
  const c = document.createElement('canvas').getContext('2d');
  if (!c) return [];
  for (let i = 0; out.length < 170 && i < 30000; i++) {
    const x = 96 + hash(i * 1.37) * 328;
    const y = 200 + hash(i * 2.91) * 350;
    if (!c.isPointInPath(BODY.body, x, y)) continue;
    const dx = Math.abs(x - CX);
    const torso = y < 244 ? 100 : 90 - Math.min(1, (y - 244) / 116) * 12;
    const arm = y < 432 && dx > torso + 10;
    const leg = y > 484 && y < 545;
    if (arm || leg) out.push([x, y]);
  }
  return (TISSUE = out);
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, clock: number) {
  const beat = 1 + 0.06 * Math.max(0, Math.sin(clock * Math.PI * 2 * 1.2)) ** 6;
  ctx.save();
  ctx.translate(HEART[0], HEART[1]);
  ctx.scale(beat, beat);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#c8343f';
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.bezierCurveTo(-26, 2, -22, -20, -8, -20);
  ctx.bezierCurveTo(-2, -20, 0, -15, 0, -12);
  ctx.bezierCurveTo(0, -15, 2, -20, 8, -20);
  ctx.bezierCurveTo(22, -20, 26, 2, 0, 20);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.ellipse(-9, -9, 5, 7, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLiver(ctx: CanvasRenderingContext2D, D: DrawInput) {
  const sick = 1 - D.liver;
  ctx.save();
  ctx.fillStyle = mix(COL.liver, '#b7a06a', sick * 0.8);
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(184, 292);
  ctx.bezierCurveTo(196, 270, 262, 268, 290, 284);
  ctx.bezierCurveTo(286, 300, 270, 312, 248, 322);
  ctx.bezierCurveTo(228, 332, 200, 334, 190, 322);
  ctx.bezierCurveTo(182, 312, 180, 302, 184, 292);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(244, 280);
  ctx.quadraticCurveTo(240, 300, 248, 320);
  ctx.stroke();
  // Scarring speckles when the liver is not working well
  if (sick > 0.25) {
    ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
    for (let i = 0; i < Math.round(sick * 22); i++) dot(ctx, 196 + hash(i * 3.3) * 80, 288 + hash(i * 6.1) * 30, 1.6);
  }
  ctx.restore();
}

function drawKidneys(ctx: CanvasRenderingContext2D, D: DrawInput) {
  const sick = 1 - D.kidney;
  const col = mix(COL.kidney, '#8f8a86', sick * 0.85);
  // Ureters
  ctx.strokeStyle = withAlpha('#c9a224', 0.7);
  ctx.lineWidth = 2.2;
  for (const [a, b] of [
    [[KID_L[0] + 6, KID_L[1] + 20], [248, 446]],
    [[KID_R[0] - 6, KID_R[1] + 20], [272, 446]],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 40, b[0], b[1]);
    ctx.stroke();
  }
  for (const [x, y, s] of [
    [KID_L[0], KID_L[1], -1],
    [KID_R[0], KID_R[1], 1],
  ] as const) {
    ctx.save();
    ctx.translate(x, y);
    const sh = 1 - sick * 0.18; // damaged kidneys shrink
    ctx.scale(sh * s, sh);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(4, -26);
    ctx.bezierCurveTo(22, -28, 22, 28, 4, 26);
    ctx.bezierCurveTo(-8, 25, -10, 10, -3, 4);
    ctx.bezierCurveTo(-7, 0, -7, -2, -3, -5);
    ctx.bezierCurveTo(-10, -12, -8, -25, 4, -26);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.ellipse(9, -8, 4, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawStomachGut(ctx: CanvasRenderingContext2D, D: DrawInput) {
  ctx.save();
  // Stomach
  ctx.fillStyle = withAlpha(COL.gut, D.dark ? 0.55 : 0.75);
  ctx.beginPath();
  ctx.moveTo(288, 276);
  ctx.bezierCurveTo(318, 272, 330, 300, 318, 322);
  ctx.bezierCurveTo(306, 340, 276, 336, 270, 326);
  ctx.bezierCurveTo(286, 322, 296, 310, 290, 296);
  ctx.closePath();
  ctx.fill();
  // Small intestine: a coiled tube
  ctx.strokeStyle = withAlpha(COL.gut, D.dark ? 0.6 : 0.85);
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(278, 334);
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const y = 360 + r * 15;
    const dir = r % 2 === 0 ? -1 : 1;
    const x0 = dir < 0 ? 296 : 222;
    const x1 = dir < 0 ? 222 : 296;
    ctx.lineTo(x0, y);
    for (let i = 1; i <= 6; i++) {
      const x = x0 + ((x1 - x0) * i) / 6;
      ctx.quadraticCurveTo(x - ((x1 - x0) / 12), y + (i % 2 ? -6 : 6), x, y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawDrip(ctx: CanvasRenderingContext2D, D: DrawInput, pal: Palette) {
  const [bx, by] = BAG;
  const drugCol = D.dark ? COL.drugDark : COL.drug;
  ctx.save();
  if (D.route === 'infusion') {
    const rate = currentRate(D.infusion, D.t);
    // Bag
    ctx.fillStyle = D.dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.75)';
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx - 18, by - 30, 36, 50, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = withAlpha(drugCol, 0.35);
    ctx.beginPath();
    ctx.roundRect(bx - 15, by - 8, 30, 25, 6);
    ctx.fill();
    // Drip chamber with falling drops
    ctx.strokeStyle = pal.faint;
    ctx.strokeRect(bx - 6, by + 24, 12, 18);
    if (rate > 0) {
      const ph = (D.clock * (0.8 + rate / Math.max(1, D.d.rate))) % 1;
      ctx.fillStyle = drugCol;
      dot(ctx, bx, by + 27 + ph * 12, 2.2);
    }
    // Tube to the arm
    ctx.strokeStyle = D.dark ? 'rgba(220,220,230,0.45)' : 'rgba(120,120,135,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by + 42);
    ctx.bezierCurveTo(52, 240, 70, 300, ARM_IN[0] - 6, ARM_IN[1]);
    ctx.stroke();
  }
  // Cannula in the arm
  ctx.fillStyle = '#f0f0f4';
  ctx.strokeStyle = pal.faint;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(ARM_IN[0] - 12, ARM_IN[1] - 5, 16, 10, 3);
  ctx.fill();
  ctx.stroke();
  // Syringe while an injection is being given
  if (D.injectFlash > 0) {
    ctx.globalAlpha = clamp(D.injectFlash * 2, 0, 1);
    ctx.translate(ARM_IN[0] - 14, ARM_IN[1]);
    ctx.rotate(-0.6);
    ctx.fillStyle = D.dark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.9)';
    ctx.strokeStyle = pal.text;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-58, -7, 44, 14, 2);
    ctx.fill();
    ctx.stroke();
    const push = 40 * (1 - D.injectFlash);
    ctx.fillStyle = withAlpha(drugCol, 0.55);
    ctx.fillRect(-56 + push, -5, 40 - push, 10);
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = pal.text;
    ctx.fillRect(-70 + push, -2, 14, 4);
  }
  ctx.restore();
}

function tag(
  ctx: CanvasRenderingContext2D,
  title: string,
  sub: string,
  x: number,
  y: number,
  ax: number,
  ay: number,
  side: 'left' | 'right',
  fs: (n: number, w?: number) => string,
  k: number,
  pal: Palette,
  warn = false,
) {
  ctx.font = fs(11.5, 750);
  const tw = ctx.measureText(title).width;
  ctx.font = fs(10, 600);
  const sw = ctx.measureText(sub).width;
  const pad = 6 / k;
  const bw = Math.max(tw, sw) + pad * 2;
  const bh = 34 / k;
  const bx = side === 'left' ? x : x - bw;
  const by = y - bh / 2;
  // Leader line
  ctx.strokeStyle = withAlpha(pal.faint, 0.8);
  ctx.lineWidth = 1 / k;
  ctx.setLineDash([3 / k, 3 / k]);
  ctx.beginPath();
  ctx.moveTo(side === 'left' ? bx + bw : bx, y);
  ctx.lineTo(ax, ay);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = withAlpha(pal.elev, 0.92);
  ctx.strokeStyle = warn ? COL.toxic : pal.border;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 7 / k);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = pal.text;
  ctx.font = fs(11.5, 750);
  ctx.fillText(title, bx + pad, by + 14 / k);
  ctx.fillStyle = warn ? COL.toxic : pal.faint;
  ctx.font = fs(10, 600);
  ctx.fillText(sub, bx + pad, by + 27 / k);
}

/* ================= Graph ================= */
export const currentRate = (segs: { t: number; rate: number }[], t: number) => {
  let r = 0;
  for (const s of segs) if (s.t <= t + 1e-9) r = s.rate;
  return r;
};

export function fmtLevel(v: number) {
  if (v >= 100) return Math.round(v).toString();
  if (v >= 10) return v.toFixed(1);
  if (v >= 1) return v.toFixed(2);
  return v.toFixed(2);
}

function niceStep(span: number, target: number) {
  const raw = span / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

function drawGraph(ctx: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, D: DrawInput, hits: Hit[]) {
  const pal = D.pal;
  const d = D.d;
  const sc = d.scale;
  const small = W < 480;
  const L = X + (small ? 44 : 54);
  const R = X + W - (small ? 10 : 16);
  const T = Y + (small ? 40 : 46);
  const B = Y + H - (small ? 58 : 64);
  const laneY = B + (small ? 34 : 38);
  const [v0, v1] = D.view;
  const tx = (t: number) => L + ((t - v0) / (v1 - v0)) * (R - L);
  const ty = (c: number) => B - (c / D.yMax) * (B - T);
  const drugCol = D.dark ? COL.drugDark : COL.drug;
  hits.push({ id: 'graph', x: L, y: T, w: R - L, h: B - T });
  hits.push({ id: 'doses', x: L, y: B + 18, w: R - L, h: 30 });

  // Title and time
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(small ? 12.5 : 14, 800);
  ctx.fillStyle = pal.text;
  ctx.textAlign = 'left';
  ctx.fillText(`${d.short} level in the blood (${d.unit})`, X + (small ? 10 : 14), Y + (small ? 20 : 24));
  ctx.font = font(small ? 11 : 12, 650);
  ctx.fillStyle = pal.faint;
  ctx.textAlign = 'right';
  ctx.fillText(D.timeLabel, R, Y + (small ? 20 : 24));

  // Zones
  const yMec = ty(d.mec);
  const yMtc = ty(d.mtc);
  ctx.fillStyle = withAlpha(COL.toxic, D.dark ? 0.13 : 0.09);
  ctx.fillRect(L, T, R - L, Math.max(0, yMtc - T));
  ctx.fillStyle = withAlpha(COL.ok, D.dark ? 0.16 : 0.12);
  ctx.fillRect(L, yMtc, R - L, yMec - yMtc);
  ctx.fillStyle = withAlpha(COL.low, D.dark ? 0.07 : 0.06);
  ctx.fillRect(L, yMec, R - L, B - yMec);

  // Grid and axes
  const yStep = niceStep(D.yMax * sc, small ? 4 : 5);
  ctx.font = font(small ? 10 : 11, 600);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  for (let v = 0; v <= D.yMax * sc + 1e-9; v += yStep) {
    const y = ty(v / sc);
    ctx.beginPath();
    ctx.moveTo(L, Math.round(y) + 0.5);
    ctx.lineTo(R, Math.round(y) + 0.5);
    ctx.stroke();
    ctx.fillStyle = pal.faint;
    ctx.fillText(fmtTick(v, yStep), L - 6, y);
  }
  const span = v1 - v0;
  const xStep = span > 100 ? 24 : span > 30 ? 6 : span > 12 ? 2 : 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let t = Math.ceil(v0 / xStep) * xStep; t <= v1 + 1e-9; t += xStep) {
    const x = tx(t);
    ctx.strokeStyle = pal.grid;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, T);
    ctx.lineTo(Math.round(x) + 0.5, B);
    ctx.stroke();
    if (x > L + 8 || t === 0) {
      ctx.fillStyle = pal.faint;
      ctx.fillText(span > 100 ? `${t / 24} d` : `${t} h`, x, B + 5);
    }
  }
  ctx.strokeStyle = pal.faint;
  ctx.beginPath();
  ctx.moveTo(L, T);
  ctx.lineTo(L, B);
  ctx.lineTo(R, B);
  ctx.stroke();

  // Range limits
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COL.toxic;
  ctx.beginPath();
  ctx.moveTo(L, yMtc);
  ctx.lineTo(R, yMtc);
  ctx.stroke();
  ctx.strokeStyle = COL.ok;
  ctx.beginPath();
  ctx.moveTo(L, yMec);
  ctx.lineTo(R, yMec);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.save();
  ctx.beginPath();
  ctx.rect(L, T - 2, R - L, B - T + 4);
  ctx.clip();

  // 5 half-lives marker
  if (D.ssMark !== null && D.ssMark > v0 && D.ssMark < v1) {
    const x = tx(D.ssMark);
    ctx.strokeStyle = withAlpha(pal.text, 0.45);
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, T);
    ctx.lineTo(x, B);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Steady-state average
  if (D.css !== null && D.css < D.yMax) {
    ctx.strokeStyle = COL.css;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([10, 5]);
    ctx.beginPath();
    ctx.moveTo(L, ty(D.css));
    ctx.lineTo(R, ty(D.css));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Previous run
  if (D.ghost && D.ghost.length > 1) line(ctx, D.ghost, tx, ty, v0, v1, withAlpha(COL.ghost, 0.85), 1.8, [5, 4]);
  // Predicted future
  if (D.future.length > 1) line(ctx, D.future, tx, ty, v0, v1, withAlpha(drugCol, 0.5), 2.2, [7, 5]);
  // What has happened
  if (D.past.length > 1) {
    ctx.shadowColor = withAlpha(drugCol, 0.45);
    ctx.shadowBlur = 6;
    line(ctx, D.past, tx, ty, v0, v1, drugCol, 3, []);
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // Zone names
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = font(small ? 10 : 11, 750);
  const tagBoxes: { x: number; y: number; w: number; h: number }[] = [];
  const zoneTag = (text: string, y: number, col: string) => {
    const tw = ctx.measureText(text).width;
    tagBoxes.push({ x: L + 6, y: y - 9, w: tw + 10, h: 18 });
    ctx.fillStyle = withAlpha(pal.bg, 0.78);
    ctx.beginPath();
    ctx.roundRect(L + 6, y - 9, tw + 10, 18, 9);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillText(text, L + 11, y + 0.5);
  };
  if (yMtc - T > 22) zoneTag('Toxic', T + Math.min(14, (yMtc - T) / 2), COL.toxic);
  if (yMec - yMtc > 22) zoneTag('Therapeutic range', (yMec + yMtc) / 2, D.dark ? '#5fd39a' : '#1d8a55');
  if (B - yMec > 22) zoneTag('Too low to work', yMec + Math.min(14, (B - yMec) / 2), pal.faint);
  ctx.textAlign = 'right';
  let cssBox: { x: number; y: number; w: number; h: number } | null = null;
  if (D.css !== null && D.css < D.yMax) {
    const y = ty(D.css);
    const text = `${small ? 'Steady-state avg' : 'Steady-state average'} ${fmtLevel(D.css * sc)}`;
    const tw = ctx.measureText(text).width;
    // Below the line if there is room, so the level marker above it stays clear
    const below = y + 22 < B;
    const by = below ? y + 3 : y - 20;
    cssBox = { x: R - tw - 12, y: by, w: tw + 10, h: 17 };
    ctx.fillStyle = withAlpha(pal.bg, 0.8);
    ctx.beginPath();
    ctx.roundRect(cssBox.x, cssBox.y, cssBox.w, cssBox.h, 8);
    ctx.fill();
    ctx.fillStyle = COL.css;
    ctx.fillText(text, R - 7, by + 9);
  }
  if (D.ssMark !== null && D.ssMark > v0 && D.ssMark < v1) {
    const x = tx(D.ssMark);
    ctx.textAlign = x > (L + R) / 2 ? 'right' : 'left';
    ctx.fillStyle = withAlpha(pal.text, 0.7);
    ctx.font = font(small ? 9.5 : 10.5, 700);
    ctx.fillText('5 half-lives', x + (x > (L + R) / 2 ? -5 : 5), B - 10);
  }
  if (D.ghost && D.ghost.length > 1) {
    const vis = D.ghost.filter((p) => p.x >= v0 && p.x <= v1);
    const lp = vis[vis.length - 1];
    if (lp && D.future.length) {
      ctx.textAlign = 'right';
      ctx.fillStyle = COL.ghost;
      ctx.font = font(small ? 9.5 : 10.5, 700);
      const gx = Math.min(R - 4, tx(lp.x));
      const gw = ctx.measureText('Previous run').width;
      let gy = clamp(ty(lp.y) - 10, T + 8, B - 8);
      for (let i = 0; i < 4; i++) {
        const clash = tagBoxes.some((b) => gx - gw < b.x + b.w && gx > b.x && gy - 7 < b.y + b.h && gy + 7 > b.y);
        if (!clash) break;
        gy = clamp(gy + 18, T + 8, B - 8);
      }
      ctx.fillText('Previous run', gx, gy);
    }
  }

  // Now marker
  const nx = tx(D.t);
  if (nx >= L && nx <= R) {
    ctx.strokeStyle = withAlpha(pal.text, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(nx, T);
    ctx.lineTo(nx, B);
    ctx.stroke();
    const ny = ty(Math.min(D.C, D.yMax));
    ctx.fillStyle = drugCol;
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(nx, ny, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Value pill
    const zoneCol = D.C > d.mtc ? COL.toxic : D.C >= d.mec ? COL.ok : COL.low;
    const text = `${fmtLevel(D.C * sc)} ${d.unit}`;
    ctx.font = font(small ? 11 : 12, 800);
    const tw = ctx.measureText(text).width;
    const right = nx + tw + 26 < R;
    const px = right ? nx + 10 : nx - tw - 26;
    let py = clamp(ny - 26, T, B - 22);
    const hitsBox = (y: number) => cssBox && px < cssBox.x + cssBox.w && px + tw + 16 > cssBox.x && y < cssBox.y + cssBox.h && y + 21 > cssBox.y;
    if (hitsBox(py)) py = hitsBox(ny + 8) ? clamp(cssBox!.y - 25, T, B - 22) : clamp(ny + 8, T, B - 22);
    ctx.fillStyle = withAlpha(pal.elev, 0.95);
    ctx.strokeStyle = zoneCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, tw + 16, 21, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, px + 8, py + 11);
  }

  // Dose lane
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.font = font(small ? 9.5 : 10.5, 700);
  ctx.fillStyle = pal.faint;
  ctx.fillText('Doses', L - 13, laneY);
  ctx.strokeStyle = pal.grid;
  ctx.beginPath();
  ctx.moveTo(L, laneY);
  ctx.lineTo(R, laneY);
  ctx.stroke();
  if (D.route === 'infusion' || D.infusion.some((s) => s.rate > 0)) {
    // Infusion as a band whose height shows the rate
    const maxRate = Math.max(d.rateMax, 1);
    ctx.fillStyle = withAlpha(drugCol, 0.45);
    for (let i = 0; i < D.infusion.length; i++) {
      const s = D.infusion[i];
      const e = i + 1 < D.infusion.length ? D.infusion[i + 1].t : v1 + 1e6;
      if (s.rate <= 0 || e < v0 || s.t > v1) continue;
      const x0 = tx(Math.max(s.t, v0));
      const x1 = tx(Math.min(e, v1));
      const hh = 4 + (s.rate / maxRate) * 12;
      ctx.fillRect(x0, laneY - hh / 2, x1 - x0, hh);
    }
  }
  for (const ds of D.doses) {
    if (ds.t < v0 - 0.01 || ds.t > v1) continue;
    const x = tx(ds.t);
    const future = ds.t > D.t + 1e-6;
    ctx.globalAlpha = future ? 0.45 : 1;
    if (ds.missed) {
      ctx.strokeStyle = COL.toxic;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 5, laneY - 5);
      ctx.lineTo(x + 5, laneY + 5);
      ctx.moveTo(x + 5, laneY - 5);
      ctx.lineTo(x - 5, laneY + 5);
      ctx.stroke();
    } else {
      const big = ds.mg > d.dose * 1.2 && ds.t < 1e-6;
      const col = ds.extra ? COL.css : drugCol;
      if (ds.route === 'oral') {
        const s = big ? 1.35 : 1;
        ctx.fillStyle = D.dark ? '#ffffff' : '#ffffff';
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(x - 8 * s, laneY - 4.5 * s, 16 * s, 9 * s, 4.5 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(x, laneY - 4.5 * s, 8 * s, 9 * s, [0, 4.5 * s, 4.5 * s, 0]);
        ctx.fill();
      } else {
        const s = big ? 1.35 : 1;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x, laneY - 8 * s);
        ctx.bezierCurveTo(x + 6 * s, laneY - 1 * s, x + 5 * s, laneY + 6 * s, x, laneY + 6 * s);
        ctx.bezierCurveTo(x - 5 * s, laneY + 6 * s, x - 6 * s, laneY - 1 * s, x, laneY - 8 * s);
        ctx.fill();
      }
      if (big && !small) {
        ctx.fillStyle = pal.text;
        ctx.textAlign = 'left';
        ctx.font = font(10, 750);
        ctx.fillText('loading dose', x + 13, laneY);
        ctx.textAlign = 'right';
      }
    }
    ctx.globalAlpha = 1;
  }
}

function fmtTick(v: number, step: number) {
  if (step >= 1) return Math.round(v).toString();
  const dp = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  return v.toFixed(dp);
}

function line(ctx: CanvasRenderingContext2D, pts: Pt[], tx: (t: number) => number, ty: (c: number) => number, v0: number, v1: number, col: string, width: number, dash: number[]) {
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const nxt = pts[i + 1];
    const prv = pts[i - 1];
    if ((nxt && nxt.x < v0) || (prv && prv.x > v1)) continue;
    const x = tx(p.x);
    const y = ty(p.y);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

export { DW, DH };
