/**
 * The ECG strip: lead II on standard ECG paper (25 mm/s, 10 mm/mV), drawn
 * like a bedside monitor that sweeps from left to right over 6 seconds.
 * Drag across the strip to measure a time with callipers.
 */
import { font } from '../shared/draw';
import type { Engine, VEvent } from './rhythm';

/** Seconds shown across the strip (a standard 6-second strip). */
export const WINDOW = 6;
/** Height of the strip in mm of ECG paper (each mm is 0.1 mV). */
export const HEIGHT_MM = 46;
const GAP = 0.18;

export interface StripState {
  labels: boolean;
  /** Calliper ends in seconds from the left edge of the strip. */
  cal: [number, number] | null;
}

export function drawStrip(ctx: CanvasRenderingContext2D, w: number, h: number, T: number, engine: Engine, st: StripState, dark: boolean) {
  const mm = w / (WINDOW * 25);
  const baseY = h * 0.52;
  const yOf = (mv: number) => baseY - mv * 10 * mm;
  const xOf = (s: number) => (s / WINDOW) * w;

  // Paper
  ctx.fillStyle = dark ? '#1e1517' : '#fff6f4';
  ctx.fillRect(0, 0, w, h);
  const small = dark ? 'rgba(220, 90, 100, 0.16)' : 'rgba(230, 120, 120, 0.22)';
  const large = dark ? 'rgba(230, 100, 110, 0.38)' : 'rgba(215, 85, 85, 0.5)';
  if (mm >= 2.2) {
    ctx.strokeStyle = small;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i * mm <= w; i++) if (i % 5) ctx.moveTo(Math.round(i * mm) + 0.5, 0), ctx.lineTo(Math.round(i * mm) + 0.5, h);
    for (let i = 0; baseY + i * mm <= h || baseY - i * mm >= 0; i++) {
      if (i % 5 === 0) continue;
      for (const y of [baseY + i * mm, baseY - i * mm]) ctx.moveTo(0, Math.round(y) + 0.5), ctx.lineTo(w, Math.round(y) + 0.5);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = large;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i * mm <= w; i += 5) ctx.moveTo(Math.round(i * mm) + 0.5, 0), ctx.lineTo(Math.round(i * mm) + 0.5, h);
  for (let i = 0; baseY + i * mm <= h + 5 * mm; i += 5) {
    for (const y of [baseY + i * mm, baseY - i * mm]) ctx.moveTo(0, Math.round(y) + 0.5), ctx.lineTo(w, Math.round(y) + 0.5);
  }
  ctx.stroke();

  // Trace: the sweep writes the newest signal at the cursor, over the oldest
  const cursorS = ((T % WINDOW) + WINDOW) % WINDOW;
  const timeAtX = (s: number) => T - ((cursorS - s + WINDOW) % WINDOW);
  ctx.strokeStyle = dark ? '#f3efe6' : '#16181d';
  ctx.lineWidth = Math.max(1.4, mm * 0.42);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const step = Math.max(1, w / 1400);
  let pen = false;
  for (let x = 0; x <= w; x += step) {
    const s = (x / w) * WINDOW;
    const ahead = (s - cursorS + WINDOW) % WINDOW;
    if (ahead > 0 && ahead < GAP) {
      pen = false;
      continue;
    }
    const t = timeAtX(s);
    if (t < 0) {
      pen = false;
      continue;
    }
    const y = yOf(engine.ecg(t));
    if (pen) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
    pen = true;
  }
  ctx.stroke();
  // Cursor
  ctx.fillStyle = dark ? 'rgba(140, 199, 184, 0.9)' : 'rgba(45, 106, 95, 0.85)';
  ctx.beginPath();
  ctx.arc(xOf(cursorS), yOf(engine.ecg(T)), Math.max(2.5, mm * 0.9), 0, Math.PI * 2);
  ctx.fill();

  // Wave labels and intervals for the most recent complete normal beat
  const textCol = dark ? '#f3efe6' : '#2a2723';
  if (st.labels) {
    const beat = labelBeat(engine, T);
    if (beat) annotate(ctx, beat, T, cursorS, mm, yOf, xOf, dark);
  }

  // Calibration text
  ctx.font = font(Math.max(10, Math.min(12, mm * 3.2)), 650);
  ctx.textBaseline = 'top';
  ctx.fillStyle = dark ? 'rgba(243, 239, 230, 0.75)' : 'rgba(42, 39, 35, 0.7)';
  ctx.fillText('Lead II · 25 mm/s · 10 mm/mV', 6, 5);

  // Callipers
  if (st.cal) {
    const [a, b] = st.cal;
    const x0 = xOf(Math.min(a, b));
    const x1 = xOf(Math.max(a, b));
    const dt = Math.abs(b - a);
    ctx.strokeStyle = dark ? '#ffd166' : '#b7791f';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
    ctx.moveTo(x1, 0);
    ctx.lineTo(x1, h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x0, h - 14);
    ctx.lineTo(x1, h - 14);
    ctx.stroke();
    const boxes = dt / 0.04;
    let txt = `${Math.round(dt * 1000)} ms · ${boxes.toFixed(boxes < 10 ? 1 : 0)} small squares`;
    if (dt >= 0.25 && dt <= 3) txt += ` · if R to R: ${Math.round(60 / dt)} per min`;
    ctx.font = font(12, 700);
    const tw = ctx.measureText(txt).width;
    const tx = Math.min(w - tw - 12, Math.max(6, (x0 + x1) / 2 - tw / 2 - 6));
    ctx.fillStyle = dark ? 'rgba(30, 21, 23, 0.92)' : 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.roundRect(tx, h - 40, tw + 12, 20, 6);
    ctx.fill();
    ctx.fillStyle = textCol;
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, tx + 6, h - 30);
  }
  ctx.textBaseline = 'alphabetic';
}

/** The newest beat whose T wave has finished and is fully on screen. */
function labelBeat(engine: Engine, T: number) {
  for (let i = engine.V.length - 1; i >= 0; i--) {
    const v = engine.V[i];
    if (v.t + v.qt > T - 0.02) continue;
    const start = v.from ? v.from.t : v.t;
    if (start < T - WINDOW + GAP + 0.05) return null;
    return v;
  }
  return null;
}

function annotate(
  ctx: CanvasRenderingContext2D,
  v: VEvent,
  T: number,
  cursorS: number,
  mm: number,
  yOf: (mv: number) => number,
  xOf: (s: number) => number,
  dark: boolean,
) {
  const sOf = (t: number) => (((cursorS - (T - t)) % WINDOW) + WINDOW) % WINDOW;
  const x = (t: number) => xOf(sOf(t));
  // The beat must not wrap around the edge of the strip
  const first = v.from ? v.from.t : v.t;
  if (x(first) > x(v.t + v.qt)) return;
  const fs = Math.max(10, Math.min(13, mm * 3.4));
  ctx.font = font(fs, 750);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = dark ? '#ffd166' : '#a35a00';
  const top = (mv: number) => Math.min(yOf(mv) - 4, yOf(0) - 6);
  if (v.from && v.from.map === 'a') ctx.fillText('P', x(v.from.t + v.from.dur / 2), top(0.22));
  const wide = v.kind !== 'n';
  ctx.fillText(wide ? 'Wide QRS' : 'QRS', x(v.t + v.qrs * 0.4), top(wide ? 1.7 : 1.45));
  const tDur = 0.6 * (v.qt - v.qrs);
  ctx.fillText('T', x(v.t + v.qt - tDur * 0.4), top(wide ? 0.6 : 0.4));

  // Interval brackets below the baseline
  ctx.strokeStyle = dark ? 'rgba(255, 209, 102, 0.9)' : 'rgba(163, 90, 0, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.font = font(Math.max(9.5, fs - 1.5), 650);
  ctx.textBaseline = 'top';
  let row = yOf(-0.42);
  const bracket = (t0: number, t1: number, label: string) => {
    const a = x(t0);
    const b = x(t1);
    ctx.beginPath();
    ctx.moveTo(a, row - 4);
    ctx.lineTo(a, row);
    ctx.lineTo(b, row);
    ctx.lineTo(b, row - 4);
    ctx.stroke();
    ctx.fillText(label, (a + b) / 2, row + 2);
    row += fs + 6;
  };
  if (v.from && v.pr !== undefined && v.from.map === 'a') bracket(v.from.t, v.t, `PR ${Math.round(v.pr * 1000)} ms`);
  bracket(v.t, v.t + v.qrs, `QRS ${Math.round(v.qrs * 1000)} ms`);
  bracket(v.t, v.t + v.qt, `QT ${Math.round(v.qt * 1000)} ms`);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}
