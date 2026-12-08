/**
 * Solving equations on a balance scale.
 *
 * Each side of the equation ax + b = cx + d sits on one pan: a mystery bags
 * (each holding the unknown weight x) and b one-unit cubes. The beam tilts
 * by the real difference in weight, so the scale only stays level while the
 * equation is true. Students drag items on and off, or use the both-sides
 * buttons, until one bag is left alone on one side.
 *
 * Guess mode puts a trial value in every bag instead (substitution).
 */
import { clamp } from '../shared';
import { createSimController, prefersReducedMotion } from '../shared/controller';
import { controls } from '../shared/controls';
import { withAlpha } from '../shared/draw';
import { fracText, stage2d } from '../shared/stage2d';

type SideName = 'L' | 'R';
type Kind = 'x' | 'u';
interface Side {
  x: number;
  u: number;
}
interface Puzzle {
  a: number;
  b: number;
  c: number;
  d: number;
}
const PUZZLES: Record<string, Puzzle> = {
  '1': { a: 1, b: 5, c: 0, d: 9 },
  '2': { a: 3, b: 0, c: 0, d: 15 },
  '3': { a: 2, b: 3, c: 0, d: 11 },
  '4': { a: 4, b: 1, c: 2, d: 7 },
  '5': { a: 3, b: 2, c: 1, d: 12 },
  '6': { a: 5, b: 2, c: 2, d: 14 },
  '7': { a: 2, b: 9, c: 5, d: 0 },
};
const MAX_X = 6;
const MAX_U = 15;
const C_X2 = '#5f3dc4';
const C_U = '#f59f00';
const C_U2 = '#d9480f';

/** "3x + 2", "x", "0" */
export function sideText(s: Side, xName = 'x') {
  const parts: string[] = [];
  if (s.x) parts.push(`${s.x === 1 ? '' : s.x}${xName}`);
  if (s.u > 1e-9) parts.push(fracText(s.u));
  return parts.join(' + ') || '0';
}

export function initEquations(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;
  const stepsEl = root.querySelector<HTMLOListElement>('[data-steps]')!;
  const divSel = root.querySelector<HTMLSelectElement>('[data-div]')!;
  const S = stage2d(canvas, () => sim.requestRender(), (p) => (p ? [680, 1000] : [1000, 600]));
  const { ctx } = S;

  const st = {
    puzzle: '3',
    L: { x: 2, u: 3 } as Side,
    R: { x: 0, u: 11 } as Side,
    start: { a: 2, b: 3, c: 0, d: 11 } as Puzzle,
    xVal: 4,
    guessOn: false,
    guess: 2,
    custom: { a: 2, b: 3, c: 0, d: 11 } as Puzzle,
  };
  let theta = 0;
  let omega = 0;
  let solved = false;
  let reveal = 0; // 0..1 animation of the bags opening when solved
  let history: { L: Side; R: Side; label: string; fair: boolean; op?: string; n?: number }[] = [];
  let lastMsg = '';
  /** Items that float away and fade after being taken off. */
  let ghosts: { x: number; y: number; kind: Kind; age: number }[] = [];
  /** Items lit up while "divide" shows the equal groups. */
  let groups: { n: number; t: number } | null = null;
  let drag: { from: SideName | 'tray'; kind: Kind; x: number; y: number } | null = null;
  /** Where each drawn item is, for picking it up. */
  let hits: { side: SideName | 'tray'; kind: Kind; x: number; y: number; w: number; h: number }[] = [];
  let panAt: Record<SideName, { x: number; y: number; w: number }> = { L: { x: 0, y: 0, w: 0 }, R: { x: 0, y: 0, w: 0 } };

  const cp = (s: Side): Side => ({ ...s });
  const weight = (s: Side) => s.x * (st.guessOn ? st.guess : st.xVal) + s.u;
  const validPuzzle = () => st.xVal > 0 && Number.isFinite(st.xVal);

  /* ---------- Equation state ---------- */
  function load(p: Puzzle) {
    st.start = { ...p };
    st.L = { x: p.a, u: p.b };
    st.R = { x: p.c, u: p.d };
    st.xVal = p.a === p.c ? (p.b === p.d ? 3 : NaN) : (p.d - p.b) / (p.a - p.c);
    history = [{ L: cp(st.L), R: cp(st.R), label: 'Start', fair: true }];
    solved = false;
    reveal = 0;
    ghosts = [];
    groups = null;
    lastMsg = intro(p);
    renderSteps();
    sim?.requestRender();
  }
  function intro(p: Puzzle) {
    const eq = `${sideText({ x: p.a, u: p.b })} = ${sideText({ x: p.c, u: p.d })}`;
    if (p.a === p.c && p.b === p.d) return `${eq}: both sides are exactly the same, so it is true for every value of x (an identity).${p.a ? ' The bags here hold 3, but any weight would balance.' : ''}`;
    if (p.a === p.c) return `${eq}: the x terms are the same on both sides, so taking them away leaves ${fracText(p.b)} = ${fracText(p.d)}, which is false. No value of x can balance this scale: the equation has no solution.`;
    if (!(st.xVal > 0)) return `${eq} has the solution x = ${fracText(st.xVal)}, which is not a positive number. Real bags cannot weigh zero or less, so a balance cannot show this one, but algebra still solves it: try the same moves on paper.`;
    return `${eq}. Every bag holds the same unknown weight x and every cube weighs 1. The scale is level because the equation is true. Get one bag on its own on one side to find x. Drag items off the pans, or use the buttons.`;
  }
  const balanced = () => Math.abs(weight(st.L) - weight(st.R)) < 1e-9;
  function isSolved() {
    const lone = (a: Side, b: Side) => a.x === 1 && a.u < 1e-9 && b.x === 0;
    return !st.guessOn && validPuzzle() && balanced() && (lone(st.L, st.R) || lone(st.R, st.L));
  }
  /** The fewest both-sides moves that solve the starting equation (taking several of one item counts as one move). */
  function fewest(p: Puzzle) {
    const unitsWithX = p.a > p.c ? p.b : p.d;
    return (p.a && p.c ? 1 : 0) + (unitsWithX ? 1 : 0) + (Math.abs(p.a - p.c) !== 1 ? 1 : 0);
  }

  function commit(label: string, fair: boolean, msg: string, op?: string) {
    const last = history[history.length - 1];
    // Taking several of the same item from both sides, one after another, is one algebra step
    if (op && last.op === op && history.length > 1) {
      last.n = (last.n ?? 1) + 1;
      last.L = cp(st.L);
      last.R = cp(st.R);
      last.label = op === 'u-' ? `− ${last.n} on both sides` : `− ${last.n}x on both sides`;
    } else history.push({ L: cp(st.L), R: cp(st.R), label, fair, op, n: 1 });
    const was = solved;
    solved = isSolved();
    if (solved && !was) {
      const used = history.length - 1;
      const best = fewest(st.start);
      const p = st.start;
      const lhs = p.a * st.xVal + p.b;
      const sub = (a: number, b: number) => [a ? (a === 1 ? fracText(st.xVal) : `${a}(${fracText(st.xVal)})`) : '', b ? fracText(b) : ''].filter(Boolean).join(' + ') || '0';
      msg = `Solved: x = ${fracText(st.xVal)}. Check it in the original equation: ${sub(p.a, p.b)} = ${fracText(lhs)} and ${sub(p.c, p.d)} = ${fracText(p.c * st.xVal + p.d)}, so both sides match. You used ${used} step${used === 1 ? '' : 's'}${used <= best ? ', the fewest possible' : `; it can be done in ${best}`}.`;
      sim.announce(`Solved. x equals ${fracText(st.xVal)}.`);
    }
    lastMsg = msg;
    renderSteps();
    sim.requestRender();
  }
  function renderSteps() {
    stepsEl.innerHTML = '';
    history.forEach((h, i) => {
      const li = document.createElement('li');
      const rel = Math.abs(h.L.x * st.xVal + h.L.u - (h.R.x * st.xVal + h.R.u)) < 1e-9 || !validPuzzle() ? '=' : '≠';
      li.innerHTML = `<span class="eq-op">${h.label}</span><span class="eq-eq">${sideText(h.L)} ${rel} ${sideText(h.R)}</span>`;
      if (!h.fair) li.classList.add('eq-unfair');
      if (i === history.length - 1) li.classList.add('eq-now');
      stepsEl.append(li);
    });
    stepsEl.scrollTop = stepsEl.scrollHeight;
  }

  /* ---------- Moves ---------- */
  function both(kind: Kind, delta: number) {
    if (!validPuzzle()) return;
    const name = kind === 'x' ? 'x' : '1';
    const max = kind === 'x' ? MAX_X : MAX_U;
    if (delta < 0) {
      for (const sn of ['L', 'R'] as SideName[]) {
        if (st[sn][kind] < 1 - 1e-9) {
          lastMsg = `There ${kind === 'x' ? 'is no bag' : 'are not enough cubes'} on the ${sn === 'L' ? 'left' : 'right'} to take ${kind === 'x' ? 'an x' : 'a 1'} from both sides. Look for something that is on both pans.`;
          sim.requestRender();
          return;
        }
      }
    } else if (st.L[kind] + delta > max || st.R[kind] + delta > max) {
      lastMsg = 'The pans are full. Adding the same to both sides keeps the balance, but it does not help to solve the equation.';
      sim.requestRender();
      return;
    }
    for (const sn of ['L', 'R'] as SideName[]) {
      if (delta < 0) ghost(sn, kind);
      st[sn][kind] += delta;
    }
    const msg =
      delta < 0
        ? kind === 'x'
          ? 'You took one bag from each side. Both pans lost the same weight, so the scale stays level and the equation stays true.'
          : 'You took one cube from each side. Both pans lost 1, so the scale stays level.'
        : `You added ${kind === 'x' ? 'a bag' : 'a cube'} to both sides. Still level, but the equation is no simpler: adding is useful when you need to cancel a subtraction.`;
    commit(`${delta < 0 ? '−' : '+'} ${name} on both sides`, true, msg, delta < 0 ? `${kind}-` : undefined);
  }
  function divide(n: number) {
    if (!validPuzzle()) return;
    const sides = [st.L, st.R];
    if (st.L.x % n || st.R.x % n) {
      lastMsg = `The bags cannot be shared into ${n} equal groups (${st.L.x} and ${st.R.x} bags). Divide by a number that splits the bags evenly, or first get all the bags on one side.`;
      sim.requestRender();
      return;
    }
    if (sides.every((s) => !s.x && !s.u)) return;
    groups = { n, t: 0 };
    if (!sim.running || prefersReducedMotion()) finishDivide();
    else sim.requestRender();
  }
  function finishDivide() {
    if (!groups) return;
    const n = groups.n;
    groups = null;
    for (const sn of ['L', 'R'] as SideName[]) {
      st[sn].x /= n;
      st[sn].u /= n;
    }
    const frac = (st.L.u % 1) || (st.R.u % 1) ? ` The cubes did not share out evenly, so one piece is a fraction of a cube: that is fine in algebra.` : '';
    commit(`÷ ${n} on both sides`, true, `You split each side into ${n} equal groups and kept one group from each. Each pan now holds 1/${n} of its weight, so the scale stays level.${frac}`);
  }
  function oneSide(sn: SideName, kind: Kind, delta: number, moved = false) {
    st[sn][kind] = Math.max(0, st[sn][kind] + delta);
    const side = sn === 'L' ? 'left' : 'right';
    const item = kind === 'x' ? 'a bag' : 'a cube';
    const lvl = balanced();
    let msg: string;
    if (moved) msg = `Moving ${item} to the other pan changes both sides differently, so ${lvl ? 'by chance the scale is still level' : 'the scale tips'}. In algebra, a term cannot jump across the equals sign unchanged; you take it away from both sides instead.`;
    else if (lvl) msg = `Back in balance: both sides have now had the same change.`;
    else msg = `The scale tipped: you ${delta < 0 ? 'took' : 'put'} ${item} ${delta < 0 ? 'off' : 'on'} the ${side} pan only, so the two sides are no longer equal. Do the same to the ${sn === 'L' ? 'right' : 'left'} pan to level it again.`;
    commit(`${delta < 0 ? '−' : '+'} ${kind === 'x' ? 'x' : '1'} ${moved ? 'moved across' : `on ${side} only`}`, lvl, msg);
  }
  function ghost(sn: SideName, kind: Kind, i = 0) {
    const p = panAt[sn];
    ghosts.push({ x: p.x + (i - 1) * 24 + (kind === 'x' ? -40 : 40), y: p.y - 30 - (kind === 'x' ? 20 : 0), kind, age: 0 });
  }
  function undo() {
    if (history.length < 2) return;
    history.pop();
    const h = history[history.length - 1];
    st.L = cp(h.L);
    st.R = cp(h.R);
    solved = isSolved();
    reveal = solved ? 1 : 0;
    groups = null;
    lastMsg = 'Undone.';
    renderSteps();
    sim.requestRender();
  }
  function hint() {
    if (!validPuzzle()) return (lastMsg = intro(st.start)), sim.requestRender();
    if (!balanced()) return (lastMsg = 'First level the scale: make the same change to the other pan (or press Undo).'), sim.requestRender();
    if (solved) return (lastMsg = 'Already solved. Pick another equation.'), sim.requestRender();
    const L = st.L, R = st.R;
    let h: string;
    if (L.x && R.x) h = `There are bags on both sides. Take ${Math.min(L.x, R.x) === 1 ? 'a bag' : `${Math.min(L.x, R.x)} bags`} away from both sides so that all the x’s are on one pan.`;
    else {
      const xs = L.x ? L : R;
      const other = L.x ? R : L;
      if (xs.u > 1e-9 && other.u >= xs.u - 1e-9) h = `The bags share their pan with ${fracText(xs.u)} cube${xs.u === 1 ? '' : 's'}. Take ${fracText(xs.u)} away from both sides.`;
      else if (xs.u > 1e-9) h = `Get the cubes away from the bags: take the same number of cubes from both sides.`;
      else h = `${xs.x} equal bags balance ${fracText(other.u)}. Split both sides into ${xs.x} equal groups (divide by ${xs.x}).`;
    }
    lastMsg = `Hint: ${h}`;
    sim.requestRender();
  }

  /* ---------- Layout ---------- */
  function layout() {
    const P = S.portrait();
    return P
      ? { eqY: 66, trayY: 178, pivot: [340, 390] as const, half: 200, hang: 280, panW: 226, baseY: 925, trayX: 340 }
      : { eqY: 50, trayY: 112, pivot: [500, 226] as const, half: 300, hang: 246, panW: 284, baseY: 588, trayX: 880 };
  }
  /** Positions of the items on a pan, from the bottom row up (bags first). */
  function itemSpots(s: Side, panW: number) {
    const out: { kind: Kind; dx: number; dy: number; frac: number }[] = [];
    const bx = 54, ux = 34;
    const perX = Math.max(1, Math.floor((panW - 16) / bx));
    const perU = Math.max(1, Math.floor((panW - 16) / ux));
    let y = 0;
    const rowsX = Math.ceil(s.x / perX);
    for (let r = 0; r < rowsX; r++) {
      const n = Math.min(perX, s.x - r * perX);
      for (let i = 0; i < n; i++) out.push({ kind: 'x', dx: (i - (n - 1) / 2) * bx, dy: y + 29, frac: 1 });
      y += 58;
    }
    const whole = Math.floor(s.u + 1e-9);
    const part = s.u - whole;
    const total = whole + (part > 1e-6 ? 1 : 0);
    const rowsU = Math.ceil(total / perU);
    for (let r = 0; r < rowsU; r++) {
      const n = Math.min(perU, total - r * perU);
      for (let i = 0; i < n; i++) {
        const idx = r * perU + i;
        out.push({ kind: 'u', dx: (i - (n - 1) / 2) * ux, dy: y + 17, frac: idx === whole ? part : 1 });
      }
      y += 35;
    }
    return out;
  }

  /* ---------- Drawing ---------- */
  function bag(x: number, y: number, label: string, alpha = 1, glow = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(1.22, 1.22);
    if (glow) {
      ctx.shadowColor = withAlpha('#b197fc', 0.9);
      ctx.shadowBlur = 16 * glow;
    }
    const g = ctx.createLinearGradient(-18, -22, 18, 22);
    g.addColorStop(0, '#9775fa');
    g.addColorStop(1, C_X2);
    ctx.fillStyle = g;
    ctx.beginPath();
    // Sack body
    ctx.moveTo(-9, -15);
    ctx.bezierCurveTo(-22, -6, -21, 20, -12, 21);
    ctx.lineTo(12, 21);
    ctx.bezierCurveTo(21, 20, 22, -6, 9, -15);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // Gathered neck and tie
    ctx.fillStyle = C_X2;
    ctx.beginPath();
    ctx.moveTo(-9, -15);
    ctx.quadraticCurveTo(-13, -22, -6, -23);
    ctx.lineTo(6, -23);
    ctx.quadraticCurveTo(13, -22, 9, -15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-9, -15.5);
    ctx.lineTo(9, -15.5);
    ctx.stroke();
    // Shine
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-4, 4, 11, Math.PI * 1.05, Math.PI * 1.45);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = S.font(label.length > 2 ? 12 : 17, 750);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (label === 'x') ctx.font = `italic 700 ${Math.max(17, 9 / S.k)}px Georgia, 'Times New Roman', serif`;
    ctx.fillText(label, 0, 5);
    ctx.restore();
  }
  function cube(x: number, y: number, frac = 1, alpha = 1, glow = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    const w = 30 * frac;
    if (glow) {
      ctx.shadowColor = withAlpha('#ffd43b', 0.9);
      ctx.shadowBlur = 14 * glow;
    }
    const g = ctx.createLinearGradient(0, -15, 0, 15);
    g.addColorStop(0, '#ffc53d');
    g.addColorStop(1, C_U);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-15, -15, w, 30, 5);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = withAlpha(C_U2, 0.7);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-12, -12, Math.max(0, w - 6), 3.5);
    ctx.fillStyle = '#5c2c00';
    ctx.font = S.font(frac < 1 ? 10 : 15, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(frac < 1 ? fracText(frac) : '1', -15 + w / 2, 1);
    ctx.restore();
  }

  function render() {
    S.begin();
    const Lo = layout();
    const [px, py] = Lo.pivot;
    hits = [];
    const P = S.portrait();
    const ok = validPuzzle();

    // Equation banner
    const rel = !ok ? '=' : balanced() ? '=' : weight(st.L) > weight(st.R) ? '>' : '<';
    const relCol = rel === '=' ? S.pal['sim-text'] : S.pal.danger;
    const lt = sideText(st.L);
    const rt = sideText(st.R);
    const fsz = P ? 34 : 36;
    const wl = S.textWidth(lt, fsz, 700, true);
    const wr = S.textWidth(rt, fsz, 700, true);
    const gap = S.textWidth(' = ', fsz, 700, true);
    const cx = S.bw / 2;
    S.text(lt, cx - gap / 2 - wl / 2, Lo.eqY, { px: fsz, weight: 700, mono: true, base: 'middle' });
    S.text(rel, cx, Lo.eqY, { px: fsz, weight: 800, mono: true, base: 'middle', color: relCol });
    S.text(rt, cx + gap / 2 + wr / 2, Lo.eqY, { px: fsz, weight: 700, mono: true, base: 'middle' });
    const sub = st.guessOn ? `Testing x = ${fracText(st.guess)}: left = ${fracText(weight(st.L))}, right = ${fracText(weight(st.R))}` : ok ? (balanced() ? 'Level scale: the equation is true' : 'The scale is tipped: the sides are not equal') : '';
    if (sub) S.text(sub, cx, Lo.eqY + (P ? 40 : 36), { px: 14, color: balanced() || !ok ? S.pal['text-muted'] : S.pal.danger, base: 'middle' });

    // Tray to add items from
    const tx = Lo.trayX;
    const ty = Lo.trayY;
    ctx.fillStyle = withAlpha(S.pal['surface-2'], 0.9);
    ctx.strokeStyle = S.pal.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tx - 92, ty - 38, 184, 78, 12);
    ctx.fill();
    ctx.stroke();
    S.text('Drag to add', tx, ty - 46, { px: 12, color: S.pal['text-faint'] });
    bag(tx - 40, ty + 2, st.guessOn ? fracText(st.guess) : 'x');
    cube(tx + 40, ty + 2);
    hits.push({ side: 'tray', kind: 'x', x: tx - 40, y: ty + 2, w: 52, h: 58 }, { side: 'tray', kind: 'u', x: tx + 40, y: ty + 2, w: 38, h: 38 });

    // Stand
    const baseW = P ? 190 : 210;
    const g = ctx.createLinearGradient(px - 12, 0, px + 12, 0);
    g.addColorStop(0, '#868e96');
    g.addColorStop(0.5, '#ced4da');
    g.addColorStop(1, '#868e96');
    ctx.fillStyle = g;
    ctx.fillRect(px - 9, py, 18, Lo.baseY - py - 18);
    ctx.fillStyle = '#495057';
    ctx.beginPath();
    ctx.moveTo(px - baseW / 2, Lo.baseY);
    ctx.lineTo(px - baseW / 2 + 26, Lo.baseY - 22);
    ctx.lineTo(px + baseW / 2 - 26, Lo.baseY - 22);
    ctx.lineTo(px + baseW / 2, Lo.baseY);
    ctx.closePath();
    ctx.fill();
    // Dial behind the pointer: level is the green mark
    const dialR = 96;
    ctx.strokeStyle = S.pal['border-strong'];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, dialR, Math.PI / 2 - 0.34, Math.PI / 2 + 0.34);
    ctx.stroke();
    for (const t of [-0.22, -0.11, 0.11, 0.22]) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(Math.PI / 2 + t) * (dialR - 6), py + Math.sin(Math.PI / 2 + t) * (dialR - 6));
      ctx.lineTo(px + Math.cos(Math.PI / 2 + t) * (dialR + 6), py + Math.sin(Math.PI / 2 + t) * (dialR + 6));
      ctx.stroke();
    }
    ctx.strokeStyle = S.pal.success;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(px, py + dialR - 9);
    ctx.lineTo(px, py + dialR + 9);
    ctx.stroke();
    // Beam
    const cos = Math.cos(theta), sin = Math.sin(theta);
    const end = (sgn: number) => [px + sgn * Lo.half * cos, py + sgn * Lo.half * sin] as const;
    const [lx, ly] = end(-1);
    const [rx, ry] = end(1);
    // Pointer fixed to the beam, so it swings with it
    ctx.strokeStyle = Math.abs(theta) < 0.01 ? S.pal.success : S.pal.danger;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(Math.PI / 2 + theta) * (dialR + 4), py + Math.sin(Math.PI / 2 + theta) * (dialR + 4));
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(theta);
    const bg = ctx.createLinearGradient(0, -8, 0, 8);
    bg.addColorStop(0, '#adb5bd');
    bg.addColorStop(1, '#495057');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-Lo.half - 10, -7, Lo.half * 2 + 20, 14, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#343a40';
    ctx.beginPath();
    ctx.moveTo(px, py - 4);
    ctx.lineTo(px - 18, py + 24);
    ctx.lineTo(px + 18, py + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f1f3f5';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();

    // Pans with their strings and items
    const pans: [SideName, number, number][] = [
      ['L', lx, ly],
      ['R', rx, ry],
    ];
    for (const [sn, ex, ey] of pans) {
      const panY = ey + Lo.hang;
      const w = Lo.panW;
      panAt[sn] = { x: ex, y: panY, w };
      ctx.strokeStyle = S.pal['text-faint'];
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - w / 2 + 6, panY - 2);
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + w / 2 - 6, panY - 2);
      ctx.stroke();
      ctx.fillStyle = '#495057';
      ctx.beginPath();
      ctx.arc(ex, ey, 5, 0, Math.PI * 2);
      ctx.fill();
      // Dish
      const dg = ctx.createLinearGradient(0, panY - 4, 0, panY + 16);
      dg.addColorStop(0, '#dee2e6');
      dg.addColorStop(1, '#868e96');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(ex - w / 2, panY - 2);
      ctx.lineTo(ex + w / 2, panY - 2);
      ctx.quadraticCurveTo(ex + w / 2 - 6, panY + 16, ex + w / 2 - 30, panY + 16);
      ctx.lineTo(ex - w / 2 + 30, panY + 16);
      ctx.quadraticCurveTo(ex - w / 2 + 6, panY + 16, ex - w / 2, panY - 2);
      ctx.fill();
      // Side label
      S.text(sn === 'L' ? 'Left side' : 'Right side', ex, panY + 38, { px: 13, color: S.pal['text-faint'] });
      // Items
      const side = st[sn];
      const spots = itemSpots(side, w);
      let gi = 0;
      const nx = side.x, nu = Math.ceil(side.u - 1e-9);
      for (const sp of spots) {
        const ix = ex + sp.dx;
        const iy = panY - 2 - sp.dy;
        const draggingThis = drag && drag.from === sn && drag.kind === sp.kind && sp === spots.filter((q) => q.kind === sp.kind).at(-1);
        if (draggingThis) continue;
        let glow = 0;
        let alpha = 1;
        if (groups) {
          // Show n equal groups: keep group 0 bright, fade the rest as t grows
          const idx = sp.kind === 'x' ? gi : gi - nx;
          const count = sp.kind === 'x' ? nx : nu;
          const grp = Math.floor((idx * groups.n) / Math.max(1, count));
          glow = grp === 0 ? Math.min(1, groups.t * 2) : 0;
          alpha = grp === 0 ? 1 : 1 - clamp((groups.t - 0.8) / 0.6, 0, 0.85);
        }
        gi++;
        if (solved && sp.kind === 'x') glow = reveal;
        if (sp.kind === 'x') bag(ix, iy, st.guessOn ? fracText(st.guess) : solved && reveal > 0.5 ? fracText(st.xVal) : 'x', alpha, glow);
        else cube(ix, iy, sp.frac, alpha, glow);
        hits.push({ side: sn, kind: sp.kind, x: ix, y: iy, w: sp.kind === 'x' ? 50 : 32, h: sp.kind === 'x' ? 56 : 32 });
      }
      if (groups) S.text(`${groups.n} equal groups: keep one`, ex, panY + 62, { px: 13, color: '#b197fc' });
    }

    // Items floating away
    for (const gh of ghosts) {
      const a = 1 - gh.age / 0.7;
      if (gh.kind === 'x') bag(gh.x, gh.y - gh.age * 90, 'x', a);
      else cube(gh.x, gh.y - gh.age * 90, 1, a);
    }

    // Item being dragged
    if (drag) {
      if (drag.kind === 'x') bag(drag.x, drag.y, st.guessOn ? fracText(st.guess) : 'x', 0.92);
      else cube(drag.x, drag.y, 1, 0.92);
    }

    if (!ok) {
      const msg = st.start.a === st.start.c ? (st.start.b === st.start.d ? 'True for every x' : 'No solution: never balances') : 'No positive solution';
      S.pill(msg, cx, P ? 290 : 152, withAlpha(S.pal.danger, 0.15), S.pal.danger, 15);
    } else if (solved) {
      S.pill(`x = ${fracText(st.xVal)}`, cx, P ? 290 : 152, withAlpha(S.pal.success, 0.18), S.pal.success, 20);
    }
    S.end();
    updateUi();
  }

  /* ---------- Animation ---------- */
  function targetTilt() {
    if (!validPuzzle() && !st.guessOn) {
      const p = st.start;
      if (p.a === p.c && p.b !== p.d) return 0.2 * Math.sign(p.d - p.b);
      return 0;
    }
    const diff = weight(st.R) - weight(st.L);
    return 0.22 * Math.tanh(diff / 3);
  }
  function step(dt: number) {
    const t = targetTilt();
    if (prefersReducedMotion()) {
      theta = t;
      omega = 0;
    } else {
      // Damped spring, so the beam settles with a gentle wobble
      const k = 38, c = 7.5;
      omega += (-(theta - t) * k - omega * c) * dt;
      theta += omega * dt;
    }
    ghosts.forEach((g) => (g.age += dt));
    ghosts = ghosts.filter((g) => g.age < 0.7);
    if (groups) {
      groups.t += dt;
      if (groups.t > 1.6) finishDivide();
    }
    if (solved && reveal < 1) reveal = Math.min(1, reveal + dt * 1.5);
  }

  /* ---------- Pointer ---------- */
  function hitAt(bx: number, by: number) {
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (Math.abs(bx - h.x) <= h.w / 2 + 4 && Math.abs(by - h.y) <= h.h / 2 + 4) return h;
    }
    return null;
  }
  function dropSide(bx: number, by: number): SideName | null {
    for (const sn of ['L', 'R'] as SideName[]) {
      const p = panAt[sn];
      if (Math.abs(bx - p.x) <= p.w / 2 + 24 && by <= p.y + 40 && by >= p.y - 200) return sn;
    }
    return null;
  }
  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    return S.toBox(e.clientX - r.left, e.clientY - r.top);
  };
  canvas.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      const [bx, by] = local(e.touches[0]);
      if (hitAt(bx, by)) e.preventDefault();
    },
    { passive: false },
  );
  canvas.addEventListener('pointerdown', (e) => {
    const [bx, by] = local(e);
    const h = hitAt(bx, by);
    if (!h || !validPuzzle() || groups) return;
    drag = { from: h.side, kind: h.kind, x: bx, y: by };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    sim.requestRender();
  });
  canvas.addEventListener('pointermove', (e) => {
    const [bx, by] = local(e);
    if (drag) {
      drag.x = bx;
      drag.y = by;
      sim.requestRender();
    } else if (e.pointerType === 'mouse') canvas.style.cursor = hitAt(bx, by) ? 'grab' : '';
  });
  const finish = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    canvas.style.cursor = '';
    const to = dropSide(d.x, d.y);
    const max = d.kind === 'x' ? MAX_X : MAX_U;
    if (d.from === 'tray') {
      if (to) {
        if (st[to][d.kind] + 1 > max) lastMsg = 'That pan is full.';
        else return oneSide(to, d.kind, +1);
      }
    } else if (to !== d.from) {
      if (to) {
        st[d.from][d.kind] = Math.max(0, st[d.from][d.kind] - 1);
        if (st[to][d.kind] + 1 <= max) st[to][d.kind] += 1;
        return oneSide(d.from, d.kind, 0, true);
      }
      // A part cube is taken off whole
      const take = d.kind === 'u' && st[d.from].u % 1 > 1e-9 && st[d.from].u < 1 ? st[d.from].u : 1;
      return oneSide(d.from, d.kind, -take);
    }
    sim.requestRender();
  };
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', finish);

  /* ---------- Controls ---------- */
  const ui = controls(root);
  const puzzleSel = root.querySelector<HTMLSelectElement>('[data-puzzle]')!;
  const customBox = root.querySelector<HTMLElement>('[data-custom]')!;
  const sliders = (['a', 'b', 'c', 'd'] as const).map((k) =>
    ui.range(`eq-${k}`, (v) => String(v), (v) => {
      st.custom[k] = v;
      if (st.puzzle === 'custom') load(st.custom);
    }),
  );
  puzzleSel.addEventListener('change', () => {
    st.puzzle = puzzleSel.value;
    customBox.hidden = st.puzzle !== 'custom';
    load(st.puzzle === 'custom' ? st.custom : PUZZLES[st.puzzle]);
  });
  const guessTgl = ui.toggle('eq-guess', (v) => {
    st.guessOn = v;
    guessBox.hidden = !v;
    solved = isSolved();
    lastMsg = v ? 'Guess mode: every bag now holds your test value. If the scale is level, your guess solves the equation. If not, which way does it tip, and should the guess be bigger or smaller?' : '';
    renderSteps();
    sim.requestRender();
  });
  const guessBox = root.querySelector<HTMLElement>('[data-guess-box]')!;
  const guessCtl = ui.range('eq-try', (v) => fracText(v), (v) => {
    st.guess = v;
    if (st.guessOn) {
      const l = weight(st.L), r = weight(st.R);
      lastMsg = Math.abs(l - r) < 1e-9 ? `x = ${fracText(v)} works: both sides weigh ${fracText(l)}.` : `x = ${fracText(v)}: left ${fracText(l)}, right ${fracText(r)}. The ${l > r ? 'left' : 'right'} side is heavier.`;
    }
    sim.requestRender();
  });
  const on = (sel: string, f: () => void) => root.querySelector(sel)?.addEventListener('click', f);
  on('[data-act="u-"]', () => both('u', -1));
  on('[data-act="x-"]', () => both('x', -1));
  on('[data-act="u+"]', () => both('u', +1));
  on('[data-act="div"]', () => divide(Number(divSel.value)));
  on('[data-act="undo"]', undo);
  on('[data-act="hint"]', hint);

  function updateUi() {
    if (noteEl.textContent !== lastMsg) noteEl.textContent = lastMsg;
    const ok = validPuzzle();
    ui.readout('eq-now', `${sideText(st.L)} ${ok && !balanced() ? '≠' : '='} ${sideText(st.R)}`);
    ui.readout('eq-bal', !ok ? 'Cannot balance' : balanced() ? 'Level (equal)' : weight(st.L) > weight(st.R) ? 'Left is heavier' : 'Right is heavier', !ok ? 'bad' : balanced() ? 'ok' : 'bad');
    ui.readout('eq-steps', String(history.length - 1));
    ui.readout('eq-x', st.guessOn ? `testing ${fracText(st.guess)}` : solved ? fracText(st.xVal) : st.start.a === st.start.c && st.start.b === st.start.d ? 'any value' : ok ? '? (find it)' : '—', solved ? 'ok' : null);
    ui.readout('eq-start', `${sideText({ x: st.start.a, u: st.start.b })} = ${sideText({ x: st.start.c, u: st.start.d })}`);
    canvas.setAttribute('aria-label', `Balance scale. Left pan: ${st.L.x} bags and ${fracText(st.L.u)} cubes. Right pan: ${st.R.x} bags and ${fracText(st.R.u)} cubes. ${ok ? (balanced() ? 'Level.' : 'Tipped.') : ''}`);
  }

  const sim = createSimController(root, {
    step,
    render,
    autoplay: true,
    reset() {
      st.guessOn = false;
      guessTgl.set(false, false);
      guessBox.hidden = true;
      guessCtl.set(2, false);
      st.guess = 2;
      st.puzzle = '3';
      puzzleSel.value = '3';
      customBox.hidden = true;
      st.custom = { a: 2, b: 3, c: 0, d: 11 };
      sliders.forEach((s, i) => s.set([2, 3, 0, 11][i], false));
      load(PUZZLES['3']);
      theta = 0;
      omega = 0;
    },
  });
  // Keep the beam animating even for visitors who prefer less motion (it then snaps)
  load(PUZZLES['3']);
  sim.play();
}
