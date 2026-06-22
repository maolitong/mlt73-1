export const ELEMENT_COLORS: Record<string, string> = {
  H: '#FFFFFF',
  C: '#909090',
  N: '#3050F8',
  O: '#FF0D0D',
  F: '#90E050',
  Cl: '#1FF01F',
  Br: '#A62929',
  I: '#940094',
  He: '#D9FFFF',
  Ne: '#B3E3F5',
  Ar: '#80D1E3',
  Kr: '#5CB8D1',
  Xe: '#429EB0',
  P: '#FF8000',
  S: '#FFFF30',
  B: '#FFB5B5',
  Li: '#CC80FF',
  Na: '#AB5CF2',
  K: '#8F40D4',
  Rb: '#702EB0',
  Cs: '#571787',
  Be: '#C2FF00',
  Mg: '#8AFF00',
  Ca: '#3DFF00',
  Sr: '#00FF00',
  Ba: '#00C900',
  Ra: '#007D00',
  Ti: '#BFC2C7',
  Fe: '#E06633',
  Cu: '#C88033',
  Zn: '#7D80B0',
  Si: '#F0C8A0',
  Al: '#BFA6A6',
  Au: '#FFD123',
  Ag: '#C0C0C0',
  Pt: '#D0D0E0',
};

export const ELEMENT_RADII: Record<string, number> = {
  H: 0.31,
  C: 0.76,
  N: 0.71,
  O: 0.66,
  F: 0.57,
  Cl: 1.02,
  Br: 1.20,
  I: 1.39,
  He: 0.28,
  Ne: 0.58,
  Ar: 1.06,
  Kr: 1.16,
  Xe: 1.40,
  P: 1.07,
  S: 1.05,
  B: 0.84,
  Li: 1.28,
  Na: 1.66,
  K: 2.03,
  Rb: 2.20,
  Cs: 2.44,
  Be: 0.96,
  Mg: 1.41,
  Ca: 1.76,
  Sr: 1.95,
  Ba: 2.15,
  Ti: 1.36,
  Fe: 1.26,
  Cu: 1.32,
  Zn: 1.22,
  Si: 1.11,
  Al: 1.26,
  Au: 1.36,
  Ag: 1.45,
  Pt: 1.39,
};

export const ATOMIC_WEIGHTS: Record<string, number> = {
  H: 1.008,
  C: 12.011,
  N: 14.007,
  O: 15.999,
  F: 18.998,
  Cl: 35.45,
  Br: 79.904,
  I: 126.904,
  He: 4.003,
  Ne: 20.180,
  Ar: 39.948,
  Kr: 83.798,
  Xe: 131.293,
  P: 30.974,
  S: 32.06,
  B: 10.81,
  Li: 6.941,
  Na: 22.990,
  K: 39.098,
  Rb: 85.468,
  Cs: 132.905,
  Be: 9.012,
  Mg: 24.305,
  Ca: 40.078,
  Sr: 87.62,
  Ba: 137.327,
  Ti: 47.867,
  Fe: 55.845,
  Cu: 63.546,
  Zn: 65.38,
  Si: 28.086,
  Al: 26.982,
  Au: 196.967,
  Ag: 107.868,
  Pt: 195.084,
};

export const BOND_LENGTH_CUTOFF = 1.8;
export const BOND_RADIUS = 0.15;
export const BALL_STICK_SCALE = 0.33;
export const SPACE_FILL_SCALE = 1.0;

export function getElementColor(element: string): string {
  return ELEMENT_COLORS[element] || '#FF69B4';
}

export function getElementRadius(element: string): number {
  return ELEMENT_RADII[element] || 1.0;
}

export function getAtomicWeight(element: string): number {
  return ATOMIC_WEIGHTS[element] || 0;
}

export function calculateMolecularWeight(elements: string[]): number {
  return elements.reduce((sum, el) => sum + getAtomicWeight(el), 0);
}

export function generateFormula(elements: string[]): string {
  const counts: Record<string, number> = {};
  elements.forEach(el => {
    counts[el] = (counts[el] || 0) + 1;
  });

  const order = ['C', 'H', 'N', 'O', 'S', 'P', 'F', 'Cl', 'Br', 'I'];
  const sorted = Object.keys(counts).sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  return sorted
    .map(el => (counts[el] > 1 ? `${el}${counts[el]}` : el))
    .join('');
}

export function getChargeColor(charge: number): string {
  if (charge > 0) {
    const intensity = Math.min(Math.abs(charge) / 2, 1);
    const r = Math.round(255);
    const g = Math.round(50 + (1 - intensity) * 100);
    const b = Math.round(50 + (1 - intensity) * 100);
    return `rgb(${r}, ${g}, ${b})`;
  } else if (charge < 0) {
    const intensity = Math.min(Math.abs(charge) / 2, 1);
    const r = Math.round(50 + (1 - intensity) * 100);
    const g = Math.round(50 + (1 - intensity) * 100);
    const b = Math.round(255);
    return `rgb(${r}, ${g}, ${b})`;
  }
  return '#FFFFFF';
}
