/**
 * Reaction rates with collision theory.
 * Acid particles move with random velocities whose spread grows with √T. Each
 * also has a hidden third velocity component, so their kinetic energies follow
 * the real 3D Maxwell–Boltzmann distribution (drawn in the inset graph). A
 * collision with an exposed solid atom succeeds only if the particle's kinetic
 * energy exceeds the activation energy Eₐ. The fraction of energetic particles,
 *     P(E > Eₐ) = 2√(x/π)·e⁻ˣ + erfc(√x),  x = Eₐ/kT,
 * rises steeply with temperature; a catalyst lowers Eₐ.
 */
import { fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { font, pill } from '../shared/draw';
import { LineGraph, runComparer, type Point } from '../shared/graph';

const COLORS = ['sim-bg', 'sim-text', 'text-faint', 'bg-elev', 'border-strong', 'sim-water', 'success', 'warning'] as const;
const SIGMA0 = 95; // px/s speed spread at 300 K
const EA = 3.1; // activation energy in units of kT at 300 K (about 10% of particles energetic at 300 K)
const EA_CAT = 1.55;
const E_MAX = 9; // energy axis of the inset graph, in kT at 300 K

/** Complementary error function (Abramowitz & Stegun 7.1.26, error < 1.5 × 10⁻⁷). */
function erfc(x: number) {
  const t = 1 / (1 + 0.3275911 * x);
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return y * Math.exp(-x * x);
}
/** Fraction of molecules with kinetic energy above Eₐ in 3D (x = Eₐ / kT). */
const fracAbove = (x: number) => 2 * Math.sqrt(x / Math.PI) * Math.exp(-x) + erfc(Math.sqrt(x));
/** Maxwell–Boltzmann energy distribution f(E), E in units of kT₃₀₀, at temperature T. */
const mb = (E: number, T: number) => {
  const kT = T / 300;
  return (2 / Math.sqrt(Math.PI)) * Math.sqrt(E) * kT ** -1.5 * Math.exp(-E / kT);
};
const SOLID_ATOMS = 64;
const DEF = { T: 300, n: 70, pieces: 1, cat: false };

interface A {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vz: number; // hidden third component (the beaker is really 3D)
  done: boolean;
  flash: number;
}
interface BAtom {
  x: number;
  y: number;
  piece: number;
  i: number;
  j: number;
  side: number;
  size: number;
  gone: boolean;
  exposed: boolean;
}

const gauss = () => {
  const u = 1 - Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
};

export function initRates(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  let pal = readPalette(COLORS);
  window.addEventListener('themechange', () => (pal = readPalette(COLORS)));

  const p = { ...DEF };
  let acids: A[] = [];
  let solid: BAtom[] = [];
  let products = 0;
  let t = 0;
  let pts: Point[] = [{ x: 0, y: 0 }];
  let collWin: number[] = [];
  let succWin: number[] = [];

  const sigma = () => SIGMA0 * Math.sqrt(p.T / 300);
  const box = () => ({ x0: 20, y0: 20, x1: size.w - 20, y1: size.h - 20 });

  /** Kinetic energy per unit mass, and Eₐ in the same units (kT at 300 K = σ₀²). */
  const energy = (a: A) => (a.vx * a.vx + a.vy * a.vy + a.vz * a.vz) / 2;
  const eaEnergy = () => (p.cat ? EA_CAT : EA) * SIGMA0 * SIGMA0;

  function newVelocity() {
    const s = sigma();
    return { vx: gauss() * s, vy: gauss() * s, vz: gauss() * s };
  }

  function buildSolid() {
    solid = [];
    const { x0, y0, x1, y1 } = box();
    const g = Math.round(Math.sqrt(p.pieces)); // pieces arranged in a g × g grid
    const side = 8 / g; // atoms along each edge of a piece
    const gap = Math.max(9, Math.min(14, (Math.min(x1 - x0, y1 - y0) - 60) / 12));
    const spacing = gap * 2.2;
    const total = g * side * gap + (g - 1) * spacing;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2 + 14;
    let k = 0;
    for (let gx = 0; gx < g; gx++)
      for (let gy = 0; gy < g; gy++, k++) {
        const px = cx - total / 2 + gx * (side * gap + spacing);
        const py = cy - total / 2 + gy * (side * gap + spacing);
        for (let i = 0; i < side; i++)
          for (let j = 0; j < side; j++)
            solid.push({ x: px + (i + 0.5) * gap, y: py + (j + 0.5) * gap, piece: k, i, j, side, gone: false, exposed: false, size: gap - 2 });
      }
    updateExposed();
  }
  /** An atom is on the surface if any of its four neighbours within its piece is missing. */
  function updateExposed() {
    const alive = new Set(solid.filter((b) => !b.gone).map((b) => `${b.piece},${b.i},${b.j}`));
    const here = (b: BAtom, di: number, dj: number) => {
      const i = b.i + di;
      const j = b.j + dj;
      if (i < 0 || j < 0 || i >= b.side || j >= b.side) return false;
      return alive.has(`${b.piece},${i},${j}`);
    };
    for (const b of solid) b.exposed = !b.gone && !(here(b, 1, 0) && here(b, -1, 0) && here(b, 0, 1) && here(b, 0, -1));
  }

  function restart() {
    const { x0, y0, x1, y1 } = box();
    acids = Array.from({ length: p.n }, () => ({ x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0) * 0.22, ...newVelocity(), done: false, flash: 0 }));
    buildSolid();
    products = 0;
    t = 0;
    pts = [{ x: 0, y: 0 }];
    collWin = [];
    succWin = [];
    sim?.requestRender();
  }

  /* ---------- Simulation ---------- */
  function step(dt: number) {
    const { x0, y0, x1, y1 } = box();
    const ea = eaEnergy();
    let changed = false;
    t += dt;
    for (const a of acids) {
      a.flash = Math.max(0, a.flash - dt * 2);
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (a.x < x0 || a.x > x1) (a.vx *= -1), (a.x = Math.max(x0, Math.min(x1, a.x)));
      if (a.y < y0 || a.y > y1) (a.vy *= -1), (a.y = Math.max(y0, Math.min(y1, a.y)));
      if (a.done) continue;
      // Occasionally re-randomize speed (collisions with water keep the distribution thermal)
      if (Math.random() < dt * 0.8) Object.assign(a, newVelocity());
      for (const b of solid) {
        if (b.gone || !b.exposed) continue;
        const reach = b.size / 2 + 4;
        if (Math.abs(a.x - b.x) < reach && Math.abs(a.y - b.y) < reach) {
          collWin.push(t);
          if (energy(a) > ea) {
            b.gone = true;
            a.done = true;
            a.flash = 1;
            products++;
            succWin.push(t);
            changed = true;
          } else {
            // Bounce away from the atom's centre
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (Math.abs(dx) > Math.abs(dy)) a.vx = Math.sign(dx || 1) * Math.abs(a.vx);
            else a.vy = Math.sign(dy || 1) * Math.abs(a.vy);
          }
          break;
        }
      }
    }
    if (changed) updateExposed();
    collWin = collWin.filter((x) => x > t - 2);
    succWin = succWin.filter((x) => x > t - 2);
    const last = pts[pts.length - 1];
    if (t - last.x >= 0.25) pts.push({ x: t, y: products });
    if (products >= SOLID_ATOMS || acids.every((a) => a.done)) {
      pts.push({ x: t, y: products });
      sim.pause();
      sim.announce('The reaction has finished.');
    }
  }

  /* ---------- Graph ---------- */
  const graph = new LineGraph(root.querySelector<HTMLCanvasElement>('[data-graph="rr-graph"]')!, {
    x: { min: 0, span: 30, step: 10, format: (v) => `${v}s` },
    y: { min: 0, max: SOLID_ATOMS, step: 16, format: (v) => `${v}` },
  });
  const label = () => `${p.T} K, ${p.n} acid, ${p.pieces === 1 ? 'lump' : p.pieces === 4 ? 'chunks' : 'powder'}${p.cat ? ', catalyst' : ''}`;
  const comparer = runComparer(root.querySelector<HTMLElement>('[data-graph-panel="rr-graph"]')!, graph, { currentId: 'cur', label, onSave: restart });

  /* ---------- Inset: Maxwell–Boltzmann energy distribution ---------- */
  function drawEnergyGraph(right: number, top: number) {
    const gw = Math.min(250, size.w * 0.4);
    const gh = Math.min(130, size.h * 0.3);
    const gx = right - gw - 4;
    const gy = top + 36; // below the status badge
    const px0 = gx + 10;
    const px1 = gx + gw - 10;
    const py0 = gy + gh - 18; // baseline
    const py1 = gy + 22;
    ctx.fillStyle = pal['bg-elev'];
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 10);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal['border-strong'];
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = pal['sim-text'];
    ctx.font = font(11, 650);
    ctx.textAlign = 'left';
    ctx.fillText('Energy of particles', gx + 10, gy + 15);
    const peak = mb(0.5 * (250 / 300), 250) * 1.05; // tallest curve on the slider (coldest)
    const X = (E: number) => px0 + (E / E_MAX) * (px1 - px0);
    const Y = (f: number) => py0 - (f / peak) * (py0 - py1);
    const curve = (T: number) => {
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const E = (i / 90) * E_MAX;
        if (i) ctx.lineTo(X(E), Y(mb(E, T)));
        else ctx.moveTo(X(E), Y(mb(E, T)));
      }
    };
    // Shade the energetic tail beyond Eₐ
    const ea = p.cat ? EA_CAT : EA;
    ctx.beginPath();
    ctx.moveTo(X(ea), py0);
    for (let i = 0; i <= 60; i++) {
      const E = ea + (i / 60) * (E_MAX - ea);
      ctx.lineTo(X(E), Y(mb(E, p.T)));
    }
    ctx.lineTo(X(E_MAX), py0);
    ctx.closePath();
    ctx.fillStyle = pal.warning;
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (p.T !== 300) {
      curve(300);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal['text-faint'];
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    curve(p.T);
    ctx.strokeStyle = pal['sim-water'];
    ctx.lineWidth = 2;
    ctx.stroke();
    // Axes
    ctx.strokeStyle = pal['text-faint'];
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px0, py1 - 4);
    ctx.lineTo(px0, py0);
    ctx.lineTo(px1, py0);
    ctx.stroke();
    // Activation energy lines
    const eaLine = (E: number, text: string, strong: boolean) => {
      ctx.strokeStyle = strong ? pal['sim-text'] : pal['text-faint'];
      ctx.setLineDash(strong ? [] : [3, 3]);
      ctx.beginPath();
      ctx.moveTo(X(E), py1 - 4);
      ctx.lineTo(X(E), py0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = strong ? pal['sim-text'] : pal['text-faint'];
      ctx.font = font(10, 650);
      ctx.textAlign = 'left';
      ctx.fillText(text, X(E) + 3, strong ? py1 + 6 : py1 + 30);
    };
    eaLine(EA, 'Eₐ', !p.cat);
    if (p.cat) eaLine(EA_CAT, 'Eₐ with catalyst', true);
    ctx.fillStyle = pal['text-faint'];
    ctx.font = font(9.5, 500);
    ctx.textAlign = 'right';
    ctx.fillText('kinetic energy →', px1, py0 + 12);
    ctx.textAlign = 'left';
    ctx.fillText(p.T !== 300 ? 'dashed: 300 K' : 'number of particles ↑', px0 + 2, py0 + 12);
  }

  /* ---------- Drawing ---------- */
  function render() {
    const { w, h } = size;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal['sim-bg'];
    ctx.fillRect(0, 0, w, h);
    const { x0, y0, x1, y1 } = box();
    // Beaker
    ctx.strokeStyle = pal['sim-text'];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 - 6, y0 - 6);
    ctx.lineTo(x0 - 6, y1 + 6);
    ctx.lineTo(x1 + 6, y1 + 6);
    ctx.lineTo(x1 + 6, y0 - 6);
    ctx.stroke();
    // Solid
    for (const b of solid) {
      if (b.gone) continue;
      ctx.fillStyle = b.exposed ? pal['border-strong'] : pal['text-faint'];
      ctx.fillRect(b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
    }
    // Particles
    for (const a of acids) {
      if (a.flash > 0) {
        ctx.fillStyle = pal.warning;
        ctx.globalAlpha = a.flash * 0.6;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 6 + a.flash * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = a.done ? pal.success : pal['sim-water'];
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.done ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Energy hint: fraction of particles above Ea
    const frac = fracAbove(((p.cat ? EA_CAT : EA) * 300) / p.T);
    pill(ctx, `${p.T} K · ${(frac * 100).toFixed(0)}% of particles have enough energy`, x0 + 6, y0 + 12, { bg: pal['bg-elev'], fg: pal['sim-text'] }, size, 'left');
    drawEnergyGraph(x1, y0);

    const rate = succWin.length / 2;
    const coll = collWin.length / 2;
    const exposed = solid.filter((b) => !b.gone && b.exposed).length;
    ui.readout('rate', `${rate.toFixed(1)} per second`);
    ui.readout('prod', `${products} of ${SOLID_ATOMS}`);
    ui.readout('coll', coll.toFixed(1));
    ui.readout('succ', coll > 0 ? `${Math.round((rate / coll) * 100)}%` : '—');
    ui.readout('exposed', String(exposed));
    sim.setTime(t);
    sim.setBadge(products >= SOLID_ATOMS ? 'Reaction complete' : `${products} reacted`);
    canvas.setAttribute('aria-label', `Reaction at ${p.T} kelvin with ${p.n} acid particles and the solid as ${p.pieces === 1 ? 'one lump' : p.pieces === 4 ? 'chunks' : 'powder'}${p.cat ? ' with a catalyst' : ''}. ${products} of ${SOLID_ATOMS} solid atoms have reacted.`);

    graph.set('cur', { label: 'Current run', color: 'success', points: pts });
    graph.draw();
    graph.renderLegend(root.querySelector('[data-legend="rr-graph"]'));
  }

  /* ---------- Controls ---------- */
  const ui = controls(root);
  const tCtl = ui.range('rr-temp', (v) => `${v} K`, (v) => {
    p.T = v;
    for (const a of acids) Object.assign(a, newVelocity());
    sim.requestRender();
  });
  const nCtl = ui.range('rr-conc', (v) => `${v} particles`, (v) => ((p.n = v), restart()));
  const sizeCtl = ui.choice<string>('rr-size', (v) => ((p.pieces = Number(v)), restart()));
  const catCtl = ui.toggle('rr-cat', (v) => ((p.cat = v), sim.requestRender()));

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const a = acids.find((q) => Math.hypot(q.x - x, q.y - y) < 9);
    if (a) {
      const ke = energy(a);
      const ea = eaEnergy();
      sim.showTooltip(x, y, a.done ? 'Product particle' : 'Acid particle', a.done ? 'This particle has reacted with an atom of the solid.' : `Its energy is ${Math.round((ke / ea) * 100)}% of the activation energy — ${ke > ea ? 'enough' : 'not enough'} to react if it hits the solid’s surface.`);
    } else if (solid.some((b) => !b.gone && Math.abs(b.x - x) < b.size && Math.abs(b.y - y) < b.size)) {
      sim.showTooltip(x, y, 'Solid reactant', 'Only atoms on the surface can be reached by acid particles. Breaking the solid into smaller pieces exposes more surface.');
    }
  });

  const sim = createSimController(root, {
    step,
    render,
    autoplay: false,
    reset() {
      tCtl.set(DEF.T, false);
      nCtl.set(DEF.n, false);
      sizeCtl.set('1', false);
      catCtl.set(false, false);
      Object.assign(p, DEF);
      restart();
    },
  });
  restart();
  comparer.refresh();
}
