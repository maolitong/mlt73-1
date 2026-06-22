import type { Molecule } from '@/types';
import { parsePDB } from './pdbParser';
import { parseMOL } from './molParser';
import { parseFirstSDFMolecule } from './sdfParser';

export type MoleculeFormat = 'pdb' | 'mol' | 'sdf';

export function parseMolecule(content: string, format: MoleculeFormat): Molecule {
  switch (format) {
    case 'pdb':
      return parsePDB(content);
    case 'mol':
      return parseMOL(content);
    case 'sdf':
      return parseFirstSDFMolecule(content);
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

export function detectFormat(filename: string): MoleculeFormat | null {
  const ext = filename.toLowerCase().split('.').pop();
  switch (ext) {
    case 'pdb':
      return 'pdb';
    case 'mol':
    case 'mdl':
      return 'mol';
    case 'sdf':
    case 'sd':
      return 'sdf';
    default:
      return null;
  }
}

export async function loadMoleculeFromFile(file: File): Promise<Molecule> {
  const format = detectFormat(file.name);
  if (!format) {
    throw new Error(`Unsupported file format: ${file.name}`);
  }

  const content = await readFileAsText(file);
  return parseMolecule(content, format);
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

export * from './pdbParser';
export * from './molParser';
export * from './sdfParser';
