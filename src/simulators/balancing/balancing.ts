/**
 * Balancing chemical equations: the law of conservation of mass requires the
 * same number of each kind of atom on both sides. Molecules are drawn
 * space-filling from simple 2D layouts (see data.ts), and a bar for each
 * element compares the atoms on the left with the atoms on the right.
 */
import { fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { font } from '../shared/draw';
import { ELEMENT_COLOUR, ELEMENT_NAME, ELEMENT_RADIUS, REACTIONS, type Species } from './data';

const COLORS = ['sim-bg', 'sim-text', 'text-faint', 'bg-elev', 'border-strong', 'success', 'danger', 'accent'] as const;
const MAX = 12;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export function initBalancing(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  let pal = readPalette(COLORS);
  window.addEventListener('themechange', () => (pal = readPalette(COLORS)));
  const reactionSel = root.querySelector<HTMLSelectElement>('[data-reaction]')!;
  const eqEl = root.querySelector<HTMLElement>('[data-equation]')!;
  const msgEl = root.querySelector<HTMLElement>('[data-msg]')!;

  const st = { r: 0, coef: [] as number[], moves: 0 };
  let atomsDrawn: { x: number; y: number; r: number; el: string }[] = [];

  const rx = () => REACTIONS[st.r];
  const species = () => [...rx().reactants, ...rx().products];
  const nR = () => rx().reactants.length;

  function counts() {
    const left: Record<string, number> = {};
    const right: Record<string, number> = {};
    species().forEach((s, i) => {
      const side = i < nR() ? left : right;
      for (const [el, n] of Object.entries(s.atoms)) side[el] = (side[el] ?? 0) + n * st.coef[i];
    });
    const elements = [...new Set([...Object.keys(left), ...Object.keys(right)])];
    return { left, right, elements };
  }
  function status() {
    const c = counts();
    const balanced = c.elements.every((e) => (c.left[e] ?? 0) === (c.right[e] ?? 0));
    const g = st.coef.reduce((a, b) => gcd(a, b));
    return { ...c, balanced, simplest: balanced && g === 1 };
  }

  /* ---------- Equation editor (HTML) ---------- */
  function buildEditor() {
    eqEl.innerHTML = '';
    species().forEach((s, i) => {
      if (i > 0) {
        const op = document.createElement('span');
        op.textContent = i === nR() ? '→' : '+';
        op.setAttribute('aria-hidden', 'true');
        eqEl.appendChild(op);
      }
      const term = document.createElement('div');
      term.className = 'term';
      term.innerHTML = `<span><span class="coef" data-coef="${i}"></span> ${s.formula}</span>
        <span class="step"><button type="button" data-dec="${i}" aria-label="Decrease coefficient of ${s.formula}">−</button><button type="button" data-inc="${i}" aria-label="Increase coefficient of ${s.formula}">+</button></span>`;
      eqEl.appendChild(term);
    });
    eqEl.querySelectorAll<HTMLButtonElement>('[data-inc],[data-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.inc ?? b.dataset.dec);
        const d = b.dataset.inc !== undefined ? 1 : -1;
        st.coef[i] = Math.max(1, Math.min(MAX, st.coef[i] + d));
        st.moves++;
        msgEl.textContent = '';
        afterChange();
      }),
    );
  }

  function afterChange() {
    const s = status();
    eqEl.querySelectorAll<HTMLElement>('[data-coef]').forEach((el) => {
      const c = st.coef[Number(el.dataset.coef)];
      el.textContent = c === 1 ? '' : String(c);
    });
    if (s.balanced) {
      msgEl.textContent = s.simplest ? `Balanced! ${rx().note}` : 'Balanced, but the coefficients can be divided by a common factor. Simplify them to the smallest whole numbers.';
      msgEl.style.color = s.simplest ? 'var(--success)' : 'var(--warning)';
      sim.announce(msgEl.textContent);
    }
    sim.requestRender();
  }

  function load(i: number) {
    st.r = i;
    st.coef = species().map(() => 1);
    st.moves = 0;
    reactionSel.value = String(i);
    msgEl.textContent = '';
    buildEditor();
    afterChange();
  }

  /* ---------- Canvas: molecules and atom tallies ---------- */
  const extent = (q: Species) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [el, x, y] of q.layout) {
      const r = ELEMENT_RADIUS[el] ?? 0.6;
      x0 = Math.min(x0, x - r);
      x1 = Math.max(x1, x + r);
      y0 = Math.min(y0, y - r);
      y1 = Math.max(y1, y + r);
    }
    return { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };

  function shade(hex: string, amt: number) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
    return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
  }

  /** Space-filling molecule with shaded atoms, centred on (x, y), u pixels per unit. */
  function drawMolecule(q: Species, x: number, y: number, u: number) {
    const e = extent(q);
    // Back-to-front so overlapping atoms look 3D: draw larger atoms first
    const order = [...q.layout].sort((a, b) => (ELEMENT_RADIUS[b[0]] ?? 0) - (ELEMENT_RADIUS[a[0]] ?? 0));
    for (const [el, ax0, ay0] of order) {
      const ax = x + (ax0 - e.cx) * u;
      const ay = y + (ay0 - e.cy) * u;
      const r = (ELEMENT_RADIUS[el] ?? 0.6) * u;
      const base = ELEMENT_COLOUR[el] ?? '#888888';
      const g = ctx.createRadialGradient(ax - r * 0.35, ay - r * 0.4, r * 0.1, ax, ay, r);
      g.addColorStop(0, shade(base, 0.55));
      g.addColorStop(0.55, base);
      g.addColorStop(1, shade(base, -0.35));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ax, ay, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
      atomsDrawn.push({ x: ax, y: ay, r, el });
    }
  }

  /** Pixels per unit so that every species' copies fit in its share of a panel. */
  function fitScale(list: { q: Species; n: number }[], pw: number, ph: number) {
    const shares = list.map(({ q }) => extent(q).w + 0.8);
    const total = shares.reduce((a, b) => a + b, 0);
    let u = Math.min(30, ph / 3.4);
    for (; u > 3; u *= 0.94) {
      const ok = list.every(({ q, n }, k) => {
        const e = extent(q);
        const colW = (pw * shares[k]) / total;
        const cw = (e.w + 0.5) * u;
        const ch = (e.h + 0.5) * u;
        const cols = Math.max(1, Math.floor(colW / cw));
        return cw <= colW && Math.ceil(n / cols) * ch <= ph;
      });
      if (ok) break;
    }
    return { u, shares, total };
  }

  function render() {
    const { w, h } = size;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal['sim-bg'];
    ctx.fillRect(0, 0, w, h);
    atomsDrawn = [];
    const s = status();
    const sp = species();
    const narrow = w < 520;

    // Two panels: reactants and products
    const pad = 12;
    const gap = narrow ? 26 : 44;
    const panelTop = 40;
    const panelH = h * 0.6 - 28;
    const panelW = (w - pad * 2 - gap) / 2;
    const labelH = 26;
    const sides = [0, 1].map((side) => sp.map((q, i) => ({ q, i, n: st.coef[i] })).filter(({ i }) => (side === 0 ? i < nR() : i >= nR())));
    // Use one scale for both sides so molecules are the same size everywhere
    const fits = sides.map((list) => fitScale(list, panelW - 16, panelH - labelH - 10));
    const u = Math.min(fits[0].u, fits[1].u);

    sides.forEach((list, side) => {
      const px = pad + side * (panelW + gap);
      ctx.fillStyle = pal['bg-elev'];
      ctx.strokeStyle = pal['border-strong'];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, panelTop, panelW, panelH, 12);
      ctx.fill();
      ctx.globalAlpha = 0.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal['sim-text'];
      ctx.font = font(13, 650);
      ctx.fillText(side === 0 ? 'Reactants (left side)' : 'Products (right side)', px + 4, panelTop - 12);

      const { shares, total } = fits[side];
      let cx0 = px + 8;
      list.forEach(({ q, n }, k) => {
        const colW = ((panelW - 16) * shares[k]) / total;
        const e = extent(q);
        const cw = (e.w + 0.5) * u;
        const ch = (e.h + 0.5) * u;
        const cols = Math.max(1, Math.min(n, Math.floor(colW / cw)));
        const rows = Math.ceil(n / cols);
        const areaTop = panelTop + 10;
        const areaH = panelH - labelH - 10;
        const gy = areaTop + Math.max(0, (areaH - rows * ch) / 2);
        for (let m = 0; m < n; m++) {
          const inRow = Math.min(cols, n - Math.floor(m / cols) * cols);
          const gx = cx0 + (colW - inRow * cw) / 2;
          drawMolecule(q, gx + ((m % cols) + 0.5) * cw, gy + (Math.floor(m / cols) + 0.5) * ch, u);
        }
        // Coefficient and formula under each column
        ctx.textAlign = 'center';
        ctx.font = font(narrow ? 12 : 14, 700);
        ctx.fillStyle = pal.accent;
        const coef = n > 1 ? String(n) : '';
        const fw = ctx.measureText(q.formula).width;
        const cwid = coef ? ctx.measureText(coef + ' ').width : 0;
        const lx = cx0 + colW / 2 - (fw + cwid) / 2;
        ctx.textAlign = 'left';
        if (coef) ctx.fillText(coef, lx, panelTop + panelH - 9);
        ctx.fillStyle = pal['sim-text'];
        ctx.fillText(q.formula, lx + cwid, panelTop + panelH - 9);
        // Plus signs between species
        if (k < list.length - 1) {
          ctx.fillStyle = pal['text-faint'];
          ctx.textAlign = 'center';
          ctx.font = font(16, 600);
          ctx.fillText('+', cx0 + colW, panelTop + panelH - 9);
        }
        ctx.textAlign = 'left';
        cx0 += colW;
      });
    });
    // Arrow between the panels
    ctx.fillStyle = s.simplest ? pal.success : pal['sim-text'];
    ctx.font = font(narrow ? 20 : 26, 700);
    ctx.textAlign = 'center';
    ctx.fillText('→', w / 2, panelTop + panelH / 2 + 8);

    // Atom ledger: a pair of bars per element (left side vs right side)
    const ledTop = panelTop + panelH + 14;
    const ledH = h - ledTop - 8;
    const max = Math.max(1, ...s.elements.map((el) => Math.max(s.left[el] ?? 0, s.right[el] ?? 0)));
    const groupW = Math.min(150, (w - pad * 2) / Math.max(1, s.elements.length));
    const startX = w / 2 - (groupW * s.elements.length) / 2;
    const barW = Math.min(30, groupW * 0.22);
    const barTop = ledTop + 28;
    const barMax = ledH - 62;
    ctx.font = font(11, 600);
    ctx.fillStyle = pal['text-faint'];
    ctx.textAlign = 'left';
    ctx.fillText('Atoms on each side', pad, ledTop + 6);
    s.elements.forEach((el, k) => {
      const gx = startX + k * groupW + groupW / 2;
      const l = s.left[el] ?? 0;
      const r = s.right[el] ?? 0;
      const ok = l === r;
      const col = ok ? pal.success : pal.danger;
      [l, r].forEach((v, j) => {
        const bx = gx + (j === 0 ? -barW - 3 : 3);
        const bh = (v / max) * barMax;
        const by = barTop + barMax - bh;
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.roundRect(bx, by, barW, Math.max(2, bh), 4);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal['text-faint'];
        ctx.font = font(10, 600);
        ctx.textAlign = 'center';
        ctx.fillText(j === 0 ? 'L' : 'R', bx + barW / 2, barTop + barMax + 11);
        ctx.fillStyle = pal['sim-text'];
        ctx.font = font(12, 700, 'mono');
        ctx.textAlign = 'center';
        ctx.fillText(String(v), bx + barW / 2, by - 4);
      });
      // Element chip under the bars
      const cy = barTop + barMax + 27;
      const base = ELEMENT_COLOUR[el] ?? '#888888';
      ctx.fillStyle = base;
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.arc(gx - 14, cy - 4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = font(12, 700);
      ctx.textAlign = 'left';
      ctx.fillText(`${el} ${ok ? '✓' : '✗'}`, gx - 5, cy);
    });
    ctx.textAlign = 'left';
    if (!narrow) {
      ctx.fillStyle = pal['text-faint'];
      ctx.font = font(10, 500);
      ctx.textAlign = 'right';
      ctx.fillText('L = left side (reactants) · R = right side (products)', w - pad, ledTop + 6);
      ctx.textAlign = 'left';
    }

    // Readouts
    ui.readout('status', s.simplest ? 'Balanced ✓' : s.balanced ? 'Balanced (not simplest)' : 'Not balanced', s.simplest ? 'ok' : s.balanced ? 'warn' : 'bad');
    ui.readout('counts', s.elements.map((e) => `${e} ${s.left[e] ?? 0}=${s.right[e] ?? 0}`).join(' · '));
    ui.readout('moves', String(st.moves));
    sim.setBadge(s.simplest ? 'Balanced!' : 'Not balanced');
    const text = species().map((q, i) => `${st.coef[i]} ${q.formula}`).join(', ');
    canvas.setAttribute('aria-label', `${rx().name}: ${text}. ${s.elements.map((e) => `${ELEMENT_NAME[e]} ${s.left[e] ?? 0} on the left and ${s.right[e] ?? 0} on the right`).join('; ')}.`);
  }

  /* ---------- Controls ---------- */
  const ui = controls(root);
  reactionSel.addEventListener('change', () => load(Number(reactionSel.value)));
  root.querySelector('[data-hint]')!.addEventListener('click', () => {
    const s = status();
    const wrong = s.elements.find((e) => (s.left[e] ?? 0) !== (s.right[e] ?? 0));
    msgEl.style.color = '';
    if (!wrong) msgEl.textContent = s.simplest ? 'It is already balanced!' : 'Divide every coefficient by their common factor.';
    else {
      msgEl.textContent = `${ELEMENT_NAME[wrong]} is unbalanced: ${s.left[wrong] ?? 0} on the left, ${s.right[wrong] ?? 0} on the right. Tip: balance elements that appear in only one substance on each side first, and leave lone elements like O₂ or H₂ until last.`;
    }
    sim.announce(msgEl.textContent);
  });
  root.querySelector('[data-show]')!.addEventListener('click', () => {
    st.coef = [...rx().answer];
    afterChange();
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const a = [...atomsDrawn].reverse().find((q) => Math.hypot(q.x - x, q.y - y) < Math.max(8, q.r));
    if (a) sim.showTooltip(x, y, `${ELEMENT_NAME[a.el]} atom (${a.el})`, 'Atoms are rearranged in a reaction, but none are created or destroyed — so every atom on the left must appear on the right.');
  });

  const sim = createSimController(root, {
    render,
    reset() {
      load(0);
    },
  });
  load(0);
}
