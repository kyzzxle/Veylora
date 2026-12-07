/**
 * The four fictional drugs. Each one behaves like a familiar type of real
 * medicine, so the patterns are true to life, but no real drug or real dose
 * is shown.
 *
 * Checks (normal kidneys and liver, from params() in model.ts):
 *   Avelin   Vd 40 L,  CL 6.9 L/h,  t½ 4.0 h,  F 0.90, Css 10.8 mg/L on 500 mg every 6 h (window 5–20)
 *   Cardoxin Vd 300 L, CL 5.8 L/h,  t½ 36 h,   F 0.71, Css 1.28 mg/L on 250 mg daily (window 0.8–2.0); 70% kidney
 *   Fentrex  Vd 20 L,  CL 13.9 L/h, t½ 1.0 h,  injection only, Css 5.0 mg/L on 70 mg/h (window 2–10)
 *   Prolanol Vd 300 L, CL 69.5 L/h, t½ 3.0 h,  F 0.25 (high first pass), Css 90 µg/L on 150 mg every 6 h
 */
import type { Drug } from './model';

export type DrugId = 'avelin' | 'cardoxin' | 'fentrex' | 'prolanol';

export const DRUGS: Record<DrugId, Drug> = {
  avelin: {
    name: 'Avelin (everyday tablet)',
    short: 'Avelin',
    about: 'A tablet with a 4-hour half-life and a wide safe range, taken several times a day. The liver clears about two thirds of it and the kidneys one third.',
    like: 'Behaves like many everyday tablets that are taken every 6 to 8 hours.',
    Vd: 40,
    CLr: 2.08,
    E: 0.054,
    fabs: 0.95,
    ka: 1.5,
    mec: 5,
    mtc: 20,
    route: 'oral',
    dose: 500,
    doseMax: 1500,
    doseStep: 50,
    rate: 70,
    rateMax: 200,
    interval: 6,
    window: 48,
    unit: 'mg/L',
    scale: 1,
  },
  cardoxin: {
    name: 'Cardoxin (narrow safe range, long half-life)',
    short: 'Cardoxin',
    about: 'A once-daily heart drug with a 36-hour half-life and a narrow gap between the level that works and the level that is toxic. The kidneys clear 70% of it unchanged.',
    like: 'Behaves like real drugs with a narrow therapeutic range that nurses monitor with blood levels.',
    Vd: 300,
    CLr: 4.05,
    E: 0.019,
    fabs: 0.72,
    ka: 0.8,
    mec: 0.8,
    mtc: 2,
    route: 'oral',
    dose: 250,
    doseMax: 750,
    doseStep: 25,
    rate: 10,
    rateMax: 40,
    interval: 24,
    window: 288,
    unit: 'mg/L',
    scale: 1,
  },
  fentrex: {
    name: 'Fentrex (short-acting injection)',
    short: 'Fentrex',
    about: 'An injection with a 1-hour half-life. It is destroyed in the gut, so it cannot be given as a tablet. A steady drip (infusion) keeps the level even.',
    like: 'Behaves like short-acting drugs that are given by continuous infusion in hospital.',
    Vd: 20,
    CLr: 6.93,
    E: 0.077,
    fabs: 0,
    ka: 1,
    mec: 2,
    mtc: 10,
    route: 'infusion',
    dose: 100,
    doseMax: 300,
    doseStep: 10,
    rate: 70,
    rateMax: 200,
    interval: 4,
    window: 16,
    unit: 'mg/L',
    scale: 1,
  },
  prolanol: {
    name: 'Prolanol (high first-pass effect)',
    short: 'Prolanol',
    about: 'A tablet that the liver removes so efficiently that three quarters of each swallowed dose is destroyed before it reaches the rest of the body. The injection dose is therefore much smaller than the tablet dose.',
    like: 'Behaves like real drugs with a high first-pass effect, whose tablet and injection doses differ.',
    Vd: 300,
    CLr: 2,
    E: 0.75,
    fabs: 1,
    ka: 1.2,
    mec: 0.04,
    mtc: 0.2,
    route: 'oral',
    dose: 150,
    doseMax: 400,
    doseStep: 10,
    rate: 6,
    rateMax: 20,
    interval: 6,
    window: 48,
    unit: 'µg/L',
    scale: 1000,
  },
};

export const DRUG_IDS = Object.keys(DRUGS) as DrugId[];
