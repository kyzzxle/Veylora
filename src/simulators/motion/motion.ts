/**
 * Speed, distance and time, read from motion graphs.
 *   walk   Plan a walk in three 4-second parts (forwards, standing still or
 *          backwards) and watch the position–time and speed–time graphs.
 *   match  Mystery graphs: set the three speeds so your walk matches.
 *   race   Two runners, one with a head start: where does A catch B?
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { arrow, withAlpha } from '../shared/draw';
import { graph, niceStep, num, stage2d } from '../shared/stage2d';

type View = 'walk' | 'match' | 'race';
const PART = 4;
const C_P = '#1c7ed6';
const C_V = '#2f9e44';
const C_T = '#e8590c';
const C_A = '#1c7ed6';
const C_B = '#e8590c';
const MYSTERY: number[][] = [
  [1, 1, 1],
  [2, 0, 1],
  [0.5, 2, 0],
  [2, -1, 0],
  [1.5, 0, -1.5],
  [-1, 0, 2],
  [0, 1.5, -0.5],
];
const TRACK = 100;
const sgn = (v: number) => (v < 0 ? '−' : '');
const sp = (v: number) => `${sgn(v)}${num(Math.abs(v), 1)}`;

export function initMotion(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const guessBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-guess]')];
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1120] : [1000, 600]));
  const { ctx } = S;

  const st = {
    view: 'walk' as View,
    v: [1, 0, -0.5],
    mystery: 0,
    vA: 6,
    vB: 4,
    gap: 30,
    guess: null as null | 'A' | 'B' | 'tie',
  };
  /** Model time (s); `ran` marks that a full run has finished since the last change. */
  let t = 0;
  let ran = false;

  /* ---------- Model ---------- */
  const total = () => PART * 3;
  /** Position after time tt for speeds vs (three parts). */
  function pos(vs: number[], tt: number) {
    let x = 0;
    for (let i = 0; i < 3; i++) {
      const d = Math.max(0, Math.min(PART, tt - i * PART));
      x += vs[i] * d;
    }
    return x;
  }
  const speedAt = (vs: number[], tt: number) => vs[Math.min(2, Math.floor(Math.min(tt, total() - 1e-9) / PART))];
  function pathLen(vs: number[], tt: number) {
    let L = 0;
    for (let i = 0; i < 3; i++) L += Math.abs(vs[i]) * Math.max(0, Math.min(PART, tt - i * PART));
    return L;
  }
  const target = () => MYSTERY[st.mystery];
  function posRange() {
    const vals = [0];
    for (let i = 0; i <= 3; i++) {
      vals.push(pos(st.v, i * PART));
      if (st.view === 'match') vals.push(pos(target(), i * PART));
    }
    const lo = Math.min(...vals), hi = Math.max(...vals);
    return [Math.floor(Math.min(lo, 0) / 5) * 5, Math.max(10, Math.ceil(hi / 5) * 5)];
  }
  function raceEnd() {
    return Math.max(TRACK / st.vA, (TRACK - st.gap) / st.vB);
  }
  function raceAt(tt: number) {
    return { a: Math.min(TRACK, st.vA * tt), b: Math.min(TRACK, st.gap + st.vB * tt) };
  }
  function catchUp() {
    if (st.vA <= st.vB || st.gap === 0) return null;
    const tc = st.gap / (st.vA - st.vB);
    return { t: tc, x: st.vA * tc };
  }
  function winner(): 'A' | 'B' | 'tie' {
    const ta = TRACK / st.vA, tb = (TRACK - st.gap) / st.vB;
    return Math.abs(ta - tb) < 1e-6 ? 'tie' : ta < tb ? 'A' : 'B';
  }
  const duration = () => (st.view === 'race' ? raceEnd() : total());
  const rate = () => (st.view === 'race' ? Math.max(1, Math.round(raceEnd() / 6)) : 2);

  function region() {
    const P = S.portrait();
    return {
      P,
      sc: P ? { x: 20, y: 16, w: 640, h: 610 } : { x: 20, y: 16, w: 630, h: 568 },
      panel: P ? { x: 40, y: 650, w: 600 } : { x: 680, y: 40, w: 290 },
    };
  }

  /* ---------- Drawing ---------- */
  function person(x: number, y: number, dir: number, phase: number, color: string) {
    const sw = Math.sin(phase) * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -46, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(0, -16);
    ctx.moveTo(0, -16);
    ctx.lineTo(Math.sin(sw) * 14, 0);
    ctx.moveTo(0, -16);
    ctx.lineTo(-Math.sin(sw) * 14, 0);
    ctx.moveTo(0, -32);
    ctx.lineTo(-Math.sin(sw) * 11, -20);
    ctx.moveTo(0, -32);
    ctx.lineTo(Math.sin(sw) * 11, -20);
    ctx.stroke();
    if (dir) {
      ctx.beginPath();
      ctx.moveTo(dir * 5, -48);
      ctx.lineTo(dir * 10, -46);
      ctx.stroke();
    }
    ctx.restore();
  }
  /** A horizontal track from metres lo..hi between x0 and x1, at baseline y. Returns the mapping. */
  function track(x0: number, x1: number, y: number, lo: number, hi: number) {
    const TX = (m: number) => x0 + ((m - lo) / (hi - lo)) * (x1 - x0);
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.18);
    ctx.fillRect(x0 - 6, y, x1 - x0 + 12, 10);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0 - 6, y);
    ctx.lineTo(x1 + 6, y);
    const stp = niceStep(hi - lo, 8);
    for (let m = Math.ceil(lo / stp) * stp; m <= hi + 1e-9; m += stp) {
      ctx.moveTo(TX(m), y);
      ctx.lineTo(TX(m), y + 6);
    }
    ctx.stroke();
    for (let m = Math.ceil(lo / stp) * stp; m <= hi + 1e-9; m += stp) S.text(`${sgn(m)}${Math.abs(m)}`, TX(m), y + 22, { px: 11, color: S.pal['text-faint'] });
    return TX;
  }

  function drawWalk(sc: { x: number; y: number; w: number; h: number }, P: boolean) {
    const [lo, hi] = posRange();
    const tt = Math.min(t, total());
    const ty = sc.y + 86;
    const TX = track(sc.x + 30, sc.x + sc.w - 30, ty, lo, hi);
    S.text('Position (m)', sc.x + sc.w - 24, ty + 40, { px: 11, align: 'right', weight: 700, color: S.pal['text-muted'] });
    // Start line
    ctx.strokeStyle = withAlpha(S.pal['sim-text'], 0.5);
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(TX(0), ty - 60);
    ctx.lineTo(TX(0), ty);
    ctx.stroke();
    ctx.setLineDash([]);
    S.text('start', TX(0), ty - 64, { px: 11, color: S.pal['text-muted'] });
    // Footprints every second
    for (let s = 0; s <= Math.floor(tt + 1e-9); s++) {
      const x = TX(pos(st.v, s));
      ctx.fillStyle = withAlpha(C_P, 0.35);
      ctx.beginPath();
      ctx.arc(x, ty - 4 - (s % 2) * 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const v = speedAt(st.v, tt);
    person(TX(pos(st.v, tt)), ty - 2, t > 0 && t < total() ? Math.sign(v) : 0, pathLen(st.v, tt) * 2.2, C_P);
    if (t > 0 && t < total() && v) arrow(ctx, TX(pos(st.v, tt)), ty - 68, TX(pos(st.v, tt)) + v * 18, ty - 68, C_V, 3, 8);
    // Graphs
    const gy = ty + 50;
    const g1h = (sc.y + sc.h - gy) * 0.6, g2h = sc.y + sc.h - gy - g1h - 10;
    const series = (vs: number[], end: number): [number, number][] => {
      const out: [number, number][] = [[0, 0]];
      for (let i = 1; i <= 3; i++) if (i * PART <= end) out.push([i * PART, pos(vs, i * PART)]);
      if (end % PART > 1e-9 && end < total()) out.push([end, pos(vs, end)]);
      return out;
    };
    const ser = [] as { pts: [number, number][]; color: string; width?: number; dash?: number[]; head?: boolean }[];
    if (st.view === 'match') ser.push({ pts: series(target(), total()), color: C_T, width: 3, dash: [8, 6] });
    ser.push({ pts: series(st.v, tt), color: C_P, width: 3, head: tt > 0 });
    const gw = sc.w;
    const { X, Y, R: gR } = graph(S, { x: sc.x, y: gy, w: gw, h: g1h }, { x1: total(), y0: lo, y1: hi, xLabel: 'Time (s)', yLabel: 'Position (m)', series: ser });
    // Slope triangle on the current (or last) part
    if (tt > 0) {
      const i = Math.min(2, Math.floor(Math.min(tt, total() - 1e-9) / PART));
      const t0 = i * PART, t1 = Math.min(tt, (i + 1) * PART);
      if (t1 - t0 > 0.6) {
        const p0 = pos(st.v, t0), p1 = pos(st.v, t1);
        ctx.strokeStyle = withAlpha(S.pal.warning, 0.9);
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(X(t0), Y(p0));
        ctx.lineTo(X(t1), Y(p0));
        ctx.lineTo(X(t1), Y(p1));
        ctx.stroke();
        ctx.setLineDash([]);
        S.text(`${num(t1 - t0, 1)} s`, (X(t0) + X(t1)) / 2, Y(p0) + (p1 >= p0 ? 16 : -8), { px: 12, weight: 750, color: S.pal.warning, bg: true });
        if (Math.abs(p1 - p0) > 0.01)
          S.text(`${sp(p1 - p0)} m`, X(t1) > gR - 70 ? X(t1) - 8 : X(t1) + 6, (Y(p0) + Y(p1)) / 2, { px: 12, weight: 750, align: X(t1) > gR - 70 ? 'right' : 'left', base: 'middle', color: S.pal.warning, bg: true });
      }
    }
    // Speed–time graph
    const vser = (vs: number[], end: number): [number, number][] => {
      const out: [number, number][] = [];
      for (let i = 0; i < 3; i++) {
        const a = i * PART, b = Math.min(end, (i + 1) * PART);
        if (b <= a) break;
        out.push([a, vs[i]], [b, vs[i]]);
      }
      return out;
    };
    graph(S, { x: sc.x, y: gy + g1h + 10, w: gw, h: g2h }, {
      x1: total(),
      y0: -2.5,
      y1: 2.5,
      xLabel: 'Time (s)',
      yLabel: 'Velocity (m/s, forward is +)',
      series: [{ pts: vser(st.v, tt), color: C_V, width: 3, head: tt > 0 }],
    });
    void P;
  }

  function drawRace(sc: { x: number; y: number; w: number; h: number }) {
    const T = raceEnd();
    const tt = Math.min(t, T);
    const { a, b } = raceAt(tt);
    const ty1 = sc.y + 70, ty2 = sc.y + 172;
    const TX = track(sc.x + 30, sc.x + sc.w - 30, ty1, 0, TRACK);
    track(sc.x + 30, sc.x + sc.w - 30, ty2, 0, TRACK);
    // Finish line
    for (const y of [ty1, ty2]) {
      ctx.fillStyle = S.pal['sim-text'];
      for (let k = 0; k < 6; k++) if (k % 2 === 0) ctx.fillRect(TX(TRACK) - 3, y - 54 + k * 9, 6, 9);
    }
    S.text('finish', TX(TRACK), sc.y + 14, { px: 11, color: S.pal['text-muted'] });
    const runA = st.vA * tt, runB = st.vB * tt;
    person(TX(a), ty1 - 2, tt > 0 && a < TRACK ? 1 : 0, runA * 0.9, C_A);
    person(TX(b), ty2 - 2, tt > 0 && b < TRACK ? 1 : 0, runB * 0.9, C_B);
    S.text(`A  ${st.vA} m/s`, sc.x + 34, ty1 - 52, { px: 13, weight: 800, align: 'left', color: C_A });
    S.text(`B  ${st.vB} m/s, starts ${st.gap} m ahead`, sc.x + 34, ty2 - 52, { px: 13, weight: 800, align: 'left', color: C_B });
    const gy = ty2 + 44;
    const line = (v: number, x0: number, end: number): [number, number][] => {
      const tf = (TRACK - x0) / v;
      return end <= tf ? [[0, x0], [end, x0 + v * end]] : [[0, x0], [tf, TRACK], [end, TRACK]];
    };
    const { X, Y, R: gR } = graph(S, { x: sc.x, y: gy, w: sc.w, h: sc.y + sc.h - gy }, {
      x1: T,
      y0: 0,
      y1: TRACK * 1.05,
      xLabel: 'Time (s)',
      yLabel: 'Position (m)',
      series: [
        { pts: line(st.vA, 0, T), color: withAlpha(C_A, 0.25), width: 1.5, dash: [5, 5] },
        { pts: line(st.vB, st.gap, T), color: withAlpha(C_B, 0.25), width: 1.5, dash: [5, 5] },
        { pts: line(st.vA, 0, tt), color: C_A, width: 3, head: tt > 0 },
        { pts: line(st.vB, st.gap, tt), color: C_B, width: 3, head: tt > 0 },
      ],
    });
    const c = catchUp();
    if (c && c.x <= TRACK && tt >= c.t) {
      ctx.strokeStyle = S.pal.warning;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(c.t), Y(c.x), 9, 0, Math.PI * 2);
      ctx.stroke();
      const lab = `A catches B: ${num(c.t, 1)} s, ${num(c.x, 1)} m`;
      const right = X(c.t) + 14 + S.textWidth(lab, 12, 750) > gR;
      S.text(lab, right ? X(c.t) - 14 : X(c.t) + 14, Y(c.x) + (right ? -14 : 18), { px: 12, weight: 750, align: right ? 'right' : 'left', color: S.pal.warning, bg: true });
    }
  }

  /* ---------- Story panel ---------- */
  function matchResult() {
    return st.v.map((v, i) => v - target()[i]);
  }
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    const tt = Math.min(t, duration());
    if (st.view === 'walk') {
      const v = speedAt(st.v, tt);
      const lines = [
        'Steep line = fast. Flat line = standing still. Line going down = walking back toward the start.',
        tt > 0
          ? v > 0
            ? `Right now: ${num(v, 1)} m/s forward, so the line rises ${num(v, 1)} m for every second.`
            : v < 0
              ? `Right now: walking back at ${num(-v, 1)} m/s, so the line slopes down.`
              : 'Right now: standing still, so the line is flat.'
          : 'Set the speed for each 4-second part, then press Start.',
      ];
      if (t >= total()) lines.push(`Walked ${num(pathLen(st.v, total()), 1)} m in total, but ended ${num(Math.abs(pos(st.v, total())), 1)} m ${pos(st.v, total()) < 0 ? 'behind' : 'from'} the start.`);
      return {
        title: 'speed = distance ÷ time',
        lines,
        result: tt > 0 ? `${num(pathLen(st.v, tt), 1)} m ÷ ${num(tt, 1)} s = ${num(pathLen(st.v, tt) / tt, 2)} m/s average` : 'slope = speed',
        tone: C_P,
      };
    }
    if (st.view === 'match') {
      const d = matchResult();
      const lines = ['Read the orange mystery graph: how steep is each part? Set your three speeds to match, then press Start.'];
      if (ran) {
        if (d.every((x) => Math.abs(x) < 1e-9)) lines.push('Perfect match! Every part of your walk has the same slope as the mystery graph. Press New mystery graph.');
        else {
          const i = d.findIndex((x) => Math.abs(x) > 1e-9);
          const tv = target()[i], yv = st.v[i];
          lines.push(
            `Part ${i + 1} does not match yet: ${
              tv === 0 ? 'the mystery line is flat there' : yv === 0 ? 'the mystery line is not flat there' : Math.sign(tv) !== Math.sign(yv) ? `the mystery line goes ${tv > 0 ? 'up' : 'down'} there` : Math.abs(yv) > Math.abs(tv) ? 'your line is steeper, so slow down' : 'your line is less steep, so speed up'
            }.`,
          );
        }
      }
      return {
        title: `Mystery graph ${st.mystery + 1} of ${MYSTERY.length}`,
        lines,
        result: ran ? `${d.filter((x) => Math.abs(x) < 1e-9).length} of 3 parts match` : 'slope = speed',
        tone: ran && d.every((x) => Math.abs(x) < 1e-9) ? '#2f9e44' : C_T,
      };
    }
    const c = catchUp();
    const lines = [
      st.vA > st.vB
        ? `A gains ${num(st.vA - st.vB, 1)} m on B every second. To close a ${st.gap} m gap takes ${st.gap} ÷ ${num(st.vA - st.vB, 1)} = ${num(st.gap / (st.vA - st.vB), 1)} s.`
        : st.vA === st.vB
          ? 'They run at the same speed, so the gap never changes: the two lines are parallel.'
          : 'B is faster and ahead, so A never catches up: the lines move apart.',
      c && c.x > TRACK ? `A would need ${num(c.x, 0)} m to catch B, but the race is only ${TRACK} m long.` : c ? `They meet where the two lines cross.` : 'Lines that never cross mean the runners never meet.',
    ];
    if (st.guess && t >= raceEnd()) {
      const w = winner();
      const word = (x: string) => (x === 'tie' ? 'a tie' : `${x} wins`);
      lines.push(w === st.guess ? `You predicted ${word(st.guess)}. Correct!` : `You predicted ${word(st.guess)}, but it was ${word(w)}.`);
    }
    return {
      title: 'Who wins the 100 m?',
      lines,
      result: c ? `t = ${st.gap} ÷ (${st.vA} − ${st.vB}) = ${num(c.t, 1)} s` : `A: ${num(TRACK / st.vA, 1)} s  B: ${num((TRACK - st.gap) / st.vB, 1)} s`,
      tone: st.guess && t >= raceEnd() ? (winner() === st.guess ? '#2f9e44' : S.pal.warning) : C_A,
    };
  }

  function render() {
    S.begin();
    const { P, sc, panel } = region();
    if (st.view === 'race') drawRace(sc);
    else drawWalk(sc, P);
    const s = story();
    let y = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 18);
    y += 58;
    S.text(`t = ${num(Math.min(t, duration()), 1)} s`, panel.x, y, { px: 15, align: 'left', weight: 800, mono: true });
    S.text(`(played ×${rate()} speed)`, panel.x + panel.w, y, { px: 12, align: 'right', weight: 650, color: S.pal['text-faint'] });
    y += 30;
    s.lines.forEach((l, i) => (y = S.wrap(l, panel.x, y, panel.w, 15, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4));
    const fs = P ? 22 : 17;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (P ? 1085 : 545) - (parts.length - 1 - i) * 28, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'walk') return 'Set each part’s speed (negative means walking back), then press Start. The footprints are one second apart: wider spacing means faster.';
    if (st.view === 'match') return 'Work out the speed of each part from the slope of the orange line: how many metres does it rise in 4 seconds? Then press Start to check.';
    return 'Set the two speeds and B’s head start. Predict the winner with a button, or just press Start.';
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
    const tt = Math.min(t, duration());
    if (st.view === 'race') {
      const { a, b } = raceAt(tt);
      r('sd1', 'Time', `${num(tt, 1)} s`);
      r('sd2', 'A position', `${num(a, 1)} m`);
      r('sd3', 'B position', `${num(b, 1)} m`);
      r('sd4', 'Gap (B ahead by)', `${sp(b - a)} m`, b - a <= 0 && tt > 0 ? 'ok' : null);
    } else {
      r('sd1', 'Time', `${num(tt, 1)} s`);
      r('sd2', 'Position', `${sp(pos(st.v, tt))} m`);
      r('sd3', 'Velocity now', `${sp(speedAt(st.v, tt))} m/s`, 'ok');
      r('sd4', 'Distance walked', `${num(pathLen(st.v, tt), 1)} m`);
    }
    guessBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.guess === st.guess)));
    const s = story();
    canvas.setAttribute('aria-label', `${viewSel.selectedOptions[0]?.textContent ?? ''}. ${s.lines.join(' ')} ${s.result}`);
  }

  /* ---------- Controls ---------- */
  function showView() {
    root.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => (el.hidden = !el.dataset.views!.split(' ').includes(st.view)));
  }
  const changed = () => {
    t = 0;
    ran = false;
    st.guess = null;
    sim.pause();
    sim.requestRender();
  };
  const fmtV = (v: number) => `${sp(v)} m/s`;
  const vCtl = [0, 1, 2].map((i) => ui.range(`sd-v${i + 1}`, fmtV, (v) => ((st.v[i] = v), changed())));
  const vACtl = ui.range('sd-va', (v) => `${v} m/s`, (v) => ((st.vA = v), changed()));
  const vBCtl = ui.range('sd-vb', (v) => `${v} m/s`, (v) => ((st.vB = v), changed()));
  const gapCtl = ui.range('sd-gap', (v) => `${v} m`, (v) => ((st.gap = v), changed()));
  root.querySelector('[data-next]')?.addEventListener('click', () => {
    st.mystery = (st.mystery + 1) % MYSTERY.length;
    st.v = [0, 0, 0];
    vCtl.forEach((c) => c.set(0, false));
    changed();
  });
  guessBtns.forEach((b) =>
    b.addEventListener('click', () => {
      st.guess = b.dataset.guess as 'A' | 'B' | 'tie';
      t = 0;
      sim.play();
    }),
  );
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    if (st.view === 'match') {
      st.v = [0, 0, 0];
      vCtl.forEach((c) => c.set(0, false));
    }
    showView();
    changed();
  });

  function step(dt: number) {
    const T = duration();
    t = Math.min(T, t + dt * rate());
    if (t >= T) {
      ran = true;
      sim.pause();
      if (st.view === 'match') {
        const ok = matchResult().every((x) => Math.abs(x) < 1e-9);
        sim.announce(ok ? 'Perfect match.' : 'Not a match yet.');
      }
    }
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (on && t >= duration() - 1e-9) {
        t = 0;
        ran = false;
      }
    },
    reset() {
      Object.assign(st, { view: 'walk', v: [1, 0, -0.5], mystery: 0, vA: 6, vB: 4, gap: 30, guess: null });
      viewSel.value = 'walk';
      st.v.forEach((v, i) => vCtl[i].set(v, false));
      vACtl.set(6, false);
      vBCtl.set(4, false);
      gapCtl.set(30, false);
      t = 0;
      ran = false;
      showView();
    },
  });
  showView();
  sim.requestRender();
}
