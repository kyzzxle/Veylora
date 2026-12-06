/**
 * Reactions for the balancing simulator.
 * Each species has a simple 2D drawing: atoms at (x, y) in units of roughly
 * one ångström, arranged like the real molecule (bent water, tetrahedral
 * methane seen from the side, a glucose ring and so on). Atom counts are
 * derived from the drawing, so the picture and the arithmetic always agree.
 */

export type LayoutAtom = [el: string, x: number, y: number];
export interface Species {
  formula: string;
  atoms: Record<string, number>;
  layout: LayoutAtom[];
}
export interface Reaction {
  name: string;
  reactants: Species[];
  products: Species[];
  answer: number[]; // simplest balanced coefficients, reactants then products
  note: string;
}

function sp(formula: string, layout: LayoutAtom[]): Species {
  const atoms: Record<string, number> = {};
  for (const [el] of layout) atoms[el] = (atoms[el] ?? 0) + 1;
  return { formula, atoms, layout };
}

/** Glucose drawn as its six-membered ring with OH groups and a CH₂OH arm. */
function glucose(): LayoutAtom[] {
  const out: LayoutAtom[] = [];
  const R = 1.35;
  const v = (k: number, r = R): [number, number] => {
    const a = (Math.PI / 3) * k - Math.PI / 6;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  // Ring: O at vertex 0, C1–C5 at vertices 1–5
  out.push(['O', ...v(0)]);
  for (let k = 1; k <= 5; k++) out.push(['C', ...v(k)]);
  // OH groups on C1–C4, H on each ring carbon (C1–C5)
  for (let k = 1; k <= 4; k++) {
    out.push(['O', ...v(k, 2.55)]);
    out.push(['H', ...v(k + 0.22, 3.2)]);
    out.push(['H', ...v(k - 0.3, 2.05)]);
  }
  out.push(['H', ...v(5.3, 2.05)]);
  // CH₂OH on C5
  const [c6x, c6y] = v(5, 2.6);
  out.push(['C', c6x, c6y]);
  out.push(['H', c6x - 0.75, c6y - 0.7]);
  out.push(['H', c6x + 0.95, c6y + 0.2]);
  out.push(['O', c6x + 0.55, c6y - 1.15]);
  out.push(['H', c6x + 1.45, c6y - 1.45]);
  return out;
}

const H2 = sp('H₂', [['H', -0.4, 0], ['H', 0.4, 0]]);
const O2 = sp('O₂', [['O', -0.6, 0], ['O', 0.6, 0]]);
const N2 = sp('N₂', [['N', -0.55, 0], ['N', 0.55, 0]]);
const CL2 = sp('Cl₂', [['Cl', -0.9, 0], ['Cl', 0.9, 0]]);
const H2O = sp('H₂O', [['O', 0, -0.15], ['H', -0.78, 0.45], ['H', 0.78, 0.45]]);
const CO2 = sp('CO₂', [['O', -1.2, 0], ['C', 0, 0], ['O', 1.2, 0]]);
const NH3 = sp('NH₃', [['N', 0, 0], ['H', -0.85, 0.42], ['H', 0.85, 0.42], ['H', 0, -0.92]]);
const CH4 = sp('CH₄', [['C', 0, 0], ['H', -0.88, -0.5], ['H', 0.88, -0.5], ['H', -0.5, 0.85], ['H', 0.5, 0.85]]);
const C2H6 = sp('C₂H₆', [
  ['C', -0.65, 0], ['C', 0.65, 0],
  ['H', -1.6, 0.1], ['H', -1.0, 0.9], ['H', -1.0, -0.88],
  ['H', 1.6, -0.1], ['H', 1.0, 0.88], ['H', 1.0, -0.9],
]);
const C3H8 = sp('C₃H₈', [
  ['C', -1.25, 0.25], ['C', 0, -0.25], ['C', 1.25, 0.25],
  ['H', -2.2, 0.15], ['H', -1.35, 1.25], ['H', -1.65, -0.65],
  ['H', -0.4, -1.15], ['H', 0.4, -1.15],
  ['H', 2.2, 0.15], ['H', 1.35, 1.25], ['H', 1.65, -0.65],
]);
const NA = sp('Na', [['Na', 0, 0]]);
const NACL = sp('NaCl', [['Na', -0.95, 0], ['Cl', 0.95, 0]]);
const FE = sp('Fe', [['Fe', 0, 0]]);
const AL = sp('Al', [['Al', 0, 0]]);
const FE2O3 = sp('Fe₂O₃', [['O', -2.3, 0.35], ['Fe', -1.15, -0.2], ['O', 0, 0.35], ['Fe', 1.15, -0.2], ['O', 2.3, 0.35]]);
const AL2O3 = sp('Al₂O₃', [['O', -2.25, 0.35], ['Al', -1.12, -0.2], ['O', 0, 0.35], ['Al', 1.12, -0.2], ['O', 2.25, 0.35]]);
const HCL = sp('HCl', [['H', -0.75, 0], ['Cl', 0.55, 0]]);
const ALCL3 = sp('AlCl₃', [['Al', 0, 0], ['Cl', 0, -1.55], ['Cl', 1.34, 0.78], ['Cl', -1.34, 0.78]]);
const KCLO3 = sp('KClO₃', [['K', -2.3, 0.2], ['Cl', 0, 0.1], ['O', -0.95, -0.55], ['O', 0.95, -0.55], ['O', 0, 1.25]]);
const KCL = sp('KCl', [['K', -1.0, 0], ['Cl', 1.0, 0]]);
const C6H12O6 = sp('C₆H₁₂O₆', glucose());
const C2H5OH = sp('C₂H₅OH', [
  ['C', -0.75, 0.1], ['C', 0.55, -0.2], ['O', 1.6, 0.45],
  ['H', -1.65, -0.3], ['H', -0.9, 1.1], ['H', -0.65, -0.95],
  ['H', 0.55, -1.25], ['H', 0.45, 0.85], ['H', 2.4, 0.05],
]);

export const REACTIONS: Reaction[] = [
  { name: 'Making water', reactants: [H2, O2], products: [H2O], answer: [2, 1, 2], note: 'Hydrogen burns in oxygen to make water — the reaction in hydrogen fuel cells.' },
  { name: 'Making ammonia (Haber process)', reactants: [N2, H2], products: [NH3], answer: [1, 3, 2], note: 'Used to make fertilizers that feed billions of people.' },
  { name: 'Making table salt', reactants: [NA, CL2], products: [NACL], answer: [2, 1, 2], note: 'Sodium metal reacts violently with chlorine gas to form sodium chloride.' },
  { name: 'Burning methane', reactants: [CH4, O2], products: [CO2, H2O], answer: [1, 2, 1, 2], note: 'Natural gas burning in a stove or power station.' },
  { name: 'Burning propane', reactants: [C3H8, O2], products: [CO2, H2O], answer: [1, 5, 3, 4], note: 'The fuel in camping stoves and many barbecues.' },
  { name: 'Rusting iron', reactants: [FE, O2], products: [FE2O3], answer: [4, 3, 2], note: 'Iron slowly combines with oxygen (helped by water) to form rust.' },
  { name: 'Metal and acid', reactants: [AL, HCL], products: [ALCL3, H2], answer: [2, 6, 2, 3], note: 'Reactive metals release hydrogen gas from acids.' },
  { name: 'Decomposing potassium chlorate', reactants: [KCLO3], products: [KCL, O2], answer: [2, 2, 3], note: 'Heating this salt releases oxygen; it is used in some emergency oxygen generators.' },
  { name: 'Cellular respiration', reactants: [C6H12O6, O2], products: [CO2, H2O], answer: [1, 6, 6, 6], note: 'How your cells release energy from glucose.' },
  { name: 'Photosynthesis', reactants: [CO2, H2O], products: [C6H12O6, O2], answer: [6, 6, 1, 6], note: 'Plants use light energy to turn carbon dioxide and water into glucose and oxygen.' },
  { name: 'Burning ethanol (challenge)', reactants: [C2H5OH, O2], products: [CO2, H2O], answer: [1, 3, 2, 3], note: 'Ethanol is blended into petrol and burned in spirit lamps. Remember the O inside the ethanol molecule.' },
  { name: 'Burning ethane (challenge)', reactants: [C2H6, O2], products: [CO2, H2O], answer: [2, 7, 4, 6], note: 'An odd number of oxygen atoms on the right means you have to double everything to avoid a half O₂.' },
  { name: 'Thermite (challenge)', reactants: [FE2O3, AL], products: [AL2O3, FE], answer: [1, 2, 1, 2], note: 'Aluminium pulls oxygen from iron oxide so violently that the iron comes out molten. It is used to weld railway tracks.' },
];

/** CPK-style element colours used for atoms. */
export const ELEMENT_COLOUR: Record<string, string> = {
  H: '#f2f2f2',
  O: '#e53935',
  C: '#3a3a3a',
  N: '#3f6fe0',
  Na: '#9b5de5',
  Cl: '#43b047',
  Fe: '#e07b22',
  Al: '#b0a6a6',
  K: '#7a3db8',
};
/** Drawing radius of each element, in the same units as the layouts (relative sizes follow covalent radii). */
export const ELEMENT_RADIUS: Record<string, number> = {
  H: 0.42,
  C: 0.62,
  N: 0.6,
  O: 0.58,
  Na: 0.85,
  Cl: 0.75,
  Fe: 0.72,
  Al: 0.7,
  K: 0.92,
};
export const ELEMENT_NAME: Record<string, string> = {
  H: 'Hydrogen',
  O: 'Oxygen',
  C: 'Carbon',
  N: 'Nitrogen',
  Na: 'Sodium',
  Cl: 'Chlorine',
  Fe: 'Iron',
  Al: 'Aluminium',
  K: 'Potassium',
};
