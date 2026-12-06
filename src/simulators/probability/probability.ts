/**
 * Probability experiments: coin (optionally biased), one die, two dice.
 * Experimental probability = count / trials; it approaches the theoretical
 * probability as trials increase (law of large numbers).
 * The shaded band on the running graph is p ± 1.96·√(p(1 − p)/n): about 95%
 * of runs of n trials land inside it, so it narrows as 1/√n.
 */
import { fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { font, pill } from '../shared/draw';
import { LineGraph, type Point } from '../shared/graph';

const COLORS = ['sim-bg', 'sim-grid', 'sim-text', 'accent', 'accent-2', 'sim-solute', 'text-faint', 'bg-elev', 'border-strong', 'warning'] as const;
type Exp = 'coin' | 'die' | 'dice';

export function initProbability(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  let pal = readPalette(COLORS);
  window.addEventListener('themechange', () => (pal = readPalette(COLORS)));

  const p = { exp: 'coin' as Exp, bias: 0.5, face: 6, sum: 7, rate: 20 };
  let counts: number[] = [];
  let trials = 0;
  let last: number[] = [];
  let running: Point[] = [];
  let history: number[] = [];
  let carry = 0;

  const outcomes = () => (p.exp === 'coin' ? ['Heads', 'Tails'] : p.exp === 'die' ? ['1', '2', '3', '4', '5', '6'] : Array.from({ length: 11 }, (_, i) => String(i + 2)));
  const theoretical = (i: number) => (p.exp === 'coin' ? (i === 0 ? p.bias : 1 - p.bias) : p.exp === 'die' ? 1 / 6 : (6 - Math.abs(i + 2 - 7)) / 36);
  const trackedIndex = () => (p.exp === 'coin' ? 0 : p.exp === 'die' ? p.face - 1 : p.sum - 2);
  const trackedName = () => (p.exp === 'coin' ? 'Heads' : p.exp === 'die' ? `Rolling a ${p.face}` : `A sum of ${p.sum}`);

  function clear() {
    counts = new Array(outcomes().length).fill(0);
    trials = 0;
    last = [];
    running = [];
    history = [];
    carry = 0;
  }

  function trial() {
    let idx: number;
    if (p.exp === 'coin') {
      idx = Math.random() < p.bias ? 0 : 1;
      last = [idx];
    } else if (p.exp === 'die') {
      idx = Math.floor(Math.random() * 6);
      last = [idx + 1];
    } else {
      const a = 1 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * 6);
      last = [a, b];
      idx = a + b - 2;
    }
    counts[idx]++;
    trials++;
    history.push(p.exp === 'coin' ? idx : p.exp === 'die' ? idx + 1 : idx + 2);
    if (history.length > 24) history.shift();
    // Keep the running-proportion series to a manageable size
    const every = trials <= 500 ? 1 : trials <= 5000 ? 10 : 100;
    if (trials % every === 0) running.push({ x: trials, y: counts[trackedIndex()] / trials });
  }
  const runN = (n: number) => {
    for (let i = 0; i < n; i++) trial();
    sim.requestRender();
  };

  /* ---------- Graph ---------- */
  const graph = new LineGraph(root.querySelector<HTMLCanvasElement>('[data-graph="pr-graph"]')!, {
    x: { min: 0, span: 50, step: 50, format: (v) => `${v}` },
    y: { min: 0, max: 1, step: 0.25, format: (v) => v.toFixed(2) },
  });

  /* ---------- Drawing ---------- */
  function drawDie(x: number, y: number, s: number, n: number) {
    ctx.fillStyle = pal['bg-elev'];
    ctx.strokeStyle = pal['sim-text'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - s / 2, y - s / 2, s, s, s * 0.16);
    ctx.fill();
    ctx.stroke();
    const pips: Record<number, [number, number][]> = {
      1: [[0, 0]],
      2: [[-1, -1], [1, 1]],
      3: [[-1, -1], [0, 0], [1, 1]],
      4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
      5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
      6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    };
    ctx.fillStyle = pal['sim-text'];
    for (const [dx, dy] of pips[n]) {
      ctx.beginPath();
      ctx.arc(x + dx * s * 0.26, y + dy * s * 0.26, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let bars: { x: number; w: number; i: number }[] = [];
  function render() {
    const { w, h } = size;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal['sim-bg'];
    ctx.fillRect(0, 0, w, h);

    // Last outcome
    const topH = h * 0.34;
    // Two dice: the 36 equally likely pairs, with the ones giving the tracked sum highlighted
    if (p.exp === 'dice') {
      const small = w < 420;
      const cell = Math.min(small ? 10 : 15, (topH - 34) / 6);
      const gx = small ? 8 : 16;
      const gy = 22;
      ctx.font = font(9, 600, 'mono');
      ctx.textAlign = 'center';
      let hits = 0;
      for (let i = 1; i <= 6; i++)
        for (let j = 1; j <= 6; j++) {
          const on = i + j === p.sum;
          if (on) hits++;
          ctx.fillStyle = on ? pal['sim-solute'] : pal['bg-elev'];
          ctx.strokeStyle = pal['sim-grid'];
          ctx.fillRect(gx + (j - 1) * cell, gy + (i - 1) * cell, cell - 1, cell - 1);
          ctx.strokeRect(gx + (j - 1) * cell + 0.5, gy + (i - 1) * cell + 0.5, cell - 2, cell - 2);
          ctx.fillStyle = on ? '#fff' : pal['text-faint'];
          if (cell >= 13) ctx.fillText(String(i + j), gx + (j - 0.5) * cell, gy + (i - 0.5) * cell + 3);
        }
      ctx.fillStyle = pal['text-faint'];
      ctx.font = font(10, 600);
      ctx.textAlign = 'left';
      ctx.fillText(small ? `${hits}/36 give ${p.sum}` : `${hits} of 36 pairs give ${p.sum}`, gx, gy + cell * 6 + 12);
      ctx.fillText(small ? '36 pairs' : 'All 36 pairs', gx, gy - 6);
      ctx.textAlign = 'left';
    }
    // History strip: the last 24 results
    if (history.length && p.exp !== 'dice') {
      const chip = Math.min(18, (w - 40) / 26);
      const y0 = topH - chip / 2 - 2;
      const x0 = w / 2 - (history.length * (chip + 3)) / 2;
      ctx.font = font(Math.round(chip * 0.55), 700);
      ctx.textAlign = 'center';
      history.forEach((v, i) => {
        const tracked = p.exp === 'coin' ? v === 0 : v === p.face;
        ctx.fillStyle = tracked ? pal['sim-solute'] : pal['bg-elev'];
        ctx.beginPath();
        ctx.roundRect(x0 + i * (chip + 3), y0 - chip / 2, chip, chip, 4);
        ctx.fill();
        ctx.strokeStyle = pal['border-strong'];
        ctx.lineWidth = 1;
        if (!tracked) ctx.stroke();
        ctx.fillStyle = tracked ? '#fff' : pal['text-faint'];
        ctx.fillText(p.exp === 'coin' ? (v === 0 ? 'H' : 'T') : String(v), x0 + i * (chip + 3) + chip / 2, y0 + chip * 0.2);
      });
      ctx.textAlign = 'left';
    }
    if (last.length) {
      // On narrow screens the dice sit a little lower and smaller so the trials badge never covers them
      const tight = p.exp === 'dice' && w < 420;
      const s = Math.min(topH * (p.exp === 'dice' && !tight ? 0.62 : 0.5), 64);
      if (p.exp === 'coin') {
        const heads = last[0] === 0;
        const cy = topH / 2 - 8;
        const cg = ctx.createRadialGradient(w / 2 - s * 0.15, cy - s * 0.18, s * 0.05, w / 2, cy, s / 2);
        cg.addColorStop(0, heads ? '#ffe7a3' : '#e8e8ea');
        cg.addColorStop(1, heads ? '#c48a1c' : '#8d929c');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(w / 2, cy, s / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w / 2, cy, s / 2 - 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(40, 30, 10, 0.8)';
        ctx.font = font(Math.round(s * 0.42), 700);
        ctx.textAlign = 'center';
        ctx.fillText(heads ? 'H' : 'T', w / 2, cy + s * 0.15);
      } else {
        const dy = p.exp === 'dice' ? topH / 2 + (tight ? 14 : 6) : topH / 2 - 8;
        last.forEach((n, i) => drawDie(w / 2 + (i - (last.length - 1) / 2) * s * 1.3, dy, s, n));
        if (p.exp === 'dice') {
          ctx.fillStyle = pal['sim-text'];
          ctx.font = font(14, 650);
          ctx.textAlign = 'left';
          ctx.fillText(`= ${last[0] + last[1]}`, w / 2 + s * 1.35, dy + 5);
        }
      }
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = pal['text-faint'];
      ctx.font = font(14, 600);
      ctx.textAlign = 'center';
      ctx.fillText(w < 520 ? 'Press Start or a + button to run trials' : 'Press Start or a +1 / +10 / +100 / +1000 button to run trials', w / 2, topH / 2 + 6);
      ctx.textAlign = 'left';
    }

    // Bar chart: observed relative frequency vs theoretical probability
    const names = outcomes();
    const chartTop = topH + 20;
    const chartBottom = h - 34;
    const chartH = chartBottom - chartTop;
    const left = 46;
    const right = w - 16;
    const maxP = Math.max(...names.map((_, i) => theoretical(i)), ...counts.map((c) => (trials ? c / trials : 0)));
    const yMax = Math.min(1, Math.ceil((maxP * 1.25) / 0.05) * 0.05 || 0.2);
    const Yp = (v: number) => chartBottom - (v / yMax) * chartH;
    ctx.strokeStyle = pal['sim-grid'];
    ctx.fillStyle = pal['text-faint'];
    ctx.font = font(10, 500, 'mono');
    ctx.textAlign = 'right';
    const tick = yMax <= 0.3 ? 0.05 : yMax <= 0.6 ? 0.1 : 0.25;
    for (let v = 0; v <= yMax + 1e-9; v += tick) {
      ctx.beginPath();
      ctx.moveTo(left, Yp(v));
      ctx.lineTo(right, Yp(v));
      ctx.stroke();
      ctx.fillText(v.toFixed(2), left - 6, Yp(v) + 3);
    }
    ctx.textAlign = 'center';
    const slot = (right - left) / names.length;
    const bw = slot * 0.62;
    bars = [];
    names.forEach((name, i) => {
      const cx = left + slot * (i + 0.5);
      const obs = trials ? counts[i] / trials : 0;
      const tracked = i === trackedIndex();
      ctx.fillStyle = tracked ? pal['sim-solute'] : pal.accent;
      ctx.globalAlpha = tracked ? 0.95 : 0.75;
      ctx.fillRect(cx - bw / 2, Yp(obs), bw, chartBottom - Yp(obs));
      ctx.globalAlpha = 1;
      // Theoretical marker
      ctx.strokeStyle = pal['accent-2'];
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - bw / 2 - 4, Yp(theoretical(i)));
      ctx.lineTo(cx + bw / 2 + 4, Yp(theoretical(i)));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = pal['sim-text'];
      ctx.font = font(names.length > 6 ? 10 : 12, 600);
      ctx.fillText(name, cx, chartBottom + 16);
      bars.push({ x: cx - slot / 2, w: slot, i });
    });
    ctx.textAlign = 'left';
    pill(ctx, '— — theoretical', right - 70, chartTop + 4, { bg: pal['bg-elev'], fg: pal['accent-2'] }, size);

    // Readouts
    const ti = trackedIndex();
    const expP = trials ? counts[ti] / trials : 0;
    const theo = theoretical(ti);
    ui.readout('trials', trials.toLocaleString());
    ui.readout('event', `${trackedName()}: ${counts[ti]?.toLocaleString() ?? 0}`);
    ui.readout('exp', trials ? expP.toFixed(4) : '—');
    ui.readout('theo', theo.toFixed(4));
    ui.readout('diff', trials ? `${(expP - theo >= 0 ? '+' : '−')}${Math.abs(expP - theo).toFixed(4)}` : '—');
    ui.readout('expected', (theo * trials).toFixed(1));
    sim.setBadge(`${trials.toLocaleString()} trials`);
    canvas.setAttribute(
      'aria-label',
      `${trials} trials of ${p.exp === 'coin' ? 'a coin flip' : p.exp === 'die' ? 'rolling one die' : 'rolling two dice'}. ${trackedName()} occurred ${counts[ti] ?? 0} times, an experimental probability of ${expP.toFixed(3)} compared with a theoretical ${theo.toFixed(3)}.`,
    );

    graph.opts.x = { min: 0, span: 50, step: trials > 5000 ? 5000 : trials > 500 ? 500 : 50, format: (v) => `${v}` };
    graph.opts.refs = [{ value: theo, label: `theoretical ${theo.toFixed(3)}`, color: 'accent-2' }];
    // Expected spread: after n trials, 95% of runs are inside p ± 1.96√(p(1 − p)/n)
    const hi: Point[] = [];
    const lo: Point[] = [];
    const nMax = Math.max(50, trials);
    for (let k = 0; k <= 120; k++) {
      const n = Math.max(1, Math.round(1 + (nMax - 1) * (k / 120) ** 2));
      const sd = 1.96 * Math.sqrt((theo * (1 - theo)) / n);
      hi.push({ x: n, y: Math.min(1, theo + sd) });
      lo.push({ x: n, y: Math.max(0, theo - sd) });
    }
    graph.set('hi', { label: 'Where 95% of runs would be', color: 'text-faint', points: hi, width: 1.5, dash: [3, 4] });
    graph.set('lo', { label: '', color: 'text-faint', points: lo, width: 1.5, dash: [3, 4], legend: false });
    graph.set('run', { label: 'Running proportion', color: 'sim-solute', points: running });
    graph.draw();
    graph.renderLegend(root.querySelector('[data-legend="pr-graph"]'));
  }

  /* ---------- Controls ---------- */
  const ui = controls(root);
  const restart = () => {
    clear();
    sim.requestRender();
  };
  const expCtl = ui.choice<Exp>('pr-exp', (v) => {
    p.exp = v;
    root.querySelectorAll<HTMLElement>('[data-only]').forEach((el) => (el.hidden = el.dataset.only !== v));
    restart();
  });
  const biasCtl = ui.range('pr-bias', (v) => v.toFixed(2), (v) => ((p.bias = v), restart()));
  const faceCtl = ui.range('pr-face', (v) => String(v), (v) => {
    p.face = v;
    running = []; // the tracked outcome changed; restart the running proportion
    sim.requestRender();
  });
  const sumCtl = ui.range('pr-sum', (v) => String(v), (v) => {
    p.sum = v;
    running = [];
    sim.requestRender();
  });
  ui.range('pr-rate', (v) => `${v}/s`, (v) => (p.rate = v));
  root.querySelectorAll<HTMLButtonElement>('[data-run]').forEach((b) => b.addEventListener('click', () => runN(Number(b.dataset.run))));

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const bar = bars.find((b) => x >= b.x && x < b.x + b.w);
    if (bar && y > size.h * 0.3) {
      const name = outcomes()[bar.i];
      const c = counts[bar.i];
      sim.showTooltip(
        x,
        y,
        p.exp === 'coin' ? name : p.exp === 'die' ? `Face ${name}` : `Sum ${name}`,
        `Observed ${c} of ${trials} (${trials ? ((c / trials) * 100).toFixed(1) : 0}%). Theoretical ${(theoretical(bar.i) * 100).toFixed(1)}%.`,
      );
    }
  });

  const sim = createSimController(root, {
    step: (dt) => {
      carry += dt * p.rate;
      const n = Math.floor(carry);
      carry -= n;
      for (let i = 0; i < n; i++) trial();
    },
    render,
    autoplay: false,
    reset() {
      expCtl.set('coin', false);
      p.exp = 'coin';
      root.querySelectorAll<HTMLElement>('[data-only]').forEach((el) => (el.hidden = el.dataset.only !== 'coin'));
      biasCtl.set(0.5, false);
      faceCtl.set(6, false);
      sumCtl.set(7, false);
      Object.assign(p, { bias: 0.5, face: 6, sum: 7 });
      clear();
    },
  });
  clear();
  sim.requestRender();
}
