/**
 * Falling objects and gravity, three ways.
 *   race     Drop two objects side by side, with or without air, on the Moon,
 *            Mars, Earth or Jupiter. Predict which lands first.
 *   speedup  One ball with a strobe: the gaps grow 1 : 3 : 5 : 7 and the speed
 *            grows by g every second (v = g t, d = ½ g t²).
 *   throw    Throw a ball straight up: it slows by g every second, stops at
 *            the top (where gravity still pulls) and comes back down.
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { arrow, withAlpha } from '../shared/draw';
import { graph, niceStep, num, stage2d } from '../shared/stage2d';

type View = 'race' | 'speedup' | 'throw';
type Place = 'moon' | 'mars' | 'earth' | 'jupiter';
type ObjKey = 'bowling' | 'hammer' | 'tennis' | 'crumpled' | 'paper' | 'feather';

const PLACES: Record<Place, { name: string; g: number; rho: number }> = {
  moon: { name: 'the Moon', g: 1.62, rho: 0 },
  mars: { name: 'Mars', g: 3.71, rho: 0.02 },
  earth: { name: 'Earth', g: 9.81, rho: 1.2 },
  jupiter: { name: 'Jupiter', g: 24.79, rho: 1.2 },
};
/** Mass (kg), drag coefficient × area (m²), drawing size and colour. */
const OBJ: Record<ObjKey, { name: string; m: number; cda: number; r: number; color: string }> = {
  bowling: { name: 'Bowling ball', m: 6, cda: 0.018, r: 22, color: '#495057' },
  hammer: { name: 'Hammer', m: 1.2, cda: 0.004, r: 20, color: '#868e96' },
  tennis: { name: 'Tennis ball', m: 0.058, cda: 0.0019, r: 12, color: '#a9c23f' },
  crumpled: { name: 'Crumpled paper', m: 0.005, cda: 0.001, r: 12, color: '#ced4da' },
  paper: { name: 'Flat paper', m: 0.005, cda: 0.036, r: 22, color: '#e9ecef' },
  feather: { name: 'Feather', m: 0.003, cda: 0.075, r: 22, color: '#f0e6d2' },
};
const C_V = '#2f9e44';
const C_D = '#1c7ed6';
const C_G = '#e03131';
const C_A = '#1c7ed6';
const C_B = '#e8590c';
const DT = 0.01;

interface Fall {
  T: number;
  vEnd: number;
  ys: Float64Array;
  vs: Float64Array;
}
/** Step a fall from rest through height h with quadratic air drag; samples every DT seconds. */
function simulateFall(o: (typeof OBJ)[ObjKey], h: number, g: number, rho: number): Fall {
  const kd = (0.5 * rho * o.cda) / o.m;
  const ys: number[] = [0], vs: number[] = [0];
  let y = 0, v = 0, t = 0;
  const sub = 20, d = DT / sub;
  while (t < 600) {
    let yPrev = y, vPrev = v;
    for (let i = 0; i < sub; i++) {
      yPrev = y;
      vPrev = v;
      const a = g - kd * v * v;
      v += a * d;
      y += v * d;
      if (y >= h) {
        const f = (h - yPrev) / Math.max(y - yPrev, 1e-12);
        const T = t + (i + f) * d;
        ys.push(h);
        vs.push(vPrev + (v - vPrev) * f);
        return { T, vEnd: vPrev + (v - vPrev) * f, ys: Float64Array.from(ys), vs: Float64Array.from(vs) };
      }
    }
    t += DT;
    ys.push(y);
    vs.push(v);
  }
  return { T: t, vEnd: v, ys: Float64Array.from(ys), vs: Float64Array.from(vs) };
}
function at(f: Fall, t: number, h: number) {
  if (t >= f.T) return { y: h, v: f.vEnd, landed: true };
  const i = Math.min(Math.floor(t / DT), f.ys.length - 2);
  const u = t / DT - i;
  return { y: Math.min(h, f.ys[i] + (f.ys[i + 1] - f.ys[i]) * u), v: f.vs[i] + (f.vs[i + 1] - f.vs[i]) * u, landed: false };
}

export function initFreeFall(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const objSel = { A: root.querySelector<HTMLSelectElement>('[data-obj="A"]')!, B: root.querySelector<HTMLSelectElement>('[data-obj="B"]')! };
  const guessBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-guess]')];
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1120] : [1000, 600]));
  const { ctx } = S;

  const st = {
    view: 'race' as View,
    place: 'earth' as Place,
    A: 'bowling' as ObjKey,
    B: 'tennis' as ObjKey,
    air: true,
    h: 20,
    u: 15,
    guess: null as null | 'A' | 'B' | 'same',
  };
  /** Model time (s) since the drop or throw; 0 = waiting at the start. */
  let t = 0;
  let falls: { A: Fall; B: Fall } | null = null;

  const P = () => PLACES[st.place];
  const g = () => P().g;
  const rho = () => (st.air ? P().rho : 0);
  function getFalls() {
    if (!falls) falls = { A: simulateFall(OBJ[st.A], st.h, g(), rho()), B: simulateFall(OBJ[st.B], st.h, g(), rho()) };
    return falls;
  }
  const invalidate = () => {
    falls = null;
    t = 0;
  };
  /** Total model time for the current activity. */
  function duration() {
    if (st.view === 'race') {
      const f = getFalls();
      return Math.max(f.A.T, f.B.T);
    }
    if (st.view === 'speedup') return Math.sqrt((2 * st.h) / g());
    return (2 * st.u) / g();
  }
  /** Playback speed: every run takes roughly 3–8 real seconds. */
  function rate() {
    const r = duration() / (st.view === 'race' ? 5 : 6);
    if (r > 0.8 && r < 1.25) return 1;
    return r < 1 ? Math.max(0.25, +r.toFixed(2)) : Math.round(r);
  }

  function region() {
    const Pt = S.portrait();
    return {
      Pt,
      sc: Pt ? { x: 20, y: 20, w: 640, h: 600 } : { x: 20, y: 20, w: 630, h: 560 },
      panel: Pt ? { x: 40, y: 650, w: 600 } : { x: 680, y: 40, w: 290 },
    };
  }

  /* ---------- Drawing helpers ---------- */
  function drawObj(k: ObjKey, x: number, y: number) {
    const o = OBJ[k];
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = withAlpha(S.pal['sim-text'], 0.55);
    ctx.fillStyle = o.color;
    if (k === 'hammer') {
      ctx.fillStyle = '#b07b3c';
      ctx.fillRect(-4, -22, 8, 34);
      ctx.fillStyle = o.color;
      ctx.fillRect(-18, 10, 36, 14);
      ctx.strokeRect(-18, 10, 36, 14);
    } else if (k === 'paper') {
      ctx.fillRect(-26, -3, 52, 6);
      ctx.strokeRect(-26, -3, 52, 6);
    } else if (k === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-28, 7);
      ctx.lineTo(24, -6);
      ctx.stroke();
    } else if (k === 'crumpled') {
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, rr = o.r * (i % 2 ? 0.8 : 1.05);
        i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, o.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (k === 'bowling') {
        ctx.fillStyle = '#212529';
        for (const [dx, dy] of [[-6, -8], [2, -10], [-1, -2]]) {
          ctx.beginPath();
          ctx.arc(dx, dy, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (k === 'tennis') {
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-o.r, 0, o.r * 0.9, -0.9, 0.9);
        ctx.arc(o.r, 0, o.r * 0.9, Math.PI - 0.9, Math.PI + 0.9);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function ground(x0: number, x1: number, y: number) {
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.25);
    ctx.fillRect(x0, y, x1 - x0, 12);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
  }
  /** Height ruler from metres 0 (at y0) to top (at y1). */
  function ruler(x: number, y0: number, y1: number, top: number, label = 'Height (m)') {
    const step = niceStep(top, 5);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    for (let v = 0; v <= top + 1e-9; v += step) {
      const y = y0 - ((y0 - y1) * v) / top;
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let v = 0; v <= top + 1e-9; v += step) S.text(num(v, 1), x - 10, y0 - ((y0 - y1) * v) / top, { px: 11, align: 'right', base: 'middle', color: S.pal['text-faint'] });
    S.text(label, x - 30, y1 - 16, { px: 12, align: 'left', weight: 700, color: S.pal['text-muted'] });
  }

  /* ---------- Race ---------- */
  function drawRace(sc: { x: number; y: number; w: number; h: number }) {
    const f = getFalls();
    const top = sc.y + 90, gy = sc.y + sc.h - 30;
    const sy = (gy - top) / st.h;
    ground(sc.x, sc.x + sc.w, gy);
    ruler(sc.x + 60, gy, top, st.h);
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = withAlpha(S.pal['text-faint'], 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sc.x + 70, top);
    ctx.lineTo(sc.x + sc.w, top);
    ctx.stroke();
    ctx.setLineDash([]);
    const cols = { A: sc.x + sc.w * 0.4, B: sc.x + sc.w * 0.76 };
    for (const k of ['A', 'B'] as const) {
      const key = st[k];
      const o = OBJ[key];
      const s = at(f[k], t, st.h);
      const x = cols[k];
      const yy = top + s.y * sy - (s.landed ? o.r * (key === 'paper' ? 0.15 : key === 'hammer' ? 1.1 : 1) : 0);
      S.text(`${k}: ${o.name}`, x, sc.y + 26, { px: 15, weight: 800, color: k === 'A' ? C_A : C_B });
      S.text(o.m >= 1 ? `${num(o.m, 1)} kg` : `${num(o.m * 1000, 0)} g`, x, sc.y + 46, { px: 13, color: S.pal['text-muted'] });
      drawObj(key, x, yy);
      // Forces: weight (fixed length) and air resistance (same scale)
      if (t > 0 && !s.landed) {
        const W = 46;
        arrow(ctx, x + 36, yy, x + 36, yy + W, C_G, 3, 9);
        S.text('weight', x + 44, yy + W - 4, { px: 11, align: 'left', color: C_G, weight: 700 });
        const drag = (0.5 * rho() * o.cda * s.v * s.v) / (o.m * g());
        if (drag > 0.02) {
          arrow(ctx, x - 36, yy, x - 36, yy - W * Math.min(drag, 1), C_D, 3, 9);
          S.text('air', x - 44, yy - W * Math.min(drag, 1) + 6, { px: 11, align: 'right', color: C_D, weight: 700 });
        }
      }
      const lab = s.landed ? `landed: ${num(f[k].T, 2)} s` : t > 0 ? `${num(s.v, 1)} m/s` : '';
      if (lab) S.text(lab, x, gy + 32, { px: 14, weight: 750, color: s.landed ? (k === 'A' ? C_A : C_B) : S.pal['sim-text'], bg: true });
    }
    S.text(`t = ${num(Math.min(t, duration()), 2)} s`, sc.x + sc.w - 6, top - 14, { px: 15, weight: 800, align: 'right', mono: true, bg: true });
  }

  /* ---------- Speed-up (strobe) ---------- */
  function strobeStep() {
    return niceStep(Math.sqrt((2 * st.h) / g()), 6);
  }
  function drawSpeedup(sc: { x: number; y: number; w: number; h: number }, Pt: boolean) {
    const T = duration();
    const tt = Math.min(t, T);
    const G = g();
    const towerW = Pt ? 250 : 250;
    const top = sc.y + 70, gy = sc.y + sc.h - 30;
    const sy = (gy - top) / st.h;
    const bx = sc.x + 150;
    ground(sc.x, sc.x + towerW, gy);
    ruler(sc.x + 60, gy, top, st.h);
    const dtS = strobeStep();
    let prevY = 0;
    let n = 0;
    let lastLab = -99;
    for (let k = 0; k * dtS <= tt + 1e-9; k++) {
      const tk = k * dtS;
      const d = 0.5 * G * tk * tk;
      const y = top + d * sy;
      ctx.fillStyle = withAlpha(C_D, 0.22);
      ctx.strokeStyle = withAlpha(C_D, 0.6);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx, y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (k > 0 && (d - prevY) * sy > 15) S.text(`+${num(d - prevY, 2)} m`, bx + 20, y - ((d - prevY) * sy) / 2, { px: 12, align: 'left', base: 'middle', weight: 700, color: C_D });
      if (y - lastLab >= 15) {
        S.text(`${num(tk, 2)} s`, bx - 20, y, { px: 11, align: 'right', base: 'middle', color: S.pal['text-faint'] });
        lastLab = y;
      }
      prevY = d;
      n++;
    }
    const d = 0.5 * G * tt * tt;
    ctx.fillStyle = C_D;
    ctx.beginPath();
    ctx.arc(bx, top + d * sy, 13, 0, Math.PI * 2);
    ctx.fill();
    if (tt > 0 && tt < T) arrow(ctx, bx, top + d * sy + 16, bx, top + d * sy + 16 + Math.min(80, G * tt * 3), C_V, 3, 9);
    // Graphs
    const gx = sc.x + towerW + 20, gw = sc.w - towerW - 20;
    const gh = (sc.h - 20) / 2;
    const pts = (fn: (x: number) => number) => {
      const out: [number, number][] = [];
      for (let i = 0; i <= 60; i++) out.push([(tt * i) / 60, fn((tt * i) / 60)]);
      return out;
    };
    const full = (fn: (x: number) => number) => {
      const out: [number, number][] = [];
      for (let i = 0; i <= 60; i++) out.push([(T * i) / 60, fn((T * i) / 60)]);
      return out;
    };
    const vmax = G * T;
    graph(S, { x: gx, y: sc.y, w: gw, h: gh }, {
      x1: T,
      y0: 0,
      y1: vmax * 1.08,
      xLabel: 'Time (s)',
      yLabel: 'Speed (m/s)',
      series: [
        { pts: full((x) => G * x), color: withAlpha(C_V, 0.3), width: 1.5, dash: [5, 5] },
        { pts: pts((x) => G * x), color: C_V, head: tt > 0 },
      ],
    });
    graph(S, { x: gx, y: sc.y + gh + 20, w: gw, h: gh }, {
      x1: T,
      y0: 0,
      y1: st.h * 1.08,
      xLabel: 'Time (s)',
      yLabel: 'Distance fallen (m)',
      series: [
        { pts: full((x) => 0.5 * G * x * x), color: withAlpha(C_D, 0.3), width: 1.5, dash: [5, 5] },
        { pts: pts((x) => 0.5 * G * x * x), color: C_D, head: tt > 0 },
      ],
    });
    return n;
  }

  /* ---------- Throw up ---------- */
  function drawThrow(sc: { x: number; y: number; w: number; h: number }) {
    const G = g();
    const T = duration();
    const tt = Math.min(t, T);
    const H = (st.u * st.u) / (2 * G);
    const top = sc.y + 70, gy = sc.y + sc.h - 30;
    const sy = (gy - top) / (H * 1.1);
    const towerW = 250, bx = sc.x + 150;
    ground(sc.x, sc.x + towerW, gy);
    ruler(sc.x + 60, gy, gy - H * 1.1 * sy, H * 1.1);
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = withAlpha(S.pal.warning, 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sc.x + 66, gy - H * sy);
    ctx.lineTo(sc.x + towerW, gy - H * sy);
    ctx.stroke();
    ctx.setLineDash([]);
    S.text(`top ${num(H, 1)} m`, bx + 44, gy - H * sy - 7, { px: 12, align: 'left', weight: 750, color: S.pal.warning });
    const v = st.u - G * tt;
    const y = st.u * tt - 0.5 * G * tt * tt;
    const yy = gy - Math.max(0, y) * sy - 13;
    ctx.fillStyle = C_D;
    ctx.beginPath();
    ctx.arc(bx, yy, 13, 0, Math.PI * 2);
    ctx.fill();
    if (Math.abs(v) > 0.05 * st.u && tt < T) {
      const L = (v / st.u) * 70;
      arrow(ctx, bx - 26, yy, bx - 26, yy - L, C_V, 3.5, 10);
      S.text(v > 0 ? 'moving up' : 'moving down', bx - 34, yy - L / 2, { px: 11, align: 'right', base: 'middle', weight: 700, color: C_V });
    }
    if (tt > 0 && tt < T) {
      arrow(ctx, bx + 26, yy, bx + 26, yy + 46, C_G, 3.5, 10);
      S.text('gravity', bx + 34, yy + 40, { px: 11, align: 'left', weight: 700, color: C_G });
    }
    const gx = sc.x + towerW + 20, gw = sc.w - towerW - 20, gh = (sc.h - 20) / 2;
    const ser = (fn: (x: number) => number, end: number) => {
      const out: [number, number][] = [];
      for (let i = 0; i <= 60; i++) out.push([(end * i) / 60, fn((end * i) / 60)]);
      return out;
    };
    const { X, Y } = graph(S, { x: gx, y: sc.y, w: gw, h: gh }, {
      x1: T,
      y0: -st.u * 1.1,
      y1: st.u * 1.1,
      xLabel: 'Time (s)',
      yLabel: 'Velocity (m/s, up is +)',
      series: [
        { pts: ser((x) => st.u - G * x, T), color: withAlpha(C_V, 0.3), width: 1.5, dash: [5, 5] },
        { pts: ser((x) => st.u - G * x, tt), color: C_V, head: tt > 0 },
      ],
    });
    if (tt >= T / 2) S.text('v = 0 at the top', X(T / 2) + 6, Y(0) - 10, { px: 11, align: 'left', weight: 700, color: S.pal.warning, bg: true });
    graph(S, { x: gx, y: sc.y + gh + 20, w: gw, h: gh }, {
      x1: T,
      y0: 0,
      y1: H * 1.15,
      xLabel: 'Time (s)',
      yLabel: 'Height (m)',
      series: [
        { pts: ser((x) => st.u * x - 0.5 * G * x * x, T), color: withAlpha(C_D, 0.3), width: 1.5, dash: [5, 5] },
        { pts: ser((x) => st.u * x - 0.5 * G * x * x, tt), color: C_D, head: tt > 0 },
      ],
    });
  }

  /* ---------- Story panel ---------- */
  function raceOutcome() {
    const f = getFalls();
    const diff = f.A.T - f.B.T;
    return Math.abs(diff) < 0.02 ? 'same' : diff < 0 ? 'A' : 'B';
  }
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    const G = g();
    const pl = P();
    if (st.view === 'race') {
      const f = getFalls();
      const done = t >= duration();
      const noAir = rho() === 0;
      const lines: string[] = [];
      if (noAir)
        lines.push(
          st.air && st.place === 'moon'
            ? 'The Moon has no air, so only gravity acts. Every object speeds up by the same amount each second, whatever its mass.'
            : `With no air, only gravity acts. Every object speeds up by g = ${G} m/s every second, whatever its mass.`,
          'A heavier object is pulled harder, but it is also harder to speed up. The two effects cancel exactly.',
        );
      else {
        const light = OBJ[st.A].m / OBJ[st.A].cda < OBJ[st.B].m / OBJ[st.B].cda ? st.A : st.B;
        const vt = Math.sqrt((2 * OBJ[light].m * G) / (rho() * OBJ[light].cda));
        lines.push(
          'Air pushes up on a falling object, and the push grows as it speeds up (blue arrow).',
          `A light, wide object soon gets an air push as big as its weight. Then it stops speeding up: the ${OBJ[light].name.toLowerCase()} tops out near ${num(vt, 1)} m/s.`,
        );
      }
      if (st.guess && done) {
        const out = raceOutcome();
        const word = (x: string) => (x === 'same' ? 'they land together' : `${x} lands first`);
        lines.push(out === st.guess ? `You predicted ${word(st.guess)}. Correct!` : `You predicted ${word(st.guess)}, but ${word(out)}.`);
      } else if (!done) lines.push(t > 0 ? 'Falling…' : 'Make a prediction, then press Start to drop both.');
      return {
        title: `Dropped on ${pl.name}`,
        lines,
        result: noAir ? `t = √(2h ÷ g) = ${num(f.A.T, 2)} s` : `A: ${num(f.A.T, 2)} s   B: ${num(f.B.T, 2)} s`,
        tone: st.guess && done ? (raceOutcome() === st.guess ? '#2f9e44' : S.pal.warning) : S.pal.accent,
      };
    }
    if (st.view === 'speedup') {
      const T = duration();
      const tt = Math.min(t, T);
      const dS = strobeStep();
      return {
        title: 'v = g × t   d = ½ g t²',
        lines: [
          `A snapshot every ${num(dS, 2)} s. With no air, the ball gains ${num(G * dS, 2)} m/s of speed in each gap, so the speed graph is a straight line.`,
          'Because it keeps getting faster, each gap is longer than the one before, in the pattern 1 : 3 : 5 : 7 … The distance graph curves upward.',
        ],
        result: tt > 0 ? `v = ${G} × ${num(tt, 2)} = ${num(G * tt, 1)} m/s` : `It lands after ${num(T, 2)} s`,
        tone: C_V,
      };
    }
    const tTop = st.u / G;
    const H = (st.u * st.u) / (2 * G);
    return {
      title: 'Up, stop, down',
      lines: [
        `Gravity takes ${G} m/s off the upward speed every second, so the ball stops rising after ${num(st.u, 0)} ÷ ${G} = ${num(tTop, 2)} s.`,
        'At the very top the speed is zero for an instant, but gravity is still pulling. That is why it starts falling straight away. It lands at the same speed it was thrown.',
      ],
      result: `height = v² ÷ 2g = ${num(H, 2)} m`,
      tone: C_D,
    };
  }

  function render() {
    S.begin();
    const { Pt, sc, panel } = region();
    if (st.view === 'race') drawRace(sc);
    else if (st.view === 'speedup') drawSpeedup(sc, Pt);
    else drawThrow(sc);
    const rr = rate();
    if (rr !== 1) S.text(rr < 1 ? `Slow motion ×${rr}` : `Sped up ×${rr}`, sc.x + 6, sc.y + 16, { px: 13, align: 'left', weight: 750, color: S.pal.warning });
    const s = story();
    let y = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 18);
    y += 62;
    s.lines.forEach((l, i) => (y = S.wrap(l, panel.x, y, panel.w, 15, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4));
    const fs = Pt ? 22 : 18;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (Pt ? 1085 : 545) - (parts.length - 1 - i) * 28, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'race')
      return st.guess
        ? 'Change the objects, the height, the planet or the air, then predict again.'
        : 'Choose two objects. Will they land together? Press a prediction button to drop them, or just press Start.';
    if (st.view === 'speedup') return 'Press Start to drop the ball. Watch the gaps between the snapshots and the shape of the two graphs.';
    return 'Choose a throwing speed and press Start. Watch the velocity arrow shrink, flip and grow, while the gravity arrow never changes.';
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
    const G = g();
    if (st.view === 'race') {
      const f = getFalls();
      const a = at(f.A, t, st.h), b = at(f.B, t, st.h);
      r('ff1', `A: ${OBJ[st.A].name}`, a.landed ? `${num(f.A.T, 2)} s` : `${num(a.v, 1)} m/s`, a.landed ? 'ok' : null);
      r('ff2', `B: ${OBJ[st.B].name}`, b.landed ? `${num(f.B.T, 2)} s` : `${num(b.v, 1)} m/s`, b.landed ? 'ok' : null);
      r('ff3', 'Drop height', `${st.h} m`);
      r('ff4', 'Gravity g', `${G} m/s²`);
    } else if (st.view === 'speedup') {
      const tt = Math.min(t, duration());
      r('ff1', 'Time', `${num(tt, 2)} s`);
      r('ff2', 'Speed', `${num(G * tt, 2)} m/s`, 'ok');
      r('ff3', 'Distance fallen', `${num(0.5 * G * tt * tt, 2)} m`);
      r('ff4', 'Gravity g', `${G} m/s²`);
    } else {
      const tt = Math.min(t, duration());
      const v = st.u - G * tt;
      r('ff1', 'Time', `${num(tt, 2)} s`);
      r('ff2', 'Velocity (up is +)', `${num(Math.abs(v) < 0.005 ? 0 : v, 2)} m/s`, Math.abs(v) < 0.3 ? 'warn' : null);
      r('ff3', 'Height', `${num(Math.max(0, st.u * tt - 0.5 * G * tt * tt), 2)} m`);
      r('ff4', 'Acceleration', `${G} m/s² down`, 'ok');
    }
    guessBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.guess === st.guess)));
    const s = story();
    canvas.setAttribute('aria-label', `${viewSel.selectedOptions[0]?.textContent ?? ''} on ${P().name}. ${s.lines.join(' ')} ${s.result}`);
  }

  /* ---------- Controls ---------- */
  function showView() {
    root.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => (el.hidden = !el.dataset.views!.split(' ').includes(st.view)));
  }
  const changed = () => {
    invalidate();
    st.guess = null;
    sim.pause();
    sim.requestRender();
  };
  const placeCtl = ui.choice<Place>('ff-place', (v) => ((st.place = v), changed()));
  const airCtl = ui.toggle('ff-air', (v) => ((st.air = v), changed()));
  const hCtl = ui.range('ff-h', (v) => `${v} m`, (v) => ((st.h = v), changed()));
  const uCtl = ui.range('ff-u', (v) => `${v} m/s`, (v) => ((st.u = v), changed()));
  for (const k of ['A', 'B'] as const)
    objSel[k].addEventListener('change', () => {
      st[k] = objSel[k].value as ObjKey;
      changed();
    });
  guessBtns.forEach((b) =>
    b.addEventListener('click', () => {
      st.guess = b.dataset.guess as 'A' | 'B' | 'same';
      t = 0;
      sim.play();
    }),
  );
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    changed();
  });

  function step(dt: number) {
    const T = duration();
    t = Math.min(T, t + dt * rate());
    if (t >= T) {
      sim.pause();
      if (st.view === 'race') {
        const f = getFalls();
        sim.announce(`A landed after ${num(f.A.T, 2)} seconds and B after ${num(f.B.T, 2)} seconds.`);
      }
    }
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (on && t >= duration() - 1e-9) t = 0;
    },
    reset() {
      Object.assign(st, { view: 'race', place: 'earth', A: 'bowling', B: 'tennis', air: true, h: 20, u: 15, guess: null });
      viewSel.value = 'race';
      objSel.A.value = 'bowling';
      objSel.B.value = 'tennis';
      placeCtl.set('earth', false);
      airCtl.set(true, false);
      hCtl.set(20, false);
      uCtl.set(15, false);
      invalidate();
      showView();
    },
  });
  showView();
  sim.requestRender();
}
