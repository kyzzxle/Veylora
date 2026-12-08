/**
 * Heat and temperature.
 *   particles  Temperature is how fast the particles move; at absolute zero
 *              (−273 °C) they would stop.
 *   mix        Pour hot water into cold: predict the final temperature.
 *              Heat lost by the hot water = heat gained by the cold.
 *   materials  The same heater warms equal masses of water, sand, aluminium
 *              and iron: Q = m c ΔT.
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { withAlpha } from '../shared/draw';
import { graph, num, stage2d } from '../shared/stage2d';

type View = 'particles' | 'mix' | 'materials';
const C_WATER = 4.18;
const MATS = [
  { key: 'water', name: 'Water', c: 4.18, color: '#1c7ed6' },
  { key: 'sand', name: 'Sand', c: 0.83, color: '#e0a526' },
  { key: 'al', name: 'Aluminium', c: 0.9, color: '#868e96' },
  { key: 'iron', name: 'Iron', c: 0.45, color: '#c2410c' },
] as const;
const HEAT_TIME = 60;
const START_T = 20;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
/** Blue (cold) → red (hot) for a temperature in °C. */
function tempColor(T: number) {
  const f = Math.max(0, Math.min(1, (T + 20) / 120));
  const r = Math.round(40 + f * 200), g = Math.round(110 - Math.abs(f - 0.5) * 80), b = Math.round(230 - f * 200);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
const J = (v: number) => `${Math.round(v).toLocaleString('en')} J`;
const deg = (v: number) => `${num(v, 1)} °C`;

interface Dot {
  x: number;
  y: number;
  a: number;
  hot?: boolean;
}

export function initHeat(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1120] : [1000, 600]));
  const { ctx } = S;

  const st = { view: 'particles' as View, T: 20, mH: 200, TH: 80, mC: 200, TC: 20, guess: 50, guessed: false, mass: 200, P: 100 };
  /** Mix: 0 = before pouring, 1 = poured, 2 = fully mixed. Materials: heating time (s). */
  let phase = 0;
  let th = 0;

  /* ---------- Particles (unit box 0..1, each with a direction) ---------- */
  const rnd = (() => {
    let s = 7;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  })();
  const box: Dot[] = Array.from({ length: 60 }, () => ({ x: rnd(), y: rnd(), a: rnd() * Math.PI * 2 }));
  const hotDots: Dot[] = Array.from({ length: 24 }, () => ({ x: rnd(), y: rnd(), a: rnd() * Math.PI * 2, hot: true }));
  const coldDots: Dot[] = Array.from({ length: 24 }, () => ({ x: rnd(), y: rnd(), a: rnd() * Math.PI * 2 }));
  /** Relative particle speed for a temperature (∝ √K), 1 at 20 °C. */
  const rel = (T: number) => Math.sqrt(Math.max(0, T + 273.15) / 293.15);
  function moveDots(dots: Dot[], speed: (d: Dot) => number, dt: number) {
    for (const d of dots) {
      const v = speed(d) * 0.35;
      d.x += Math.cos(d.a) * v * dt;
      d.y += Math.sin(d.a) * v * dt;
      if (d.x < 0 || d.x > 1) {
        d.a = Math.PI - d.a;
        d.x = Math.max(0, Math.min(1, d.x));
      }
      if (d.y < 0 || d.y > 1) {
        d.a = -d.a;
        d.y = Math.max(0, Math.min(1, d.y));
      }
      d.a += (rnd() - 0.5) * 0.25;
    }
  }

  /* ---------- Model ---------- */
  const Tf = () => (st.mH * st.TH + st.mC * st.TC) / (st.mH + st.mC);
  /** Mixture temperature during the mixing phase. */
  const mixT = () => (phase < 1 ? st.TC : st.TC + (Tf() - st.TC) * ease(Math.min(1, phase - 1)));
  /** Temperature of one particle: the hot and cold particles share their energy after pouring. */
  const dotT = (d: Dot) => {
    const e = phase < 1 ? 0 : ease(Math.min(1, phase - 1));
    return d.hot ? st.TH + (Tf() - st.TH) * e : st.TC + (Tf() - st.TC) * e;
  };
  /** Temperature of a material after heating for t seconds (water stops at 100 °C and boils). */
  function matT(c: number, t: number) {
    const T = START_T + (st.P * t) / (st.mass * c);
    return c === C_WATER ? Math.min(100, T) : T;
  }

  function region() {
    const P = S.portrait();
    return {
      P,
      sc: P ? { x: 20, y: 20, w: 640, h: 600 } : { x: 20, y: 20, w: 630, h: 560 },
      panel: P ? { x: 40, y: 650, w: 600 } : { x: 680, y: 40, w: 290 },
    };
  }

  /* ---------- Drawing helpers ---------- */
  function thermometer(x: number, y0: number, h: number, T: number, lo: number, hi: number, label = true) {
    const f = Math.max(0, Math.min(1, (T - lo) / (hi - lo)));
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.2);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 7, y0, 14, h, 7);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y0 + h + 10, 13, 0, Math.PI * 2);
    ctx.fillStyle = tempColor(T);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(x - 4, y0 + h - f * (h - 6), 8, f * (h - 6) + 6);
    if (label) S.text(deg(T), x, y0 - 10, { px: 13, weight: 800, mono: true, color: tempColor(T) });
  }
  function dotsIn(dots: Dot[], x: number, y: number, w: number, h: number, color: (d: Dot) => string, r = 5) {
    for (const d of dots) {
      ctx.fillStyle = color(d);
      ctx.beginPath();
      ctx.arc(x + r + d.x * (w - 2 * r), y + r + d.y * (h - 2 * r), r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function beaker(x: number, y: number, w: number, h: number, fill: number, color: string) {
    ctx.fillStyle = withAlpha(color, 0.25);
    ctx.fillRect(x, y + h * (1 - fill), w, h * fill);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w + 4, y);
    ctx.stroke();
  }

  /* ---------- Particles ---------- */
  function drawParticles(sc: { x: number; y: number; w: number; h: number }) {
    const labW = Math.max(S.textWidth('water freezes', 10.5, 650), S.textWidth('absolute zero', 10.5, 650), S.textWidth('−273 °C', 11, 700));
    const tx = sc.x + sc.w - labW - 32;
    const bx = sc.x + 30, by = sc.y + 40, bw = tx - 50 - bx, bh = sc.h - 120;
    ctx.fillStyle = withAlpha(tempColor(st.T), 0.08);
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    dotsIn(box, bx, by, bw, bh, () => tempColor(st.T), 7);
    // Speed trails
    if (sim.running && st.T > -273) {
      ctx.strokeStyle = withAlpha(tempColor(st.T), 0.45);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const d of box) {
        const px = bx + 7 + d.x * (bw - 14), py = by + 7 + d.y * (bh - 14), L = rel(st.T) * 16;
        ctx.moveTo(px, py);
        ctx.lineTo(px - Math.cos(d.a) * L, py - Math.sin(d.a) * L);
      }
      ctx.stroke();
    }
    S.text('Air particles (nitrogen), magnified millions of times', bx + bw / 2, by + bh + 28, { px: 13, color: S.pal['text-muted'] });
    thermometer(tx, by + 20, bh - 60, st.T, -273, 200);
    // Scale marks
    for (const [v, lab] of [[-273, 'absolute zero'], [0, 'water freezes'], [100, 'water boils']] as const) {
      const y = by + 20 + (bh - 60) - ((v + 273) / 473) * (bh - 66);
      ctx.strokeStyle = S.pal['text-faint'];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx + 9, y);
      ctx.lineTo(tx + 16, y);
      ctx.stroke();
      S.text(`${v === -273 ? '−273' : v} °C`, tx + 20, y - 2, { px: 11, align: 'left', weight: 700, color: S.pal['text-muted'] });
      S.text(lab, tx + 20, y + 11, { px: 10.5, align: 'left', color: S.pal['text-faint'] });
    }
  }

  /* ---------- Mixing ---------- */
  function drawMix(sc: { x: number; y: number; w: number; h: number }) {
    const bw = 150, bh = 220, by = sc.y + 200;
    const hx = sc.x + 40, cx = sc.x + sc.w - bw - 70 - S.textWidth('your guess 100 °C', 11, 750);
    const pour = Math.min(1, phase);
    const total = st.mH + st.mC;
    const maxM = 1000;
    // Hot beaker (tilts while pouring)
    ctx.save();
    const tilt = phase > 0 && phase < 1 ? Math.sin(pour * Math.PI) * 0.9 : 0;
    ctx.translate(hx + bw, by);
    ctx.rotate(tilt);
    ctx.translate(-(hx + bw), -by);
    const hFill = (st.mH / maxM) * (1 - pour);
    beaker(hx, by, bw, bh, hFill, tempColor(st.TH));
    if (hFill > 0.02) dotsIn(hotDots.slice(0, Math.max(3, Math.round(24 * (1 - pour)))), hx + 6, by + bh * (1 - hFill) + 4, bw - 12, bh * hFill - 8, () => tempColor(st.TH), 4.5);
    ctx.restore();
    S.text('Hot water', hx + bw / 2, by - 64, { px: 14, weight: 800, color: tempColor(st.TH) });
    S.text(`${st.mH} g at ${st.TH} °C`, hx + bw / 2, by - 44, { px: 13, color: S.pal['text-muted'] });
    // Pouring stream
    if (phase > 0.1 && phase < 0.95) {
      ctx.strokeStyle = withAlpha(tempColor(st.TH), 0.7);
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(hx + bw + 6, by - 6);
      ctx.quadraticCurveTo(cx - 10, by - 40, cx + bw / 2, by + bh * 0.5);
      ctx.stroke();
    }
    // Cold / mixture beaker
    const T = mixT();
    const cFill = (st.mC + st.mH * pour) / maxM;
    beaker(cx, by, bw, bh, cFill, tempColor(T));
    const both = phase >= 1 ? [...coldDots, ...hotDots] : coldDots;
    dotsIn(both, cx + 6, by + bh * (1 - cFill) + 4, bw - 12, bh * cFill - 8, (d) => tempColor(dotT(d)), 4.5);
    thermometer(cx + bw + 34, by + 10, bh - 30, T, 0, 100);
    S.text(phase >= 1 ? 'Mixture' : 'Cold water', cx + bw / 2, by - 64, { px: 14, weight: 800, color: tempColor(T) });
    S.text(phase >= 1 ? `${total} g` : `${st.mC} g at ${st.TC} °C`, cx + bw / 2, by - 44, { px: 13, color: S.pal['text-muted'] });
    // Prediction marker on the thermometer
    if (st.guessed) {
      const y = by + 10 + (bh - 30) - (st.guess / 100) * (bh - 36);
      ctx.strokeStyle = S.pal.warning;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + bw + 16, y);
      ctx.lineTo(cx + bw + 52, y);
      ctx.stroke();
      S.text(`your guess ${st.guess} °C`, cx + bw + 56, y + 4, { px: 11, align: 'left', weight: 750, color: S.pal.warning });
    }
    // Heat flow bars
    if (phase >= 2) {
      const qh = st.mH * C_WATER * (st.TH - Tf()), qc = st.mC * C_WATER * (Tf() - st.TC);
      S.text(`Hot water gave out ${J(qh)}`, sc.x + sc.w / 2, by + bh + 46, { px: 14, weight: 750, color: '#e8590c' });
      S.text(`Cold water took in ${J(qc)}`, sc.x + sc.w / 2, by + bh + 70, { px: 14, weight: 750, color: '#1c7ed6' });
    }
  }

  /* ---------- Materials ---------- */
  function drawMaterials(sc: { x: number; y: number; w: number; h: number }) {
    const t = Math.min(th, HEAT_TIME);
    const colW = sc.w / 4;
    const P = S.portrait();
    const top = sc.y + 34, ch = 110, gap = P ? 28 : 18;
    MATS.forEach((mt, i) => {
      const x = sc.x + i * colW + 14, w = colW - (P ? 28 : 50);
      const T = matT(mt.c, t);
      // Container with the sample
      ctx.fillStyle = withAlpha(mt.color, 0.75);
      ctx.fillRect(x, top + 40, w, ch - 40);
      ctx.strokeStyle = S.pal['border-strong'];
      ctx.lineWidth = 2;
      ctx.strokeRect(x, top + 40, w, ch - 40);
      // Glow
      ctx.fillStyle = withAlpha(tempColor(T), 0.35);
      ctx.fillRect(x, top + 40, w, ch - 40);
      // Heater
      ctx.fillStyle = th > 0 && th < HEAT_TIME ? '#e8590c' : withAlpha(S.pal['text-faint'], 0.5);
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 4 + k * (w / 4), top + ch + 4, w / 4 - 8, 6);
      S.text(mt.name, x + w / 2, top + 30, { px: 14, weight: 800, color: mt.color });
      S.text(`c = ${mt.c} J/g°C`, x + w / 2, top + ch + 28, { px: 11, color: S.pal['text-muted'] });
      if (!P) thermometer(x + w + 18, top + 30, ch - 30, T, 0, 120, false);
      S.text(deg(T), x + w / 2, top + ch + 28 + gap, { px: 14, weight: 800, mono: true, color: tempColor(T) });
      if (mt.c === C_WATER && T >= 100) S.text('boiling', x + w / 2, top + 64, { px: 12, weight: 800, color: '#fff' });
    });
    // Temperature–time graph
    const gy = top + ch + 44 + gap;
    const hi = Math.max(...MATS.map((mt) => matT(mt.c, HEAT_TIME)));
    graph(S, { x: sc.x, y: gy, w: sc.w, h: sc.y + sc.h - gy }, {
      x1: HEAT_TIME,
      y0: 0,
      y1: Math.max(40, hi * 1.08),
      xLabel: 'Heating time (s)',
      yLabel: 'Temperature (°C)',
      series: MATS.map((mt) => {
        const pts: [number, number][] = [];
        for (let k = 0; k <= 60; k++) pts.push([(t * k) / 60, matT(mt.c, (t * k) / 60)]);
        return { pts, color: mt.color, head: t > 0 };
      }),
    });
  }

  /* ---------- Story panel ---------- */
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    if (st.view === 'particles') {
      const K = st.T + 273.15;
      const v = Math.sqrt((3 * 8.314 * K) / 0.028);
      return {
        title: 'Temperature = particle motion',
        lines: [
          'Everything is made of tiny particles that are always moving. The hotter something is, the faster its particles move.',
          st.T <= -273
            ? 'At absolute zero (−273 °C, or 0 K) the particles would have no movement energy left to give. Nothing can be colder.'
            : `At ${st.T} °C, nitrogen particles in air move at about ${Math.round(v).toLocaleString('en')} m/s on average, but they keep bumping into each other.`,
        ],
        result: `${st.T} °C = ${num(K, 0)} K`,
        tone: tempColor(Math.min(st.T, 100)),
      };
    }
    if (st.view === 'mix') {
      const f = Tf();
      const lines = [
        'Heat flows from hot to cold until both are at the same temperature. The heat lost by the hot water equals the heat gained by the cold water.',
        st.mH === st.mC
          ? 'With equal amounts of water, the final temperature is exactly halfway.'
          : `There is more ${st.mH > st.mC ? 'hot' : 'cold'} water, so the final temperature is closer to the ${st.mH > st.mC ? 'hot' : 'cold'} water’s.`,
      ];
      if (phase >= 2 && st.guessed) {
        const off = Math.abs(st.guess - f);
        lines.push(off <= 2 ? `You predicted ${st.guess} °C. Spot on!` : `You predicted ${st.guess} °C; it is ${num(f, 1)} °C (${num(off, 1)} °C away).`);
      } else if (phase === 0) lines.push('Set your prediction with the slider, then press Start to pour.');
      return {
        title: 'Mixing hot and cold water',
        lines,
        result: `T = (${st.mH}×${st.TH} + ${st.mC}×${st.TC}) ÷ ${st.mH + st.mC} = ${num(f, 1)} °C`,
        tone: phase >= 2 && st.guessed ? (Math.abs(st.guess - f) <= 2 ? '#2f9e44' : S.pal.warning) : tempColor(f),
      };
    }
    const t = Math.min(th, HEAT_TIME);
    const Q = st.P * t;
    return {
      title: 'Q = m × c × ΔT',
      lines: [
        `Each heater gives the same energy: ${st.P} W for ${num(t, 0)} s is ${J(Q)}. Each sample has the same mass, ${st.mass} g.`,
        'The specific heat capacity c is the energy needed to warm 1 g by 1 °C. Water needs about 5 times as much as sand, so it warms up far more slowly. That is why the sea stays cool on a hot day while the beach sand gets hot.',
      ],
      result: `water: ΔT = ${J(Q)} ÷ (${st.mass} × 4.18) = ${num((Q / (st.mass * C_WATER)), 1)} °C`,
      tone: '#1c7ed6',
    };
  }

  function render() {
    S.begin();
    const { P, sc, panel } = region();
    if (st.view === 'particles') drawParticles(sc);
    else if (st.view === 'mix') drawMix(sc);
    else drawMaterials(sc);
    const s = story();
    let y = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 18);
    y += 62;
    s.lines.forEach((l, i) => (y = S.wrap(l, panel.x, y, panel.w, 15, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4));
    const fs = P ? 20 : 15;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (P ? 1085 : 545) - (parts.length - 1 - i) * 26, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'particles') return 'Press Start to watch the particles, then move the temperature slider. What happens as you approach −273 °C?';
    if (st.view === 'mix') return 'Choose the amounts and temperatures, move the prediction slider to your guess for the final temperature, then press Start to pour.';
    return 'Four samples with the same mass get exactly the same heat. Predict which warms fastest, then press Start to heat them for 60 seconds.';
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
    if (st.view === 'particles') {
      const K = st.T + 273.15;
      r('ht1', 'Temperature', `${st.T} °C`);
      r('ht2', 'Kelvin', `${num(K, 2)} K`);
      r('ht3', 'Average particle speed', `${Math.round(Math.sqrt((3 * 8.314 * K) / 0.028)).toLocaleString('en')} m/s`, 'ok');
      r('ht4', 'Speed compared with 20 °C', `${num(rel(st.T), 2)}×`);
    } else if (st.view === 'mix') {
      r('ht1', 'Hot water', `${st.mH} g at ${st.TH} °C`);
      r('ht2', 'Cold water', `${st.mC} g at ${st.TC} °C`);
      r('ht3', 'Mixture now', deg(mixT()), phase >= 2 ? 'ok' : null);
      r('ht4', 'Your prediction', st.guessed ? `${st.guess} °C` : 'not set');
    } else {
      const t = Math.min(th, HEAT_TIME);
      MATS.forEach((mt, i) => r(`ht${i + 1}`, mt.name, deg(matT(mt.c, t)), i === 0 ? 'ok' : null));
    }
    const s = story();
    canvas.setAttribute('aria-label', `${viewSel.selectedOptions[0]?.textContent ?? ''}. ${s.lines.join(' ')} ${s.result}`);
  }

  /* ---------- Controls ---------- */
  function showView() {
    root.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => (el.hidden = !el.dataset.views!.split(' ').includes(st.view)));
  }
  const changed = () => {
    phase = 0;
    th = 0;
    sim.pause();
    sim.requestRender();
  };
  const TCtl = ui.range('ht-T', (v) => `${v} °C`, (v) => {
    st.T = v;
    sim.requestRender();
  });
  const mHCtl = ui.range('ht-mh', (v) => `${v} g`, (v) => ((st.mH = v), changed()));
  const THCtl = ui.range('ht-th', (v) => `${v} °C`, (v) => ((st.TH = v), changed()));
  const mCCtl = ui.range('ht-mc', (v) => `${v} g`, (v) => ((st.mC = v), changed()));
  const TCCtl = ui.range('ht-tc', (v) => `${v} °C`, (v) => ((st.TC = v), changed()));
  const gCtl = ui.range('ht-guess', (v) => `${v} °C`, (v) => {
    st.guess = v;
    st.guessed = true;
    changed();
  });
  const massCtl = ui.range('ht-mass', (v) => `${v} g`, (v) => ((st.mass = v), changed()));
  const PCtl = ui.range('ht-p', (v) => `${v} W`, (v) => ((st.P = v), changed()));
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    changed();
  });

  function step(dt: number) {
    if (st.view === 'particles') {
      moveDots(box, () => rel(st.T), dt);
      return;
    }
    if (st.view === 'mix') {
      phase = Math.min(2, phase + dt / (phase < 1 ? 1.6 : 2.2));
      moveDots(coldDots, (d) => rel(dotT(d)), dt);
      moveDots(hotDots, (d) => rel(dotT(d)), dt);
      if (phase >= 2) {
        sim.pause();
        sim.announce(`The mixture settles at ${num(Tf(), 1)} degrees Celsius.`);
      }
      return;
    }
    th = Math.min(HEAT_TIME, th + dt * 10);
    if (th >= HEAT_TIME) sim.pause();
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (!on) return;
      if (st.view === 'mix' && phase >= 2) phase = 0;
      if (st.view === 'materials' && th >= HEAT_TIME) th = 0;
    },
    reset() {
      Object.assign(st, { view: 'particles', T: 20, mH: 200, TH: 80, mC: 200, TC: 20, guess: 50, guessed: false, mass: 200, P: 100 });
      viewSel.value = 'particles';
      TCtl.set(20, false);
      mHCtl.set(200, false);
      THCtl.set(80, false);
      mCCtl.set(200, false);
      TCCtl.set(20, false);
      gCtl.set(50, false);
      massCtl.set(200, false);
      PCtl.set(100, false);
      phase = 0;
      th = 0;
      showView();
    },
  });
  showView();
  sim.requestRender();
}
