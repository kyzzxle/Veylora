/**
 * Drawing for the blood gas simulator.
 *
 * Left (or top on phones): the body. Lungs that breathe at the model's rate
 * and depth, a blood vessel carrying CO₂, H⁺ and HCO₃⁻ in proportion to their
 * levels, a kidney that excretes acid or bicarbonate, and a pH gauge.
 * Right (or bottom): an acid–base map of PaCO₂ against HCO₃⁻. Every pH is a
 * straight line through the origin on this map, and the shaded strips show
 * where blood gases fall when the body compensates as expected.
 */
import { font, withAlpha } from '../shared/draw';
import { KPA, compProgress, type Gas, type Inputs, type State } from './model';

export interface Palette {
  bg: string;
  text: string;
  faint: string;
  grid: string;
  elev: string;
  border: string;
  ok: string;
}

export interface DrawInput {
  g: Gas;
  s: State;
  inp: Inputs;
  breath: { rr: number; vt: number; q: number };
  /** Breathing cycle phase (0–1) and seconds of real time for the blood flow. */
  phase: number;
  flow: number;
  trail: { P: number; H: number }[];
  units: 'mmHg' | 'kPa';
  bands: boolean;
  hidePoint: boolean;
  dark: boolean;
  pal: Palette;
  clock: string;
}

export interface Hit {
  id: 'lungs' | 'blood' | 'kidney' | 'gauge' | 'map';
  x: number;
  y: number;
  w: number;
  h: number;
}

export const COL = {
  co2: '#9aa3ad',
  h: '#e8573f',
  hco3: '#3f86d8',
  o2: '#45b4c9',
  respAcid: '#e0883a',
  respAlk: '#9a72dd',
  metAcid: '#d9475f',
  metAlk: '#3f8fd8',
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Colour for a pH value: red (acid) → green (normal) → violet-blue (alkaline). */
export function phColour(pH: number) {
  if (pH < 7.35) return mix('#d9473f', '#e8a23a', clamp((pH - 7.0) / 0.35, 0, 1));
  if (pH > 7.45) return mix('#4f9fd8', '#6f58d6', clamp((pH - 7.45) / 0.3, 0, 1));
  return '#3fa66b';
}
function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

export function drawAll(ctx: CanvasRenderingContext2D, w: number, h: number, d: DrawInput): Hit[] {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = d.pal.bg;
  ctx.fillRect(0, 0, w, h);
  const wide = w / h >= 1.15;
  const hits: Hit[] = [];
  if (wide) {
    const sw = Math.round(w * 0.54);
    drawScene(ctx, 0, 0, sw, h, d, hits);
    ctx.fillStyle = d.pal.border;
    ctx.fillRect(sw, 14, 1, h - 28);
    drawMap(ctx, sw + 1, 0, w - sw - 1, h, d, hits);
  } else {
    // The body needs a fixed shape; the map gets the rest of the height
    const sh = Math.round(Math.min(h * 0.6, ((w - 10) / DW) * DH + 16));
    drawScene(ctx, 0, 0, w, sh, d, hits);
    ctx.fillStyle = d.pal.border;
    ctx.fillRect(14, sh, w - 28, 1);
    drawMap(ctx, 0, sh + 1, w, h - sh - 1, d, hits);
  }
  return hits;
}

/* ====================================================================== */
/* The body                                                               */
/* ====================================================================== */

const DW = 420;
const DH = 430;

function drawScene(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, d: DrawInput, hits: Hit[]) {
  const k = Math.min((w - 10) / DW, (h - 8) / DH);
  const ox = x0 + (w - DW * k) / 2;
  // Keep the picture near the top, leaving the stage hint room at the bottom
  const oy = y0 + Math.min(10, (h - DH * k) / 2);
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy + y * k;
  /** Font size in px for a design size, never smaller than `min`. */
  const fs = (size: number, min = 10) => Math.max(min, size * k);
  const { pal, g, s, inp, dark } = d;
  const comp = compProgress(s, inp);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();

  /* ---------- pH gauge ---------- */
  const gx = 22;
  const gTop = 40;
  const gBot = 410;
  const pY = (pH: number) => gBot - ((clamp(pH, 6.9, 7.7) - 6.9) / 0.8) * (gBot - gTop);
  const grad = ctx.createLinearGradient(0, Y(gBot), 0, Y(gTop));
  for (const [ph, c] of [[6.9, '#b8322c'], [7.2, '#df6a35'], [7.34, '#e8a23a'], [7.35, '#3fa66b'], [7.45, '#3fa66b'], [7.46, '#4f9fd8'], [7.7, '#6f58d6']] as [number, string][]) {
    grad.addColorStop((ph - 6.9) / 0.8, c);
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(X(gx - 7), Y(gTop), 14 * k, (gBot - gTop) * k, 7 * k);
  ctx.fill();
  ctx.strokeStyle = withAlpha(pal.text, 0.25);
  ctx.lineWidth = 1;
  ctx.stroke();
  // normal band outline
  ctx.strokeStyle = dark ? '#ffffff' : '#1d1b17';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(X(gx - 8.5), Y(pY(7.45)), 17 * k, (pY(7.35) - pY(7.45)) * k);
  ctx.fillStyle = pal.text;
  ctx.font = font(fs(14, 11), 750);
  ctx.textAlign = 'center';
  ctx.fillText('pH', X(gx), Y(gTop - 12));
  ctx.font = font(fs(10.5, 9), 600);
  ctx.fillStyle = pal.faint;
  ctx.textAlign = 'left';
  for (let ph = 7.0; ph <= 7.61; ph += 0.2) ctx.fillText(ph.toFixed(1), X(gx + 10), Y(pY(ph)) + 4);
  // marker
  const my = Y(pY(g.pH));
  const mk = Math.max(k, 0.8);
  ctx.fillStyle = pal.text;
  ctx.beginPath();
  ctx.moveTo(X(gx - 9), my);
  ctx.lineTo(X(gx - 9) - 8 * mk, my - 6 * mk);
  ctx.lineTo(X(gx - 9) - 8 * mk, my + 6 * mk);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(X(gx - 8), my - 1.25, 16 * k, 2.5);
  hits.push({ id: 'gauge', x: X(gx - 20), y: Y(gTop - 24), w: 46 * k, h: (gBot - gTop + 28) * k });

  /* ---------- Lungs ---------- */
  const cx = 160;
  const a = breathAmount(d.phase) * clamp(d.breath.vt / 500, 0.45, 1.8);
  drawLungs(ctx, X, Y, k, cx, a, dark);
  hits.push({ id: 'lungs', x: X(cx - 100), y: Y(8), w: 200 * k, h: 170 * k });
  // CO2 puffs leaving the trachea during expiration
  const exp = d.phase > 0.38 ? (d.phase - 0.38) / 0.62 : -1;
  if (exp >= 0) {
    const n = Math.round(clamp(d.breath.q * (g.P / 40), 0.4, 4) * 2);
    for (let i = 0; i < n; i++) {
      const u = clamp(exp * 1.25 - i * 0.12, 0, 1);
      if (u <= 0 || u >= 1) continue;
      const px = cx + 8 + (hash(i + 3) - 0.3) * 26 * u + 10 * u;
      const py = 14 - u * 26;
      ctx.globalAlpha = 1 - u;
      molecule(ctx, X(px), Y(py), 'co2', k);
      ctx.globalAlpha = 1;
    }
  }

  // Breathing text and meter
  const bx = 276;
  const colW = (DW - bx - 2) * k;
  ctx.textAlign = 'left';
  ctx.fillStyle = pal.text;
  fitFont(ctx, 'Breathing', colW, fs(14, 11), 750);
  ctx.fillText('Breathing', X(bx), Y(40));
  ctx.font = font(fs(12.5, 10), 600);
  fitFont(ctx, `${Math.round(d.breath.vt / 10) * 10} mL per breath`, colW, fs(12.5, 10), 600);
  ctx.fillText(`${Math.round(d.breath.rr)} breaths/min`, X(bx), Y(59));
  ctx.fillText(`${Math.round(d.breath.vt / 10) * 10} mL per breath`, X(bx), Y(75));
  ctx.fillStyle = pal.faint;
  wrapText(ctx, breathWords(d), X(bx), Y(93), colW, fs(14, 12.5));
  meter(ctx, X(bx), Y(128), colW - 4, k, 'Breathing compensation', comp.breath, comp.breath === null ? 'Not needed' : comp.breathDir > 0 ? 'Blowing off CO₂' : 'Holding CO₂', pal, fs);

  /* ---------- Gas exchange arrows ---------- */
  const vTop = 192;
  const vBot = 242;
  const co2Out = clamp(d.breath.q * (g.P / 40), 0.2, 3);
  arrowD(ctx, X(cx + 20), Y(vTop - 2), X(cx + 20), Y(166), COL.co2, 1.5 + 2 * co2Out * k, k);
  arrowD(ctx, X(cx - 20), Y(168), X(cx - 20), Y(vTop - 2), COL.o2, 1.5 + 2 * clamp(g.SaO2 / 97, 0.3, 1.1) * k, k);
  ctx.font = font(fs(11.5, 10), 700);
  ctx.textAlign = 'left';
  ctx.fillStyle = dark ? '#c9d0d6' : '#59616a';
  ctx.fillText('CO₂ out', X(cx + 28), Y(184));
  ctx.textAlign = 'right';
  ctx.fillStyle = COL.o2;
  ctx.fillText('O₂ in', X(cx - 28), Y(184));

  /* ---------- Blood vessel ---------- */
  drawVessel(ctx, X, Y, k, 50, DW - 2, vTop, vBot, d);
  hits.push({ id: 'blood', x: X(50), y: Y(vTop), w: (DW - 52) * k, h: (vBot - vTop) * k });
  ctx.textAlign = 'right';
  ctx.fillStyle = pal.faint;
  fitFont(ctx, `Arterial blood · SaO₂ ${Math.round(g.SaO2)}%`, (DW - 180) * k, fs(11, 9.5), 650);
  ctx.fillText(`Arterial blood · SaO₂ ${Math.round(g.SaO2)}%`, X(DW - 4), Y(vBot + 15));

  // The bicarbonate buffer equation
  const parts: [string, string][] = [
    ['CO₂', dark ? '#c9d0d6' : '#59616a'],
    [' + H₂O ⇌ H₂CO₃ ⇌ ', pal.faint],
    ['H⁺', COL.h],
    [' + ', pal.faint],
    ['HCO₃⁻', COL.hco3],
  ];
  const eqAvail = (DW - 178) * k;
  let eqSize = fs(13, 10);
  ctx.font = font(eqSize, 700);
  let tw = parts.reduce((sum, [t]) => sum + ctx.measureText(t).width, 0);
  if (tw > eqAvail) {
    eqSize = Math.max(8.5, (eqSize * eqAvail) / tw);
    ctx.font = font(eqSize, 700);
    tw = parts.reduce((sum, [t]) => sum + ctx.measureText(t).width, 0);
  }
  ctx.textAlign = 'left';
  let ex = X(DW - 4) - tw;
  for (const [t, c] of parts) {
    ctx.fillStyle = c;
    ctx.fillText(t, ex, Y(vBot + 40));
    ex += ctx.measureText(t).width;
  }

  /* ---------- Kidney ---------- */
  const kx = 104;
  const ky = 350;
  drawKidney(ctx, X, Y, k, kx, ky, dark);
  hits.push({ id: 'kidney', x: X(kx - 52), y: Y(ky - 42), w: 104 * k, h: 104 * k });
  const rate = s.rRate; // mmol/L per day
  const acidOut = clamp(1 + Math.max(0, rate) * 0.8 + (comp.kidneyDir > 0 ? 0.5 : 0), 0.5, 4);
  const baseOut = rate < -0.3 || comp.kidneyDir < 0;
  arrowD(ctx, X(kx - 18), Y(vBot + 2), X(kx - 18), Y(ky - 36), COL.h, 1.4 + 1.5 * acidOut * k, k);
  if (baseOut) arrowD(ctx, X(kx + 18), Y(vBot + 2), X(kx + 18), Y(ky - 36), COL.hco3, 1.4 + 1.5 * clamp(1 + -rate * 0.8, 1, 4) * k, k);
  else arrowD(ctx, X(kx + 18), Y(ky - 36), X(kx + 18), Y(vBot + 2), COL.hco3, 1.4 + 1.5 * clamp(1 + Math.max(0, rate) * 0.8, 1, 4) * k, k);
  ctx.font = font(fs(11.5, 10), 750);
  ctx.textAlign = 'right';
  ctx.fillStyle = COL.h;
  ctx.fillText('H⁺', X(kx - 25), Y(vBot + 32));
  ctx.textAlign = 'left';
  ctx.fillStyle = COL.hco3;
  ctx.fillText('HCO₃⁻', X(kx + 25), Y(vBot + 32));

  const tx = 182;
  const kW = (DW - tx - 4) * k;
  ctx.fillStyle = pal.text;
  ctx.font = font(fs(14, 11), 750);
  ctx.fillText('Kidneys', X(tx), Y(318));
  ctx.font = font(fs(12.5, 10), 600);
  ctx.fillStyle = pal.faint;
  wrapText(ctx, kidneyWords(comp, rate), X(tx), Y(337), kW, fs(14, 12.5));
  meter(ctx, X(tx), Y(372), kW - 6, k, 'Kidney compensation (3–5 days)', comp.kidneyBlocked ? 0 : comp.kidney, comp.kidneyBlocked ? 'Kidneys not working' : comp.kidney === null ? 'Not needed' : comp.kidneyDir > 0 ? 'Keeping HCO₃⁻' : 'Excreting HCO₃⁻', pal, fs);
  ctx.restore();
}

/** Set a font, shrinking it if needed so `text` fits in maxW pixels. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, weight: number) {
  ctx.font = font(size, weight);
  const w = ctx.measureText(text).width;
  if (w > maxW) ctx.font = font(Math.max(8.5, (size * maxW) / w), weight);
}

function breathAmount(phase: number) {
  // Breathing in takes about a third of each breath, breathing out the rest
  return phase < 0.38 ? Math.sin(((phase / 0.38) * Math.PI) / 2) ** 2 : Math.cos((((phase - 0.38) / 0.62) * Math.PI) / 2) ** 2;
}

function breathWords(d: DrawInput) {
  const { v, chemo } = d.inp;
  const c = d.s.c;
  if (d.breath.q > 1.5 && c > 1.3) return 'Deep and fast (Kussmaul)';
  if (v > 1.15) return 'Too fast: blowing off CO₂';
  if (v < 0.85) return 'Too slow: CO₂ builds up';
  if (c > 1.04) return 'Deeper, to blow off CO₂';
  if (c < 0.97) return 'Slower, holding CO₂';
  if (!chemo) return 'Not responding to pH';
  return 'Normal';
}

function kidneyWords(comp: ReturnType<typeof compProgress>, rate: number) {
  if (comp.kidneyBlocked) return 'Damaged: cannot compensate';
  if (rate > 0.3) return 'Excreting extra H⁺, making new HCO₃⁻';
  if (rate < -0.3) return 'Excreting HCO₃⁻ in the urine';
  if (comp.kidney !== null && comp.kidney > 0.9) return comp.kidneyDir > 0 ? 'Holding extra HCO₃⁻' : 'Keeping less HCO₃⁻';
  return 'Excreting the day’s acid as usual';
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
      lines++;
      if (lines >= 2) break;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function meter(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, k: number, label: string, value: number | null, state: string, pal: Palette, fs: (s: number, m?: number) => number) {
  ctx.fillStyle = pal.faint;
  ctx.textAlign = 'left';
  fitFont(ctx, label, w, fs(10.5, 9.5), 650);
  ctx.fillText(label, x, y);
  const by = y + 6 * Math.max(k, 0.85);
  const bh = Math.max(6, 8 * k);
  ctx.fillStyle = withAlpha(pal.text, 0.1);
  ctx.beginPath();
  ctx.roundRect(x, by, w, bh, bh / 2);
  ctx.fill();
  if (value !== null && value > 0.005) {
    ctx.fillStyle = pal.ok;
    ctx.beginPath();
    ctx.roundRect(x, by, Math.max(bh, w * value), bh, bh / 2);
    ctx.fill();
  }
  ctx.fillStyle = pal.text;
  const txt = value === null ? state : `${state} · ${Math.round(value * 100)}%`;
  fitFont(ctx, txt, w, fs(10.5, 9.5), 650);
  ctx.fillText(txt, x, by + bh + fs(12, 11));
}

function arrowD(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width: number, k: number) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const head = Math.max(7, width * 2.4 + 4 * k);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * head * 0.7, y2 - Math.sin(ang) * head * 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.5) * head, y2 - Math.sin(ang - 0.5) * head);
  ctx.lineTo(x2 - Math.cos(ang + 0.5) * head, y2 - Math.sin(ang + 0.5) * head);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ---------- Lungs ---------- */

function drawLungs(ctx: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, k: number, cx: number, a: number, dark: boolean) {
  const top = 30;
  ctx.save();
  // Inflate about the top of the trachea
  const px = X(cx);
  const py = Y(top);
  ctx.translate(px, py);
  ctx.scale(1 + 0.045 * a, 1 + 0.075 * a);
  ctx.translate(-px, -py);

  // Diaphragm (moves down as the lungs fill)
  ctx.strokeStyle = dark ? '#a8645a' : '#b8776c';
  ctx.lineWidth = Math.max(2, 4 * k);
  ctx.beginPath();
  ctx.moveTo(X(cx - 112), Y(176));
  ctx.bezierCurveTo(X(cx - 80), Y(150), X(cx - 40), Y(170), X(cx), Y(170));
  ctx.bezierCurveTo(X(cx + 40), Y(170), X(cx + 80), Y(152), X(cx + 112), Y(178));
  ctx.stroke();

  const fill = dark ? ['#d98b91', '#a85b63'] : ['#f2b6b9', '#d4838a'];
  for (const side of [-1, 1]) {
    const path = new Path2D();
    const sx = (v: number) => X(cx + side * v);
    path.moveTo(sx(22), Y(46));
    path.bezierCurveTo(sx(56), Y(30), sx(92), Y(82), sx(97), Y(158));
    path.bezierCurveTo(sx(82), Y(170), sx(52), Y(158), sx(30), Y(166));
    if (side > 0) path.bezierCurveTo(sx(44), Y(138), sx(16), Y(124), sx(15), Y(98));
    else path.bezierCurveTo(sx(16), Y(130), sx(14), Y(96), sx(15), Y(84));
    path.bezierCurveTo(sx(15), Y(66), sx(16), Y(54), sx(22), Y(46));
    path.closePath();
    const gr = ctx.createRadialGradient(sx(55), Y(90), 6 * k, sx(55), Y(110), 95 * k);
    gr.addColorStop(0, fill[0]);
    gr.addColorStop(1, fill[1]);
    ctx.fillStyle = gr;
    ctx.fill(path);
    ctx.strokeStyle = dark ? '#7d3f46' : '#b0646c';
    ctx.lineWidth = Math.max(1, 1.6 * k);
    ctx.stroke(path);
    // Fissures between the lobes
    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = dark ? 'rgba(80,30,36,0.55)' : 'rgba(150,70,80,0.5)';
    ctx.lineWidth = Math.max(1, 1.3 * k);
    ctx.beginPath();
    ctx.moveTo(sx(30), Y(66));
    ctx.quadraticCurveTo(sx(70), Y(110), sx(66), Y(168));
    if (side < 0) {
      ctx.moveTo(sx(52), Y(104));
      ctx.quadraticCurveTo(sx(80), Y(104), sx(100), Y(110));
    }
    ctx.stroke();
    // Alveolar texture
    ctx.fillStyle = dark ? 'rgba(255,220,225,0.10)' : 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 46; i++) {
      const u = hash(i * 3.1 + side);
      const v = hash(i * 7.7 + side * 5);
      ctx.beginPath();
      ctx.arc(sx(22 + u * 74), Y(56 + v * 106), (1.6 + hash(i) * 2.2) * k, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Airways
  const air = dark ? '#e8d6c8' : '#f7ebe0';
  const airEdge = dark ? '#9c8c80' : '#c7b4a3';
  const tube = (x1: number, y1: number, x2: number, y2: number, wd: number) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = airEdge;
    ctx.lineWidth = (wd + 2.2) * k;
    ctx.beginPath();
    ctx.moveTo(X(x1), Y(y1));
    ctx.lineTo(X(x2), Y(y2));
    ctx.stroke();
    ctx.strokeStyle = air;
    ctx.lineWidth = wd * k;
    ctx.stroke();
  };
  const branch = (x: number, y: number, ang: number, len: number, wd: number, depth: number, seed: number) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    tube(x, y, x2, y2, wd);
    if (depth <= 0) return;
    const spread = 0.42 + hash(seed) * 0.2;
    branch(x2, y2, ang - spread, len * 0.72, wd * 0.7, depth - 1, seed * 2 + 1);
    branch(x2, y2, ang + spread, len * 0.72, wd * 0.7, depth - 1, seed * 2 + 2);
  };
  tube(cx, 8, cx, 64, 11);
  // Cartilage rings
  ctx.strokeStyle = airEdge;
  ctx.lineWidth = Math.max(1, 1.2 * k);
  for (let y = 14; y < 62; y += 6) {
    ctx.beginPath();
    ctx.moveTo(X(cx - 5), Y(y));
    ctx.lineTo(X(cx + 5), Y(y));
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    const ang = Math.PI / 2 + side * -0.75;
    const bx = cx + Math.cos(ang) * 30;
    const by = 64 + Math.sin(ang) * 30;
    tube(cx, 64, bx, by, 8);
    branch(bx, by, Math.PI / 2 - side * 0.35, 22, 5.6, 3, side > 0 ? 3 : 5);
  }
  ctx.restore();
}

/* ---------- Blood ---------- */

function drawVessel(ctx: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, k: number, x1: number, x2: number, top: number, bot: number, d: DrawInput) {
  const { g, dark } = d;
  const oxy = clamp((g.SaO2 - 55) / 42, 0, 1);
  const blood = mix(dark ? '#5d2340' : '#7e2a4e', dark ? '#a3262e' : '#c9343c', oxy);
  const path = new Path2D();
  path.roundRect(X(x1), Y(top), (x2 - x1) * k, (bot - top) * k, ((bot - top) / 2) * k);
  ctx.save();
  const gr = ctx.createLinearGradient(0, Y(top), 0, Y(bot));
  gr.addColorStop(0, blood);
  gr.addColorStop(0.5, mix(dark ? '#7a2f45' : '#b33c56', dark ? '#c13c3c' : '#e0575b', oxy));
  gr.addColorStop(1, blood);
  ctx.fillStyle = gr;
  ctx.fill(path);
  ctx.clip(path);

  const len = x2 - x1;
  const flow = d.flow * 26;
  // Red blood cells
  for (let i = 0; i < 9; i++) {
    const xx = x1 + ((hash(i + 0.5) * len + flow * (0.85 + hash(i + 9) * 0.3)) % len);
    const yy = top + 12 + hash(i + 20) * (bot - top - 24) + Math.sin(d.flow * 1.3 + i) * 2;
    rbc(ctx, X(xx), Y(yy), k, hash(i + 40) * 0.6 - 0.3);
  }
  // Molecules, in proportion to their levels
  const counts: [kind: 'co2' | 'h' | 'hco3', n: number, seed: number][] = [
    ['co2', Math.round(clamp((g.P / 40) * 9, 2, 24)), 100],
    ['hco3', Math.round(clamp((g.H / 24) * 11, 2, 26)), 200],
    ['h', Math.round(clamp((g.hIon / 40) * 7, 1, 22)), 300],
  ];
  for (const [kind, n, seed] of counts) {
    for (let i = 0; i < n; i++) {
      const sp = 0.9 + hash(seed + i * 1.7) * 0.25;
      const xx = x1 + ((hash(seed + i) * len + flow * sp) % len);
      const yy = top + 8 + hash(seed + i + 50) * (bot - top - 16) + Math.sin(d.flow * 2 + i * 1.3) * 2.5;
      molecule(ctx, X(xx), Y(yy), kind, k);
    }
  }
  ctx.restore();
  // Vessel wall
  ctx.strokeStyle = dark ? '#d58f93' : '#a5454d';
  ctx.lineWidth = Math.max(1.5, 3 * k);
  ctx.stroke(path);
}

function rbc(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, tilt: number) {
  const r = Math.max(4.5, 7.5 * k);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#b3232c';
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8474d';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.55, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function molecule(ctx: CanvasRenderingContext2D, x: number, y: number, kind: 'co2' | 'h' | 'hco3', k: number) {
  const s = Math.max(0.75, k);
  ctx.save();
  if (kind === 'co2') {
    // O=C=O: a grey carbon between two lighter oxygens
    ctx.fillStyle = '#d7dde3';
    ctx.strokeStyle = '#59616a';
    ctx.lineWidth = 0.8;
    for (const dx of [-3.6, 3.6]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y, 2.4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#4b535c';
    ctx.beginPath();
    ctx.arc(x, y, 2.6 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'h') {
    ctx.fillStyle = COL.h;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 1.7 * s, y);
    ctx.lineTo(x + 1.7 * s, y);
    ctx.moveTo(x, y - 1.7 * s);
    ctx.lineTo(x, y + 1.7 * s);
    ctx.stroke();
  } else {
    ctx.fillStyle = COL.hco3;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 3.9 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x - 2 * s, y);
    ctx.lineTo(x + 2 * s, y);
    ctx.stroke();
  }
  ctx.restore();
}

/* ---------- Kidney ---------- */

function drawKidney(ctx: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, k: number, cx: number, cy: number, dark: boolean) {
  const outer = new Path2D();
  const P = (x: number, y: number): [number, number] => [X(cx + x), Y(cy + y)];
  outer.moveTo(...P(4, -38));
  outer.bezierCurveTo(...P(-30, -44), ...P(-52, -18), ...P(-50, 6));
  outer.bezierCurveTo(...P(-48, 32), ...P(-24, 46), ...P(4, 40));
  outer.bezierCurveTo(...P(22, 36), ...P(28, 24), ...P(20, 14));
  outer.bezierCurveTo(...P(12, 6), ...P(12, -6), ...P(20, -14));
  outer.bezierCurveTo(...P(30, -26), ...P(22, -36), ...P(4, -38));
  outer.closePath();
  const gr = ctx.createRadialGradient(X(cx - 18), Y(cy - 10), 4 * k, X(cx - 10), Y(cy), 60 * k);
  gr.addColorStop(0, dark ? '#c0605a' : '#c4625a');
  gr.addColorStop(1, dark ? '#7a2f2c' : '#8e3531');
  ctx.fillStyle = gr;
  ctx.fill(outer);
  ctx.strokeStyle = dark ? '#d58f86' : '#6b2522';
  ctx.lineWidth = Math.max(1, 1.6 * k);
  ctx.stroke(outer);
  // Medullary pyramids
  ctx.fillStyle = dark ? 'rgba(60,15,15,0.45)' : 'rgba(90,25,25,0.38)';
  for (const [ang, r] of [[-2.3, 34], [-2.85, 37], [2.95, 38], [2.4, 34], [1.9, 30]] as [number, number][]) {
    const bx = cx + 6 + Math.cos(ang) * r;
    const by = cy + Math.sin(ang) * r * 0.95;
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    ctx.beginPath();
    ctx.moveTo(X(bx + nx * 8), Y(by + ny * 8));
    ctx.lineTo(X(bx - nx * 8), Y(by - ny * 8));
    ctx.lineTo(X(cx + 2 + Math.cos(ang) * 12), Y(cy + Math.sin(ang) * 12));
    ctx.closePath();
    ctx.fill();
  }
  // Renal pelvis and ureter
  ctx.fillStyle = dark ? '#e8d9a8' : '#f1e3b4';
  ctx.strokeStyle = dark ? '#a8986a' : '#b9a46a';
  ctx.lineWidth = Math.max(1, 1.2 * k);
  ctx.beginPath();
  ctx.moveTo(...P(0, -14));
  ctx.quadraticCurveTo(...P(16, -4), ...P(22, 6));
  ctx.quadraticCurveTo(...P(16, 14), ...P(0, 14));
  ctx.quadraticCurveTo(...P(-8, 0), ...P(0, -14));
  ctx.fill();
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark ? '#a8986a' : '#b9a46a';
  ctx.lineWidth = Math.max(3, 6 * k);
  ctx.beginPath();
  ctx.moveTo(...P(18, 10));
  ctx.quadraticCurveTo(...P(30, 30), ...P(28, 58));
  ctx.stroke();
  ctx.strokeStyle = dark ? '#e8d9a8' : '#f1e3b4';
  ctx.lineWidth = Math.max(1.5, 3.4 * k);
  ctx.stroke();
}

/* ====================================================================== */
/* The acid–base map                                                      */
/* ====================================================================== */

const PMIN = 10;
const PMAX = 100;
const HMIN = 0;
const HMAX = 50;

function drawMap(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, d: DrawInput, hits: Hit[]) {
  const { pal, dark } = d;
  const small = w < 380;
  const pad = { l: small ? 40 : 48, r: 12, t: small ? 34 : 40, b: small ? 34 : 40 };
  const L = x0 + pad.l;
  const T = y0 + pad.t;
  const W = w - pad.l - pad.r;
  const H = h - pad.t - pad.b;
  const X = (P: number) => L + ((P - PMIN) / (PMAX - PMIN)) * W;
  const Yh = (Hc: number) => T + (1 - (Hc - HMIN) / (HMAX - HMIN)) * H;
  const fsz = small ? 10 : 11;
  hits.push({ id: 'map', x: L, y: T, w: W, h: H });

  // Title and clock
  ctx.textAlign = 'left';
  ctx.fillStyle = pal.text;
  ctx.font = font(small ? 12.5 : 14, 750);
  ctx.fillText('Acid–base map', x0 + 14, y0 + (small ? 18 : 22));
  ctx.textAlign = 'right';
  ctx.font = font(small ? 11.5 : 12.5, 650, 'mono');
  ctx.fillStyle = pal.faint;
  ctx.fillText(d.clock, x0 + w - 12, y0 + (small ? 18 : 22));

  ctx.save();
  ctx.beginPath();
  ctx.rect(L, T, W, H);
  ctx.clip();
  // Grid
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  const xTicks = d.units === 'kPa' ? [2, 4, 6, 8, 10, 12].map((v) => v / KPA) : [20, 30, 40, 50, 60, 70, 80, 90];
  for (const p of xTicks) ctx.moveTo(Math.round(X(p)) + 0.5, T), ctx.lineTo(Math.round(X(p)) + 0.5, T + H);
  for (let hc = 10; hc < HMAX; hc += 10) ctx.moveTo(L, Math.round(Yh(hc)) + 0.5), ctx.lineTo(L + W, Math.round(Yh(hc)) + 0.5);
  ctx.stroke();

  // Normal pH wedge (7.35–7.45) between two straight lines through the origin
  const hAt = (pH: number, P: number) => 0.03 * P * 10 ** (pH - 6.1);
  ctx.fillStyle = withAlpha(pal.ok, dark ? 0.13 : 0.1);
  ctx.beginPath();
  ctx.moveTo(X(PMIN), Yh(hAt(7.35, PMIN)));
  ctx.lineTo(X(PMAX), Yh(hAt(7.35, PMAX)));
  ctx.lineTo(X(PMAX), Yh(hAt(7.45, PMAX)));
  ctx.lineTo(X(PMIN), Yh(hAt(7.45, PMIN)));
  ctx.closePath();
  ctx.fill();

  // Compensation bands
  if (d.bands) {
    const band = (pts: [number, number][], lower: [number, number][], color: string, dashed: boolean) => {
      ctx.beginPath();
      pts.forEach(([p, hc], i) => (i ? ctx.lineTo(X(p), Yh(hc)) : ctx.moveTo(X(p), Yh(hc))));
      for (let i = lower.length - 1; i >= 0; i--) ctx.lineTo(X(lower[i][0]), Yh(lower[i][1]));
      ctx.closePath();
      ctx.fillStyle = withAlpha(color, dashed ? (dark ? 0.16 : 0.13) : dark ? 0.28 : 0.22);
      ctx.fill();
      ctx.setLineDash(dashed ? [4, 3] : []);
      ctx.strokeStyle = withAlpha(color, 0.75);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const line = (p0: number, p1: number, f: (p: number) => number, off: number): [number, number][] => {
      const out: [number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const p = p0 + ((p1 - p0) * i) / 24;
        out.push([p, f(p) + off]);
      }
      return out;
    };
    const lineH = (h0: number, h1: number, f: (hc: number) => number, off: number): [number, number][] => {
      const out: [number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const hc = h0 + ((h1 - h0) * i) / 24;
        out.push([f(hc) + off, hc]);
      }
      return out;
    };
    const ara = (p: number) => 24 + 0.1 * (p - 40);
    const cra = (p: number) => 24 + 0.35 * (p - 40);
    const aral = (p: number) => 24 - 0.2 * (40 - p);
    const cral = (p: number) => 24 - 0.5 * (40 - p);
    const ma = (hc: number) => 1.5 * hc + 8;
    const mal = (hc: number) => 40 + 0.7 * (hc - 24);
    band(line(40, 100, ara, 2), line(40, 100, ara, -2), COL.respAcid, true);
    band(line(40, 85, cra, 2.5), line(40, 85, cra, -2.5), COL.respAcid, false);
    band(line(14, 40, aral, 2), line(14, 40, aral, -2), COL.respAlk, true);
    band(line(16, 40, cral, 2), line(16, 40, cral, -2), COL.respAlk, false);
    band(lineH(4, 22, ma, 2), lineH(4, 22, ma, -2), COL.metAcid, false);
    band(lineH(26, 46, mal, 5), lineH(26, 46, mal, -5), COL.metAlk, false);

    ctx.font = font(fsz - 0.5, 700);
    const tag = (text: string, p: number, hc: number, color: string, align: CanvasTextAlign = 'center') => {
      ctx.textAlign = align;
      const x = X(p);
      const y = Yh(hc);
      ctx.lineWidth = 3;
      ctx.strokeStyle = pal.bg;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = dark ? mix(color, '#ffffff', 0.25) : mix(color, '#000000', 0.25);
      ctx.fillText(text, x, y);
    };
    tag('Acute resp. acidosis', 97, 31.6, COL.respAcid, 'right');
    tag('Chronic resp. acidosis', 99, 44, COL.respAcid, 'right');
    tag(small ? 'Acute resp.' : 'Acute resp. alkalosis', 14.5, 24.2, COL.respAlk, 'left');
    tag(small ? 'alkalosis' : '', 14.5, 21.4, COL.respAlk, 'left');
    tag('Chronic resp. alkalosis', 17, 7.8, COL.respAlk, 'left');
    tag('Metabolic acidosis', 13, 2.6, COL.metAcid, 'left');
    tag('Metabolic alkalosis', 46, 43, COL.metAlk, 'right');
  }

  // Normal box
  ctx.strokeStyle = pal.ok;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(X(35), Yh(26), X(45) - X(35), Yh(22) - Yh(26));

  // pH lines
  ctx.font = font(fsz - 0.5, 650);
  for (let i = 0; i <= 8; i++) {
    const pH = 6.9 + i * 0.1;
    const major = Math.abs(pH - 7.4) < 1e-6;
    ctx.strokeStyle = withAlpha(pal.text, major ? 0.42 : 0.2);
    ctx.lineWidth = major ? 1.3 : 1;
    ctx.beginPath();
    ctx.moveTo(X(PMIN), Yh(hAt(pH, PMIN)));
    ctx.lineTo(X(PMAX), Yh(hAt(pH, PMAX)));
    ctx.stroke();
    // label where the line leaves the plot
    const pEdge = Math.min(PMAX, HMAX / (0.03 * 10 ** (pH - 6.1)));
    const hEdge = hAt(pH, pEdge);
    const lx = X(pEdge) - (pEdge >= PMAX ? 4 : 2);
    const ly = Yh(hEdge) + (pEdge >= PMAX ? -3 : 12);
    ctx.textAlign = 'right';
    ctx.lineWidth = 3;
    ctx.strokeStyle = pal.bg;
    const lab = `pH ${pH.toFixed(1)}`;
    const labelled = [7.0, 7.2, 7.4, 7.6].some((v) => Math.abs(v - pH) < 1e-6);
    if (labelled) {
      ctx.strokeText(lab, lx, ly);
      ctx.fillStyle = withAlpha(pal.text, major ? 0.85 : 0.55);
      ctx.fillText(lab, lx, ly);
    }
  }

  // Trail and point
  if (!d.hidePoint) {
    const tr = d.trail;
    if (tr.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < tr.length; i++) {
        const f = i / tr.length;
        ctx.strokeStyle = withAlpha(dark ? '#f2efe8' : '#2a2723', 0.38 + 0.47 * f);
        ctx.lineWidth = 1.8 + 1.2 * f;
        ctx.beginPath();
        ctx.moveTo(X(tr[i - 1].P), Yh(tr[i - 1].H));
        ctx.lineTo(X(tr[i].P), Yh(tr[i].H));
        ctx.stroke();
      }
    }
    if (tr.length > 1) {
      // Where the trail starts
      ctx.fillStyle = dark ? '#f2efe8' : '#2a2723';
      ctx.beginPath();
      ctx.arc(X(tr[0].P), Yh(tr[0].H), 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const px = X(clamp(d.g.P, PMIN + 0.5, PMAX - 0.5));
    const py = Yh(clamp(d.g.H, HMIN + 0.5, HMAX - 0.5));
    const col = phColour(d.g.pH);
    const pulse = 0.5 + 0.5 * Math.sin(d.flow * 3);
    ctx.fillStyle = withAlpha(dark ? '#ffffff' : '#000000', 0.06 + 0.06 * pulse);
    ctx.beginPath();
    ctx.arc(px, py, 13 + 3 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.strokeStyle = dark ? '#1c1b18' : '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = pal.faint;
    ctx.font = font(13, 650);
    ctx.textAlign = 'center';
    ctx.fillText('Check your answer to see this blood gas on the map', L + W / 2, T + H / 2);
  }
  ctx.restore();

  // Point label outside the clip so it is never cut off
  if (!d.hidePoint) {
    const px = X(clamp(d.g.P, PMIN + 0.5, PMAX - 0.5));
    const py = Yh(clamp(d.g.H, HMIN + 0.5, HMAX - 0.5));
    const text = `pH ${d.g.pH.toFixed(2)}`;
    ctx.font = font(12, 750);
    const tw = ctx.measureText(text).width + 14;
    let bx = px + 12;
    if (bx + tw > L + W) bx = px - 12 - tw;
    const by = clamp(py - 24, T, T + H - 20);
    ctx.fillStyle = withAlpha(pal.elev, 0.94);
    ctx.strokeStyle = phColour(d.g.pH);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.text;
    ctx.textAlign = 'left';
    ctx.fillText(text, bx + 7, by + 14);
  }

  // Axes
  ctx.strokeStyle = withAlpha(pal.text, 0.45);
  ctx.lineWidth = 1;
  ctx.strokeRect(L + 0.5, T + 0.5, W - 1, H - 1);
  ctx.fillStyle = pal.faint;
  ctx.font = font(fsz, 600);
  ctx.textAlign = 'center';
  for (const p of xTicks) ctx.fillText(d.units === 'kPa' ? `${Math.round(p * KPA)}` : `${p}`, X(p), T + H + 15);
  ctx.textAlign = 'right';
  for (let hc = 10; hc < HMAX; hc += 10) ctx.fillText(`${hc}`, L - 6, Yh(hc) + 4);
  ctx.fillStyle = pal.text;
  ctx.font = font(fsz + 0.5, 700);
  ctx.textAlign = 'center';
  ctx.fillText(`PaCO₂ (${d.units})`, L + W / 2, T + H + (small ? 29 : 33));
  ctx.save();
  ctx.translate(x0 + (small ? 11 : 14), T + H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('HCO₃⁻ (mmol/L)', 0, 0);
  ctx.restore();
}
