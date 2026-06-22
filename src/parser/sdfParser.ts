import type { Molecule } from '@/types';
import { parseMOL } from './molParser';

export function parseSDF(content: string): Molecule[] {
  const molecules: Molecule[] = [];
  const records = content.split(/\$\$\$\$/);

  for (const record of records) {
    const trimmed = record.trim();
    if (!trimmed) continue;

    try {
      const molecule = parseMOL(trimmed);
      if (molecule.atoms.length > 0) {
        molecule.metadata.format = 'sdf';
        molecules.push(molecule);
      }
    } catch {
      continue;
    }
  }

  return molecules;
}

export function parseFirstSDFMolecule(content: string): Molecule {
  const molecules = parseSDF(content);
  if (molecules.length > 0) {
    return molecules[0];
  }

  return {
    name: 'Unknown',
    formula: '',
    atoms: [],
    bonds: [],
    metadata: {
      atomCount: 0,
      bondCount: 0,
      source: 'Unknown',
      format: 'sdf',
    },
  };
}
