/**
 * Pharmacokinetics: how a drug's level in the blood rises and falls.
 *
 * One-compartment model with first-order absorption (the standard teaching
 * model):
 *   gut:   dG/dt = −ka·G
 *   body:  dA/dt = F·ka·G + infusion − (CL/Vd)·A
 *   C = A / Vd                                   (mg/L)
 *   t½ = 0.693 · Vd / CL
 *   F = fraction absorbed × (1 − hepatic extraction)       (first-pass effect)
 * Clearance = kidney clearance + liver clearance. The liver uses the
 * well-stirred model, CLh = Qh·CLint / (Qh + CLint), with liver blood flow
 * Qh = 90 L/h, so liver disease lowers clearance and raises the oral
 * bioavailability of drugs the liver normally removes on the first pass.
 * All drugs here are fictional; their numbers are typical of real drug types.
 */

export const QH = 90; // liver blood flow, L/h

export type Route = 'bolus' | 'infusion' | 'oral';

export interface Drug {
  name: string;
  short: string;
  about: string;
  like: string;
  /** Volume of distribution, L. */
  Vd: number;
  /** Kidney clearance with normal kidneys, L/h. */
  CLr: number;
  /** Fraction of the drug in liver blood removed in one pass, with a normal liver. */
  E: number;
  /** Fraction that crosses the gut wall when swallowed. */
  fabs: number;
  /** Absorption rate constant, per hour. */
  ka: number;
  /** Therapeutic window, mg/L. */
  mec: number;
  mtc: number;
  route: Route;
  dose: number;
  doseMax: number;
  doseStep: number;
  rate: number;
  rateMax: number;
  interval: number;
  /** Hours shown on the graph. */
  window: number;
  /** Unit shown for levels, and the factor from mg/L to it. */
  unit: string;
  scale: number;
}

export interface Patient {
  kidney: number;
  liver: number;
}

export interface Params {
  CLr: number;
  CLh: number;
  CL: number;
  ke: number;
  thalf: number;
  F: number;
  E: number;
}

export function params(d: Drug, p: Patient): Params {
  const clint0 = (QH * d.E) / (1 - d.E);
  const clint = clint0 * p.liver;
  const CLh = (QH * clint) / (QH + clint);
  const E = CLh / QH;
  const CLr = d.CLr * p.kidney;
  const CL = CLr + CLh;
  const ke = CL / d.Vd;
  return { CLr, CLh, CL, ke, thalf: Math.LN2 / ke, F: d.fabs * (1 - E), E };
}

export interface Dose {
  t: number;
  mg: number;
  route: 'bolus' | 'oral';
  missed?: boolean;
  extra?: boolean;
}

export interface PkState {
  t: number;
  G: number;
  A: number;
  /** Cumulative amounts (mg): changed by the liver (first pass and later), excreted unchanged by the kidneys, never absorbed. */
  met: number;
  urine: number;
  lost: number;
  /** Total dose given so far, mg. */
  given: number;
  /** Doses already given. */
  done: Set<Dose>;
}

export const newPk = (): PkState => ({ t: 0, G: 0, A: 0, met: 0, urine: 0, lost: 0, given: 0, done: new Set() });
export const clonePk = (s: PkState): PkState => ({ ...s, done: new Set(s.done) });

/**
 * Advance to time t1, giving any doses that fall due on the way.
 * `infusion(t)` returns the infusion rate (mg/h) at time t.
 */
export function advance(s: PkState, t1: number, d: Drug, pr: Params, doses: Dose[], infusion: (t: number) => number, H = 0.02) {
  for (;;) {
    for (const ds of doses) {
      if (ds.missed || s.done.has(ds) || ds.t > s.t + 1e-9) continue;
      s.done.add(ds);
      if (ds.route === 'bolus') s.A += ds.mg;
      else s.G += ds.mg;
      s.given += ds.mg;
    }
    if (s.t >= t1 - 1e-9) {
      // Snap away rounding error so callers looping until t1 always finish
      s.t = Math.max(s.t, t1);
      break;
    }
    // Step to the next dose time, or by H
    let next = Math.min(t1, s.t + H);
    for (const ds of doses) if (!ds.missed && !s.done.has(ds) && ds.t > s.t && ds.t < next) next = ds.t;
    const h = next - s.t;
    // Gut: exact exponential
    const absorbed = s.G * (1 - Math.exp(-d.ka * h));
    s.G -= absorbed;
    const notAbsorbed = absorbed * (1 - d.fabs);
    const firstPass = absorbed * d.fabs * pr.E;
    const toBlood = absorbed - notAbsorbed - firstPass;
    s.lost += notAbsorbed;
    s.met += firstPass;
    // Body: exact solution with a constant input over the step
    const inf = infusion(s.t);
    const R = inf + toBlood / h;
    const e = Math.exp(-pr.ke * h);
    const A0 = s.A;
    s.A = A0 * e + (R / pr.ke) * (1 - e);
    const eliminated = A0 + R * h - s.A;
    s.met += eliminated * (pr.CLh / pr.CL);
    s.urine += eliminated * (pr.CLr / pr.CL);
    s.given += inf * h;
    s.t = next;
  }
}

export const conc = (s: PkState, d: Drug) => s.A / d.Vd;

/** Average steady-state level for a regimen (mg/L). */
export function cssAvg(d: Drug, pr: Params, route: Route, dose: number, interval: number, rate: number) {
  if (route === 'infusion') return rate / pr.CL;
  const F = route === 'oral' ? pr.F : 1;
  return (F * dose) / (pr.CL * interval);
}

/**
 * Loading dose. For repeated doses: the maintenance dose divided by
 * (1 − e^(−k·τ)), which gives the steady-state peak at once. For an
 * infusion: target level × Vd, given as an injection.
 */
export function loadingDose(pr: Params, route: Route, dose: number, interval: number, target: number, Vd: number) {
  if (route === 'infusion') return target * Vd;
  return dose / (1 - Math.exp(-pr.ke * interval));
}
