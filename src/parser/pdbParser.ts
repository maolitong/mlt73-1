import type { Atom, Bond, Molecule } from '@/types';
import { generateFormula, calculateMolecularWeight } from '@/utils/chemistry';

export function parsePDB(content: string): Molecule {
  const lines = content.split('\n');
  const atoms: Atom[] = [];
  const bonds: Bond[] = [];
  let name = 'Unknown';

  let atomId = 0;
  let bondId = 0;

  const pdbAtomMap = new Map<number, number>();

  for (const line of lines) {
    if (line.startsWith('HEADER') || line.startsWith('TITLE')) {
      const match = line.match(/^(HEADER|TITLE)\s+(.+)/);
      if (match && name === 'Unknown') {
        name = match[2].trim().slice(0, 50);
      }
    }

    if (line.startsWith('ATOM') || line.startsWith('HETATM')) {
      const atom = parsePDBAtomLine(line, atomId);
      if (atom) {
        const serial = parseInt(line.slice(6, 11).trim(), 10);
        pdbAtomMap.set(serial, atomId);
        atoms.push(atom);
        atomId++;
      }
    }

    if (line.startsWith('CONECT')) {
      const bondRecords = parsePDBConectLine(line, pdbAtomMap, bondId);
      bonds.push(...bondRecords);
      bondId += bondRecords.length;
    }
  }

  if (bonds.length === 0 && atoms.length > 0) {
    bonds.push(...inferBondsFromDistance(atoms, bondId));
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
      format: 'pdb',
    },
  };
}

function parsePDBAtomLine(line: string, id: number): Atom | null {
  try {
    const element = line.slice(76, 78).trim() || line.slice(12, 16).trim().replace(/[0-9]/g, '');
    const name = line.slice(12, 16).trim();
    const residueName = line.slice(17, 20).trim();
    const chainId = line.slice(21, 22).trim();
    const residueNumber = parseInt(line.slice(22, 26).trim(), 10) || 0;
    const x = parseFloat(line.slice(30, 38).trim());
    const y = parseFloat(line.slice(38, 46).trim());
    const z = parseFloat(line.slice(46, 54).trim());
    const bFactor = parseFloat(line.slice(60, 66).trim()) || 0;

    if (isNaN(x) || isNaN(y) || isNaN(z)) return null;

    return {
      id,
      element: element.toUpperCase().charAt(0) + element.slice(1).toLowerCase(),
      x,
      y,
      z,
      name,
      residueName,
      residueNumber,
      chainId,
      bFactor,
      charge: 0,
    };
  } catch {
    return null;
  }
}

function parsePDBConectLine(
  line: string,
  atomMap: Map<number, number>,
  startBondId: number
): Bond[] {
  const bonds: Bond[] = [];
  const atomSerials: number[] = [];

  for (let i = 6; i < line.length; i += 5) {
    const serialStr = line.slice(i, i + 5).trim();
    if (serialStr) {
      const serial = parseInt(serialStr, 10);
      if (!isNaN(serial)) {
        atomSerials.push(serial);
      }
    }
  }

  if (atomSerials.length < 2) return bonds;

  const sourceAtom = atomMap.get(atomSerials[0]);
  if (sourceAtom === undefined) return bonds;

  for (let i = 1; i < atomSerials.length; i++) {
    const targetAtom = atomMap.get(atomSerials[i]);
    if (targetAtom !== undefined) {
      const atom1 = Math.min(sourceAtom, targetAtom);
      const atom2 = Math.max(sourceAtom, targetAtom);

      const exists = bonds.some(b => b.atom1 === atom1 && b.atom2 === atom2);
      if (!exists) {
        bonds.push({
          id: startBondId + bonds.length,
          atom1,
          atom2,
          order: 1,
          type: 'single',
        });
      }
    }
  }

  return bonds;
}

function inferBondsFromDistance(atoms: Atom[], startId: number): Bond[] {
  const bonds: Bond[] = [];
  const maxBondLength = 1.9;

  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const dx = atoms[i].x - atoms[j].x;
      const dy = atoms[i].y - atoms[j].y;
      const dz = atoms[i].z - atoms[j].z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < maxBondLength) {
        let order = 1;
        let type = 'single';

        if (dist < 1.3) {
          order = 2;
          type = 'double';
        }
        if (dist < 1.15) {
          order = 3;
          type = 'triple';
        }

        bonds.push({
          id: startId + bonds.length,
          atom1: i,
          atom2: j,
          order,
          type,
        });
      }
    }
  }

  return bonds;
}
