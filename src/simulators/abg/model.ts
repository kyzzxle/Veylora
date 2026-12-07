/**
 * Acid–base physiology for the blood gas simulator.
 *
 * Chemistry (exact):
 *   pH = 6.1 + log10( HCO3 / (0.03 × PaCO2) )            Henderson–Hasselbalch, PaCO2 in mmHg
 *   SBE = 0.93 × (HCO3 − 24.4 + 14.83 × (pH − 7.4))           standard base excess (Van Slyke)
 *   PaCO2 = 0.863 × VCO2 / VA                                 alveolar ventilation equation
 *   PAO2 = FiO2 × (PB − 47) − PaCO2 / 0.8                     alveolar gas equation
 *   SaO2 from PaO2 by the Severinghaus equation
 *
 * Physiology (textbook rules, used to set the steady states):
 *   CO2 buffering by the blood (immediate):  HCO3 +1 per 10 mmHg PaCO2 rise, −2 per 10 mmHg fall
 *   Kidneys (3–5 days):                      chronic total +3.5 per 10 mmHg rise, −5 per 10 mmHg fall
 *   Breathing in metabolic acidosis:         PaCO2 = 1.5 × HCO3 + 8 (± 2)        Winter's formula
 *   Breathing in metabolic alkalosis:        PaCO2 rises 0.7 per 1 mmol/L HCO3 rise
 *
 * State, in hours:
 *   m  – change in HCO3 caused by a metabolic problem (acid gained or lost)
 *   c  – breathing drive from the chemoreceptors (respiratory compensation, τ = 2 h)
 *   r  – change in HCO3 made by the kidneys (renal compensation, τ = 30 h)
 *   P  – PaCO2, which follows ventilation within minutes (τ = 3 min)
 * Ventilation = normal × v (the breathing problem) × c (compensation).
 * Compensation responds to the primary problem only, so the model settles on
 * the textbook expected values. A teaching model, not a clinical tool.
 */

export const KPA = 0.133322;
export const NORMAL = { pH: [7.35, 7.45], P: [35, 45], H: [22, 26], BE: [-2, 2], PO2: [80, 100], AG: [8, 12] } as const;

const VA0 = 4.315; // L/min, gives PaCO2 40 with VCO2 200 mL/min
const TAU_P = 0.05; // h
const TAU_C = 2; // h
const TAU_R = 30; // h

export interface Inputs {
  /** Ventilation as a multiple of normal, from the breathing problem itself. */
  v: number;
  /** Where the metabolic problem is taking HCO3 (change from 24 mmol/L) … */
  mTarget: number;
  /** … and how fast (hours). */
  mTau: number;
  /** Share of a metabolic acid that is unmeasured anions (1 = ketones/lactate/salicylate, 0 = HCO3 loss). */
  gapFrac: number;
  /** Can the kidneys and the breathing centre compensate? */
  kidneys: boolean;
  chemo: boolean;
  FiO2: number;
  /** Barometric pressure, mmHg (760 at sea level). */
  PB: number;
  /** Alveolar–arterial O2 difference, mmHg (about 10 when healthy). */
  Aa: number;
}

export interface State {
  t: number;
  P: number;
  c: number;
  r: number;
  m: number;
  /** Unmeasured anions above normal (mmol/L). */
  ua: number;
  /** Rate of renal compensation (mmol/L per day), for the drawing. */
  rRate: number;
}

export interface Gas {
  pH: number;
  P: number;
  H: number;
  BE: number;
  PO2: number;
  SaO2: number;
  AG: number;
  Na: number;
  Cl: number;
  /** Hydrogen ion concentration, nmol/L. */
  hIon: number;
}

export const NORMAL_INPUTS: Inputs = { v: 1, mTarget: 0, mTau: 1, gapFrac: 0, kidneys: true, chemo: true, FiO2: 0.21, PB: 760, Aa: 10 };

export const newState = (): State => ({ t: 0, P: 40, c: 1, r: 0, m: 0, ua: 0, rRate: 0 });

/** HCO3 change from CO2 buffering by the blood itself (immediate). */
const buffer = (P: number) => (P > 40 ? 0.1 : 0.2) * (P - 40);

/** PaCO2 the breathing centre aims for when HCO3 is changed by m (so the measured values fit the rules). */
export function compTarget(m: number) {
  if (m < 0) {
    // Solve P = 1.5·H + 8 with H = 24 + m + 0.2·(P − 40)
    return Math.max(10, Math.min(40, (1.5 * (24 + m) - 4) / 0.7));
  }
  // Solve P − 40 = 0.7·(H − 24) with H = 24 + m + 0.1·(P − 40)
  return Math.min(60, 40 + (0.7 / 0.93) * m);
}

export function hco3(s: State) {
  return 24 + s.m + s.r + buffer(s.P);
}

/** Advance the model by dt hours. */
export function step(s: State, inp: Inputs, dt: number) {
  const n = Math.max(1, Math.ceil(dt / 0.01));
  const h = dt / n;
  const r0 = s.r;
  for (let i = 0; i < n; i++) {
    // Metabolic process
    s.m += (inp.mTarget - s.m) * (1 - Math.exp(-h / inp.mTau));
    // Unmeasured anions follow a metabolic acid that is made of them
    const uaTarget = Math.max(0, -s.m) * inp.gapFrac;
    s.ua += (uaTarget - s.ua) * (1 - Math.exp(-h / 0.5));
    // Breathing centre
    const cT = inp.chemo ? 40 / compTarget(s.m) : 1;
    s.c += (cT - s.c) * (1 - Math.exp(-h / TAU_C));
    // PaCO2 follows ventilation
    const PT = 40 / Math.max(0.05, inp.v * s.c);
    s.P += (PT - s.P) * (1 - Math.exp(-h / TAU_P));
    // Kidneys respond to the part of PaCO2 caused by the breathing problem
    const dP = s.P - 40 / s.c;
    const rT = inp.kidneys ? (dP > 0 ? 0.25 : 0.3) * dP : 0;
    s.r += (rT - s.r) * (1 - Math.exp(-h / TAU_R));
    s.t += h;
  }
  if (dt > 0) s.rRate = ((s.r - r0) / dt) * 24;
}

/** Run until steady (used to start a case in a long-standing condition). */
export function settle(s: State, inp: Inputs, hours = 400) {
  step(s, inp, hours);
  s.t = 0;
  s.rRate = 0;
}

export function severinghaus(PO2: number) {
  const p = Math.max(1, PO2);
  return 100 / (23400 / (p * p * p + 150 * p) + 1);
}

export function gas(s: State, inp: Inputs, Na = 140): Gas {
  const H = Math.max(2, hco3(s));
  const P = s.P;
  const pH = 6.1 + Math.log10(H / (0.03 * P));
  const BE = 0.93 * (H - 24.4 + 14.83 * (pH - 7.4));
  const PAO2 = inp.FiO2 * (inp.PB - 47) - P / 0.8;
  const PO2 = Math.max(18, PAO2 - inp.Aa);
  const AG = 10 + s.ua;
  return { pH, P, H, BE, PO2, SaO2: severinghaus(PO2), AG, Na, Cl: Na - H - AG, hIon: 10 ** (9 - pH) };
}

/** Breathing pattern for the drawing: rate (per min) and tidal volume (mL). */
export function breathing(s: State, inp: Inputs) {
  const q = Math.max(0.05, inp.v * s.c);
  const rr = 12 * Math.max(0.1, inp.v) ** 0.8 * Math.max(0.3, s.c) ** 0.3;
  const vt = 150 + (VA0 * 1000 * q) / rr;
  return { rr, vt, q };
}

/**
 * How far each compensation has gone (0–1), or null when none is needed.
 * kidneyDir: +1 keeping HCO3 (for high CO2), −1 excreting HCO3 (for low CO2).
 */
export function compProgress(s: State, inp: Inputs) {
  const cT = inp.chemo ? 40 / compTarget(s.m) : 1;
  const breath = Math.abs(cT - 1) > 0.04 ? Math.max(0, Math.min(1, (s.c - 1) / (cT - 1))) : null;
  const dP = s.P - 40 / s.c;
  const rT = (dP > 0 ? 0.25 : 0.3) * dP;
  const kidney = !inp.kidneys ? null : Math.abs(rT) > 0.6 ? Math.max(0, Math.min(1, s.r / rT)) : Math.abs(s.r) > 0.6 ? 1 : null;
  const kidneyDir = Math.abs(rT) > 0.6 ? Math.sign(rT) : Math.abs(s.r) > 0.6 ? -Math.sign(s.r) : 0;
  return { breath, breathDir: Math.sign(cT - 1), kidney, kidneyDir, kidneyBlocked: !inp.kidneys && Math.abs(rT) > 0.6 };
}

/* ---------- Interpretation (the ROME method nurses are taught) ---------- */

export type Primary = 'normal' | 'resp-acid' | 'resp-alk' | 'met-acid' | 'met-alk' | 'mixed-acid' | 'mixed-alk';
export type Comp = 'none' | 'partial' | 'full' | 'na';
export interface Reading {
  ph: 'acid' | 'normal' | 'alk';
  primary: Primary;
  comp: Comp;
}

export const PRIMARY_NAME: Record<Primary, string> = {
  normal: 'Normal blood gas',
  'resp-acid': 'Respiratory acidosis',
  'resp-alk': 'Respiratory alkalosis',
  'met-acid': 'Metabolic acidosis',
  'met-alk': 'Metabolic alkalosis',
  'mixed-acid': 'Mixed respiratory and metabolic acidosis',
  'mixed-alk': 'Mixed respiratory and metabolic alkalosis',
};
export const COMP_NAME: Record<Comp, string> = { none: 'uncompensated', partial: 'partially compensated', full: 'fully compensated', na: '' };

/** Values are rounded as a lab would report them before they are judged. */
export function round(g: Gas): Gas {
  return { ...g, pH: Math.round(g.pH * 100) / 100, P: Math.round(g.P), H: Math.round(g.H), BE: Math.round(g.BE), PO2: Math.round(g.PO2), AG: Math.round(g.AG), Cl: Math.round(g.Cl) };
}

export function interpret(g: Gas): Reading {
  const ph = g.pH < 7.35 ? 'acid' : g.pH > 7.45 ? 'alk' : 'normal';
  const rAcid = g.P > 45;
  const rAlk = g.P < 35;
  const mAcid = g.H < 22;
  const mAlk = g.H > 26;
  if (rAcid && mAcid) return { ph, primary: 'mixed-acid', comp: 'na' };
  if (rAlk && mAlk) return { ph, primary: 'mixed-alk', comp: 'na' };
  if (ph === 'acid') {
    if (rAcid) return { ph, primary: 'resp-acid', comp: mAlk ? 'partial' : 'none' };
    if (mAcid) return { ph, primary: 'met-acid', comp: rAlk ? 'partial' : 'none' };
  }
  if (ph === 'alk') {
    if (rAlk) return { ph, primary: 'resp-alk', comp: mAcid ? 'partial' : 'none' };
    if (mAlk) return { ph, primary: 'met-alk', comp: rAcid ? 'partial' : 'none' };
  }
  if (ph === 'normal') {
    const acidSide = g.pH < 7.4;
    if (rAcid && mAlk) return { ph, primary: acidSide ? 'resp-acid' : 'met-alk', comp: 'full' };
    if (rAlk && mAcid) return { ph, primary: acidSide ? 'met-acid' : 'resp-alk', comp: 'full' };
  }
  return { ph, primary: 'normal', comp: 'na' };
}

export function readingName(r: Reading) {
  const base = PRIMARY_NAME[r.primary];
  return r.comp === 'na' ? base : `${base}, ${COMP_NAME[r.comp]}`;
}

/**
 * Is a second problem hiding? Compares the PaCO2 or HCO3 with the value the
 * compensation rules predict. Returns a sentence and the second problem, if any.
 */
export function expected(g: Gas, r: Reading, fmtP: (mmHg: number) => string): { text: string; second: Primary | null } {
  if (r.primary === 'met-acid') {
    const e = 1.5 * g.H + 8;
    const second: Primary | null = g.P > e + 2 ? 'resp-acid' : g.P < e - 2 ? 'resp-alk' : null;
    return {
      text: `Winter’s formula: expected PaCO₂ = 1.5 × ${Math.round(g.H)} + 8 = ${fmtP(e)} (± ${fmtP(2)}). ${second ? `The measured PaCO₂ is ${g.P > e ? 'higher' : 'lower'}, so there is a ${PRIMARY_NAME[second].toLowerCase()} as well${second === 'resp-acid' ? ' (breathing is not keeping up)' : ''}.` : 'The measured PaCO₂ fits, so breathing is compensating as expected.'}`,
      second,
    };
  }
  if (r.primary === 'met-alk') {
    const e = 40 + 0.7 * (g.H - 24);
    const second: Primary | null = g.P > e + 5 ? 'resp-acid' : g.P < e - 5 ? 'resp-alk' : null;
    return {
      text: `Expected PaCO₂ = 40 + 0.7 × (${Math.round(g.H)} − 24) = ${fmtP(e)} (± ${fmtP(5)}). ${second ? `The measured value is ${g.P > e ? 'higher' : 'lower'}, so there is a ${PRIMARY_NAME[second].toLowerCase()} as well.` : 'The measured PaCO₂ fits the expected compensation.'}`,
      second,
    };
  }
  if (r.primary === 'resp-acid' || r.primary === 'resp-alk') {
    const d = (g.P - 40) / 10;
    const acid = r.primary === 'resp-acid';
    const acute = 24 + (acid ? 1 : 2) * d;
    const chron = 24 + (acid ? 3.5 : 5) * d;
    const lo = Math.min(acute, chron) - 2;
    const hi = Math.max(acute, chron) + 2;
    const which = Math.abs(g.H - acute) <= 2 ? 'an acute problem (the kidneys have not had time to respond)' : Math.abs(g.H - chron) <= 2 ? 'a chronic problem (the kidneys have fully responded, which takes 3–5 days)' : 'a problem part-way between acute and chronic (the kidneys are still responding)';
    const second: Primary | null = g.H < lo ? 'met-acid' : g.H > hi ? 'met-alk' : null;
    return {
      text: `Expected HCO₃⁻: about ${Math.round(acute)} if acute, about ${Math.round(chron)} if chronic. ${second ? `The measured ${Math.round(g.H)} is ${g.H < lo ? 'lower' : 'higher'} than either, so there is a ${PRIMARY_NAME[second].toLowerCase()} as well.` : `The measured ${Math.round(g.H)} fits ${which}.`}`,
      second,
    };
  }
  return { text: '', second: null };
}
