/**
 * Simple machines: levers and pulleys.
 *   seesaw  Two loads on a balanced beam. Turning effect = weight × distance;
 *           predict which way it tips, then let go.
 *   lever   Lift a heavy rock with a first-, second- or third-class lever.
 *   pulley  Raise a crate with 1, 2, 3 or 4 supporting ropes.
 * Machines trade force for distance: the work put in equals the work out.
 */
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { arrow, withAlpha } from '../shared/draw';
import { num, stage2d } from '../shared/stage2d';

type View = 'seesaw' | 'lever' | 'pulley';
type Cls = '1' | '2' | '3';
const G = 9.81;
const C_L = '#1c7ed6';
const C_R = '#e8590c';
const C_E = '#2f9e44';
const C_W = '#e03131';
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const N = (v: number) => `${Math.round(v).toLocaleString('en')} N`;
const BAR = 3;

export function initMachines(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const viewSel = root.querySelector<HTMLSelectElement>('[data-view]')!;
  const guessBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-guess]')];
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1120] : [1000, 600]));
  const { ctx } = S;

  const st = {
    view: 'seesaw' as View,
    m1: 30,
    d1: 2,
    m2: 20,
    d2: 3,
    cls: '1' as Cls,
    load: 100,
    pos: 1,
    crate: 60,
    n: 2,
    guess: null as null | string,
  };
  /** Animation progress 0 → 1 (seesaw released, lever pushed, crate lifted). */
  let m = 0;

  /* ---------- Model ---------- */
  const tL = () => st.m1 * st.d1, tR = () => st.m2 * st.d2;
  const tip = (): 'left' | 'right' | 'balance' => (Math.abs(tL() - tR()) < 1e-9 ? 'balance' : tL() > tR() ? 'left' : 'right');
  /** Lever geometry (metres along a 3 m bar from its left end). */
  function lever() {
    if (st.cls === '1') return { F: st.pos, Lp: 0, Ep: BAR };
    if (st.cls === '2') return { F: 0, Lp: st.pos, Ep: BAR };
    return { F: 0, Lp: BAR, Ep: st.pos };
  }
  function leverNums() {
    const { F, Lp, Ep } = lever();
    const la = Math.abs(Lp - F), ea = Math.abs(Ep - F);
    const W = st.load * G;
    return { la, ea, W, E: (W * la) / ea, ma: ea / la };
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
  function box(x: number, y: number, ang: number, kg: number, color: string) {
    const s = 22 + Math.sqrt(kg) * 4.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = withAlpha(color, 0.85);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-s / 2, -s, s, s, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    S.text(`${kg} kg`, x + Math.sin(ang) * s * 0.5, y - Math.cos(ang) * s * 0.5 + 5, { px: 13, weight: 800, color: '#fff' });
    return s;
  }
  function fulcrum(x: number, y: number, h: number) {
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.55);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - h * 0.6, y + h);
    ctx.lineTo(x + h * 0.6, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  function groundLine(x0: number, x1: number, y: number) {
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.22);
    ctx.fillRect(x0, y, x1 - x0, 10);
  }

  /* ---------- Seesaw ---------- */
  function drawSeesaw(sc: { x: number; y: number; w: number; h: number }) {
    const cx = sc.x + sc.w / 2, py = sc.y + 330, gy = py + 70;
    const k = (sc.w / 2 - 40) / 4; // px per metre, beam is 8 m
    const half = 4 * k;
    const maxA = Math.asin(Math.min(0.95, (gy - py - 6) / half));
    const dir = tip() === 'left' ? -1 : tip() === 'right' ? 1 : 0;
    const a = dir * maxA * ease(m);
    groundLine(sc.x, sc.x + sc.w, gy);
    fulcrum(cx, py, gy - py);
    // Supports holding the beam level before release
    if (m === 0) {
      ctx.fillStyle = withAlpha(S.pal.warning, 0.6);
      for (const sx of [cx - half + 14, cx + half - 14]) ctx.fillRect(sx - 6, py + 6, 12, gy - py - 6);
      S.text('held level', cx + half - 14, gy + 24, { px: 11, weight: 700, color: S.pal.warning });
    }
    ctx.save();
    ctx.translate(cx, py);
    ctx.rotate(a);
    ctx.fillStyle = '#b07b3c';
    ctx.fillRect(-half, -8, half * 2, 12);
    ctx.fillStyle = withAlpha('#fff', 0.85);
    for (let i = -8; i <= 8; i++) {
      const x = (i / 2) * k;
      ctx.fillRect(x - 0.75, -8, 1.5, i % 2 ? 5 : 9);
    }
    ctx.restore();
    for (let i = 1; i <= 4; i++)
      for (const sg of [-1, 1]) {
        const x = cx + sg * i * k * Math.cos(a), y = py + sg * i * k * Math.sin(a);
        S.text(`${i} m`, x, y + 22, { px: 11, color: S.pal['text-faint'] });
      }
    const place = (d: number, sg: number) => [cx + sg * d * k * Math.cos(a) + Math.sin(a) * 8, py + sg * d * k * Math.sin(a) - Math.cos(a) * 8] as const;
    const [lx, ly] = place(st.d1, -1), [rx, ry] = place(st.d2, 1);
    const sl = box(lx, ly, a, st.m1, C_L);
    const sr = box(rx, ry, a, st.m2, C_R);
    // Distance markers under the beam (only when level)
    if (m === 0) {
      ctx.strokeStyle = C_L;
      ctx.lineWidth = 1.5;
      arrow(ctx, cx, py + 40, cx - st.d1 * k, py + 40, C_L, 1.8, 7);
      S.text(`${st.d1} m`, cx - (st.d1 * k) / 2, py + 56, { px: 12, weight: 750, color: C_L });
      arrow(ctx, cx, py + 40, cx + st.d2 * k, py + 40, C_R, 1.8, 7);
      S.text(`${st.d2} m`, cx + (st.d2 * k) / 2, py + 56, { px: 12, weight: 750, color: C_R });
    }
    // Weight arrows
    arrow(ctx, lx, ly - sl - 70, lx, ly - sl - 12, C_W, 2.5, 8);
    arrow(ctx, rx, ry - sr - 70, rx, ry - sr - 12, C_W, 2.5, 8);
    S.text(`turning effect ${tL()}`, lx, ly - sl - 78, { px: 12, weight: 750, color: C_L, bg: true });
    S.text(`turning effect ${tR()}`, rx, ry - sr - 78, { px: 12, weight: 750, color: C_R, bg: true });
  }

  /* ---------- Lever ---------- */
  function drawLever(sc: { x: number; y: number; w: number; h: number }) {
    const { F, Lp, Ep } = lever();
    const { E, W } = leverNums();
    const k = (sc.w - 120) / BAR;
    const x0 = sc.x + 60, by = sc.y + 300;
    const fh = 70;
    const gy = by + fh + 6;
    groundLine(sc.x, sc.x + sc.w, gy);
    const phi = 0.16 * ease(m);
    const a = st.cls === '1' ? -phi : phi;
    const P = (s: number, off = 0) => {
      const r = (s - F) * k;
      return [x0 + F * k + r * Math.cos(a) + Math.sin(a) * off, by - r * Math.sin(a) - Math.cos(a) * off] as const;
    };
    fulcrum(x0 + F * k, by + 6, st.cls === '1' ? fh : fh);
    // Bar
    const [ax, ay] = P(0), [bx, bY] = P(BAR);
    ctx.strokeStyle = '#8d6e3f';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, bY);
    ctx.stroke();
    ctx.lineCap = 'butt';
    // Rock
    const rr = 18 + Math.sqrt(st.load) * 2.6;
    const [rx, ry] = P(Lp, rr + 6);
    ctx.fillStyle = '#868e96';
    ctx.strokeStyle = '#495057';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * Math.PI * 2, q = rr * (i % 3 ? 1 : 0.86);
      i ? ctx.lineTo(rx + Math.cos(t) * q, ry + Math.sin(t) * q * 0.85) : ctx.moveTo(rx + Math.cos(t) * q, ry + Math.sin(t) * q * 0.85);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    S.text(`${st.load} kg`, rx, ry + 5, { px: 13, weight: 800, color: '#fff' });
    // Force arrows on one scale
    const big = Math.max(E, W);
    const len = (f: number) => 30 + (130 * f) / big;
    arrow(ctx, rx, ry + rr * 0.85 + 4, rx, ry + rr * 0.85 + 4 + len(W) * 0.6, C_W, 3, 9);
    const lw = S.textWidth(`load ${N(W)}`, 12, 750);
    const flip = rx + 10 + lw > sc.x + sc.w;
    S.text(`load ${N(W)}`, flip ? rx - 10 : rx + 10, ry + rr + len(W) * 0.6 - 6, { px: 12, weight: 750, align: flip ? 'right' : 'left', color: C_W, bg: true });
    const [ex, ey] = P(Ep, 8);
    if (st.cls === '1') {
      arrow(ctx, ex, ey - len(E) - 6, ex, ey - 6, C_E, 3.5, 10);
      S.text(`push ${N(E)}`, ex, ey - len(E) - 14, { px: 13, weight: 800, color: C_E, bg: true });
    } else {
      arrow(ctx, ex, ey - 4, ex, ey - 4 - len(E), C_E, 3.5, 10);
      S.text(`lift ${N(E)}`, ex, ey - len(E) - 14, { px: 13, weight: 800, color: C_E, bg: true });
    }
    // Arm lengths under the bar (when level)
    if (m === 0) {
      const yy = by + 34;
      const arm = (from: number, to: number, color: string, lab: string, dy: number) => {
        arrow(ctx, x0 + from * k, yy + dy, x0 + to * k, yy + dy, color, 1.8, 7);
        S.text(lab, x0 + ((from + to) / 2) * k, yy + dy + 16, { px: 12, weight: 750, color, bg: true });
      };
      arm(F, Lp, C_W, `load arm ${num(Math.abs(Lp - F), 2)} m`, st.cls === '3' ? 22 : 0);
      arm(F, Ep, C_E, `effort arm ${num(Math.abs(Ep - F), 2)} m`, st.cls === '1' ? 0 : st.cls === '3' ? 0 : 22);
    }
    S.text('fulcrum', x0 + F * k, gy + 24, { px: 12, weight: 700, color: S.pal['text-muted'] });
  }

  /* ---------- Pulley ---------- */
  function drawPulley(sc: { x: number; y: number; w: number; h: number }) {
    const n = st.n;
    const W = st.crate * G;
    const liftPx = 60;
    const e = ease(m);
    const ceil = sc.y + 24, topY = sc.y + 80;
    const gy = sc.y + sc.h - 40;
    const crateS = 40 + Math.sqrt(st.crate) * 3.5;
    const crateTop = gy - crateS - e * liftPx;
    const botY = crateTop - 46;
    const sp = 30, r = sp / 2;
    const cx = sc.x + 220;
    const xs = Array.from({ length: n + 1 }, (_, j) => cx + (j - n / 2) * sp);
    // Ceiling
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.35);
    ctx.fillRect(sc.x + 40, ceil - 14, 380, 14);
    groundLine(sc.x, sc.x + sc.w, gy);
    // Top block
    const topW = [] as number[], botW = [] as number[];
    for (let j = 0; j < n; j++) ((n - 1 - j) % 2 === 0 ? topW : botW).push(j);
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, ceil);
    ctx.lineTo(cx, topY - r - 6);
    ctx.stroke();
    ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.5);
    ctx.fillRect(xs[0] - 8, topY - r - 10, xs[n] - xs[0] + 16, 8);
    // Bottom block attached to the crate
    if (botW.length) {
      ctx.fillStyle = withAlpha(S.pal['text-faint'], 0.5);
      ctx.fillRect(xs[0] - 8, botY + r + 2, xs[n - 1] - xs[0] + 16, 8);
    }
    ctx.beginPath();
    ctx.moveTo(cx - (n === 1 ? r : 0), botW.length ? botY + r + 10 : botY + r);
    ctx.lineTo(cx - (n === 1 ? r : 0), crateTop);
    ctx.stroke();
    // Wheels
    const wheel = (x: number, y: number) => {
      ctx.fillStyle = withAlpha(S.pal['surface-2'], 1);
      ctx.strokeStyle = S.pal['border-strong'];
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, r - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = S.pal['border-strong'];
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const j of topW) wheel((xs[j] + xs[j + 1]) / 2, topY);
    for (const j of botW) wheel((xs[j] + xs[j + 1]) / 2, botY);
    // Rope
    ctx.strokeStyle = '#c99a4b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let j = 0; j < n; j++) {
      ctx.moveTo(xs[j], topY);
      ctx.lineTo(xs[j], botY);
    }
    for (const j of topW) {
      ctx.moveTo(xs[j], topY);
      ctx.arc((xs[j] + xs[j + 1]) / 2, topY, r, Math.PI, 0);
    }
    for (const j of botW) {
      ctx.moveTo(xs[j], botY);
      ctx.arc((xs[j] + xs[j + 1]) / 2, botY, r, Math.PI, 0, true);
    }
    // Pull strand to the hand
    const handY0 = topY + 120, handY = handY0 + e * n * liftPx;
    ctx.moveTo(xs[n], topY);
    ctx.lineTo(xs[n], handY);
    ctx.stroke();
    // Anchor of the first strand
    const anchorTop = botW.includes(0);
    ctx.fillStyle = S.pal['sim-text'];
    ctx.beginPath();
    ctx.arc(xs[0], anchorTop ? topY : botY, 4, 0, Math.PI * 2);
    ctx.fill();
    if (anchorTop) {
      ctx.strokeStyle = '#c99a4b';
      ctx.beginPath();
      ctx.moveTo(xs[0], topY);
      ctx.lineTo(xs[0], topY - r - 2);
      ctx.stroke();
    }
    // Supporting strands count
    for (let j = 0; j < n; j++) S.text(String(j + 1), xs[j] - 9, (topY + botY) / 2, { px: 11, weight: 800, color: S.pal.warning, align: 'right', base: 'middle', bg: true });
    // Hand and rope tag
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(xs[n], handY + 10, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C_W;
    ctx.fillRect(xs[n] - 5, handY0 - 4 + e * n * liftPx - 40, 10, 8);
    const E = W / n;
    arrow(ctx, xs[n] + 26, handY - 30, xs[n] + 26, handY - 30 + 30 + (100 * E) / W, C_E, 3.5, 10);
    S.text(`pull ${N(E)}`, xs[n] + 36, handY + 8, { px: 13, weight: 800, color: C_E, align: 'left', bg: true });
    // Crate
    ctx.fillStyle = '#b07b3c';
    ctx.strokeStyle = '#7a5427';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - crateS / 2, crateTop, crateS, crateS);
    ctx.strokeRect(cx - crateS / 2, crateTop, crateS, crateS);
    S.text(`${st.crate} kg`, cx, crateTop + crateS / 2 + 5, { px: 13, weight: 800, color: '#fff' });
    arrow(ctx, cx - crateS / 2 - 18, crateTop + 10, cx - crateS / 2 - 18, crateTop + 10 + 100, C_W, 3, 9);
    S.text(`weight ${N(W)}`, cx - crateS / 2 - 26, crateTop + 70, { px: 12, weight: 750, color: C_W, align: 'right', bg: true });
    // Distances moved
    if (e > 0) {
      const mx = sc.x + sc.w - 150;
      const bar = (x: number, h: number, color: string, lab: string) => {
        ctx.fillStyle = withAlpha(color, 0.8);
        ctx.fillRect(x, gy - h, 34, h);
        S.text(lab, x + 17, gy - h - 8, { px: 12, weight: 750, color });
      };
      bar(mx, e * liftPx, C_R, `${num(e, 2)} m`);
      bar(mx + 70, e * n * liftPx, C_E, `${num(e * n, 2)} m`);
      S.text('crate', mx + 17, gy + 22, { px: 11, color: S.pal['text-muted'] });
      S.text('rope', mx + 87, gy + 22, { px: 11, color: S.pal['text-muted'] });
    }
  }

  /* ---------- Story panel ---------- */
  function story(): { title: string; lines: string[]; result: string; tone: string } {
    if (st.view === 'seesaw') {
      const tp = tip();
      const lines = [
        'Each load turns the beam. Its turning effect is its weight times its distance from the pivot.',
        tp === 'balance'
          ? 'The turning effects are equal, so the beam balances, even though the loads are different.'
          : `The ${tp} side has the bigger turning effect, so the ${tp} side goes down.`,
      ];
      if (st.guess && m >= 1) lines.push(st.guess === tp ? 'Your prediction was correct!' : 'Not this time. Compare the two turning effects.');
      else if (m === 0) lines.push('Predict which way it will go, then let it go.');
      return {
        title: 'Turning effect = weight × distance',
        lines,
        result: `${st.m1} × ${st.d1} ${tp === 'balance' ? '=' : tp === 'left' ? '>' : '<'} ${st.m2} × ${st.d2}`,
        tone: st.guess && m >= 1 ? (st.guess === tp ? '#2f9e44' : S.pal.warning) : tp === 'balance' ? '#2f9e44' : S.pal.accent,
      };
    }
    if (st.view === 'lever') {
      const { la, ea, E, W, ma } = leverNums();
      const examples = st.cls === '1' ? 'crowbar, seesaw, scissors' : st.cls === '2' ? 'wheelbarrow, nutcracker, bottle opener' : 'tweezers, fishing rod, your forearm';
      const phi = 0.16;
      const effMove = ea * Math.sin(phi) * 100, loadMove = la * Math.sin(phi) * 100;
      const lines = [
        `Class ${st.cls} lever (${examples}).`,
        ma > 1
          ? `The effort arm is ${num(ma, 2)} times longer than the load arm, so you need only ${N(E)} to lift ${N(W)}.`
          : ma < 1
            ? `The effort arm is shorter than the load arm, so you need more force (${N(E)}) than the load (${N(W)}). You gain speed and distance instead.`
            : 'Both arms are equal, so the effort equals the load.',
        m >= 1 ? `The trade: your hand moved ${num(effMove, 0)} cm while the rock moved ${num(loadMove, 0)} cm.` : 'Press Start to work the lever and compare how far each end moves.',
      ];
      return { title: 'Effort × effort arm = load × load arm', lines, result: `effort = ${N(W)} × ${num(la, 2)} ÷ ${num(ea, 2)} = ${N(E)}`, tone: C_E };
    }
    const W = st.crate * G, E = W / st.n;
    return {
      title: `${st.n} supporting rope${st.n > 1 ? 's' : ''}`,
      lines: [
        st.n === 1
          ? 'One fixed pulley only changes the direction: you pull down to lift up, but you still pull with the full weight.'
          : `${st.n} rope sections hold up the crate and share its weight, so each pulls ${N(E)}, and so does your hand.`,
        st.n === 1 ? 'Add a moving pulley to share the load between more ropes.' : `The trade: to lift the crate 1 m, every supporting rope must get 1 m shorter, so you pull ${st.n} m of rope.`,
        m >= 1 ? `Work in = ${N(E)} × ${st.n} m = work out = ${N(W)} × 1 m.` : 'Press Start to lift the crate by 1 m.',
      ],
      result: `pull = ${N(W)} ÷ ${st.n} = ${N(E)}`,
      tone: C_E,
    };
  }

  function render() {
    S.begin();
    const { P, sc, panel } = region();
    if (st.view === 'seesaw') drawSeesaw(sc);
    else if (st.view === 'lever') drawLever(sc);
    else drawPulley(sc);
    const s = story();
    let y = panel.y;
    S.pill(s.title, panel.x + panel.w / 2, y + 16, withAlpha(S.pal.accent, 0.18), S.pal.accent, P ? 18 : 15);
    y += 62;
    s.lines.forEach((l, i) => (y = S.wrap(l, panel.x, y, panel.w, 15, i === s.lines.length - 1 ? S.pal['sim-text'] : S.pal['text-muted']) + 4));
    const fs = P ? 22 : 18;
    const parts = S.splitAtEquals(s.result, panel.w, fs);
    parts.forEach((l, i) => S.text(l, panel.x + panel.w / 2, (P ? 1085 : 545) - (parts.length - 1 - i) * 28, { px: fs, weight: 800, mono: true, color: s.tone }));
    S.end();
    updateUi();
  }

  /* ---------- Notes and readouts ---------- */
  function note() {
    if (st.view === 'seesaw') return 'Change the loads and their distances from the pivot. Predict which way the seesaw will tip, or press Start to let it go.';
    if (st.view === 'lever') return 'Choose a lever class and move the slider. Watch how the effort needed changes, then press Start to see how far each end moves.';
    return 'Choose how many ropes hold up the crate, then press Start to lift it 1 m. Compare the pull with the weight, and the rope pulled with the height lifted.';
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
    if (st.view === 'seesaw') {
      const tp = tip();
      r('mc1', 'Left turning effect', `${tL()} kg·m`);
      r('mc2', 'Right turning effect', `${tR()} kg·m`);
      r('mc3', 'Result', tp === 'balance' ? 'Balanced' : `${tp === 'left' ? 'Left' : 'Right'} side down`, tp === 'balance' ? 'ok' : 'warn');
      r('mc4', 'Right load balances at', tL() / st.m2 <= 4 ? `${num(tL() / st.m2, 2)} m` : 'off the beam');
    } else if (st.view === 'lever') {
      const { E, W, ma } = leverNums();
      r('mc1', 'Load (weight of rock)', N(W));
      r('mc2', 'Effort needed', N(E), ma >= 1 ? 'ok' : 'warn');
      r('mc3', 'Feels like lifting', `${num(E / G, 1)} kg`);
      r('mc4', 'Mechanical advantage', `${num(ma, 2)}×`);
    } else {
      const W = st.crate * G;
      r('mc1', 'Weight of crate', N(W));
      r('mc2', 'Pull needed', N(W / st.n), 'ok');
      r('mc3', 'Crate raised', `${num(ease(m), 2)} m`);
      r('mc4', 'Rope pulled', `${num(ease(m) * st.n, 2)} m`);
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
    m = 0;
    st.guess = null;
    sim.pause();
    sim.requestRender();
  };
  const m1Ctl = ui.range('mc-m1', (v) => `${v} kg`, (v) => ((st.m1 = v), changed()));
  const d1Ctl = ui.range('mc-d1', (v) => `${v} m`, (v) => ((st.d1 = v), changed()));
  const m2Ctl = ui.range('mc-m2', (v) => `${v} kg`, (v) => ((st.m2 = v), changed()));
  const d2Ctl = ui.range('mc-d2', (v) => `${v} m`, (v) => ((st.d2 = v), changed()));
  const loadCtl = ui.range('mc-load', (v) => `${v} kg`, (v) => ((st.load = v), changed()));
  const posLabel = root.querySelector<HTMLElement>('label[for="ctl-mc-pos"]');
  const posCtl = ui.range('mc-pos', (v) => `${v} m from the left end`, (v) => ((st.pos = v), changed()));
  const setPosLabel = () => {
    if (posLabel) posLabel.textContent = st.cls === '1' ? 'Fulcrum position' : st.cls === '2' ? 'Rock position' : 'Where you lift';
  };
  const clsCtl = ui.choice<Cls>('mc-class', (v) => {
    st.cls = v;
    setPosLabel();
    changed();
  });
  const crateCtl = ui.range('mc-crate', (v) => `${v} kg`, (v) => ((st.crate = v), changed()));
  const nCtl = ui.choice<string>('mc-n', (v) => ((st.n = Number(v)), changed()));
  guessBtns.forEach((b) =>
    b.addEventListener('click', () => {
      st.guess = b.dataset.guess!;
      m = 0;
      sim.play();
    }),
  );
  viewSel.addEventListener('change', () => {
    st.view = viewSel.value as View;
    showView();
    changed();
  });

  function step(dt: number) {
    m = Math.min(1, m + dt / (st.view === 'pulley' ? 2.2 : 1.4));
    if (m >= 1) {
      sim.pause();
      if (st.view === 'seesaw') sim.announce(tip() === 'balance' ? 'The seesaw stays balanced.' : `The ${tip()} side goes down.`);
    }
  }
  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    onPlayChange(on) {
      if (on && m >= 1) m = 0;
    },
    reset() {
      Object.assign(st, { view: 'seesaw', m1: 30, d1: 2, m2: 20, d2: 3, cls: '1', load: 100, pos: 1, crate: 60, n: 2, guess: null });
      viewSel.value = 'seesaw';
      m1Ctl.set(30, false);
      d1Ctl.set(2, false);
      m2Ctl.set(20, false);
      d2Ctl.set(3, false);
      clsCtl.set('1', false);
      loadCtl.set(100, false);
      posCtl.set(1, false);
      crateCtl.set(60, false);
      nCtl.set('2', false);
      setPosLabel();
      m = 0;
      showView();
    },
  });
  setPosLabel();
  showView();
  sim.requestRender();
}
