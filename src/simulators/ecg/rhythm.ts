/**
 * The rhythm engine: decides when the atria and ventricles are activated,
 * and draws the matching lead II ECG from those same events.
 *
 * Events are generated a few seconds ahead and kept for the last ten seconds,
 * so the ECG strip can be redrawn at any moment.
 *  - An atrial event (A) is one wave of atrial depolarisation: a P wave.
 *  - A ventricular event (V) is one wave of ventricular depolarisation (QRS)
 *    and the repolarisation that follows (T wave). Its time is the start of
 *    the QRS.
 * Atrial fibrillation, atrial flutter and ventricular fibrillation are not
 * separate beats; they are described by the mode in force at each moment.
 *
 * ECG shapes are smooth textbook waveforms for lead II at the standard
 * calibration (25 mm/s, 10 mm/mV). Their timings come from the 3D model:
 * the P wave lasts as long as the atria take to activate, and the QRS as long
 * as the ventricles take.
 */

export type RhythmId =
  | 'nsr'
  | 'brady'
  | 'tachy'
  | 'af'
  | 'flutter'
  | 'svt'
  | 'first'
  | 'wenck'
  | 'mobitz2'
  | 'chb'
  | 'pvc'
  | 'vt'
  | 'vf'
  | 'asys';

/** Activation times measured on the 3D model, in milliseconds. */
export interface ModelTimes {
  /** Normal QRS: first to last ventricular muscle activated. */
  qrs: number;
  /** QRS of a beat from the ectopic left ventricular focus (PVCs, VT). */
  qrsE: number;
  /** QRS of the ventricular escape rhythm. */
  qrsX: number;
  /** Atrial activation from the SA node (P wave). */
  p: number;
  /** Atrial activation starting at the AV node (retrograde P wave). */
  pRetro: number;
}

/** Which activation map of the 3D model an event uses. */
export type MapId = 'a' | 'e' | 'x';

export interface AEvent {
  t: number;
  /** 'a' = from the SA node; 'e' = retrograde from the AV node. */
  map: 'a' | 'e';
  /** P wave duration (s). */
  dur: number;
  /** Conducted to the ventricles. */
  conducted: boolean;
  /** Reached the AV node but was not conducted. */
  blocked: boolean;
}

export type BeatKind = 'n' | 'pvc' | 'esc' | 'vt';
export interface VEvent {
  t: number;
  map: MapId;
  kind: BeatKind;
  /** QRS duration (s). */
  qrs: number;
  /** QT interval (s). */
  qt: number;
  /** Came down the His–Purkinje system (lights the bundle branches). */
  his: boolean;
  /** The P wave it came from, if any, and the PR interval (s). */
  from?: AEvent;
  pr?: number;
  /** Interval from the previous QRS (s), if known. */
  rr?: number;
}

export type Mode = 'sinus' | 'wenck' | 'mobitz2' | 'chb' | 'pvc' | 'af' | 'flutter' | 'svt' | 'vt' | 'vf' | 'asys';

export interface Settings {
  rhythm: RhythmId;
  /** SA node rate (beats per minute) for rhythms driven by the SA node. */
  rate: number;
  /** PR interval (s) for rhythms with conducted P waves. */
  pr: number;
}

export const MODE_OF: Record<RhythmId, Mode> = {
  nsr: 'sinus',
  brady: 'sinus',
  tachy: 'sinus',
  first: 'sinus',
  af: 'af',
  flutter: 'flutter',
  svt: 'svt',
  wenck: 'wenck',
  mobitz2: 'mobitz2',
  chb: 'chb',
  pvc: 'pvc',
  vt: 'vt',
  vf: 'vf',
  asys: 'asys',
};

/** Rhythms whose rate comes from the SA node slider. */
export const USES_RATE = new Set<Mode>(['sinus', 'wenck', 'mobitz2', 'chb', 'pvc']);
/** Rhythms whose PR interval comes from the AV node slider. */
export const USES_PR = new Set<Mode>(['sinus', 'wenck', 'mobitz2', 'pvc']);

/** Fixed rates for rhythms that do not follow the SA node. */
export const FIXED = {
  /** Average ventricular rate in atrial fibrillation. */
  afRate: 105,
  /** Atrial flutter cycle length (s): 300 per minute. */
  flutterCL: 0.2,
  /** Flutter waves per conducted beat (4:1 block). */
  flutterRatio: 4,
  svtRate: 180,
  vtRate: 170,
  /** Ventricular escape rate in complete heart block. */
  escapeRate: 38,
  /** The atria keep beating on their own during VT and VF. */
  dissociatedAtrialRate: 80,
};

const LOOKAHEAD = 4;
const KEEP = 12;

/** Small, repeatable random numbers (so Reset replays the same strip). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** QT interval from the RR interval, using Bazett's formula with a QTc of 0.40 s. */
export const qtFor = (rr: number) => Math.min(0.48, Math.max(0.27, 0.4 * Math.sqrt(rr)));

export class Engine {
  A: AEvent[] = [];
  V: VEvent[] = [];
  /** Mode changes: [from time, mode], oldest first. */
  segments: [number, Mode][] = [];
  private rand = rng(7);
  private genA = 0;
  private genV = 0;
  private cyc = 0;
  private sincePvc = 9;
  private flStart = 0;
  private flWave = 0;
  s: Settings;
  times: ModelTimes;

  constructor(times: ModelTimes, s: Settings) {
    this.times = times;
    this.s = { ...s };
    this.reset();
  }

  get mode(): Mode {
    return MODE_OF[this.s.rhythm];
  }
  modeAt(t: number): Mode {
    let m = this.segments[0]?.[1] ?? this.mode;
    for (const [t0, mode] of this.segments) if (t >= t0) m = mode;
    return m;
  }
  get rrSinus() {
    return 60 / this.s.rate;
  }

  reset() {
    this.A = [];
    this.V = [];
    this.rand = rng(7);
    this.segments = [[0.25, this.mode]];
    this.cyc = 0;
    this.sincePvc = 9;
    this.startMode(0.25);
  }

  /** Apply new settings from time T: future events are replaced, the past is kept. */
  update(s: Partial<Settings>, T: number) {
    const before = this.mode;
    Object.assign(this.s, s);
    const changed = this.mode !== before;
    // The rate and PR sliders do not affect these rhythms
    if (!changed && !USES_RATE.has(this.mode)) return;
    // Keep what has already started; regenerate the rest
    this.A = this.A.filter((e) => e.t <= T);
    this.V = this.V.filter((e) => e.t <= T);
    const lastA = this.A[this.A.length - 1];
    const lastV = this.V[this.V.length - 1];
    let next = T + 0.05;
    if (lastA && !changed) next = Math.max(next, lastA.t + this.rrSinus);
    else if (lastV) next = Math.max(next, lastV.t + Math.min(0.9, lastV.qt + 0.05));
    if (changed) {
      this.segments.push([next, this.mode]);
      this.cyc = 0;
      this.startMode(next);
    } else {
      this.genA = next;
      if (this.mode === 'chb') this.genV = lastV ? lastV.t + 60 / FIXED.escapeRate : next + 0.6;
    }
  }

  /** Insert a premature ventricular beat as soon as the ventricles have recovered after time T. */
  addPvc(T: number) {
    if (this.mode !== 'sinus' && this.mode !== 'pvc') return;
    const rr = this.rrSinus;
    let tp = T + 0.08;
    for (let tries = 0; tries < 3; tries++) {
      const before = this.V.filter((v) => v.t < tp);
      const prev = before[before.length - 1];
      const earliest = prev ? prev.t + Math.max(prev.qt + 0.06, 0.62 * rr) : tp;
      if (earliest <= tp) break;
      tp = earliest;
    }
    // Keep the P waves whose beats came before the PVC, and regenerate the rest
    this.V = this.V.filter((v) => v.t < tp);
    this.A = this.A.filter((a) => a.t + (a.conducted ? this.s.pr : 0) < tp);
    const prev = this.V[this.V.length - 1];
    const v: VEvent = { t: tp, map: 'e', kind: 'pvc', qrs: this.times.qrsE / 1000, qt: 0.42, his: false };
    if (prev) v.rr = tp - prev.t;
    this.V.push(v);
    this.sincePvc = 0;
    const lastA = this.A[this.A.length - 1];
    this.genA = lastA ? lastA.t + rr : tp;
  }

  private startMode(t: number) {
    this.genA = t;
    this.genV = t;
    this.flStart = t;
    this.flWave = 0;
    if (this.mode === 'chb') this.genV = t + 0.6;
  }
  /** When the mode in force at time t began. */
  segStart(t: number) {
    let start = this.segments[0][0];
    for (const [t0] of this.segments) if (t >= t0) start = t0;
    return start;
  }

  /** Generate events up to T + lookahead and forget old ones. */
  advance(T: number) {
    const until = T + LOOKAHEAD;
    const m = this.mode;
    const tm = this.times;
    const P = tm.p / 1000;
    const lastV = () => this.V[this.V.length - 1];
    const refractory = (t: number) => {
      const v = lastV();
      return !!v && t < v.t + v.qt * 0.95;
    };
    const pushV = (v: VEvent) => {
      const prev = lastV();
      if (prev) v.rr = v.t - prev.t;
      this.V.push(v);
    };
    const normalV = (t: number, extra: Partial<VEvent> = {}): VEvent => {
      const prev = lastV();
      const rr = prev ? t - prev.t : 0.8;
      return { t, map: 'a', kind: 'n', qrs: tm.qrs / 1000, qt: qtFor(rr), his: true, ...extra };
    };

    if (m === 'sinus' || m === 'wenck' || m === 'mobitz2' || m === 'pvc') {
      while (this.genA < until) {
        const a: AEvent = { t: this.genA, map: 'a', dur: P, conducted: false, blocked: false };
        const rr = this.rrSinus;
        let pr: number | null = this.s.pr;
        if (m === 'wenck') pr = [this.s.pr, this.s.pr + 0.1, this.s.pr + 0.14, null][this.cyc % 4];
        if (m === 'mobitz2') pr = this.cyc % 4 === 3 ? null : this.s.pr;
        this.A.push(a);
        if (pr !== null && !refractory(a.t + pr)) {
          const v = normalV(a.t + pr, { from: a, pr });
          pushV(v);
          a.conducted = true;
          this.sincePvc++;
          if (m === 'pvc' && this.sincePvc >= 3 && this.rand() < 0.3) {
            const tp = v.t + Math.max(v.qt + 0.06, 0.62 * rr);
            if (tp < a.t + rr + pr - 0.05) {
              pushV({ t: tp, map: 'e', kind: 'pvc', qrs: tm.qrsE / 1000, qt: 0.42, his: false });
              this.sincePvc = 0;
                      }
          }
        } else a.blocked = true;
        this.cyc++;
        this.genA += rr;
      }
    } else if (m === 'chb' || m === 'vt' || m === 'vf') {
      const rr = m === 'chb' ? this.rrSinus : 60 / FIXED.dissociatedAtrialRate;
      while (this.genA < until) {
        this.A.push({ t: this.genA, map: 'a', dur: P, conducted: false, blocked: m === 'chb' });
        this.genA += rr;
      }
      if (m !== 'vf') {
        const vrr = 60 / (m === 'chb' ? FIXED.escapeRate : FIXED.vtRate);
        while (this.genV < until) {
          if (m === 'chb') pushV({ t: this.genV, map: 'x', kind: 'esc', qrs: tm.qrsX / 1000, qt: 0.46, his: false });
          else pushV({ t: this.genV, map: 'e', kind: 'vt', qrs: tm.qrsE / 1000, qt: 0.3, his: false });
          this.genV += vrr;
        }
      }
    } else if (m === 'svt') {
      const rr = 60 / FIXED.svtRate;
      while (this.genV < until) {
        const v = normalV(this.genV);
        pushV(v);
        // The re-entry circuit sends the impulse back up to the atria at the same time: the P wave hides in the QRS
        this.A.push({ t: this.genV + 0.01, map: 'e', dur: tm.pRetro / 1000, conducted: true, blocked: false });
        this.genV += rr;
      }
    } else if (m === 'af') {
      const mean = 60 / FIXED.afRate;
      while (this.genV < until) {
        pushV(normalV(this.genV));
        // Irregularly irregular: the AV node lets through impulses at random intervals
        this.genV += Math.max(0.36, mean * (0.55 + 0.9 * this.rand()));
      }
    } else if (m === 'flutter') {
      const cl = FIXED.flutterCL;
      while (this.flStart + this.flWave * cl < until) {
        const tw = this.flStart + this.flWave * cl;
        if (this.flWave % FIXED.flutterRatio === 0) pushV(normalV(tw + 0.26, { pr: 0.26 }));
        this.flWave++;
      }
    }

    // Forget events that have scrolled off the strip
    const old = T - KEEP;
    if (this.A.length && this.A[0].t < old) this.A = this.A.filter((e) => e.t >= old);
    if (this.V.length && this.V[0].t < old - 1) this.V = this.V.filter((e) => e.t >= old - 1);
    while (this.segments.length > 1 && this.segments[1][0] < old) this.segments.shift();
  }

  /* ---------- The ECG (lead II), in millivolts ---------- */
  ecg(t: number): number {
    let mv = 0;
    for (let i = this.A.length - 1; i >= 0; i--) {
      const a = this.A[i];
      if (a.t > t) continue;
      if (a.t < t - 0.2) break;
      mv += a.map === 'a' ? bump(t, a.t, a.dur, 0.16) : bump(t, a.t + 0.01, a.dur * 0.8, -0.1);
    }
    for (let i = this.V.length - 1; i >= 0; i--) {
      const v = this.V[i];
      if (v.t > t + 0.01) continue;
      if (v.t < t - 0.7) break;
      mv += qrst(t - v.t, v);
    }
    const mode = this.modeAt(t);
    if (mode === 'af') mv += fWaves(t);
    else if (mode === 'flutter') mv += flutterWave(t, this.segStart(t));
    else if (mode === 'vf') mv += vfWave(t);
    // A little natural baseline wander and muscle noise
    mv += 0.02 * Math.sin(2 * Math.PI * 0.23 * t) + 0.006 * Math.sin(2 * Math.PI * 31 * t + Math.sin(7 * t));
    return mode === 'asys' ? mv * 0.8 : mv;
  }
}

/** A smooth hump: amplitude amp, from t0 for dur seconds. */
function bump(t: number, t0: number, dur: number, amp: number) {
  if (t < t0 || t > t0 + dur) return 0;
  const s = Math.sin((Math.PI * (t - t0)) / dur);
  return amp * s * s;
}
/** A hump that rises slowly and falls faster, like a T wave. */
function skewBump(t: number, t0: number, dur: number, amp: number, peakAt = 0.62) {
  if (t < t0 || t > t0 + dur) return 0;
  const u = (t - t0) / dur;
  const w = u < peakAt ? (0.5 * u) / peakAt : 0.5 + (0.5 * (u - peakAt)) / (1 - peakAt);
  const s = Math.sin(Math.PI * w);
  return amp * s * s;
}

/** The QRS complex and T wave of one beat, at time u after the start of the QRS. */
function qrst(u: number, v: VEvent) {
  const q = v.qrs;
  if (v.kind === 'n') {
    const k = q / 0.09;
    const qrs = bump(u, 0, 0.022 * k, -0.1) + bump(u, 0.012 * k, 0.05 * k, 1.35) + bump(u, 0.05 * k, 0.04 * k, -0.3);
    const tDur = 0.6 * (v.qt - q);
    return qrs + skewBump(u, v.qt - tDur, tDur, 0.32);
  }
  if (v.kind === 'esc') {
    // From low in the septum: the main wave travels upwards, away from lead II, so the QRS is mostly negative
    return bump(u, 0, 0.035, 0.15) + skewBump(u, 0.025, q - 0.02, -1.05, 0.45) + skewBump(u, q + 0.03, v.qt - q - 0.03, 0.45);
  }
  // PVC and VT, from high on the left ventricle: wide, mostly positive, with the T wave in the opposite direction
  const amp = v.kind === 'vt' ? 1.45 : 1.6;
  return skewBump(u, 0, q, amp, 0.55) + bump(u, q * 0.85, 0.04, -0.15) + skewBump(u, q * 0.95, v.qt - q * 0.95, v.kind === 'vt' ? -0.45 : -0.55, 0.5);
}

/** Fibrillatory waves: small, irregular, 6–8 per second. */
function fWaves(t: number) {
  return (
    0.045 * Math.sin(2 * Math.PI * 6.1 * t + 1.3 * Math.sin(1.7 * t)) +
    0.035 * Math.sin(2 * Math.PI * 7.7 * t + 0.8) * (0.6 + 0.4 * Math.sin(0.9 * t)) +
    0.02 * Math.sin(2 * Math.PI * 5.3 * t + 2.1)
  );
}
/** Flutter waves: a regular sawtooth at 300 per minute, negative in lead II. */
function flutterWave(t: number, start: number) {
  if (t < start) return 0;
  const u = (((t - start) / FIXED.flutterCL) % 1 + 1) % 1;
  const saw = u < 0.65 ? -u / 0.65 : -1 + (u - 0.65) / 0.35;
  return 0.34 * (saw + 0.5);
}
/** Ventricular fibrillation: chaotic waves of changing size, about 4–7 per second. */
function vfWave(t: number) {
  // The frequency and size drift all the time, so no two waves look alike
  const env = 0.5 + 0.28 * Math.sin(2 * Math.PI * 0.31 * t) + 0.17 * Math.sin(2 * Math.PI * 0.73 * t + 1) + 0.1 * Math.sin(2 * Math.PI * 1.9 * t);
  const ph = 2 * Math.PI * 4.8 * t + 2.2 * Math.sin(2 * Math.PI * 0.45 * t) + 1.1 * Math.sin(2 * Math.PI * 1.3 * t + 0.7);
  return (
    env *
    (0.55 * Math.sin(ph) +
      0.3 * Math.sin(2 * Math.PI * 6.7 * t + 1.7 + 1.5 * Math.sin(2 * Math.PI * 0.6 * t)) +
      0.18 * Math.sin(2 * Math.PI * 3.3 * t + 0.4 * Math.sin(5.1 * t)))
  );
}
