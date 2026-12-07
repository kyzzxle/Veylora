/**
 * Acid–base balance and blood gas (ABG) simulator.
 *
 * Three modes: patient cases (each with a treatment), free exploration with
 * breathing and metabolic sliders, and practice blood gases to interpret with
 * the ROME method. The physiology is in model.ts, the cases in data.ts and the
 * drawing in draw.ts.
 */
import { fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { LineGraph, type Point } from '../shared/graph';
import { CASES, SPEED_H, makeQuestion, settle, type Question, type Speed } from './data';
import { drawAll, type Hit, type Palette } from './draw';
import {
  KPA,
  NORMAL_INPUTS,
  PRIMARY_NAME,
  breathing,
  compProgress,
  expected,
  gas,
  interpret,
  newState,
  readingName,
  round,
  step as stepModel,
  type Comp,
  type Gas,
  type Inputs,
  type Primary,
  type Reading,
  type State,
} from './model';

type Mode = 'cases' | 'explore' | 'test';
type Units = 'mmHg' | 'kPa';

const TONE_BAD = { pHlo: 7.2, pHhi: 7.55 };
const TRAIL_STEP: Record<Speed, number> = { min: 1 / 60, hour: 0.2, day: 2 };

export function initAbg(root: HTMLElement) {
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const ui = controls(root);
  const canvas = $<HTMLCanvasElement>('[data-canvas]');
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  const caseSel = $<HTMLSelectElement>('[data-case]');
  const treatBtn = $<HTMLButtonElement>('[data-treat]');
  const nowEl = $('[data-now]');

  const COLORS = ['sim-bg', 'sim-text', 'text-faint', 'sim-grid', 'bg-elev', 'border', 'success'] as const;
  let pal: Palette;
  let dark = false;
  const readTheme = () => {
    const p = readPalette(COLORS);
    pal = { bg: p['sim-bg'], text: p['sim-text'], faint: p['text-faint'], grid: p['sim-grid'], elev: p['bg-elev'], border: p.border, ok: p.success };
    const m = /#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(pal.bg);
    dark = m ? (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 < 110 : false;
  };
  readTheme();
  window.addEventListener('themechange', () => requestAnimationFrame(() => (readTheme(), graph.draw(), sim.requestRender())));

  /* ---------- State ---------- */
  const st = {
    mode: 'cases' as Mode,
    caseId: 'dka',
    treated: false,
    speed: 'hour' as Speed,
    units: 'mmHg' as Units,
    bands: true,
    fio2: 0.21,
    vent: 100,
    met: 0,
    kidneys: true,
    chemo: true,
  };
  let s: State = newState();
  let question: Question | null = null;
  let checked = false;
  let phase = 0;
  let flow = 0;
  let trail: { P: number; H: number; t: number }[] = [];
  let phHist: Point[] = [];
  let hits: Hit[] = [];

  function inputs(): Inputs {
    if (st.mode === 'test' && question) return question.inp;
    if (st.mode === 'explore') {
      return { ...NORMAL_INPUTS, v: st.vent / 100, mTarget: st.met, mTau: 1.5, gapFrac: st.met < 0 ? 0.5 : 0, kidneys: st.kidneys, chemo: st.chemo, FiO2: st.fio2 };
    }
    const c = CASES[st.caseId];
    return { ...NORMAL_INPUTS, ...c.inputs, ...(st.treated && c.treat ? c.treat.inputs : {}), FiO2: st.fio2 };
  }
  function currentState(): State {
    return st.mode === 'test' && question ? question.s : s;
  }
  function currentGas(): Gas {
    return gas(currentState(), inputs());
  }

  /* ---------- Formatting ---------- */
  const fmtP = (mmHg: number) => (st.units === 'kPa' ? `${(mmHg * KPA).toFixed(1)} kPa` : `${Math.round(mmHg)} mmHg`);
  const level = (v: number, lo: number, hi: number) => (v < lo ? ' (low)' : v > hi ? ' (high)' : '');
  function clock(t: number) {
    const mins = Math.round(t * 60);
    if (mins < 60) return `${mins} min`;
    if (t < 48) return `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')} min`;
    const h = Math.round(t);
    return `${Math.floor(h / 24)} d ${h % 24} h`;
  }
  function fullReading(g: Gas) {
    const gr = round(g);
    const r = interpret(gr);
    const e = expected(gr, r, fmtP);
    // Winter's formula describes the settled state. While breathing is still
    // catching up with a metabolic problem, a lag is not a second disorder.
    if (st.mode !== 'test' && e.second) {
      const inp = inputs();
      const comp = compProgress(s, inp);
      const lagging = inp.chemo && Math.abs(inp.v - 1) < 0.05 && comp.breath !== null && comp.breath < 0.9;
      if (lagging && ((r.primary === 'met-acid' && e.second === 'resp-acid') || (r.primary === 'met-alk' && e.second === 'resp-alk'))) e.second = null;
    }
    if (e.second && (r.primary === 'met-acid' || r.primary === 'met-alk' || r.primary === 'resp-acid' || r.primary === 'resp-alk')) {
      return { text: `${PRIMARY_NAME[r.primary]} + ${PRIMARY_NAME[e.second].toLowerCase()} (mixed)`, r, mixed: true };
    }
    return { text: readingName(r), r, mixed: false };
  }

  /* ---------- Readouts ---------- */
  function updateReadouts() {
    const g = round(currentGas());
    const raw = currentGas();
    const hide = st.mode === 'test' && !checked;
    if (hide) ui.readout('interp', 'Your turn: answer the questions');
    else {
      const fr = fullReading(raw);
      ui.readout('interp', fr.text, fr.r.primary === 'normal' ? 'ok' : fr.r.ph === 'normal' && !fr.mixed ? null : 'warn');
    }
    const phTone = g.pH < TONE_BAD.pHlo || g.pH > TONE_BAD.pHhi ? 'bad' : g.pH < 7.35 || g.pH > 7.45 ? 'warn' : 'ok';
    ui.readout('ph', `${g.pH.toFixed(2)}${g.pH < 7.35 ? ' (acidaemia)' : g.pH > 7.45 ? ' (alkalaemia)' : ''}`, phTone);
    ui.readout('pco2', `${fmtP(raw.P)}${level(g.P, 35, 45)}`, g.P < 35 || g.P > 45 ? 'warn' : null);
    ui.readout('hco3', `${g.H} mmol/L${level(g.H, 22, 26)}`, g.H < 22 || g.H > 26 ? 'warn' : null);
    ui.readout('be', `${g.BE > 0 ? '+' : ''}${g.BE} mmol/L${level(g.BE, -2, 2)}`, g.BE < -2 || g.BE > 2 ? 'warn' : null);
    ui.readout('po2', `${fmtP(raw.PO2)} · SaO₂ ${Math.round(raw.SaO2)}%`, raw.PO2 < 60 ? 'bad' : raw.PO2 < 80 ? 'warn' : null);
    ui.readout('ag', `${g.AG} mmol/L${g.AG > 12 ? ' (high)' : ''} · Cl⁻ ${g.Cl}`, g.AG > 12 ? 'warn' : null);
  }

  /* ---------- What is happening ---------- */
  function describeNow() {
    if (st.mode === 'test') return '';
    const inp = inputs();
    const g = currentGas();
    const comp = compProgress(s, inp);
    const out: string[] = [];
    const c = st.mode === 'cases' ? CASES[st.caseId] : null;
    if (inp.v < 0.9) out.push('Breathing is too slow and shallow, so CO₂ builds up and forms carbonic acid: PaCO₂ rises and pH falls.');
    else if (inp.v > 1.1) out.push('Breathing is faster and deeper than the body needs, so CO₂ is blown off: PaCO₂ falls and pH rises.');
    if (s.m < -1.5) out.push(`${c?.metCause ?? 'Acid is being added (or bicarbonate lost).'} HCO₃⁻ falls and pH falls.`);
    else if (s.m > 1.5) out.push(`${c?.metCause ?? 'Alkali is being added (or acid lost).'} HCO₃⁻ rises and pH rises.`);
    if (comp.breath !== null) {
      if (comp.breath < 0.1) out.push('Breathing has not responded yet.');
      else if (comp.breathDir > 0) out.push(`The acid stimulates the breathing centre, so breathing deepens to blow off CO₂: respiratory compensation (${Math.round(comp.breath * 100)}% of its full effect; it takes about 12–24 hours).`);
      else out.push(`Breathing slows a little to hold on to CO₂: respiratory compensation (${Math.round(comp.breath * 100)}% of its full effect).`);
    } else if (!inp.chemo && s.m < -1.5) out.push('Breathing cannot respond, so nothing offsets the fall in HCO₃⁻.');
    if (comp.kidneyBlocked) out.push('The kidneys cannot compensate.');
    else if (comp.kidney !== null) {
      if (comp.kidney < 0.92) {
        out.push(
          comp.kidneyDir > 0
            ? `The kidneys are excreting more acid and making new bicarbonate: metabolic compensation. It takes 3–5 days to reach full effect (${Math.round(comp.kidney * 100)}% so far).`
            : `The kidneys are excreting bicarbonate in the urine: metabolic compensation. It takes 3–5 days to reach full effect (${Math.round(comp.kidney * 100)}% so far).`,
        );
      } else out.push('The kidneys have finished adjusting HCO₃⁻: the compensation is complete.');
    }
    if (!out.length) out.push('Breathing removes CO₂ as fast as the cells make it, and the kidneys excrete the day’s acid, so pH stays between 7.35 and 7.45.');
    if (g.SaO2 < 90) out.push(`Oxygen is low too (SaO₂ ${Math.round(g.SaO2)}%). Try a higher oxygen setting.`);
    return out.join(' ');
  }

  /* ---------- Model ---------- */
  function recordTrail(force = false) {
    const last = trail[trail.length - 1];
    if (!force && last && s.t - last.t < TRAIL_STEP[st.speed]) return;
    const g = gas(s, inputs());
    trail.push({ P: g.P, H: g.H, t: s.t });
    if (trail.length > 400) trail.shift();
    phHist.push({ x: s.t, y: g.pH });
    if (phHist.length > 1500) phHist.shift();
  }
  function resetModel() {
    s = newState();
    if (st.mode === 'cases') {
      const c = CASES[st.caseId];
      if (c.pre) settle(s, { ...NORMAL_INPUTS, ...c.pre, FiO2: st.fio2 });
    }
    trail = [];
    phHist = [];
    recordTrail(true);
    setGraphAxes();
  }

  function step(dt: number) {
    const b = breathing(currentState(), inputs());
    phase = (phase + (dt * b.rr) / 60) % 1;
    flow += dt;
    if (st.mode === 'test') return;
    stepModel(s, inputs(), dt * SPEED_H[st.speed]);
    recordTrail();
  }

  /* ---------- Graph ---------- */
  const graph = new LineGraph($<HTMLCanvasElement>('[data-graph="abg-graph"]'), {
    x: { min: 0, span: 24, step: 6 },
    y: { min: 6.9, max: 7.7, step: 0.1, format: (v) => v.toFixed(1) },
    refs: [
      { value: 7.45, label: '7.45', color: 'success' },
      { value: 7.35, label: '7.35', color: 'success' },
    ],
  });
  function setGraphAxes() {
    const fmtMin = (x: number) => `${Math.round(x * 60)} min`;
    const fmtH = (x: number) => (x >= 48 ? `${+(x / 24).toFixed(1)} d` : `${+x.toFixed(1)} h`);
    if (st.speed === 'min') graph.opts.x = { min: 0, span: 1, step: 0.25, format: fmtMin };
    else if (st.speed === 'hour') graph.opts.x = { min: 0, span: 24, step: 6, format: fmtH };
    else graph.opts.x = { min: 0, span: 120, step: 24, format: fmtH };
  }
  function drawGraph() {
    if (st.mode === 'test') return;
    graph.set('ph', { label: 'Arterial pH', color: 'accent', points: phHist, width: 2.5 });
    graph.draw();
  }

  /* ---------- Render ---------- */
  let lastText = 0;
  function render() {
    const inp = inputs();
    const cs = currentState();
    const g = gas(cs, inp);
    hits = drawAll(ctx, size.w, size.h, {
      g,
      s: cs,
      inp,
      breath: breathing(cs, inp),
      phase,
      flow,
      trail: st.mode === 'test' ? [] : trail,
      units: st.units,
      bands: st.bands,
      hidePoint: st.mode === 'test' && !checked,
      dark,
      pal,
      clock: st.mode === 'test' ? 'Practice blood gas' : `Time: ${clock(s.t)}`,
    });
    const real = performance.now();
    if (real - lastText > 200) {
      lastText = real;
      updateReadouts();
      nowEl.textContent = describeNow();
      drawGraph();
    }
  }

  /* ---------- Controls ---------- */
  function showMode() {
    for (const m of ['cases', 'explore', 'test'] as Mode[]) ui.showWhen(`[data-only="${m}"]`, st.mode === m);
    ui.showWhen('[data-not-test]', st.mode !== 'test');
    $('[data-graph-panel="abg-graph"]').hidden = st.mode === 'test';
  }
  function showCase() {
    const c = CASES[st.caseId];
    $('[data-case-story]').textContent = c.story;
    $('[data-case-watch]').textContent = c.watch;
    treatBtn.hidden = !c.treat;
    treatBtn.disabled = st.treated;
    treatBtn.textContent = c.treat ? (st.treated ? `${c.treat.label} ✓` : c.treat.label) : '';
    const done = $('[data-treat-done]');
    done.hidden = !st.treated;
    done.textContent = st.treated && c.treat ? c.treat.text : '';
  }
  function setCase(id: string) {
    st.caseId = id;
    st.treated = false;
    st.speed = CASES[id].speed;
    speedCtl.set(st.speed, false);
    st.fio2 = 0.21;
    o2Ctl.set('0.21', false);
    resetModel();
    showCase();
    sim.requestRender();
  }
  caseSel.addEventListener('change', () => setCase(caseSel.value));
  treatBtn.addEventListener('click', () => {
    st.treated = true;
    showCase();
    sim.announce(CASES[st.caseId].treat?.text ?? '');
    sim.play();
  });

  ui.choice<Mode>('abg-mode', (v) => {
    st.mode = v;
    showMode();
    if (v === 'test') {
      if (!question) newQuestion();
    } else if (v === 'cases') {
      resetModel();
      showCase();
    } else resetModel();
    sim.requestRender();
  });
  const speedCtl = ui.choice<Speed>('abg-speed', (v) => {
    st.speed = v;
    setGraphAxes();
    sim.requestRender();
  });
  const o2Ctl = ui.choice<string>('abg-o2', (v) => {
    st.fio2 = Number(v);
    sim.requestRender();
  });
  ui.choice<Units>('abg-units', (v) => {
    st.units = v;
    if (question && checked) showFeedback();
    sim.requestRender();
  });
  ui.toggle('abg-bands', (v) => {
    st.bands = v;
    sim.requestRender();
  });
  const ventCtl = ui.range('abg-vent', (v) => `${v}% of normal`, (v) => {
    st.vent = v;
    sim.requestRender();
  });
  const metCtl = ui.range('abg-met', (v) => (v === 0 ? 'None' : v < 0 ? `Acid: HCO₃⁻ ${v} mmol/L` : `Alkali: HCO₃⁻ +${v} mmol/L`), (v) => {
    st.met = v;
    sim.requestRender();
  });
  const kidCtl = ui.toggle('abg-kidneys', (v) => {
    st.kidneys = v;
    sim.requestRender();
  });
  const chemoCtl = ui.toggle('abg-chemo', (v) => {
    st.chemo = v;
    sim.requestRender();
  });

  /* ---------- Test yourself ---------- */
  const answers: { ph: Reading['ph'] | null; primary: Primary | null; comp: Comp | null } = { ph: null, primary: null, comp: null };
  ui.choice<Reading['ph']>('abg-q1', (v) => (answers.ph = v));
  ui.choice<Comp>('abg-q3', (v) => (answers.comp = v));
  const q2 = $<HTMLSelectElement>('[data-q2]');
  q2.addEventListener('change', () => (answers.primary = (q2.value || null) as Primary | null));
  const feedback = $('[data-feedback]');
  function newQuestion() {
    question = makeQuestion();
    checked = false;
    answers.ph = answers.primary = answers.comp = null;
    for (const name of ['abg-q1', 'abg-q3']) root.querySelectorAll<HTMLInputElement>(`input[data-ctrl="${name}"]`).forEach((i) => (i.checked = false));
    q2.value = '';
    feedback.hidden = true;
    feedback.innerHTML = '';
    $('[data-clue]').textContent = question.clue;
    sim.requestRender();
  }
  $('[data-new-q]').addEventListener('click', newQuestion);
  $('[data-check]').addEventListener('click', () => {
    if (!question) return;
    checked = true;
    showFeedback();
    sim.requestRender();
  });
  function showFeedback() {
    if (!question) return;
    const g = round(question.gas);
    const r = question.reading;
    const okPh = answers.ph === r.ph;
    const okPrim = answers.primary === r.primary;
    const okComp = answers.comp === r.comp;
    const mark = (ok: boolean, given: unknown) => (given == null ? '<span class="abg-skip">–</span>' : ok ? '<span class="abg-ok">✓</span>' : '<span class="abg-no">✗</span>');
    const phWord = { acid: 'acidaemia (pH below 7.35)', normal: 'normal (7.35–7.45)', alk: 'alkalaemia (pH above 7.45)' }[r.ph];
    const compWord = r.comp === 'na' ? 'not applicable' : { none: 'uncompensated', partial: 'partially compensated', full: 'fully compensated' }[r.comp];
    const pDir = g.P > 45 ? 'high: CO₂ is an acid, so this pushes pH down' : g.P < 35 ? 'low: this pushes pH up' : 'normal';
    const hDir = g.H < 22 ? 'low: this pushes pH down' : g.H > 26 ? 'high: this pushes pH up' : 'normal';
    let why = '';
    if (r.primary === 'normal') why = 'All three values are in their normal ranges.';
    else if (r.comp === 'na') why = 'PaCO₂ and HCO₃⁻ both push the pH the same way, so there are two problems at once: a mixed disorder. Neither is compensating for the other.';
    else {
      const resp = r.primary.startsWith('resp');
      const cause = resp ? 'PaCO₂' : 'HCO₃⁻';
      const other = resp ? 'HCO₃⁻' : 'PaCO₂';
      why = `${cause} is the value that explains the pH, so the problem is ${resp ? 'respiratory' : 'metabolic'} (ROME: in respiratory problems pH and PaCO₂ move in opposite directions; in metabolic problems pH and HCO₃⁻ move in the same direction). `;
      if (r.comp === 'none') why += `${other} is normal, so there is no compensation yet.`;
      if (r.comp === 'partial') why += `${other} has moved the opposite way to bring pH back, but pH is still abnormal: partially compensated.`;
      if (r.comp === 'full') why += `${other} has moved the opposite way and pH is back in the normal range: fully compensated. The pH is on the ${g.pH < 7.4 ? 'acid' : 'alkaline'} side of 7.40, which shows which problem came first.`;
    }
    const e = expected(g, r, fmtP);
    const ag = r.primary === 'met-acid' || r.primary === 'mixed-acid' ? `<p><strong>Anion gap</strong> ${g.AG} mmol/L: ${g.AG > 12 ? 'high, so an acid has been added (for example ketones, lactate or a poison).' : 'normal, so bicarbonate has been lost (for example in diarrhoea) or the kidneys cannot excrete acid.'}</p>` : '';
    feedback.innerHTML = `
      <ol class="abg-steps">
        <li>${mark(okPh, answers.ph)} <strong>pH ${g.pH.toFixed(2)}</strong>: ${phWord}.</li>
        <li>${mark(okPrim, answers.primary)} <strong>PaCO₂ ${fmtP(question.gas.P)}</strong> is ${pDir}. <strong>HCO₃⁻ ${g.H}</strong> is ${hDir}. ${why}</li>
        <li>${mark(okComp, answers.comp)} Compensation: <strong>${compWord}</strong>.</li>
      </ol>
      <p class="abg-answer">Answer: <strong>${readingName(r)}</strong></p>
      ${e.text ? `<p><strong>Going further:</strong> ${e.text}</p>` : ''}
      ${ag}`;
    feedback.hidden = false;
    const score = [okPh, okPrim, okComp].filter(Boolean).length;
    sim.announce(`${score} of 3 correct. ${readingName(r)}.`);
  }

  /* ---------- Click for information ---------- */
  const INFO: Record<Hit['id'], [string, string]> = {
    lungs: ['Lungs: the fast control', 'Breathing out CO₂ is the quickest way to change pH. The breathing centre in the brainstem senses CO₂ and H⁺ and changes the rate and depth of breathing within minutes.'],
    blood: ['Blood: the bicarbonate buffer', 'CO₂ reacts with water to form carbonic acid, which splits into H⁺ and HCO₃⁻. The ratio of HCO₃⁻ to CO₂ sets the pH: about 20 to 1 at pH 7.40. The number of dots shows each level.'],
    kidney: ['Kidneys: the slow, powerful control', 'Kidney tubules secrete H⁺ into the urine (carried by phosphate and ammonia) and reabsorb or make HCO₃⁻. They can fully adjust HCO₃⁻, but it takes 3–5 days.'],
    gauge: ['Arterial pH', 'Normal arterial pH is 7.35–7.45. Below 7.35 is acidaemia and above 7.45 is alkalaemia. Values below about 6.8 or above about 7.8 are rarely survivable.'],
    map: ['The acid–base map', 'Each pH is a straight line through the origin, because pH depends only on the ratio of HCO₃⁻ to PaCO₂. The shaded strips show where blood gases fall when the body compensates as expected. The trail shows the path over time.'],
  };
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const hit = hits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (!hit) return sim.hideTooltip();
    const [title, text] = INFO[hit.id];
    sim.showTooltip(x, y, title, `<p>${text}</p>`);
  });

  /* ---------- Controller ---------- */
  const sim = createSimController(root, {
    step,
    render,
    reset() {
      if (st.mode === 'test') {
        newQuestion();
        return;
      }
      if (st.mode === 'cases') {
        st.treated = false;
        st.speed = CASES[st.caseId].speed;
        speedCtl.set(st.speed, false);
        showCase();
      } else {
        st.vent = 100;
        st.met = 0;
        st.kidneys = st.chemo = true;
        ventCtl.set(100, false);
        metCtl.set(0, false);
        kidCtl.set(true, false);
        chemoCtl.set(true, false);
      }
      st.fio2 = 0.21;
      o2Ctl.set('0.21', false);
      resetModel();
    },
  });

  caseSel.value = st.caseId;
  speedCtl.set(st.speed, false);
  showMode();
  showCase();
  resetModel();
  sim.requestRender();
}
