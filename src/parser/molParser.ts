import type { Atom, Bond, Molecule } from '@/types';
import { generateFormula, calculateMolecularWeight } from '@/utils/chemistry';

export function parseMOL(content: string): Molecule {
  const lines = content.split('\n');
  let currentLine = 0;

  let name = lines[currentLine]?.trim() || 'Unknown';
  currentLine++;

  currentLine++;
  currentLine++;

  if (currentLine >= lines.length) {
    return createEmptyMolecule(name);
  }

  const countsLine = lines[currentLine];
  currentLine++;

  const { atomCount, bondCount } = parseCountsLine(countsLine);

  const atoms: Atom[] = [];
  for (let i = 0; i < atomCount && currentLine < lines.length; i++) {
    const atom = parseMOLAtomLine(lines[currentLine], i);
    if (atom) {
      atoms.push(atom);
    }
    currentLine++;
  }

  const bonds: Bond[] = [];
  for (let i = 0; i < bondCount && currentLine < lines.length; i++) {
    const bond = parseMOLBondLine(lines[currentLine], i);
    if (bond) {
      bonds.push(bond);
    }
    currentLine++;
  }

  const elements = atoms.map(a => a.element);
  const formula = generateFormula(elements);
  const molecularWeight = calculateMolecularWeight(elements);

  return {
    name,
    formula,
    atoms,
    bonds,
    metadata: {
      atomCount: atoms.length,
      bondCount: bonds.length,
      molecularWeight,
      source: name,
      format: 'mol',
    },
  };
}

function parseCountsLine(line: string): { atomCount: number; bondCount: number } {
  const parts = line.trim().split(/\s+/);
  const atomCount = parseInt(parts[0] || '0', 10);
  const bondCount = parseInt(parts[1] || '0', 10);
  return { atomCount, bondCount };
}

function parseMOLAtomLine(line: string, id: number): Atom | null {
  try {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 4) return null;

    const x = parseFloat(parts[0]);
    const y = parseFloat(parts[1]);
    const z = parseFloat(parts[2]);
    const element = parts[3] || 'C';

    if (isNaN(x) || isNaN(y) || isNaN(z)) return null;

    return {
      id,
      element: capitalizeElement(element),
      x,
      y,
      z,
      charge: 0,
    };
  } catch {
    return null;
  }
}

function parseMOLBondLine(line: string, id: number): Bond | null {
  try {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 3) return null;

    const atom1 = parseInt(parts[0], 10) - 1;
    const atom2 = parseInt(parts[1], 10) - 1;
    const order = parseInt(parts[2], 10) || 1;

    if (isNaN(atom1) || isNaN(atom2)) return null;

    let type = 'single';
    if (order === 2) type = 'double';
    if (order === 3) type = 'triple';
    if (order === 4) type = 'aromatic';

    return {
      id,
      atom1: Math.min(atom1, atom2),
      atom2: Math.max(atom1, atom2),
      order,
      type,
    };
  } catch {
    return null;
  }
}

function capitalizeElement(element: string): string {
  if (!element) return 'C';
  return element.charAt(0).toUpperCase() + element.slice(1).toLowerCase();
}

function createEmptyMolecule(name: string): Molecule {
  return {
    name,
    formula: '',
    atoms: [],
    bonds: [],
    metadata: {
      atomCount: 0,
      bondCount: 0,
      source: name,
      format: 'mol',
    },
  };
}
