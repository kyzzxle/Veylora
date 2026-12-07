/**
 * Patient cases for the blood gas simulator, and the practice question
 * generator. Each case sets the model inputs from time 0 (and optionally a
 * long-standing condition before it), plus one treatment.
 */
import { gas, interpret, newState, NORMAL_INPUTS, round, settle, step, type Gas, type Inputs, type Reading, type State } from './model';

export type Speed = 'min' | 'hour' | 'day';
/** Model hours per real second at each speed. */
export const SPEED_H: Record<Speed, number> = { min: 1 / 60, hour: 1, day: 12 };

export interface Case {
  name: string;
  group: string;
  story: string;
  /** What the student should notice (shown under the story). */
  watch: string;
  speed: Speed;
  pre?: Partial<Inputs>;
  inputs: Partial<Inputs>;
  treat?: { label: string; text: string; inputs: Partial<Inputs> };
  /** Why the metabolic part is changing, for the live description. */
  metCause?: string;
}

export const CASES: Record<string, Case> = {
  normal: {
    name: 'Healthy adult',
    group: 'Normal',
    story: 'A healthy adult at rest, breathing air at sea level. The body makes about 200 mL of CO₂ a minute, and breathing removes it just as fast.',
    watch: 'Every value sits in its normal range. Try the Explore mode to upset the balance yourself.',
    speed: 'hour',
    inputs: {},
  },
  opioid: {
    name: 'Opioid overdose',
    group: 'Respiratory problems',
    story: 'A young adult is found very drowsy after taking too much of an opioid painkiller. Opioids depress the breathing centre in the brainstem, so breathing becomes slow and shallow and CO₂ builds up.',
    watch: 'PaCO₂ climbs within minutes and pH falls. HCO₃⁻ rises only a little: the kidneys need days to help. Oxygen falls too; try giving oxygen, then naloxone.',
    speed: 'min',
    inputs: { v: 0.67 },
    treat: { label: 'Give naloxone', text: 'Naloxone blocks opioid receptors. Breathing recovers within minutes and the extra CO₂ is breathed out.', inputs: { v: 1 } },
  },
  copd: {
    name: 'COPD flare-up (acute-on-chronic)',
    group: 'Respiratory problems',
    story: 'A person with severe COPD has breathed too little for years, so their PaCO₂ is always high and their kidneys have compensated by keeping extra bicarbonate. Now a chest infection tires them out and their breathing gets worse.',
    watch: 'At the start HCO₃⁻ is already high and pH nearly normal (chronic, compensated). As breathing worsens, PaCO₂ rises faster than the kidneys can follow and pH falls. People who retain CO₂ are usually given controlled oxygen aiming for SpO₂ 88–92%: try 24% or 28%.',
    speed: 'hour',
    pre: { v: 0.75, Aa: 25 },
    inputs: { v: 0.62, Aa: 30 },
    treat: { label: 'Start NIV (BiPAP)', text: 'Non-invasive ventilation helps push air in with each breath, so more CO₂ is breathed out.', inputs: { v: 0.8, Aa: 25 } },
  },
  panic: {
    name: 'Panic attack (hyperventilation)',
    group: 'Respiratory problems',
    story: 'During a panic attack a person breathes fast and deep without needing to, and breathes out CO₂ faster than the body makes it.',
    watch: 'PaCO₂ falls within minutes and pH rises. Low CO₂ narrows blood vessels in the brain and lowers ionised calcium, causing dizziness and tingling in the fingers and around the mouth.',
    speed: 'min',
    inputs: { v: 1.35 },
    treat: { label: 'Slow, calm breathing', text: 'Slowing the breathing lets CO₂ build back up to normal within minutes.', inputs: { v: 1 } },
  },
  altitude: {
    name: 'Trekking to high altitude',
    group: 'Respiratory problems',
    story: 'A trekker arrives at 4,000 m, where the air pressure is about 60% of sea level. Less oxygen reaches the blood, and low oxygen makes them breathe more, which blows off CO₂.',
    watch: 'Use the Days speed. Over 3–5 days the kidneys excrete bicarbonate and pH returns almost to normal: chronic respiratory alkalosis is the one disorder that can be fully compensated.',
    speed: 'day',
    inputs: { PB: 462, v: 1.45, Aa: 5 },
    treat: { label: 'Descend to sea level', text: 'Breathing returns to normal at once, but the kidneys take days to replace the bicarbonate they removed, so for a while the blood is slightly acidic.', inputs: { PB: 760, v: 1, Aa: 10 } },
  },
  dka: {
    name: 'Diabetic ketoacidosis (DKA)',
    group: 'Metabolic problems',
    story: 'A person with type 1 diabetes has missed their insulin for a day. Without insulin the body breaks down fat and makes ketone acids, which use up bicarbonate.',
    watch: 'HCO₃⁻ falls and the anion gap rises (ketones are unmeasured anions). Within hours, deep fast Kussmaul breathing blows off CO₂ to compensate. When insulin is given, watch potassium closely: insulin moves it into cells and it can fall quickly.',
    speed: 'hour',
    inputs: { mTarget: -12, mTau: 5, gapFrac: 1 },
    treat: { label: 'Give insulin and IV fluids', text: 'Insulin stops ketone production, and the ketones are burned, which makes bicarbonate again.', inputs: { mTarget: 0, mTau: 8 } },
    metCause: 'Ketone acids are using up bicarbonate.',
  },
  diarrhoea: {
    name: 'Severe diarrhoea',
    group: 'Metabolic problems',
    story: 'Two days of severe diarrhoea. Fluid from the intestines is rich in bicarbonate, so bicarbonate is lost from the body and chloride takes its place in the blood.',
    watch: 'A metabolic acidosis like DKA, but the anion gap stays normal because chloride rises as bicarbonate falls (a hyperchloraemic acidosis).',
    speed: 'hour',
    inputs: { mTarget: -9, mTau: 12, gapFrac: 0 },
    treat: { label: 'Replace fluids and salts', text: 'With fluid and salts replaced, the gut stops losing bicarbonate and the kidneys gradually make it again.', inputs: { mTarget: 0, mTau: 16 } },
    metCause: 'Bicarbonate is being lost in the diarrhoea.',
  },
  vomiting: {
    name: 'Repeated vomiting',
    group: 'Metabolic problems',
    story: 'Repeated vomiting, for example from a blocked stomach outlet. Stomach acid (hydrochloric acid) is lost, which leaves extra bicarbonate behind, and chloride, potassium and fluid are lost too.',
    watch: 'HCO₃⁻ rises and chloride falls. Breathing slows a little to keep CO₂ (respiratory compensation), but it cannot slow much because oxygen would fall.',
    speed: 'hour',
    inputs: { mTarget: 12, mTau: 16 },
    treat: { label: 'IV saline with potassium', text: 'Once chloride, potassium and fluid are replaced, the kidneys can excrete the extra bicarbonate.', inputs: { mTarget: 0, mTau: 20 } },
    metCause: 'Losing stomach acid leaves extra bicarbonate in the blood.',
  },
  ckd: {
    name: 'Chronic kidney disease',
    group: 'Metabolic problems',
    story: 'Damaged kidneys cannot excrete all the acid the body makes each day, or make enough new bicarbonate, so bicarbonate stays low.',
    watch: 'Breathing compensates (PaCO₂ is low), but the kidneys, the body’s usual long-term fix, are the problem. Oral bicarbonate is a common treatment.',
    speed: 'day',
    pre: { mTarget: -8, mTau: 100, gapFrac: 0.5, kidneys: false },
    inputs: { mTarget: -8, mTau: 100, gapFrac: 0.5, kidneys: false },
    treat: { label: 'Oral sodium bicarbonate', text: 'Bicarbonate tablets replace the bicarbonate the kidneys cannot make.', inputs: { mTarget: -2, mTau: 48 } },
    metCause: 'The kidneys cannot excrete the day’s acid, so bicarbonate stays low.',
  },
  aspirin: {
    name: 'Aspirin (salicylate) overdose',
    group: 'Mixed problems',
    story: 'Salicylate directly stimulates the breathing centre, causing a respiratory alkalosis. As poisoning goes on, it disturbs metabolism so that acids build up: a metabolic acidosis with a high anion gap.',
    watch: 'Two problems pulling in opposite directions: pH can look nearly normal while PaCO₂ and HCO₃⁻ are both far from normal. Winter’s formula reveals the second problem.',
    speed: 'hour',
    inputs: { v: 1.7, mTarget: -8, mTau: 4, gapFrac: 1 },
    treat: { label: 'IV sodium bicarbonate', text: 'Bicarbonate makes the blood and urine more alkaline, which keeps salicylate out of the brain and helps the kidneys excrete it.', inputs: { v: 1.3, mTarget: -1, mTau: 3 } },
    metCause: 'Salicylate poisoning is making acids build up.',
  },
  arrest: {
    name: 'Cardiac arrest',
    group: 'Mixed problems',
    story: 'During a cardiac arrest, tissues get too little oxygen and make lactic acid, and CO₂ is not cleared well. Both push the pH down.',
    watch: 'PaCO₂ rises and HCO₃⁻ falls at the same time, so pH drops very low: neither system can compensate for the other. In resuscitation 100% oxygen is given: try 60%.',
    speed: 'min',
    inputs: { v: 0.6, chemo: false, mTarget: -10, mTau: 0.25, gapFrac: 1, Aa: 60 },
    treat: { label: 'Restore circulation and ventilate', text: 'With circulation and breathing restored, CO₂ is cleared within minutes; the liver clears the lactate over hours.', inputs: { v: 1.1, chemo: true, mTarget: 0, mTau: 2, Aa: 15 } },
    metCause: 'Tissues short of oxygen are making lactic acid.',
  },
};

export const CASE_GROUPS = ['Normal', 'Respiratory problems', 'Metabolic problems', 'Mixed problems'] as const;

/* ---------- Practice questions ---------- */

export interface Question {
  gas: Gas;
  s: State;
  inp: Inputs;
  reading: Reading;
  /** A short clinical clue. */
  clue: string;
  gapFrac: number;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

type Gen = () => { inp: Partial<Inputs>; hours: number; clue: string };
const GENS: Gen[] = [
  () => ({ inp: { v: rnd(0.67, 0.76) }, hours: 1, clue: pick(['Drowsy after an opioid overdose.', 'Weak breathing muscles after a high spinal injury.', 'Heavily sedated after surgery.']) }),
  () => ({ inp: { v: rnd(0.58, 0.72) }, hours: rnd(30, 60), clue: 'Breathing has been poor for a day or two.' }),
  () => ({ inp: { v: rnd(0.68, 0.8), Aa: 25 }, hours: 300, clue: 'Long-standing severe COPD.' }),
  () => ({ inp: { v: rnd(1.25, 1.35) }, hours: 0.5, clue: pick(['A panic attack.', 'Severe pain, breathing fast.', 'Early in an asthma attack.']) }),
  () => ({ inp: { v: rnd(1.4, 1.7), PB: 462, Aa: 5 }, hours: 300, clue: 'Has lived at high altitude for weeks.' }),
  () => ({ inp: { mTarget: rnd(-14, -7), mTau: 2, gapFrac: 1, chemo: false }, hours: 1.5, clue: 'Just collapsed; breathing has not yet responded.' }),
  () => ({ inp: { mTarget: rnd(-14, -6), mTau: 3, gapFrac: pick([0, 1]) }, hours: 24, clue: pick(['Unwell for a day.', 'Type 1 diabetes, missed insulin.', 'Severe diarrhoea for a day.']) }),
  () => ({ inp: { mTarget: rnd(7, 14), mTau: 3 }, hours: 24, clue: pick(['Vomiting for a day.', 'Taking high doses of a diuretic.']) }),
  () => ({ inp: { mTarget: rnd(7, 12), mTau: 2, chemo: false }, hours: 1, clue: 'Given a large dose of bicarbonate an hour ago.' }),
  () => ({ inp: { v: rnd(0.55, 0.7), mTarget: rnd(-10, -5), mTau: 0.5, gapFrac: 1, chemo: false }, hours: 0.5, clue: pick(['Cardiac arrest, during CPR.', 'Severe sepsis and exhausted breathing.']) }),
  () => ({ inp: { v: rnd(1.4, 1.7), mTarget: rnd(6, 10), mTau: 1 }, hours: 4, clue: 'Vomiting and very anxious, breathing fast.' }),
  () => ({ inp: {}, hours: 1, clue: 'A healthy volunteer.' }),
];

/** A clear-cut practice blood gas (values near the cut-offs are skipped). */
export function makeQuestion(): Question {
  for (let tries = 0; tries < 200; tries++) {
    const g = pick(GENS)();
    const inp: Inputs = { ...NORMAL_INPUTS, ...g.inp };
    const s = newState();
    step(s, inp, g.hours);
    const raw = gas(s, inp);
    const gs = round(raw);
    // Skip values that sit right on a cut-off once rounded
    const near =
      Math.abs(raw.pH - 7.345) < 0.006 || Math.abs(raw.pH - 7.455) < 0.006 || Math.abs(raw.pH - 7.4) < 0.01 ||
      Math.abs(raw.P - 34.5) < 0.6 || Math.abs(raw.P - 45.5) < 0.6 || Math.abs(raw.H - 21.5) < 0.3 || Math.abs(raw.H - 26.5) < 0.3;
    if (near && g.clue !== 'A healthy volunteer.') continue;
    return { gas: raw, s, inp, reading: interpret(gs), clue: g.clue, gapFrac: inp.gapFrac };
  }
  const s = newState();
  return { gas: gas(s, NORMAL_INPUTS), s, inp: { ...NORMAL_INPUTS }, reading: interpret(round(gas(s, NORMAL_INPUTS))), clue: 'A healthy volunteer.', gapFrac: 0 };
}

export { settle };
