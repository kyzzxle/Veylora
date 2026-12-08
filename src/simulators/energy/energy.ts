/**
 * Energy on a ramp: potential (height) energy and kinetic (movement) energy.
 *   valley  A U-shaped track: the ball swaps PE and KE back and forth.
 *   hill    A drop, a flat and a hill: can the ball get over?
 *   slides  A steep and a gentle slide from the same height: which ball is
 *           faster at the bottom?
 * Friction turns some energy into heat; the total never changes.
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { arrow, withAlpha } from '../shared/draw';
import { num, stage2d } from '../shared/stage2d';

type View = 'valley' | 'hill' | 'slides';
const G = 9.81;
const C_PE = '#1c7ed6';
const C_KE = '#2f9e44';
const C_H = '#e8590c';
const XMAX = 20;
const STEEP = 50, GENTLE = 20;
const rad = (d: number) => (d * Math.PI) / 180;
const J = (v: number) => `${Math.round(v).toLocaleString('en')} J`;

export function initEnergy(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const guessBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-guess]')];
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1120] : [1000, 600]));
  const { ctx } = S;

  const st = { view: 'valley' as View, h: 6, H: 5, m: 50, mu: 0, guess: null as null | string };

  /* ---------- Track shapes (metres) ---------- */
  function y(x: number) {
    if (st.view === 'valley') return 10 * ((x - 10) / 10) ** 2;
    let v = st.H * Math.exp(-(((x - 12) / 2.2) ** 2));
    if (x < 3) v += 10 * ((3 - x) / 3) ** 2;
    if (x > 17) v += 10 * ((x - 17) / 3) ** 2;
    return v;
  }
  const dy = (x: number) => (y(x + 1e-4) - y(x - 1e-4)) / 2e-4;
  const startX = () => (st.view === 'valley' ? 10 - 10 * Math.sqrt(st.h / 10) : 3 - 3 * Math.sqrt(st.h / 10));

  /* ---------- Ball on a curved track ---------- */
  const ball = { x: 0, u: 0, stopped: false, crossed: false, t: 0 };
  function resetBall() {
    ball.x = startX();
    ball.u = 0;
    ball.stopped = false;
    ball.crossed = false;
    ball.t = 0;
  }
  const E0 = () => st.m * G * st.h;
  function energies() {
    const pe = st.m * G * Math.max(0, y(ball.x));
    const ke = 0.5 * st.m * ball.u * ball.u * (1 + dy(ball.x) ** 2);
    const heat = Math.max(0, E0() - pe - ke);
    return { pe, ke, heat, v: Math.abs(ball.u) * Math.sqrt(1 + dy(ball.x) ** 2) };
  }
  /** Advance the ball by dt seconds. u is dx/dt; the speed along the track is |u|·√(1 + y′²). */
  function advance(dt: number) {
    const n = 60, d = dt / n;
    for (let i = 0; i < n && !ball.stopped; i++) {
      const sl = dy(ball.x);
      const c = 1 / Math.sqrt(1 + sl * sl), sn = sl * c;
      let s = ball.u / c; // speed along the track, signed
      if (st.mu > 0 && Math.abs(s) < 0.03 && Math.abs(sl) <= st.mu) {
        ball.u = 0;
        ball.stopped = true;
        break;
      }
      const fr = s === 0 ? 0 : Math.sign(s) * st.mu * G * c;
      s += (-G * sn - fr) * d;
      // Keep energy honest: never more kinetic energy than the height allows
      const nx = Math.max(0, Math.min(XMAX, ball.x + s * c * d));
      const maxKE = E0() - st.m * G * y(nx);
      if (maxKE <= 0) {
        ball.u = 0;
        continue;
      }
      const sMax = Math.sqrt((2 * maxKE) / st.m);
      if (Math.abs(s) > sMax) s = Math.sign(s) * sMax;
      const prev = ball.x;
      ball.x = nx;
      ball.u = s / Math.sqrt(1 + dy(ball.x) ** 2);
      if (st.view === 'hill' && prev < 12 && ball.x >= 12) ball.crossed = true;
    }
    ball.t += dt;
  }
  /** Friction slowly drains the energy: stop once almost nothing is left to swap. */
  function settled() {
    if (ball.stopped) return true;
    if (st.mu === 0) return false;
    const { ke } = energies();
    return ke < 0.002 * E0() && Math.abs(dy(ball.x)) <= st.mu + 0.01 && (ball.stopped = true);
  }

  /* ---------- Two straight slides ---------- */
  function slide(deg: number) {
    const th = rad(deg);
    const L = st.h / Math.sin(th);
    const a = G * (Math.sin(th) - st.mu * Math.cos(th));
    if (a <= 0) return { L, a: 0, T: Infinity, vEnd: 0 };
    const T = Math.sqrt((2 * L) / a);
    return { L, a, T, vEnd: a * T };
  }
  let ts = 0;
  const slidesEnd = () => {
    const A = slide(STEEP), B = slide(GENTLE);
    const ends = [A.T, B.T].filter(Number.isFinite);
    return ends.length ? Math.max(...ends) : 0;
  };

  function region() {
    const P = S.portrait();
    return {
      P,
      sc: P ? { x: 20, y: 20, w: 640, h: 680 } : { x: 20, y: 20, w: 630, h: 560 },
      panel: P ? { x: 40, y: 730, w: 600 } : { x: 680, y: 40, w: 290 },
    };
  }

  /* ---------- Drawing ---------- */
  /** Bar layout: on phones each label sits above its bar. */
  const barGeo = (x: number, w: number) => {
    const P = S.portrait();
    return P ? { P, bx: x, bw: w - 130, dy: 24, row: 62 } : { P, bx: x + 175, bw: w - 175 - 80, dy: 0, row: 28 };
  };
  function bars(x: number, y0: number, w: number, rows: { label: string; v: number; color: string }[], total: number) {
    let yy = y0;
    const g = barGeo(x, w);
    for (const r of rows) {
      S.text(r.label, x, yy + 13, { px: 13, align: 'left', weight: 700, color: r.color });
      const by = yy + g.dy;
      ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.15);
      ctx.fillRect(g.bx, by, g.bw, 18);
      ctx.fillStyle = r.color;
      ctx.fillRect(g.bx, by, (g.bw * Math.max(0, r.v)) / Math.max(total, 1e-9), 18);
      S.text(J(r.v), x + w, by + 14, { px: 13, align: 'right', weight: 750, mono: true });
      yy += g.row;
    }
    return yy;
  }
  function drawTrack(sc: { x: number; y: number; w: number; h: number }) {
    const top = sc.y + 30, bottom = sc.y + 360;
    const k = Math.min((sc.w - 40) / XMAX, (bottom - top) / 10.5);
    const ox = sc.x + (sc.w - XMAX * k) / 2;
    const X = (m: number) => ox + m * k, Y = (m: number) => bottom - m * k;
    // Ground fill under the track
    ctx.beginPath();
    ctx.moveTo(X(0), Y(-0.4));
    for (let i = 0; i <= 200; i++) ctx.lineTo(X((XMAX * i) / 200), Y(y((XMAX * i) / 200)));
    ctx.lineTo(X(XMAX), Y(-0.4));
    ctx.closePath();
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.18);
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const xm = (XMAX * i) / 200;
      i ? ctx.lineTo(X(xm), Y(y(xm))) : ctx.moveTo(X(xm), Y(y(xm)));
    }
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 4;
    ctx.stroke();
    // Height marks
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = withAlpha(C_PE, 0.7);
    ctx.beginPath();
    ctx.moveTo(X(0), Y(st.h));
    ctx.lineTo(X(XMAX), Y(st.h));
    ctx.stroke();
    ctx.setLineDash([]);
    S.text(`start height ${num(st.h, 1)} m`, X(XMAX), Y(st.h) - 6, { px: 12, align: 'right', weight: 700, color: C_PE, bg: true });
    if (st.view === 'hill') S.text(`hill ${num(st.H, 1)} m`, X(12), Y(st.H) - 22, { px: 12, weight: 750, color: S.pal.warning, bg: true });
    // Ball
    const sl = dy(ball.x), nrm = 1 / Math.sqrt(1 + sl * sl);
    const r = 14;
    const bx = X(ball.x) - sl * nrm * r, by = Y(y(ball.x)) - nrm * r;
    // Height line from the ground
    ctx.strokeStyle = withAlpha(C_PE, 0.8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(X(ball.x), bottom);
    ctx.lineTo(X(ball.x), Y(y(ball.x)));
    ctx.stroke();
    S.text(`h = ${num(y(ball.x), 1)} m`, X(ball.x) + 6, bottom - 8, { px: 12, align: 'left', weight: 750, color: C_PE, bg: true });
    ctx.fillStyle = S.pal.accent;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = S.pal['sim-bg'];
    ctx.lineWidth = 2;
    ctx.stroke();
    const e = energies();
    if (e.v > 0.15) {
      const dir = Math.sign(ball.u);
      const L = Math.min(110, e.v * 9);
      arrow(ctx, bx, by - 22, bx + dir * L * nrm, by - 22 - dir * L * sl * nrm, C_KE, 3, 9);
    }
    // Energy bars
    const tot = E0();
    const yy = bars(sc.x, bottom + 50, sc.w, [
      { label: 'Height energy (PE)', v: e.pe, color: C_PE },
      { label: 'Movement energy (KE)', v: e.ke, color: C_KE },
      { label: 'Heat (from friction)', v: e.heat, color: C_H },
    ], tot);
    // Total as a stacked bar
    const g = barGeo(sc.x, sc.w);
    const bx0 = g.bx, bw = g.bw;
    S.text('Total', sc.x, yy + 13, { px: 13, align: 'left', weight: 800 });
    let xx = bx0;
    const ty = yy + g.dy;
    for (const [v, c] of [[e.pe, C_PE], [e.ke, C_KE], [e.heat, C_H]] as const) {
      const w = (bw * v) / tot;
      ctx.fillStyle = c;
      ctx.fillRect(xx, ty, w, 18);
      xx += w;
    }
    ctx.strokeStyle = S.pal['sim-text'];
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx0, ty, bw, 18);
    S.text(J(tot), sc.x + sc.w, ty + 14, { px: 13, align: 'right', weight: 800, mono: true });
  }

  function drawSlides(sc: { x: number; y: number; w: number; h: number }) {
    const A = slide(STEEP), B = slide(GENTLE);
    const runB = st.h / Math.tan(rad(GENTLE));
    const top = sc.y + 40, bottom = sc.y + 370;
    const k = Math.min((sc.w - 80) / runB, (bottom - top) / st.h, 60);
    const ox = sc.x + 50;
    const X = (m: number) => ox + m * k, Y = (m: number) => bottom - m * k;
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.25);
    ctx.fillRect(sc.x, bottom, sc.w, 10);
    // Tower
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.3);
    ctx.fillRect(X(0) - 26, Y(st.h), 26, st.h * k);
    S.text(`${num(st.h, 1)} m`, X(0) - 32, Y(st.h / 2), { px: 13, align: 'right', base: 'middle', weight: 750, color: C_PE });
    const draw = (deg: number, sd: ReturnType<typeof slide>, color: string, name: string, off: number) => {
      const run = st.h / Math.tan(rad(deg));
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(st.h));
      ctx.lineTo(X(run), Y(0));
      ctx.stroke();
      const tt = Math.min(ts, sd.T);
      const s = Number.isFinite(sd.T) ? 0.5 * sd.a * tt * tt : 0;
      const f = Math.min(1, s / sd.L);
      const th = rad(deg);
      const bx = X(run * f) - Math.sin(th) * 12, by = Y(st.h * (1 - f)) - Math.cos(th) * 12;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();
      S.text(`${name} (${deg}°)`, X(run * 0.5) + 10 + off, Y(st.h * 0.5) - 10, { px: 13, align: 'left', weight: 800, color, bg: true });
      const done = ts >= sd.T;
      if (!Number.isFinite(sd.T)) S.text('friction holds it', X(0) + 20, Y(st.h) - 14 - off / 3, { px: 12, align: 'left', weight: 750, color, bg: true });
      else if (done) {
        const lab = `${num(sd.vEnd, 2)} m/s after ${num(sd.T, 2)} s`;
        const hw = S.textWidth(lab, 13, 750) / 2 + 6;
        S.text(lab, Math.min(sc.x + sc.w - hw, Math.max(sc.x + hw, X(run))), bottom + (off ? 52 : 30), { px: 13, weight: 750, color, bg: true });
      }
    };
    draw(STEEP, A, C_PE, 'Steep', 0);
    draw(GENTLE, B, C_H, 'Gentle', 30);
    // Energy at the bottom, for each slide
    const tot = E0();
    const yb = bottom + 86;
    const row = (sd: ReturnType<typeof slide>, deg: number, color: string, name: string, yy: number) => {
      const tt = Math.min(ts, sd.T);
      const s = Number.isFinite(sd.T) ? 0.5 * sd.a * tt * tt : 0;
      const hNow = st.h * (1 - Math.min(1, s / sd.L));
      const v = Number.isFinite(sd.T) ? sd.a * tt : 0;
      const pe = st.m * G * hNow, ke = 0.5 * st.m * v * v, heat = Math.max(0, tot - pe - ke);
      S.text(name, sc.x, yy + 13, { px: 13, align: 'left', weight: 800, color });
      const bx0 = sc.x + 80, bw = sc.w - 80;
      let xx = bx0;
      for (const [val, c] of [[pe, C_PE], [ke, C_KE], [heat, C_H]] as const) {
        const w = (bw * val) / tot;
        ctx.fillStyle = c;
        ctx.fillRect(xx, yy, w, 18);
        xx += w;
      }
      ctx.strokeStyle = S.pal['sim-text'];
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx0, yy, bw, 18);
      void deg;
    };
    row(A, STEEP, C_PE, 'Steep', yb);
    row(B, GENTLE, C_H, 'Gentle', yb + 30);
    let lx = sc.x + 80;
    for (const [lab, c] of [['height energy', C_PE], ['movement energy', C_KE], ['heat', C_H]] as const) {
      ctx.fillStyle = c;
      ctx.fillRect(lx, yb + 64, 12, 12);
      lx += 18 + S.text(lab, lx + 18, yb + 75, { px: 12, align: 'left', color: S.pal['text-muted'] }) + 14;
    }
  }

  /* ---------- Story panel ---------- */
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    if (st.view === 'slides') {
      const A = slide(STEEP), B = slide(GENTLE);
      const done = ts >= slidesEnd() && ts > 0;
      const lines = [
        st.mu === 0
          ? `With no friction, all of the height energy becomes movement energy on both slides, so both balls reach the bottom at the same speed: √(2gh) = ${num(Math.sqrt(2 * G * st.h), 2)} m/s. The gentle slide just takes longer.`
          : 'With friction, the gentle slide is longer, so friction has more distance to turn energy into heat. The gentle ball arrives slower.',
      ];
      if (st.guess && done) {
        const res = Math.abs(A.vEnd - B.vEnd) < 0.01 ? 'same' : A.vEnd > B.vEnd ? 'steep' : 'gentle';
        const word = (x: string) => (x === 'same' ? 'the same speed' : `the ${x} ball faster`);
        lines.push(res === st.guess ? `You predicted ${word(st.guess)}. Correct!` : `You predicted ${word(st.guess)}, but it was ${word(res)}.`);
      } else if (!done) lines.push('Which ball will be faster at the bottom? Predict, then watch.');
      return {
        title: 'Same height, different slides',
        lines,
        result: `½mv² = mgh  →  v = √(2gh)`,
        tone: st.guess && done ? (st.guess === (Math.abs(A.vEnd - B.vEnd) < 0.01 ? 'same' : A.vEnd > B.vEnd ? 'steep' : 'gentle') ? '#2f9e44' : S.pal.warning) : C_KE,
      };
    }
    const e = energies();
    const lines = [
      `Height energy PE = m × g × h = ${st.m} × ${G} × ${num(y(ball.x), 1)} = ${J(e.pe)}`,
      `Movement energy KE = ½ × m × v² = ½ × ${st.m} × ${num(e.v, 1)}² = ${J(e.ke)}`,
    ];
    if (st.view === 'valley')
      lines.push(st.mu === 0 ? 'As the ball rolls down, height energy turns into movement energy. Going up the other side it turns back, so the ball reaches the same height again.' : 'Friction turns a little energy into heat on every swing, so each swing is lower until the ball stops at the bottom.');
    else {
      lines.push(
        st.h > st.H
          ? st.mu === 0
            ? 'The ball starts higher than the hill, so it has enough energy to get over with some movement energy to spare.'
            : 'It starts higher than the hill, but friction takes some energy on the way. Will there be enough left?'
          : st.h === st.H
            ? 'It starts exactly as high as the hill: even with no friction it would just reach the top with zero speed.'
            : 'The hill is higher than the start. Energy cannot appear from nowhere, so the ball can never get over.',
      );
      if (st.guess && (ball.stopped || ball.crossed || ball.t > 6)) {
        const res = ball.crossed ? 'over' : 'back';
        lines.push(res === st.guess ? 'Your prediction was correct!' : `Not this time: it ${res === 'over' ? 'did get over' : 'did not get over'}.`);
      }
    }
    return { title: 'Energy is never lost', lines, result: `PE + KE + heat = ${J(E0())}`, tone: C_KE };
  }

  function render() {
    S.begin();
    const { P, sc, panel } = region();
    if (st.view === 'slides') drawSlides(sc);
    else drawTrack(sc);
    const s = story();
    let y0 = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y0 + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, 18);
    y0 += 62;
    s.lines.forEach((l, i) => (y0 = S.wrap(l, panel.x, y0, panel.w, 14, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4));
    const fs = P ? 22 : 17;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (P ? 1085 : 545) - (parts.length - 1 - i) * 28, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'valley') return 'Press Start and watch the bars: the total stays the same while height energy and movement energy swap. Then add friction.';
    if (st.view === 'hill') return 'Set the start height and the hill height. Predict whether the ball gets over, then press Start.';
    return 'Both slides start at the same height. Predict which ball is faster at the bottom, then try it with friction.';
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
    if (st.view === 'slides') {
      const A = slide(STEEP), B = slide(GENTLE);
      const f = (v: number) => (Number.isFinite(v) ? `${num(v, 2)} s` : 'does not slide');
      r('en1', 'Steep: time', f(A.T));
      r('en2', 'Steep: speed at bottom', `${num(A.vEnd, 2)} m/s`, 'ok');
      r('en3', 'Gentle: time', f(B.T));
      r('en4', 'Gentle: speed at bottom', `${num(B.vEnd, 2)} m/s`, 'ok');
    } else {
      const e = energies();
      r('en1', 'Height', `${num(y(ball.x), 2)} m`);
      r('en2', 'Speed', `${num(e.v, 2)} m/s`, 'ok');
      r('en3', 'Height energy (PE)', J(e.pe));
      r('en4', 'Movement energy (KE)', J(e.ke));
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
    resetBall();
    ts = 0;
    st.guess = null;
    sim.pause();
    sim.requestRender();
  };
  const hCtl = ui.range('en-h', (v) => `${v} m`, (v) => ((st.h = v), changed()));
  const HCtl = ui.range('en-H', (v) => `${v} m`, (v) => ((st.H = v), changed()));
  const mCtl = ui.range('en-m', (v) => `${v} kg`, (v) => ((st.m = v), changed()));
  const muCtl = ui.range('en-mu', (v) => (v === 0 ? 'none' : String(v)), (v) => ((st.mu = v), changed()));
  guessBtns.forEach((b) =>
    b.addEventListener('click', () => {
      resetBall();
      ts = 0;
      st.guess = b.dataset.guess!;
      sim.play();
    }),
  );
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    changed();
  });

  function step(dt: number) {
    if (st.view === 'slides') {
      ts += dt * 0.8;
      if (ts >= slidesEnd()) {
        ts = slidesEnd();
        sim.pause();
      }
      return;
    }
    advance(dt);
    if (settled() || (st.view === 'hill' && st.mu === 0 && ball.t > 30) || ball.t > 120) {
      sim.pause();
      sim.announce('The ball has stopped.');
    }
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (!on) return;
      if (st.view === 'slides') {
        if (ts >= slidesEnd()) ts = 0;
      } else if (ball.stopped || ball.t > 0 && (ball.t > 120 || (st.view === 'hill' && st.mu === 0 && ball.t > 30))) resetBall();
    },
    reset() {
      Object.assign(st, { view: 'valley', h: 6, H: 5, m: 50, mu: 0, guess: null });
      viewSel.value = 'valley';
      hCtl.set(6, false);
      HCtl.set(5, false);
      mCtl.set(50, false);
      muCtl.set(0, false);
      ts = 0;
      resetBall();
      showView();
    },
  });
  resetBall();
  showView();
  sim.requestRender();
}
