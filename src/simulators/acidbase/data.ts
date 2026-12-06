/**
 * Chemistry for the acids and bases simulator (25 °C, activity ≈ concentration).
 *
 * Every solution is described by what is really in it: weak acid systems
 * (total concentration and Ka values), weak bases (Kb) and a net amount of
 * fully dissociated ions such as Na⁺ or Cl⁻. The pH comes from the charge
 * balance  [H₃O⁺] + [cations] = [OH⁻] + [anions], solved numerically.
 * The net strong-ion amount is chosen so each solution starts at its typical
 * pH; diluting then divides every concentration by the same factor. This is
 * why a strong acid moves 1 pH unit per 10× dilution, a weak acid about 0.5,
 * and a buffer hardly moves at all.
 */

export const KW = 1e-14;

/** A weak acid system (monoprotic or polyprotic): total concentration and successive Ka values. */
export interface AcidSystem {
  C: number;
  Ka: number[];
}
/** A weak base B + H₂O ⇌ BH⁺ + OH⁻. */
export interface BaseSystem {
  C: number;
  Kb: number;
}
export type Behaviour = 'strong-acid' | 'weak-acid' | 'buffer' | 'neutral' | 'weak-base' | 'suspension' | 'strong-base';

export interface Substance {
  name: string;
  ph: number;
  behaviour: Behaviour;
  acids?: AcidSystem[];
  bases?: BaseSystem[];
  /** For a suspension: how many times more solid there is than dissolves. */
  reserve?: number;
  what: string;
}

/** Typical values; real products vary with brand and concentration. */
export const SUBSTANCES: Substance[] = [
  { name: 'Stomach acid', ph: 1.5, behaviour: 'strong-acid', what: 'Mostly hydrochloric acid, a strong acid.' },
  { name: 'Lemon juice', ph: 2.2, behaviour: 'weak-acid', acids: [{ C: 0.3, Ka: [7.4e-4, 1.7e-5, 4.0e-7] }], what: 'About 0.3 M citric acid, a weak acid, plus some potassium citrate.' },
  { name: 'Cola', ph: 2.5, behaviour: 'weak-acid', acids: [{ C: 0.006, Ka: [7.1e-3, 6.3e-8, 4.5e-13] }], what: 'Phosphoric acid (about 0.006 M) gives cola its sharp taste.' },
  { name: 'Vinegar', ph: 2.4, behaviour: 'weak-acid', acids: [{ C: 0.85, Ka: [1.8e-5] }], what: 'About 5% (0.85 M) acetic acid, a weak acid: under 1% of its molecules give up H⁺.' },
  { name: 'Orange juice', ph: 3.5, behaviour: 'weak-acid', acids: [{ C: 0.05, Ka: [7.4e-4, 1.7e-5, 4.0e-7] }], what: 'Citric acid with potassium citrate, so it is partly buffered.' },
  { name: 'Black coffee', ph: 5.0, behaviour: 'buffer', acids: [{ C: 0.006, Ka: [1e-4] }], what: 'Chlorogenic and other weak acids, partly neutralized by minerals: a weak buffer.' },
  { name: 'Milk', ph: 6.6, behaviour: 'buffer', acids: [{ C: 0.02, Ka: [7.1e-3, 6.3e-8, 4.5e-13] }], what: 'Phosphates and proteins buffer milk close to pH 6.6.' },
  { name: 'Pure water', ph: 7.0, behaviour: 'neutral', what: 'Water ionizes very slightly: [H₃O⁺] = [OH⁻] = 1 × 10⁻⁷ M.' },
  { name: 'Blood', ph: 7.4, behaviour: 'buffer', acids: [{ C: 0.0252, Ka: [7.9e-7, 4.7e-11] }], what: 'The carbonic acid / hydrogencarbonate buffer keeps blood between pH 7.35 and 7.45.' },
  { name: 'Seawater', ph: 8.1, behaviour: 'buffer', acids: [{ C: 0.0023, Ka: [1.4e-6, 1.1e-9] }], what: 'Dissolved carbonate buffers the ocean (constants for seawater).' },
  { name: 'Baking soda solution', ph: 8.3, behaviour: 'buffer', acids: [{ C: 0.1, Ka: [4.5e-7, 4.7e-11] }], what: 'Sodium hydrogencarbonate (NaHCO₃) can act as an acid or a base, so its pH barely changes.' },
  { name: 'Milk of magnesia', ph: 10.5, behaviour: 'suspension', reserve: 4000, what: 'Solid magnesium hydroxide that barely dissolves; the undissolved solid tops up the OH⁻.' },
  { name: 'Household ammonia', ph: 11.5, behaviour: 'weak-base', bases: [{ C: 0.56, Kb: 1.8e-5 }], what: 'Ammonia is a weak base: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻.' },
  { name: 'Bleach', ph: 12.5, behaviour: 'strong-base', acids: [{ C: 0.7, Ka: [3.0e-8] }], what: 'Sodium hypochlorite with added sodium hydroxide, a strong base.' },
  { name: 'Drain cleaner (lye)', ph: 13.5, behaviour: 'strong-base', what: 'Concentrated sodium hydroxide, a strong base.' },
];

/** Average negative charge per molecule of a polyprotic acid at a given [H₃O⁺]. */
function anionCharge(Ka: number[], h: number) {
  // Fractions α₀…αₙ: terms t₀ = 1, t₁ = Ka₁/h, t₂ = Ka₁Ka₂/h², …
  let t = 1;
  let sum = 1;
  let weighted = 0;
  Ka.forEach((k, i) => {
    t *= k / h;
    sum += t;
    weighted += (i + 1) * t;
  });
  return weighted / sum;
}

interface Mixture {
  acids?: AcidSystem[];
  bases?: BaseSystem[];
  /** Net fully dissociated ions: positive = extra Na⁺/K⁺, negative = extra Cl⁻. */
  S: number;
}

/** Charge excess (positive charges minus negative) at a trial [H₃O⁺]. */
function chargeExcess(m: Mixture, h: number) {
  let pos = h + Math.max(0, m.S);
  let neg = KW / h + Math.max(0, -m.S);
  for (const a of m.acids ?? []) neg += a.C * anionCharge(a.Ka, h);
  for (const b of m.bases ?? []) {
    const oh = KW / h;
    pos += (b.C * b.Kb) / (b.Kb + oh);
  }
  return pos - neg;
}

/** pH of a mixture, by bisection on log[H₃O⁺] (charge excess falls as pH rises). */
export function solvePH(m: Mixture) {
  let lo = -2; // pH
  let hi = 16;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (chargeExcess(m, 10 ** -mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Net strong-ion amount that gives a substance its typical pH. */
function fittedS(s: Substance) {
  const h = 10 ** -s.ph;
  return -chargeExcess({ acids: s.acids, bases: s.bases, S: 0 }, h);
}
const S0 = SUBSTANCES.map(fittedS);

/** pH of an everyday solution after diluting it `factor` times with pure water. */
export function dilutedPH(index: number, factor: number) {
  const s = SUBSTANCES[index];
  if (s.behaviour === 'suspension') {
    // Solid keeps dissolving until it runs out, holding [OH⁻] steady.
    const S = S0[index] * Math.min(1, (s.reserve ?? 1) / factor);
    return solvePH({ S });
  }
  const scale = (c: number) => c / factor;
  return solvePH({
    acids: s.acids?.map((a) => ({ C: scale(a.C), Ka: a.Ka })),
    bases: s.bases?.map((b) => ({ C: scale(b.C), Kb: b.Kb })),
    S: scale(S0[index]),
  });
}

export type Indicator = 'universal' | 'phenolphthalein' | 'bromothymol' | 'methylorange' | 'litmus';

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * Math.min(1, Math.max(0, t)))) as RGB;
const css = (c: RGB, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

/** Indicator colour (and a plain-English name) for a given pH. Transition ranges follow standard references. */
export function indicatorColour(ind: Indicator, ph: number): { fill: string; name: string } {
  switch (ind) {
    case 'universal': {
      const stops: [number, RGB, string][] = [
        [0, [200, 30, 40], 'red'],
        [3, [240, 110, 30], 'orange'],
        [5, [235, 200, 40], 'yellow'],
        [7, [70, 170, 70], 'green'],
        [9, [40, 120, 200], 'blue'],
        [11, [70, 60, 170], 'indigo'],
        [14, [120, 40, 150], 'violet'],
      ];
      for (let i = 0; i < stops.length - 1; i++) {
        const [p0, c0, n0] = stops[i];
        const [p1, c1, n1] = stops[i + 1];
        if (ph <= p1 || i === stops.length - 2) {
          const t = (ph - p0) / (p1 - p0);
          return { fill: css(mix(c0, c1, t), 0.75), name: t < 0.5 ? n0 : n1 };
        }
      }
      return { fill: css([120, 40, 150], 0.75), name: 'violet' };
    }
    case 'phenolphthalein': {
      if (ph < 8.2) return { fill: 'rgba(255,255,255,0.12)', name: 'colourless' };
      const t = (ph - 8.2) / 1.8;
      return { fill: css(mix([250, 200, 220], [220, 30, 130], t), 0.25 + 0.55 * Math.min(1, t)), name: t < 0.5 ? 'pale pink' : 'pink-magenta' };
    }
    case 'bromothymol':
      if (ph < 6.0) return { fill: css([230, 200, 40], 0.75), name: 'yellow' };
      if (ph <= 7.6) return { fill: css(mix([230, 200, 40], [40, 110, 200], (ph - 6) / 1.6), 0.75), name: 'green' };
      return { fill: css([40, 110, 200], 0.75), name: 'blue' };
    case 'methylorange':
      if (ph < 3.1) return { fill: css([210, 40, 40], 0.75), name: 'red' };
      if (ph <= 4.4) return { fill: css(mix([210, 40, 40], [240, 200, 40], (ph - 3.1) / 1.3), 0.75), name: 'orange' };
      return { fill: css([240, 200, 40], 0.75), name: 'yellow' };
    case 'litmus':
      if (ph < 4.5) return { fill: css([200, 40, 60], 0.7), name: 'red' };
      if (ph <= 8.3) return { fill: css(mix([200, 40, 60], [50, 80, 190], (ph - 4.5) / 3.8), 0.7), name: 'purple' };
      return { fill: css([50, 80, 190], 0.7), name: 'blue' };
  }
}

/** Acids that can go in the titration flask (25.0 mL, 0.100 M). */
export const TITRANTS = {
  hcl: { name: 'Hydrochloric acid (HCl)', short: 'HCl', Ka: null as number | null },
  acetic: { name: 'Ethanoic (acetic) acid', short: 'CH₃COOH', Ka: 1.8e-5 as number | null },
};
export type AcidId = keyof typeof TITRANTS;

/** pH after adding Vb mL of Cb M NaOH to Va mL of Ca M acid. */
export function titrationPH(Vb: number, acid: AcidId = 'hcl', Va = 25, Ca = 0.1, Cb = 0.1) {
  const V = Va + Vb;
  const Na = (Cb * Vb) / V;
  const CA = (Ca * Va) / V;
  const Ka = TITRANTS[acid].Ka;
  // HCl is fully dissociated: its Cl⁻ counts as a strong anion.
  if (Ka === null) return solvePH({ S: Na - CA });
  return solvePH({ acids: [{ C: CA, Ka: [Ka] }], S: Na });
}
