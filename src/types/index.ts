export interface Atom {
  id: number;
  element: string;
  x: number;
  y: number;
  z: number;
  charge?: number;
  name?: string;
  residueName?: string;
  residueNumber?: number;
  chainId?: string;
  bFactor?: number;
}

export interface Bond {
  id: number;
  atom1: number;
  atom2: number;
  order: number;
  type?: string;
}

export interface MoleculeMetadata {
  atomCount: number;
  bondCount: number;
  molecularWeight?: number;
  source: string;
  format: 'pdb' | 'mol' | 'sdf';
}

export interface Molecule {
  name: string;
  formula: string;
  atoms: Atom[];
  bonds: Bond[];
  metadata: MoleculeMetadata;
}

export type RenderMode = 'ball-stick' | 'space-fill' | 'ribbon';
export type ColorScheme = 'element' | 'charge' | 'residue' | 'chain';
export type MeasurementType = 'bond-length' | 'bond-angle' | 'dihedral';

export interface Measurement {
  id: string;
  type: MeasurementType;
  atomIds: number[];
  value: number;
  unit: string;
  label?: string;
}

export interface RendererState {
  mode: RenderMode;
  colorScheme: ColorScheme;
  showBonds: boolean;
  showLabels: boolean;
  showHydrogens: boolean;
  bondRadius: number;
  atomScale: number;
  backgroundColor: string;
  showAxes: boolean;
}

export interface MoleculeState {
  molecule: Molecule | null;
  selectedAtomIds: number[];
  isLoading: boolean;
  error: string | null;
}

export interface UIState {
  sidePanelOpen: boolean;
  sidePanelTab: 'info' | 'atoms' | 'measurements' | 'settings';
  measurementMode: MeasurementType | null;
  measurementAtomBuffer: number[];
}
