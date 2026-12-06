/**
 * DNA replication at a single replication fork.
 *
 * The parent molecule has N base pairs. The fork (helicase) moves left to
 * right, unzipping the helix. The top template runs 5′→3′ left to right, so
 * its new partner must be built right-to-left (away from the fork): this is
 * the lagging strand, made as Okazaki fragments of FRAG bases. The bottom
 * template runs 3′→5′, so its new strand is built continuously toward the
 * fork: the leading strand.
 *
 * Each lagging fragment goes through: wait for the fork → primase lays an RNA
 * primer → DNA polymerase III extends it away from the fork → DNA polymerase I
 * replaces the previous fragment's primer with DNA → DNA ligase seals the nick.
 * Topoisomerase works ahead of the fork, single-strand binding proteins coat
 * the exposed template, and a sliding clamp holds each polymerase on. The enzyme
 * names are the bacterial (E. coli) ones; the info boxes give the human ones.
 *
 * A second view shows the Meselson–Stahl experiment (1958): the density bands
 * that semi-conservative, conservative and dispersive copying would give after
 * each generation in ¹⁴N, compared with what was observed.
 */
import { clamp, fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { font } from '../shared/draw';

const COLORS = ['sim-bg', 'sim-text', 'text-faint', 'bg-elev', 'accent'] as const;
const N = 40;
const FRAG = 8;
const PRIMER = 3;
const FORK_RATE = 1.6; // bases per second at speed 1

const OLD = '#3b7dd8';
const NEW = '#f08a4b';
const RNA = '#d64fb0';
const BASE_COLOUR: Record<string, string> = { A: '#5bbf72', T: '#e0605a', U: '#e0605a', G: '#f2c14e', C: '#7a8cf0' };
const PAIR: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
const BASE_NAME: Record<string, string> = { A: 'adenine', T: 'thymine', U: 'uracil', G: 'guanine', C: 'cytosine' };

type Fill = 0 | 1 | 2; // none, RNA primer, DNA
type Phase = 'waiting' | 'priming' | 'extending' | 'replacing' | 'ligating' | 'done';
interface Fragment {
  start: number;
  end: number;
  phase: Phase;
  t: number;
  pos: number;
}
interface Enzyme {
  id: keyof typeof ENZYMES;
  x: number;
  y: number;
  r: number;
}

const ENZYMES = {
  topo: {
    name: 'Topoisomerase',
    about: 'Works ahead of the fork. Unwinding the helix twists the DNA ahead more tightly (supercoiling). Topoisomerase cuts the DNA, lets it untwist and rejoins it, so the fork can keep moving. In bacteria it is called DNA gyrase.',
    colour: '#6c8ebf',
  },
  helicase: { name: 'Helicase', about: 'Unzips the double helix by breaking the hydrogen bonds between base pairs, opening the replication fork.', colour: '#8e6bd8' },
  ssb: {
    name: 'Single-strand binding proteins',
    about: 'Coat the separated template strands, so they do not pair up again or fold back on themselves before they are copied.',
    colour: '#7aa36b',
  },
  primase: { name: 'Primase', about: 'Lays a short RNA primer. DNA polymerase cannot start a strand from nothing, so it needs this starting point.', colour: '#d64fb0' },
  polLead: {
    name: 'DNA polymerase III (leading strand)',
    about: 'Adds nucleotides continuously in the 5′→3′ direction, following the fork. It also proofreads, removing most wrongly paired bases. This is the bacterial enzyme; in human cells, DNA polymerase ε copies the leading strand.',
    colour: '#2a9d8f',
  },
  polLag: {
    name: 'DNA polymerase III (lagging strand)',
    about: 'Can only build 5′→3′, so on this strand it works away from the fork, one Okazaki fragment at a time. This is the bacterial enzyme; in human cells, DNA polymerase δ copies the lagging strand.',
    colour: '#2a9d8f',
  },
  clamp: {
    name: 'Sliding clamp',
    about: 'A ring of protein around the DNA that holds DNA polymerase on, so it can add thousands of bases without falling off. It is called the β clamp in bacteria and PCNA in human cells.',
    colour: '#5b6b7a',
  },
  pol1: {
    name: 'DNA polymerase I',
    about: 'Removes an RNA primer and replaces it with DNA. This is the bacterial enzyme; in human cells, other enzymes (RNase H and FEN1) remove primers and DNA polymerase δ fills the gap.',
    colour: '#c9a227',
  },
  ligase: { name: 'DNA ligase', about: 'Seals the nick between neighbouring fragments, joining the sugar-phosphate backbone.', colour: '#e76f51' },
} as const;

/* ---------- Meselson–Stahl ---------- */
type Model = 'semi' | 'conservative' | 'dispersive';
const HEAVY = '#2f4f8f';
const LIGHT = '#f08a4b';
/** Buoyant densities in caesium chloride, g/mL. */
const DENSITY = { light: 1.71, hybrid: 1.717, heavy: 1.724 };
/** Bands for a model after g generations in ¹⁴N: [density, share of the DNA]. */
function bands(model: Model, g: number): [number, number][] {
  if (g === 0) return [[DENSITY.heavy, 1]];
  const old = 1 / 2 ** g;
  if (model === 'semi') return [[DENSITY.hybrid, 2 * old], [DENSITY.light, 1 - 2 * old]].filter(([, f]) => f > 0) as [number, number][];
  if (model === 'conservative') return [[DENSITY.heavy, old], [DENSITY.light, 1 - old]];
  return [[DENSITY.light + (DENSITY.heavy - DENSITY.light) * old, 1]];
}

export function initDna(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  let pal = readPalette(COLORS);
  window.addEventListener('themechange', () => (pal = readPalette(COLORS)));

  const opt = { speed: 1, letters: true, enzymes: true };
  const ms = { view: 'fork' as 'fork' | 'ms', gen: 1, model: 'semi' as Model };
  let seq: string[] = [];
  let top: Fill[] = []; // new strand paired with the top template (lagging)
  let bot: Fill[] = []; // new strand paired with the bottom template (leading)
  let frags: Fragment[] = [];
  let fork = 0;
  let lead = { phase: 'priming' as Phase, t: 0, pos: 0 };
  let time = 0;
  let finished = false;
  let enzymes: Enzyme[] = [];
  let stepText = '';

  function restart() {
    seq = Array.from({ length: N }, () => 'ATGC'[Math.floor(Math.random() * 4)]);
    top = Array(N).fill(0);
    bot = Array(N).fill(0);
    frags = [];
    for (let s = 0; s < N; s += FRAG) frags.push({ start: s, end: Math.min(N, s + FRAG), phase: 'waiting', t: 0, pos: 0 });
    fork = 2;
    lead = { phase: 'priming', t: 0, pos: 0 };
    time = 0;
    finished = false;
  }

  /* ---------- Model ---------- */
  function step(dt: number) {
    if (finished || ms.view === 'ms') return;
    const sp = opt.speed;
    time += dt;
    // The fork runs a few bases past the end so the last pairs fully separate
    fork = Math.min(N + 5, fork + FORK_RATE * sp * dt);

    // Leading strand: one primer at the origin, then continuous synthesis
    if (lead.phase === 'priming') {
      lead.t += dt * sp;
      for (let i = 0; i < PRIMER; i++) if (lead.t > (i + 1) * 0.18) bot[i] = 1;
      if (lead.t > 0.6) Object.assign(lead, { phase: 'extending', pos: PRIMER });
    } else if (lead.phase === 'extending') {
      lead.pos = Math.min(fork >= N ? N : fork - 3, lead.pos + FORK_RATE * 1.6 * sp * dt);
      for (let i = PRIMER; i < Math.floor(lead.pos); i++) bot[i] = 2;
      if (lead.pos >= N) lead.phase = 'done';
    }

    // Lagging strand fragments
    frags.forEach((f, k) => {
      if (f.phase === 'waiting' && fork >= f.end) Object.assign(f, { phase: 'priming', t: 0 });
      if (f.phase === 'priming') {
        f.t += dt * sp;
        for (let i = 0; i < PRIMER; i++) if (f.t > (i + 1) * 0.18) top[f.end - 1 - i] = 1;
        if (f.t > 0.6) Object.assign(f, { phase: 'extending', pos: f.end - PRIMER });
      } else if (f.phase === 'extending') {
        f.pos = Math.max(f.start, f.pos - FORK_RATE * 2.5 * sp * dt);
        for (let i = Math.ceil(f.pos); i < f.end - PRIMER; i++) top[i] = 2;
        if (f.pos <= f.start) Object.assign(f, k === 0 ? { phase: 'done' } : { phase: 'replacing', pos: f.start });
      } else if (f.phase === 'replacing') {
        const stop = f.start - PRIMER;
        f.pos = Math.max(stop, f.pos - FORK_RATE * 1.5 * sp * dt);
        for (let i = Math.ceil(f.pos); i < f.start; i++) top[i] = 2;
        if (f.pos <= stop) Object.assign(f, { phase: 'ligating', t: 0 });
      } else if (f.phase === 'ligating') {
        f.t += dt * sp;
        if (f.t > 0.8) f.phase = 'done';
      }
    });

    if (fork >= N + 5 && lead.phase === 'done' && frags.every((f) => f.phase === 'done')) {
      finished = true;
      sim.pause();
      sim.setBadge('Complete');
      sim.announce('Replication complete: two DNA molecules, each with one original and one new strand.');
    }
  }

  /* ---------- Layout ---------- */
  const layout = () => {
    const { w, h } = size;
    const m = Math.max(28, w * 0.05);
    const dx = (w - m * 2) / N;
    const cy = h * 0.52;
    const g = clamp(h * 0.04, 9, 16); // half-gap between paired strands
    const S = h * 0.24; // how far the daughter duplexes move apart
    return { m, dx, cy, g, S, x: (i: number) => m + (i + 0.5) * dx };
  };
  const smooth = (t: number) => t * t * (3 - 2 * t);
  /** 0 where the helix is still closed, 1 once well behind the fork. */
  const open = (i: number) => smooth(clamp((fork - (i + 0.5)) / 5, 0, 1));
  /** y of the four strands at base i: top template, top new, bottom new, bottom template. */
  const ys = (i: number) => {
    const { cy, g, S } = layout();
    const s = open(i) * S;
    return { tt: cy - g - s, tn: cy + g - s, bn: cy - g + s, bt: cy + g + s };
  };

  function nickAt(): number[] {
    const out: number[] = [];
    for (const f of frags) {
      if (f.phase === 'replacing') out.push(Math.ceil(f.pos));
      if (f.phase === 'ligating') out.push(f.start - PRIMER);
    }
    return out;
  }

  /* ---------- Drawing ---------- */
  /** Draw one strand's backbone. Templates are continuous; new strands only where filled. */
  function strand(ysOf: (i: number) => number, fill: ((i: number) => Fill) | null, breaks: number[] = []) {
    const L = layout();
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const xAt = (t: number) => L.m + (t + 0.5) * L.dx;
    if (!fill) {
      ctx.strokeStyle = OLD;
      ctx.beginPath();
      for (let t = -0.5; t <= N - 0.5 + 1e-6; t += 0.25) {
        const tc = clamp(t, 0, N - 1);
        if (t === -0.5) ctx.moveTo(xAt(t), ysOf(tc));
        else ctx.lineTo(xAt(t), ysOf(tc));
      }
      ctx.stroke();
      return;
    }
    for (let i = 0; i < N; i++) {
      const a = fill(i);
      if (!a) continue;
      ctx.strokeStyle = a === 1 ? RNA : NEW;
      const joinL = i > 0 && fill(i - 1) && !breaks.includes(i);
      const joinR = i < N - 1 && fill(i + 1) && !breaks.includes(i + 1);
      const tl = i - (joinL ? 0.5 : 0.3);
      const tr = i + (joinR ? 0.5 : 0.3);
      ctx.beginPath();
      ctx.moveTo(xAt(tl), ysOf(clamp(tl, 0, N - 1)));
      ctx.lineTo(xAt(i), ysOf(i));
      ctx.lineTo(xAt(tr), ysOf(clamp(tr, 0, N - 1)));
      ctx.stroke();
    }
  }

  function render() {
    const { w, h } = size;
    ctx.fillStyle = pal['sim-bg'];
    ctx.fillRect(0, 0, w, h);
    if (ms.view === 'ms') return drawMeselson();
    const L = layout();
    const { dx, g } = L;
    const stubW = Math.max(2, dx * 0.45);
    const letters = opt.letters && dx >= 11;
    ctx.font = font(clamp(dx * 0.7, 8, 12), 700, 'mono');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Bases (stubs) first, backbones on top
    const comp = (b: string) => PAIR[b];
    const rnaLetter = (b: string) => (b === 'T' ? 'U' : b);
    for (let i = 0; i < N; i++) {
      const y = ys(i);
      const x = L.x(i);
      const draws: [number, number, string][] = [];
      draws.push([y.tt, 1, seq[i]]); // top template base points down
      draws.push([y.bt, -1, comp(seq[i])]); // bottom template base points up
      if (top[i]) draws.push([y.tn, -1, top[i] === 1 ? rnaLetter(comp(seq[i])) : comp(seq[i])]);
      if (bot[i]) draws.push([y.bn, 1, bot[i] === 1 ? rnaLetter(seq[i]) : seq[i]]);
      for (const [yy, dir, b] of draws) {
        ctx.fillStyle = BASE_COLOUR[b];
        const len = g - 1.5;
        ctx.fillRect(x - stubW / 2, dir > 0 ? yy : yy - len, stubW, len);
        if (letters) {
          ctx.fillStyle = '#10131a';
          ctx.fillText(b, x, yy + dir * len * 0.55);
        }
      }
    }
    const nicks = nickAt();
    strand((i) => ys(i).tt, null);
    strand((i) => ys(i).bt, null);
    strand((i) => ys(i).tn, (i) => top[i], nicks);
    strand((i) => ys(i).bn, (i) => bot[i]);

    // Strand-end labels
    ctx.font = font(11, 700);
    ctx.fillStyle = pal['text-faint'];
    const y0 = ys(0);
    const yN = ys(N - 1);
    const lx = L.m - 14;
    const rx = L.x(N - 1) + dx / 2 + 12;
    ctx.fillText('5′', lx, y0.tt);
    ctx.fillText('3′', lx, y0.bt);
    if (top[0]) ctx.fillText('3′', lx, y0.tn);
    if (bot[0]) ctx.fillText('5′', lx, y0.bn);
    ctx.fillText('3′', rx, yN.tt);
    ctx.fillText('5′', rx, yN.bt);
    if (fork >= N) {
      if (top[N - 1]) ctx.fillText('5′', rx, yN.tn);
      if (bot[N - 1]) ctx.fillText('3′', rx, yN.bn);
    }

    // Enzymes
    enzymes = [];
    const r = clamp(dx * 1.1, 9, 16);
    const fx = L.x(Math.min(N - 1, fork - 0.5));
    if (fork < N - 6) enzymes.push({ id: 'topo', x: L.x(Math.min(N - 1, fork + 5.5)), y: L.cy, r: r * 0.95 });
    if (fork < N) enzymes.push({ id: 'helicase', x: fx + dx * 0.4, y: L.cy, r: r * 1.15 });
    // Single-strand binding proteins on template that is unzipped but not yet copied
    const ssbAt: { x: number; y: number }[] = [];
    for (let i = 0; i < N; i++) {
      if (open(i) < 0.7) continue;
      const y = ys(i);
      if (!top[i] && i % 2 === 0) ssbAt.push({ x: L.x(i), y: y.tt + g * 0.55 });
      if (!bot[i] && i % 2 === 1) ssbAt.push({ x: L.x(i), y: y.bt - g * 0.55 });
    }
    ctx.fillStyle = ENZYMES.ssb.colour;
    ctx.globalAlpha = 0.9;
    for (const p of ssbAt) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, Math.max(3, dx * 0.55), Math.max(2.5, g * 0.45), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // One clickable, labelled SSB stands for all of them
    const firstSsb = ssbAt.find((p) => p.y < L.cy) ?? ssbAt[0];
    if (firstSsb) enzymes.push({ id: 'ssb', x: firstSsb.x, y: firstSsb.y, r: Math.max(4, dx * 0.6) });
    if (lead.phase === 'priming') enzymes.push({ id: 'primase', x: L.x(1), y: ys(1).bn - r * 0.5, r: r * 0.8 });
    if (lead.phase === 'extending') {
      const i = clamp(lead.pos, 0, N - 1);
      enzymes.push({ id: 'polLead', x: L.x(i) - dx * 0.2, y: ys(i).bn - r * 0.5, r });
    }
    for (const f of frags) {
      if (f.phase === 'priming') enzymes.push({ id: 'primase', x: L.x(f.end - 2), y: ys(f.end - 2).tn + r * 0.5, r: r * 0.8 });
      if (f.phase === 'extending') {
        const i = clamp(f.pos, 0, N - 1);
        enzymes.push({ id: 'polLag', x: L.x(i) + dx * 0.2, y: ys(i).tn + r * 0.5, r });
      }
      if (f.phase === 'replacing') {
        const i = clamp(f.pos, 0, N - 1);
        enzymes.push({ id: 'pol1', x: L.x(i), y: ys(i).tn + r * 0.5, r: r * 0.85 });
      }
      if (f.phase === 'ligating') {
        const i = f.start - PRIMER;
        const pulse = 1 + Math.sin(time * 10) * 0.08;
        enzymes.push({ id: 'ligase', x: L.x(i) - dx / 2, y: ys(i).tn + r * 0.5, r: r * 0.8 * pulse });
      }
    }
    // A sliding clamp ring around each DNA polymerase III
    for (const e of enzymes.filter((z) => z.id === 'polLead' || z.id === 'polLag')) {
      ctx.strokeStyle = ENZYMES.clamp.colour;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r * 1.4, e.r * 1.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const e of enzymes) {
      if (e.id === 'ssb') continue;
      const info = ENZYMES[e.id];
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = info.colour;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r, e.r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.stroke();
    }
    if (opt.enzymes) {
      ctx.font = font(11, 650);
      for (const e of enzymes) {
        const name = ENZYMES[e.id].name.replace(/ \((leading|lagging) strand\)/, '');
        // Labels point toward the open middle of the fork, away from the bases
        const above = e.id === 'helicase' || e.y > L.cy;
        const tw = ctx.measureText(name).width;
        // The leading polymerase sits just behind the helicase, so its label goes to the left
        const side = e.id === 'polLead';
        const ty = side ? e.y + e.r * 0.4 : above ? e.y - e.r - 14 : e.y + e.r + 14;
        const bx = clamp(side ? e.x - e.r - tw - 16 : e.x - tw / 2 - 5, 4, w - tw - 14);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = pal['bg-elev'];
        ctx.beginPath();
        ctx.roundRect(bx, ty - 10, tw + 10, 20, 10);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal['sim-text'];
        ctx.textAlign = 'left';
        ctx.fillText(name, bx + 5, ty + 1);
        ctx.textAlign = 'center';
      }
    }

    // Strand names on the left side, once the fork has opened enough
    if (fork > 10 && w > 520) {
      ctx.font = font(11, 650);
      ctx.textAlign = 'left';
      ctx.fillStyle = pal['text-faint'];
      ctx.fillText('Lagging strand (built in fragments)', L.m, ys(0).tt - 22);
      ctx.fillText('Leading strand (built continuously)', L.m, ys(0).bt + 22);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    updateReadouts();
    sim.setTime(time);
  }

  /* ---------- Meselson–Stahl view ---------- */
  function drawMeselson() {
    const { w, h } = size;
    const narrow = w < 560;
    ctx.textBaseline = 'middle';
    // Left: the DNA molecules in this generation (at most 8 drawn)
    const count = 2 ** ms.gen;
    const shown = Math.min(8, count);
    const lw = narrow ? w : w * 0.5;
    const top0 = 40;
    const rowH = Math.min(36, (narrow ? h * 0.42 : h - 90) / shown);
    ctx.font = font(12, 700);
    ctx.fillStyle = pal['sim-text'];
    ctx.textAlign = 'left';
    ctx.fillText(`Generation ${ms.gen}: ${count} DNA molecule${count > 1 ? 's' : ''}${count > shown ? ` (${shown} shown)` : ''}`, 16, 20);
    const old = 1 / 2 ** ms.gen;
    for (let k = 0; k < shown; k++) {
      const y = top0 + k * rowH + rowH / 2;
      const x0 = 24;
      const x1 = lw - 24;
      for (const [dy, strandNo] of [[-5, 0], [5, 1]] as const) {
        // Which parts of this strand are old (heavy) DNA
        const segs = 12;
        for (let sgi = 0; sgi < segs; sgi++) {
          let heavy = false;
          if (ms.gen === 0) heavy = true;
          else if (ms.model === 'semi') heavy = k < 2 && strandNo === (k === 0 ? 0 : 1);
          else if (ms.model === 'conservative') heavy = k === 0;
          else heavy = (sgi * 7 + k * 3 + strandNo * 5) % Math.round(1 / old) === 0;
          ctx.strokeStyle = heavy ? HEAVY : LIGHT;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x0 + ((x1 - x0) * sgi) / segs, y + dy);
          ctx.lineTo(x0 + ((x1 - x0) * (sgi + 1)) / segs - 1, y + dy);
          ctx.stroke();
        }
      }
    }
    // Right (or below): two centrifuge tubes
    const tubes: [string, [number, number][]][] = [
      ['Your hypothesis predicts', bands(ms.model, ms.gen)],
      ['Meselson & Stahl observed', bands('semi', ms.gen)],
    ];
    const tx0 = narrow ? 0 : lw;
    const ty0 = narrow ? top0 + shown * rowH + 30 : 40;
    const tw = (narrow ? w : w - lw) / 2;
    const th = Math.max(120, h - ty0 - 50);
    const yOf = (d: number) => ty0 + 20 + ((d - 1.705) / (1.729 - 1.705)) * (th - 40);
    tubes.forEach(([title, list], t) => {
      const cx = tx0 + tw * t + tw / 2;
      const tubeW = Math.min(46, tw * 0.3);
      ctx.fillStyle = pal['bg-elev'];
      ctx.strokeStyle = pal['text-faint'];
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - tubeW / 2, ty0, tubeW, th, [4, 4, tubeW / 2, tubeW / 2]);
      ctx.fill();
      ctx.stroke();
      for (const [d, f] of list) {
        ctx.globalAlpha = 0.25 + 0.75 * Math.sqrt(f);
        ctx.fillStyle = d > 1.72 ? HEAVY : d < 1.712 ? LIGHT : '#9a6bb0';
        ctx.fillRect(cx - tubeW / 2 + 3, yOf(d) - 4, tubeW - 6, 8);
        ctx.globalAlpha = 1;
      }
      ctx.font = font(11, 700);
      ctx.fillStyle = pal['sim-text'];
      ctx.textAlign = 'center';
      ctx.fillText(title, cx, ty0 + th + 16);
    });
    // Band labels between the tubes
    ctx.font = font(10, 600);
    ctx.fillStyle = pal['text-faint'];
    ctx.textAlign = 'center';
    const mid = tx0 + tw;
    ctx.fillText('Light (¹⁴N)', mid, yOf(DENSITY.light));
    ctx.fillText('Hybrid', mid, yOf(DENSITY.hybrid));
    ctx.fillText('Heavy (¹⁵N)', mid, yOf(DENSITY.heavy));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    const match = JSON.stringify(bands(ms.model, ms.gen)) === JSON.stringify(bands('semi', ms.gen));
    const name = { semi: 'Semi-conservative', conservative: 'Conservative', dispersive: 'Dispersive' }[ms.model];
    ui.readout('step', match ? `${name}: matches the observed bands` : `${name}: does not match the observed bands`, match ? 'ok' : 'bad');
    ui.readout('fork', `Generation ${ms.gen} in light nitrogen (¹⁴N)`);
    ui.readout('copied', bands('semi', ms.gen).map(([d, f]) => `${d > 1.72 ? 'heavy' : d > 1.714 ? 'hybrid' : 'light'} ${Math.round(f * 100)}%`).join(', '));
    ui.readout('frags', ms.model === 'semi' ? 'Each new molecule keeps one old strand' : ms.model === 'conservative' ? 'The old molecule stays whole' : 'Old DNA is scattered in pieces');
    sim.setBadge('Meselson–Stahl experiment');
  }

  function updateReadouts() {
    const active = frags.find((f) => f.phase === 'ligating')
      ? 'DNA ligase is sealing a nick between two fragments.'
      : frags.find((f) => f.phase === 'replacing')
        ? 'DNA polymerase I is swapping an RNA primer for DNA.'
        : frags.find((f) => f.phase === 'priming') || lead.phase === 'priming'
          ? 'Primase is laying a short RNA primer.'
          : frags.find((f) => f.phase === 'extending')
            ? 'DNA polymerase III is building an Okazaki fragment away from the fork.'
            : fork < N
              ? 'Helicase is unzipping the helix; the leading strand follows it.'
              : finished
                ? 'Done: two identical molecules, each half old and half new.'
                : 'Finishing the last fragment.';
    if (active !== stepText) stepText = active;
    ui.readout('step', stepText, finished ? 'ok' : null);
    ui.readout('fork', `${Math.min(N, Math.floor(fork))} of ${N} base pairs unzipped`);
    const copied = top.filter((v) => v === 2).length + bot.filter((v) => v === 2).length;
    ui.readout('copied', `${copied} DNA bases (${top.concat(bot).filter((v) => v === 1).length} RNA primer)`);
    const joined = frags.filter((f, k) => k > 0 && f.phase === 'done').length;
    ui.readout('frags', `${joined} of ${frags.length - 1} joins`);
  }

  /* ---------- Click to inspect ---------- */
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    if (ms.view === 'ms') return;
    const clamped = enzymes.find((z) => (z.id === 'polLead' || z.id === 'polLag') && Math.abs(Math.hypot(px - z.x, py - z.y) - z.r * 1.3) < 4);
    if (clamped) return sim.showTooltip(px, py, ENZYMES.clamp.name, ENZYMES.clamp.about);
    const enz = enzymes.find((z) => Math.hypot(px - z.x, py - z.y) <= z.r + 4);
    if (enz) {
      const info = ENZYMES[enz.id];
      sim.showTooltip(px, py, info.name, info.about);
      return;
    }
    const L = layout();
    const i = Math.floor((px - L.m) / L.dx);
    if (i < 0 || i >= N) return sim.hideTooltip();
    const y = ys(i);
    const options: [number, string, string][] = [
      [y.tt, seq[i], 'Original strand (template)'],
      [y.bt, PAIR[seq[i]], 'Original strand (template)'],
    ];
    if (top[i]) options.push([y.tn, top[i] === 1 && PAIR[seq[i]] === 'T' ? 'U' : PAIR[seq[i]], top[i] === 1 ? 'RNA primer on the lagging strand' : 'New strand (lagging, Okazaki fragment)']);
    if (bot[i]) options.push([y.bn, bot[i] === 1 && seq[i] === 'T' ? 'U' : seq[i], bot[i] === 1 ? 'RNA primer on the leading strand' : 'New strand (leading)']);
    const best = options.reduce((a, b) => (Math.abs(b[0] - py) < Math.abs(a[0] - py) ? b : a));
    if (Math.abs(best[0] - py) > L.g * 1.8) return sim.hideTooltip();
    const [, b, where] = best;
    const partner = b === 'U' ? 'A' : PAIR[b];
    sim.showTooltip(px, py, `${b}: ${BASE_NAME[b]}`, `${where}. Pairs with ${partner} (${BASE_NAME[partner]}). Base ${i + 1} of ${N}.`);
  });

  /* ---------- Controls ---------- */
  const ui = controls(root);
  const speed = ui.range('dn-speed', (v) => `${v}×`, (v) => (opt.speed = v));
  const lettersCtl = ui.toggle('dn-letters', (v) => ((opt.letters = v), sim.requestRender()));
  const enzCtl = ui.toggle('dn-enzymes', (v) => ((opt.enzymes = v), sim.requestRender()));
  const genCtl = ui.range('dn-gen', (v) => String(v), (v) => ((ms.gen = v), sim.requestRender()));
  const modelCtl = ui.choice<Model>('dn-model', (v) => ((ms.model = v), sim.requestRender()));
  const viewCtl = ui.choice<'fork' | 'ms'>('dn-view', (v) => {
    ms.view = v;
    ui.showWhen('[data-only="fork"]', v === 'fork');
    ui.showWhen('[data-only="ms"]', v === 'ms');
    if (v === 'ms') sim.pause();
    else sim.setBadge(finished ? 'Complete' : 'Replicating');
    sim.hideTooltip();
    sim.requestRender();
  });

  restart();
  const sim = createSimController(root, {
    step,
    render,
    reset() {
      speed.set(1);
      lettersCtl.set(true);
      enzCtl.set(true);
      genCtl.set(1);
      modelCtl.set('semi');
      viewCtl.set('fork');
      restart();
      sim.setBadge('Replicating');
    },
  });
}
