/**
 * Drug levels in the body (pharmacokinetics) simulator.
 *
 * Choose a fictional drug, how it is given, the dose and how often, and how
 * well the patient's kidneys and liver work. The blood level is worked out
 * with a standard one-compartment model (model.ts) and drawn against the
 * therapeutic range, with the level predicted ahead if nothing changes.
 */
import { fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { DRUGS, type DrugId } from './data';
import { Flows, currentRate, drawAll, fmtLevel, type Hit, type Palette, type Pt } from './draw';
import { advance, clonePk, conc, cssAvg, loadingDose, newPk, params, type Dose, type Drug, type PkState, type Route } from './model';

type Speed = 'slow' | 'normal' | 'fast';
const SPEED: Record<Speed, number> = { slow: 0.45, normal: 1, fast: 2.6 };

export function initPk(root: HTMLElement) {
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const ui = controls(root);
  const canvas = $<HTMLCanvasElement>('[data-canvas]');
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  const drugSel = $<HTMLSelectElement>('[data-drug]');
  const nowEl = $('[data-now]');
  const missBtn = $<HTMLButtonElement>('[data-miss]');
  const extraBtn = $<HTMLButtonElement>('[data-extra]');
  const stopBtn = $<HTMLButtonElement>('[data-stop]');

  const COLORS = ['sim-bg', 'sim-text', 'text-faint', 'sim-grid', 'bg-elev', 'border'] as const;
  let pal: Palette;
  let dark = false;
  const readTheme = () => {
    const p = readPalette(COLORS);
    pal = { bg: p['sim-bg'], text: p['sim-text'], faint: p['text-faint'], grid: p['sim-grid'], elev: p['bg-elev'], border: p.border };
    const m = /#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(pal.bg);
    dark = m ? (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 < 110 : false;
  };
  readTheme();
  window.addEventListener('themechange', () => requestAnimationFrame(() => (readTheme(), sim.requestRender())));

  /* ---------- State ---------- */
  const st = {
    drug: 'avelin' as DrugId,
    route: 'oral' as Route,
    dose: 500,
    rate: 70,
    interval: 6,
    load: false,
    kidney: 1,
    liver: 1,
    speed: 'normal' as Speed,
    stopped: false,
  };
  let s: PkState = newPk();
  let doses: Dose[] = [];
  let infSeg: { t: number; rate: number }[] = [];
  let nextT = 0;
  /** When the current regimen (or the patient) last changed, and whether it started with a loading dose. */
  let regStart = 0;
  let regLoaded = false;
  let stoppedAt = 0;
  let past: Pt[] = [];
  let ghost: Pt[] | null = null;
  let future: Pt[] = [];
  let lastPredict = -1;
  let futureDirty = true;
  const flows = new Flows();
  let clock = 0;
  let injectFlash = 0;
  let tabletFlash = 0;
  let yMax = 1;
  let yMaxReady = false;
  const seen = new Set<Dose>();
  let cur = { max: 0, min: Infinity, n: 0 };
  let last: { max: number; min: number } | null = null;
  let lastEvent: { kind: 'missed' | 'extra'; t: number } | null = null;
  let hits: Hit[] = [];

  const drug = (): Drug => DRUGS[st.drug];
  const patient = () => ({ kidney: st.kidney, liver: st.liver });
  const pr = () => params(drug(), patient());
  const hoursPerSec = () => (drug().window / 26) * SPEED[st.speed];
  const stepH = () => drug().window / 2400;
  const infAt = (t: number) => currentRate(infSeg, t);
  const doseRoute = (): Dose['route'] => (st.route === 'oral' ? 'oral' : 'bolus');
  const unitMg = () => drug().dose / 24;

  /* ---------- Dosing plan ---------- */
  function ensureSchedule(until: number) {
    if (st.route === 'infusion' || st.stopped) return;
    while (nextT <= until) {
      doses.push({ t: nextT, mg: st.dose, route: doseRoute() });
      nextT += st.interval;
    }
  }
  function roundTo(v: number, step: number) {
    return Math.max(step, Math.round(v / step) * step);
  }
  function restart(keepGhost: boolean) {
    ghost = keepGhost && past.length > 2 ? past.filter((p) => p.x <= drug().window * 1.05) : keepGhost ? ghost : null;
    s = newPk();
    doses = [];
    infSeg = [];
    seen.clear();
    flows.clear();
    past = [];
    cur = { max: 0, min: Infinity, n: 0 };
    last = null;
    lastEvent = null;
    nextT = 0;
    regStart = 0;
    st.stopped = false;
    stopBtn.textContent = 'Stop the drug';
    const p = pr();
    const target = cssAvg(drug(), p, st.route, st.dose, st.interval, st.rate);
    regLoaded = st.load;
    if (st.route === 'infusion') {
      infSeg.push({ t: 0, rate: st.rate });
      if (st.load) doses.push({ t: 0, mg: roundTo(loadingDose(p, 'infusion', 0, 0, target, drug().Vd), drug().doseStep), route: 'bolus' });
    } else if (st.load) {
      doses.push({ t: 0, mg: roundTo(loadingDose(p, st.route, st.dose, st.interval, target, drug().Vd), drug().doseStep), route: doseRoute() });
      nextT = st.interval;
    }
    ensureSchedule(drug().window * 1.2);
    past.push({ x: 0, y: 0 });
    futureDirty = true;
    yMaxReady = false;
  }
  /** Regimen or patient changed: the level now heads for a new steady state. */
  function changed() {
    regStart = s.t;
    regLoaded = false;
    futureDirty = true;
  }
  function retime() {
    // Drop the planned (not yet given) regular doses and plan again from the last one given
    doses = doses.filter((ds) => s.done.has(ds) || ds.extra || ds.missed);
    const lastGiven = [...doses].reverse().find((ds) => s.done.has(ds) && !ds.extra);
    nextT = lastGiven ? Math.max(lastGiven.t + st.interval, s.t + 1e-6) : s.t + 1e-6;
    ensureSchedule(s.t + drug().window * 1.2);
  }

  /* ---------- Model ---------- */
  function sampleNow() {
    const c = conc(s, drug());
    const lp = past[past.length - 1];
    if (!lp || s.t - lp.x >= drug().window / 700) past.push({ x: s.t, y: c });
    if (past.length > 3500) {
      const w = drug().window;
      past = past.filter((p) => p.x <= 1.2 * w || p.x >= s.t - 1.5 * w);
    }
  }
  function onDoseGiven(ds: Dose) {
    if (ds.route === 'bolus') {
      injectFlash = 1;
      const n = Math.min(30, Math.round(ds.mg / unitMg()));
      for (let i = 0; i < n; i++) flows.add('inject');
    } else tabletFlash = 1;
    if (!ds.extra) {
      if (cur.n > 3) last = { max: cur.max, min: cur.min };
      cur = { max: 0, min: Infinity, n: 0 };
    }
  }
  function step(dt: number) {
    clock += dt;
    const d = drug();
    const p = pr();
    const dtH = dt * hoursPerSec();
    ensureSchedule(s.t + dtH + d.window * 1.2);
    const t0 = s.t;
    const cBefore = conc(s, d);
    advance(s, s.t + dtH, d, p, doses, infAt, stepH());
    for (const ds of doses) {
      if (!seen.has(ds) && s.done.has(ds)) {
        seen.add(ds);
        if (ds.t >= t0 - 1e-6) {
          // Draw the jump from an injection as a straight rise
          if (ds.route === 'bolus') past.push({ x: ds.t, y: cBefore }, { x: ds.t + 1e-4, y: cBefore + ds.mg / d.Vd });
          onDoseGiven(ds);
        }
      }
    }
    const c = conc(s, d);
    cur.max = Math.max(cur.max, c);
    cur.min = Math.min(cur.min, c);
    cur.n++;
    sampleNow();
    // Moving molecules (one dot ≈ 1/24 of a usual dose)
    const u = unitMg();
    const hps = hoursPerSec();
    const absorbed = d.ka * s.G;
    flows.feed('absorb', (absorbed * d.fabs * hps) / u, dt, p.E);
    flows.feed('unabsorbed', (absorbed * (1 - d.fabs) * hps) / u, dt);
    flows.feed('liverOut', (p.CLh * c * hps) / u, dt);
    flows.feed('kidney', (p.CLr * c * hps) / u, dt);
    flows.feed('drip', (infAt(s.t) * hps) / u, dt);
    flows.update(dt);
    injectFlash = Math.max(0, injectFlash - dt * 1.4);
    tabletFlash = Math.max(0, tabletFlash - dt * 1.2);
    // Keep the dose list short
    if (doses.length > 120) doses = doses.filter((ds) => !(s.done.has(ds) || ds.missed) || ds.t > s.t - 2 * d.window);
  }

  function predict() {
    const d = drug();
    const p = pr();
    const [, v1] = view();
    ensureSchedule(v1 + st.interval);
    const c = clonePk(s);
    const out: Pt[] = [{ x: c.t, y: conc(c, d) }];
    const dt = d.window / 320;
    const H = stepH();
    for (let guard = 0; c.t < v1 - 1e-9 && guard < 2000; guard++) {
      advance(c, Math.min(v1, c.t + dt), d, p, doses, infAt, H);
      out.push({ x: c.t, y: conc(c, d) });
    }
    future = out;
    lastPredict = performance.now();
    futureDirty = false;
  }
  function view(): [number, number] {
    const w = drug().window;
    const v0 = Math.max(0, s.t - 0.62 * w);
    return [v0, v0 + w];
  }

  /* ---------- Formatting ---------- */
  const lvl = (c: number) => `${fmtLevel(c * drug().scale)} ${drug().unit}`;
  const hrs = (h: number) => (h >= 72 ? `${(h / 24).toFixed(1)} days` : h >= 10 ? `${Math.round(h)} h` : `${h.toFixed(1)} h`);
  function timeLabel() {
    const t = s.t;
    const txt = t < 72 ? `${t.toFixed(1)} h` : `${(t / 24).toFixed(1)} days`;
    return size.w < 520 ? `t = ${txt}` : `Time since first dose: ${txt}`;
  }
  function zoneOf(c: number) {
    const d = drug();
    if (c > d.mtc) return 'toxic';
    if (c >= d.mec) return 'ok';
    return 'low';
  }

  /* ---------- Readouts ---------- */
  function updateReadouts() {
    const d = drug();
    const p = pr();
    const p0 = params(d, { kidney: 1, liver: 1 });
    const c = conc(s, d);
    const z = zoneOf(c);
    if (s.given === 0 && c < 1e-9) ui.readout('zone', 'No drug given yet');
    else ui.readout('zone', z === 'toxic' ? 'Above the range: toxic' : z === 'ok' ? 'In the therapeutic range: working' : c < d.mec * 0.02 ? 'Almost none left' : 'Below the range: not working', z === 'toxic' ? 'bad' : z === 'ok' ? 'ok' : 'warn');
    ui.readout('level', lvl(c));
    if (st.route === 'infusion') ui.readout('peaks', st.stopped ? 'Drip stopped' : 'Steady drip: no peaks or troughs');
    else if (last) {
      const tone = last.max > d.mtc ? 'bad' : last.min < d.mec ? 'warn' : 'ok';
      ui.readout('peaks', `${fmtLevel(last.max * d.scale)} / ${fmtLevel(last.min * d.scale)} ${d.unit}`, tone);
    } else ui.readout('peaks', 'After the second dose');
    const slow = p.thalf > p0.thalf * 1.15;
    ui.readout('thalf', slow ? `${hrs(p.thalf)} (normally ${hrs(p0.thalf)})` : hrs(p.thalf), slow ? 'warn' : null);
    ui.readout('cl', `${p.CL.toFixed(1)} L/h: kidneys ${Math.round((p.CLr / p.CL) * 100)}%, liver ${Math.round((p.CLh / p.CL) * 100)}%`, p.CL < p0.CL * 0.85 ? 'warn' : null);
    if (st.route === 'oral') ui.readout('f', `${Math.round(p.F * 100)}% of each tablet reaches the blood`, p.F > p0.F * 1.15 ? 'warn' : null);
    else ui.readout('f', '100% (straight into a vein)');
    if (st.stopped) ui.readout('ss', `Stopped: ${(Math.max(0, s.t - stoppedAt) / p.thalf).toFixed(1)} half-lives ago`);
    else if (regLoaded) ui.readout('ss', 'Reached at once (loading dose)', 'ok');
    else {
      const n = (s.t - regStart) / p.thalf;
      const pct = Math.min(100, Math.round((1 - 2 ** -n) * 100));
      ui.readout('ss', `${pct}% of the way (${n.toFixed(1)} half-lives)`, pct >= 94 ? 'ok' : null);
    }
    const tot = s.given;
    if (tot > 0) {
      const pc = (v: number) => `${Math.round((v / tot) * 100)}%`;
      const parts = [`in the body ${pc(s.A)}`];
      if (s.G > tot * 0.005) parts.push(`gut ${pc(s.G)}`);
      parts.push(`changed by the liver ${pc(s.met)}`, `urine ${pc(s.urine)}`);
      if (s.lost > tot * 0.005) parts.push(`never absorbed ${pc(s.lost)}`);
      ui.readout('fate', parts.join(' · '));
    } else ui.readout('fate', '–');
  }

  /* ---------- What is happening ---------- */
  function describeNow() {
    const d = drug();
    const p = pr();
    const p0 = params(d, { kidney: 1, liver: 1 });
    const c = conc(s, d);
    const out: string[] = [];
    if (s.given === 0) return 'Press play to give the first dose.';
    if (st.route === 'oral' && s.G > d.dose * 0.03) {
      out.push(
        p.E > 0.3
          ? `The tablet is being absorbed from the gut. The blood from the gut goes to the liver first, which removes ${Math.round(p.E * 100)}% of the drug before it reaches the rest of the body (the first-pass effect).`
          : `The tablet is being absorbed from the gut into the blood${d.fabs < 0.9 ? `; ${Math.round((1 - d.fabs) * 100)}% of it never gets through the gut wall` : ''}.`,
      );
    }
    if (st.stopped) {
      out.push(`The drug was stopped. With no more doses, the level halves every ${hrs(p.thalf)}, so after 5 half-lives (about ${hrs(5 * p.thalf)}) almost all of it has gone.`);
    } else {
      const z = zoneOf(c);
      if (z === 'toxic') out.push('The level is above the therapeutic range, where toxic side effects become likely. In practice the team would check a blood level, hold doses and review the dose.');
      else if (z === 'low' && s.t > 0.2) out.push('The level is below the therapeutic range, so the drug is not having enough effect.');
      else if (z === 'ok') out.push('The level is in the therapeutic range: high enough to work, low enough to avoid toxic effects.');
      const n = (s.t - regStart) / p.thalf;
      if (!regLoaded && n < 3.3) out.push(`Each dose adds to what is left from the last one, so the level climbs (accumulation). It levels off at steady state after 4–5 half-lives: about ${hrs(5 * p.thalf)} here.`);
      else if (regLoaded && s.t - regStart < 5 * p.thalf) out.push('The loading dose filled the body’s volume of distribution at once, so the level started at steady state instead of building up over 4–5 half-lives.');
      else out.push(st.route === 'infusion' ? 'Steady state: the drip puts in exactly as much drug as the body clears each hour.' : 'Steady state: each dose replaces what was cleared since the last one, so the peaks and troughs repeat.');
      const fut = future.filter((q) => q.x > s.t);
      if (fut.length) {
        const fmax = Math.max(...fut.map((q) => q.y));
        if (fmax > d.mtc && c <= d.mtc) out.push('Warning: the predicted level (dashed line) rises into the toxic range.');
      }
    }
    if (p.CLr < p0.CLr * 0.9) out.push(`The kidneys are working at ${Math.round(st.kidney * 100)}%, so the drug is cleared more slowly: the half-life is ${hrs(p.thalf)} instead of ${hrs(p0.thalf)}${p.thalf > p0.thalf * 1.3 ? ', and the same dose builds up to a higher level' : ''}.`);
    if (p.CLh < p0.CLh * 0.9 && p0.CLh > 1) {
      out.push(
        st.route === 'oral' && p0.E > 0.3
          ? `The liver is working at ${Math.round(st.liver * 100)}%: it removes less on the first pass (${Math.round(p.F * 100)}% of each tablet now reaches the blood instead of ${Math.round(p0.F * 100)}%) and clears the drug more slowly, so levels rise sharply.`
          : `The liver is working at ${Math.round(st.liver * 100)}%, so it clears the drug more slowly.`,
      );
    }
    if (lastEvent && s.t - lastEvent.t < Math.max(st.interval * 1.5, p.thalf)) {
      out.push(
        lastEvent.kind === 'missed'
          ? 'A dose was missed, so the level dips lower than usual before the next dose.'
          : 'An extra dose pushed the level higher than the usual peak. It takes a few half-lives to settle back.',
      );
    }
    if (d.fabs === 0 && st.route === 'oral') out.push(`${d.short} is destroyed in the gut, so tablets do not work.`);
    return out.join(' ');
  }

  /* ---------- Render ---------- */
  let lastText = 0;
  function render() {
    const d = drug();
    const p = pr();
    const now = performance.now();
    if (futureDirty || now - lastPredict > 250) predict();
    const [v0, v1] = view();
    // y axis: room for the toxic range and everything in view
    let top = d.mtc * 1.3;
    for (const arr of [past, future, ghost ?? []]) for (const q of arr) if (q.x >= v0 && q.x <= v1 && q.y * 1.1 > top) top = q.y * 1.1;
    if (!yMaxReady) {
      yMax = top;
      yMaxReady = true;
    } else yMax += (top - yMax) * (top > yMax ? 0.25 : 0.06);
    const css = st.stopped ? null : cssAvg(d, p, st.route, st.dose, st.interval, st.rate);
    hits = drawAll(ctx, size.w, size.h, {
      d,
      pr: p,
      route: st.route,
      C: conc(s, d),
      G: s.G,
      t: s.t,
      past,
      future,
      ghost,
      doses,
      infusion: infSeg,
      css: css && (st.route !== 'oral' || p.F > 0) ? css : null,
      ssMark: st.stopped || regLoaded ? null : regStart + 5 * p.thalf,
      view: [v0, v1],
      yMax,
      kidney: st.kidney,
      liver: st.liver,
      clock,
      injectFlash,
      tabletFlash,
      flows,
      timeLabel: timeLabel(),
      dark,
      pal,
    });
    if (now - lastText > 200) {
      lastText = now;
      updateReadouts();
      nowEl.textContent = describeNow();
    }
  }

  /* ---------- Controls ---------- */
  const doseCtl = ui.range('pk-dose', (v) => `${v} mg`, (v) => {
    st.dose = v;
    // Later doses use the new amount
    for (const ds of doses) if (!s.done.has(ds) && !ds.extra && ds.t > s.t) ds.mg = v;
    changed();
    sim.requestRender();
  });
  const rateCtl = ui.range('pk-rate', (v) => `${v} mg/h`, (v) => {
    st.rate = v;
    if (st.route === 'infusion' && !st.stopped) {
      infSeg = infSeg.filter((x) => x.t < s.t - 1e-9);
      infSeg.push({ t: s.t, rate: v });
    }
    changed();
    sim.requestRender();
  });
  const intervalCtl = ui.choice<string>('pk-interval', (v) => {
    st.interval = Number(v);
    if (!st.stopped) retime();
    changed();
    sim.requestRender();
  });
  const routeCtl = ui.choice<Route>('pk-route', (v) => {
    st.route = v;
    showRoute();
    restart(true);
    sim.requestRender();
  });
  const loadCtl = ui.toggle('pk-load', (v) => {
    st.load = v;
    restart(true);
    sim.requestRender();
  });
  const kidCtl = ui.range('pk-kidney', (v) => `${v}%${v >= 90 ? ' (normal)' : v < 30 ? ' (severe impairment)' : v < 60 ? ' (moderate impairment)' : ' (mild impairment)'}`, (v) => {
    st.kidney = v / 100;
    changed();
    sim.requestRender();
  });
  const livCtl = ui.range('pk-liver', (v) => `${v}%${v >= 90 ? ' (normal)' : v < 30 ? ' (severe disease)' : v < 60 ? ' (moderate disease)' : ' (mild disease)'}`, (v) => {
    st.liver = v / 100;
    changed();
    sim.requestRender();
  });
  const speedCtl = ui.choice<Speed>('pk-speed', (v) => (st.speed = v));

  function showRoute() {
    ui.showWhen('[data-intermittent]', st.route !== 'infusion');
    ui.showWhen('[data-infusion]', st.route === 'infusion');
    missBtn.hidden = extraBtn.hidden = st.route === 'infusion';
    const oral = root.querySelector<HTMLInputElement>('input[data-ctrl="pk-route"][value="oral"]');
    if (oral) {
      oral.disabled = drug().fabs === 0;
      oral.parentElement?.classList.toggle('pk-disabled', oral.disabled);
    }
    $('[data-route-note]').textContent =
      drug().fabs === 0
        ? `${drug().short} cannot be given as a tablet: it is destroyed in the gut.`
        : st.route === 'oral'
          ? 'Swallowed, absorbed from the gut, then carried to the liver before the rest of the body.'
          : st.route === 'bolus'
            ? 'Injected straight into a vein: all of it reaches the blood at once.'
            : 'A steady drip into a vein (continuous infusion).';
  }
  function showDrug() {
    const d = drug();
    $('[data-drug-about]').textContent = d.about;
    $('[data-drug-like]').textContent = d.like;
    $('[data-drug-range]').textContent = `Therapeutic range: ${fmtLevel(d.mec * d.scale)}–${fmtLevel(d.mtc * d.scale)} ${d.unit}`;
  }
  function setDrug(id: DrugId, keepGhost = false) {
    st.drug = id;
    const d = DRUGS[id];
    st.route = d.route;
    st.dose = d.dose;
    st.rate = d.rate;
    st.interval = d.interval;
    st.load = false;
    st.kidney = st.liver = 1;
    const di = doseCtl.input;
    di.min = String(d.doseStep);
    di.max = String(d.doseMax);
    di.step = String(d.doseStep);
    const ri = rateCtl.input;
    ri.min = String(Math.max(1, Math.round(d.rateMax / 40)));
    ri.max = String(d.rateMax);
    ri.step = String(Math.max(1, Math.round(d.rateMax / 40)));
    doseCtl.set(d.dose, false);
    rateCtl.set(d.rate, false);
    intervalCtl.set(String(d.interval), false);
    routeCtl.set(d.route, false);
    loadCtl.set(false, false);
    kidCtl.set(100, false);
    livCtl.set(100, false);
    showDrug();
    showRoute();
    restart(keepGhost);
  }
  drugSel.addEventListener('change', () => {
    setDrug(drugSel.value as DrugId);
    sim.requestRender();
  });

  missBtn.addEventListener('click', () => {
    const nxt = doses.filter((ds) => !s.done.has(ds) && !ds.missed && !ds.extra && ds.t > s.t).sort((a, b) => a.t - b.t)[0];
    if (!nxt) return;
    nxt.missed = true;
    lastEvent = { kind: 'missed', t: nxt.t };
    futureDirty = true;
    sim.announce(`The dose due at ${hrs(nxt.t)} will be missed.`);
    sim.requestRender();
  });
  extraBtn.addEventListener('click', () => {
    if (st.stopped) return;
    doses.push({ t: s.t, mg: st.dose, route: doseRoute(), extra: true });
    lastEvent = { kind: 'extra', t: s.t };
    futureDirty = true;
    sim.announce(`An extra ${st.dose} mg dose was given.`);
    sim.play();
  });
  stopBtn.addEventListener('click', () => {
    if (!st.stopped) {
      st.stopped = true;
      stoppedAt = s.t;
      doses = doses.filter((ds) => s.done.has(ds) || ds.t <= s.t + 1e-9);
      infSeg = infSeg.filter((x) => x.t < s.t - 1e-9);
      infSeg.push({ t: s.t, rate: 0 });
      stopBtn.textContent = 'Restart the drug';
      sim.announce('The drug was stopped.');
    } else {
      st.stopped = false;
      if (st.route === 'infusion') {
        infSeg = infSeg.filter((x) => x.t < s.t - 1e-9);
        infSeg.push({ t: s.t, rate: st.rate });
      } else {
        nextT = s.t + 1e-6;
        ensureSchedule(s.t + drug().window * 1.2);
      }
      stopBtn.textContent = 'Stop the drug';
      sim.announce('The drug was restarted.');
    }
    changed();
    sim.play();
  });

  /* ---------- Click for information ---------- */
  function info(id: Hit['id']): [string, string] {
    const d = drug();
    const p = pr();
    switch (id) {
      case 'gut':
        return ['Stomach and gut', `Tablets dissolve and the drug crosses the gut wall into the blood. ${d.fabs === 0 ? `${d.short} is destroyed here, so it must be injected.` : `${Math.round(d.fabs * 100)}% of ${d.short} gets through the gut wall.`} Blood from the gut goes to the liver before the rest of the body.`];
      case 'liver':
        return ['Liver', `The liver changes (metabolises) drugs into forms the body can remove. For ${d.short} it removes ${Math.round(p.E * 100)}% of the drug in the blood flowing through it each pass, clearing ${p.CLh.toFixed(1)} L of blood per hour. Liver disease lowers this.`];
      case 'kidney':
        return ['Kidneys', `The kidneys filter the blood and remove ${d.short} unchanged in the urine: ${p.CLr.toFixed(1)} L of blood cleared per hour now. When kidney function falls, drugs cleared this way build up unless the dose is lowered or given less often.`];
      case 'blood':
        return ['Heart and blood', `The blood carries the drug around the body. The level measured in a blood sample is the concentration: amount in the body ÷ volume of distribution. Now ${lvl(conc(s, d))}.`];
      case 'tissue':
        return ['Tissues', `Drugs spread out of the blood into the tissues. The volume of distribution (Vd) is the volume the drug seems to fill: ${d.Vd} L for ${d.short}. A large Vd means most of the drug sits in the tissues and a larger loading dose is needed.`];
      case 'bladder':
        return ['Bladder', 'Drug removed by the kidneys collects here in the urine.'];
      case 'drip':
        return ['Into a vein', 'Injections and drips put the drug straight into the blood, so all of the dose reaches it (bioavailability 100%) and there is no first-pass effect.'];
      case 'graph':
        return ['Blood level over time', 'The solid line is what has happened; the dashed line predicts the level if nothing changes. The green band is the therapeutic range: above it toxic effects become likely, below it the drug does not work. The orange dashed line is the average level at steady state.'];
      default:
        return ['Doses', 'Each tablet or drop is one dose. Faded ones are planned, ✕ is a missed dose, orange is an extra dose. For a drip, the band height shows the rate.'];
    }
  }
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const hit = hits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (!hit) return sim.hideTooltip();
    const [title, text] = info(hit.id);
    sim.showTooltip(x, y, title, `<p>${text}</p>`);
  });

  /* ---------- Controller ---------- */
  const sim = createSimController(root, {
    step,
    render,
    reset() {
      restart(true);
    },
  });

  drugSel.value = st.drug;
  speedCtl.set(st.speed, false);
  setDrug(st.drug);
  sim.requestRender();
}
