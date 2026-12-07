/**
 * Cardiac conduction and ECG simulator.
 *
 * One rhythm engine (rhythm.ts) decides when the atria and ventricles are
 * activated. The same events light up the 3D heart (heart3d.ts) and draw the
 * lead II ECG strip (strip.ts), so the two always agree.
 */
import { fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { RHYTHMS } from './data';
import { createHeartView, type HeartView } from './heart3d';
import { Engine, MODE_OF, USES_PR, USES_RATE, FIXED, type ModelTimes, type RhythmId, type VEvent } from './rhythm';
import { drawStrip, WINDOW, type StripState } from './strip';

/** Measured on the 3D model by tools/anatomy/build-heart.mjs (replaced by the file's values once it loads). */
const TIMES: ModelTimes = { qrs: 97, qrsE: 164, qrsX: 140, p: 98, pRetro: 83 };
const DEF = { rhythm: 'nsr' as RhythmId, rate: 75, pr: 160 };
/** Rate and PR set by each rhythm in the list. */
const PRESET: Partial<Record<RhythmId, { rate?: number; pr?: number }>> = {
  nsr: { rate: 75, pr: 160 },
  brady: { rate: 45, pr: 160 },
  tachy: { rate: 125, pr: 140 },
  first: { rate: 70, pr: 280 },
  wenck: { rate: 80, pr: 160 },
  mobitz2: { rate: 80, pr: 180 },
  chb: { rate: 75 },
  pvc: { rate: 72, pr: 160 },
};

export async function initEcg(root: HTMLElement) {
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const ui = controls(root);
  const stripCanvas = $<HTMLCanvasElement>('[data-strip]');
  const { ctx, size } = fitCanvas(stripCanvas, () => sim.requestRender());
  const select = $<HTMLSelectElement>('[data-rhythm]');
  const nowText = $('[data-now]');
  const clearCal = $<HTMLButtonElement>('[data-clear-cal]');
  // Keep the hint in the 3D view, off the ECG strip
  const hint = root.querySelector('[data-hint]');
  if (hint) $('.ecg-view').appendChild(hint);

  let T = 0;
  let speed = 1;
  let heart: HeartView | null = null;
  const engine = new Engine({ ...TIMES }, { rhythm: DEF.rhythm, rate: DEF.rate, pr: DEF.pr / 1000 });
  const strip: StripState = { labels: true, cal: null };
  let dark = false;
  const readTheme = () => {
    const bg = readPalette(['sim-bg'])['sim-bg'];
    const m = /#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(bg);
    dark = m ? (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 < 110 : false;
  };
  readTheme();
  window.addEventListener('themechange', () => requestAnimationFrame(() => (readTheme(), sim.requestRender())));

  /* ---------- Rhythm text ---------- */
  function shownRhythm(): RhythmId {
    const r = engine.s.rhythm;
    if (MODE_OF[r] !== 'sinus') return r;
    if (engine.s.pr > 0.2) return 'first';
    return engine.s.rate < 60 ? 'brady' : engine.s.rate > 100 ? 'tachy' : 'nsr';
  }
  function rhythmName() {
    const r = engine.s.rhythm;
    if (MODE_OF[r] !== 'sinus') return RHYTHMS[r].name;
    const base = engine.s.rate < 60 ? 'Sinus bradycardia' : engine.s.rate > 100 ? 'Sinus tachycardia' : 'Normal sinus rhythm';
    if (engine.s.pr > 0.2) return base === 'Normal sinus rhythm' ? 'First-degree AV block' : `${base} with first-degree AV block`;
    return base;
  }
  function showInfo() {
    const id = shownRhythm();
    if (select.value !== id) select.value = id;
    const info = RHYTHMS[id];
    $('[data-info-name]').textContent = rhythmName();
    $('[data-info-what]').textContent = info.what;
    $('[data-info-clues]').innerHTML = info.clues.map((c) => `<li>${c}</li>`).join('');
    $('[data-info-why]').textContent = info.why;
    const mode = engine.mode;
    ui.showWhen('[data-when="rate"]', USES_RATE.has(mode));
    ui.showWhen('[data-when="pr"]', USES_PR.has(mode));
    ui.showWhen('[data-when="pvc"]', mode === 'sinus' || mode === 'pvc');
    sim.setBadge(rhythmName());
  }

  /* ---------- What is happening now ---------- */
  function describeNow() {
    const mode = engine.modeAt(T);
    if (mode === 'asys') return 'There is no electrical activity, so nothing spreads through the heart and it does not contract. The ECG is a flat line.';
    if (mode === 'vf') return 'Many small waves wander through the ventricles, colliding and breaking up. Parts of the muscle twitch at random, so no blood is pumped.';
    let v: VEvent | undefined;
    for (let i = engine.V.length - 1; i >= 0; i--) {
      if (engine.V[i].t - 0.045 <= T) {
        v = engine.V[i];
        break;
      }
    }
    if (v) {
      const u = T - v.t;
      const tDur = 0.6 * (v.qt - v.qrs);
      const normal = v.kind === 'n';
      if (u < 0 && v.his) return 'The impulse races down the bundle of His and the left and right bundle branches. So little muscle is involved that the ECG stays flat.';
      if (u >= 0 && u < v.qrs) {
        return normal
          ? 'QRS complex: the ventricles depolarise. The septum goes first (left to right), then the Purkinje fibres carry the wave to the inner wall, and it spreads outwards through the muscle. The atria repolarise now too, hidden in the QRS.'
          : 'Wide QRS: this beat started in the ventricle muscle itself, so the wave crawls slowly from cell to cell instead of using the fast Purkinje fibres.';
      }
      if (u >= v.qrs && u < v.qt - tDur) return 'ST segment: all of the ventricular muscle is depolarised and contracting. No wave is moving, so the ECG is flat.';
      if (u >= v.qt - tDur && u < v.qt) {
        return normal
          ? 'T wave: the ventricles repolarise. The outer wall recovers first, so the T wave points the same way as the QRS.'
          : 'T wave: the muscle recovers in the same order it was activated, so this T wave points the opposite way to the QRS.';
      }
    }
    if (mode === 'af') return 'The atria are fibrillating: many small wavelets chase each other around, so the atria quiver instead of contracting. The AV node lets impulses through at random moments.';
    if (mode === 'flutter') return 'One large wave circles the right atrium around the tricuspid valve, five times a second. Each lap makes one sawtooth flutter wave.';
    let a = undefined;
    for (let i = engine.A.length - 1; i >= 0; i--) {
      if (engine.A[i].t <= T) {
        a = engine.A[i];
        break;
      }
    }
    if (a) {
      const u = T - a.t;
      if (u < a.dur) {
        if (a.map === 'e') return 'The impulse also travels backwards up into the atria. This P wave is hidden in the QRS.';
        return mode === 'chb' || mode === 'vt'
          ? 'P wave: the SA node has fired and the atria depolarise, but the impulse never reaches the ventricles. The atria and ventricles are beating independently.'
          : 'P wave: the SA node has fired and a wave of depolarisation spreads across the right atrium, then over Bachmann’s bundle to the left atrium.';
      }
      if (a.conducted && v && v.from === a && T < v.t) return 'PR segment: the impulse is held up in the AV node. The pause lets the atria finish squeezing blood into the ventricles.';
      if (a.blocked && u < 0.45) {
        if (mode === 'chb') return 'The impulse reaches the AV node but nothing gets through to the ventricles: complete heart block.';
        return 'This P wave is not conducted: the impulse is blocked on its way to the ventricles, so no QRS follows. This is a dropped beat.';
      }
    }
    return 'Diastole: the muscle has recovered (repolarised) and is relaxed, and the chambers fill with blood. The ECG is flat.';
  }

  /* ---------- Readouts ---------- */
  let lastReadout = -1;
  function updateReadouts() {
    const mode = engine.modeAt(T);
    ui.readout('rhythm', rhythmName());
    const recent = engine.V.filter((v) => v.t <= T && v.t > T - WINDOW);
    const rrs = recent.slice(1).map((v, i) => v.t - recent[i].t);
    const mean = rrs.length ? rrs.reduce((a, b) => a + b, 0) / rrs.length : 0;
    if (mode === 'vf') ui.readout('hr', 'No organised beats', 'bad');
    else if (mode === 'asys') ui.readout('hr', '0 per minute', 'bad');
    else if (mean) {
      const hr = Math.round(60 / mean);
      ui.readout('hr', `${hr} per minute`, hr < 50 || hr > 120 ? 'warn' : null);
    } else ui.readout('hr', 'Measuring…');

    const aRecent = engine.A.filter((a) => a.map === 'a' && a.t <= T && a.t > T - WINDOW);
    if (mode === 'af') ui.readout('arate', '350–600 per minute (chaotic)', 'warn');
    else if (mode === 'flutter') ui.readout('arate', `${Math.round(60 / FIXED.flutterCL)} per minute (flutter)`, 'warn');
    else if (mode === 'asys') ui.readout('arate', 'None');
    else if (mode === 'svt') ui.readout('arate', `${FIXED.svtRate} per minute (hidden P waves)`);
    else if (aRecent.length > 1) ui.readout('arate', `${Math.round(60 / ((aRecent[aRecent.length - 1].t - aRecent[0].t) / (aRecent.length - 1)))} per minute`);
    else ui.readout('arate', 'Measuring…');

    const prMs = Math.round(engine.s.pr * 1000);
    const pr: Record<string, [string, 'warn' | 'bad' | null]> = {
      sinus: [`${prMs} ms`, prMs > 200 ? 'warn' : null],
      pvc: [`${prMs} ms (none before a PVC)`, prMs > 200 ? 'warn' : null],
      wenck: [`Lengthens ${prMs} → ${prMs + 140} ms, then a beat drops`, 'warn'],
      mobitz2: [`${prMs} ms, then a beat suddenly drops`, 'bad'],
      chb: ['Keeps changing: no link between P and QRS', 'bad'],
      af: ['None: no P waves', null],
      flutter: ['None: flutter waves instead of P waves', null],
      svt: ['P waves hidden in the QRS', null],
      vt: ['None: atria and ventricles beat separately', 'bad'],
      vf: ['—', null],
      asys: ['—', null],
    };
    ui.readout('pr', ...pr[mode]);

    const last = [...recent].reverse().find((v) => v.t + v.qrs <= T) ?? recent[recent.length - 1];
    if (last && mode !== 'vf' && mode !== 'asys') {
      const q = Math.round(last.qrs * 1000);
      ui.readout('qrs', `${q} ms${q >= 120 ? ' (wide)' : ' (narrow)'}`, q >= 120 ? 'warn' : null);
      const rr = mean || last.rr || 0.8;
      const qtc = Math.round((last.qt / Math.sqrt(rr)) * 1000);
      ui.readout('qt', last.kind === 'n' ? `${Math.round(last.qt * 1000)} ms (QTc ${qtc} ms)` : `${Math.round(last.qt * 1000)} ms`);
    } else {
      ui.readout('qrs', '—');
      ui.readout('qt', '—');
    }

    let reg = 'Regular';
    if (mode === 'af') reg = 'Irregularly irregular';
    else if (mode === 'wenck' || mode === 'mobitz2') reg = 'Irregular: grouped beats with pauses';
    else if (mode === 'vf') reg = 'Chaotic';
    else if (mode === 'asys') reg = '—';
    else if (recent.some((v) => v.kind === 'pvc')) reg = 'Irregular: early beats';
    else if (rrs.length > 1) {
      const sd = Math.sqrt(rrs.reduce((s, r) => s + (r - mean) ** 2, 0) / rrs.length);
      if (sd / mean > 0.06) reg = 'Irregular';
    }
    ui.readout('reg', reg, reg === 'Regular' || reg === '—' ? null : 'warn');
  }

  /* ---------- Model ---------- */
  function step(dt: number) {
    T += Math.min(dt, 0.1) * speed;
    engine.advance(T);
  }
  function render() {
    engine.advance(T);
    drawStrip(ctx, size.w, size.h, T, engine, strip, dark);
    heart?.update(engine, T);
    nowText.textContent = describeNow();
    const real = performance.now();
    if (real - lastReadout > 250) {
      lastReadout = real;
      updateReadouts();
    }
    sim.setTime(T);
  }

  /* ---------- Controls ---------- */
  function setRhythm(id: RhythmId) {
    const p = PRESET[id] ?? {};
    if (p.rate) rate.set(p.rate, false);
    if (p.pr) prCtl.set(p.pr, false);
    engine.update({ rhythm: id, rate: rate.value, pr: prCtl.value / 1000 }, T);
    showInfo();
    lastReadout = -1;
    sim.requestRender();
  }
  select.addEventListener('change', () => setRhythm(select.value as RhythmId));
  const rate = ui.range('ecg-rate', (v) => `${v} per min`, (v) => {
    engine.update({ rate: v }, T);
    showInfo();
    sim.requestRender();
  });
  const prCtl = ui.range('ecg-pr', (v) => `${v} ms`, (v) => {
    engine.update({ pr: v / 1000 }, T);
    showInfo();
    sim.requestRender();
  });
  $('[data-add-pvc]').addEventListener('click', () => {
    if (engine.mode === 'sinus' || engine.mode === 'pvc') engine.addPvc(T);
    sim.play();
  });
  const speedCtl = ui.choice<string>('ecg-speed', (v) => (speed = Number(v)));
  const toggles = {
    see: ui.toggle('ecg-see', (v) => heart?.apply({ seeThrough: v })),
    path: ui.toggle('ecg-path', (v) => heart?.apply({ conduction: v })),
    wl: ui.toggle('ecg-wlabels', (v) => ((strip.labels = v), sim.requestRender())),
    hl: ui.toggle('ecg-hlabels', (v) => heart?.apply({ labels: v })),
    vs: ui.toggle('ecg-vessels', (v) => heart?.apply({ vessels: v })),
  };

  /* ---------- Callipers ---------- */
  let dragging = false;
  let downX = 0;
  const sAt = (e: PointerEvent) => {
    const r = stripCanvas.getBoundingClientRect();
    return Math.max(0, Math.min(WINDOW, ((e.clientX - r.left) / r.width) * WINDOW));
  };
  stripCanvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    downX = e.clientX;
    strip.cal = [sAt(e), sAt(e)];
    stripCanvas.setPointerCapture(e.pointerId);
    sim.requestRender();
  });
  stripCanvas.addEventListener('pointermove', (e) => {
    if (!dragging || !strip.cal) return;
    if (Math.abs(e.clientX - downX) > 4) e.preventDefault();
    strip.cal[1] = sAt(e);
    sim.requestRender();
  });
  const endDrag = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(e.clientX - downX) < 4) strip.cal = null;
    clearCal.hidden = !strip.cal;
    if (strip.cal) sim.announce(`Measured ${Math.round(Math.abs(strip.cal[1] - strip.cal[0]) * 1000)} milliseconds.`);
    sim.requestRender();
  };
  stripCanvas.addEventListener('pointerup', endDrag);
  stripCanvas.addEventListener('pointercancel', endDrag);
  clearCal.addEventListener('click', () => {
    strip.cal = null;
    clearCal.hidden = true;
    sim.requestRender();
  });

  const sim = createSimController(root, {
    step,
    render,
    reset() {
      T = 0;
      speed = 1;
      speedCtl.set('1', false);
      rate.set(DEF.rate, false);
      prCtl.set(DEF.pr, false);
      engine.s = { rhythm: DEF.rhythm, rate: DEF.rate, pr: DEF.pr / 1000 };
      engine.reset();
      strip.cal = null;
      clearCal.hidden = true;
      strip.labels = true;
      for (const t of Object.values(toggles)) t.set(true, false);
      heart?.apply({ seeThrough: true, conduction: true, labels: true, vessels: true });
      heart?.home();
      showInfo();
      lastReadout = -1;
    },
  });
  showInfo();

  /* ---------- The 3D heart ---------- */
  sim.setLoading('Loading the 3D heart…');
  try {
    heart = await createHeartView($('[data-three]'), $('[data-labels]'), {
      onPick: (title, text, at) => sim.showTooltip(at.x, at.y, title, `<p>${text}</p>`),
      onMiss: () => sim.hideTooltip(),
      onProgress: (pct) => sim.setLoading(`Loading the 3D heart… ${pct}%`),
    });
    engine.times = { ...heart.times };
    sim.setLoading(null);
    sim.requestRender();
  } catch (err) {
    console.error(err);
    sim.setLoading(null);
    $('[data-no3d]').hidden = false;
  }
}
