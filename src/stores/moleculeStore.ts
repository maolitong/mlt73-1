import { create } from 'zustand';
import type { Molecule, Atom } from '@/types';
import { parseMolecule } from '@/parser';
import type { MoleculeFormat } from '@/parser';

interface MoleculeState {
  molecule: Molecule | null;
  selectedAtomIds: number[];
  isLoading: boolean;
  error: string | null;

  setMolecule: (molecule: Molecule) => void;
  loadMolecule: (content: string, format: MoleculeFormat) => void;
  clearMolecule: () => void;
  toggleAtomSelection: (atomId: number) => void;
  clearSelection: () => void;
  setSelectedAtoms: (atomIds: number[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getAtomById: (id: number) => Atom | undefined;
}

export const useMoleculeStore = create<MoleculeState>((set, get) => ({
  molecule: null,
  selectedAtomIds: [],
  isLoading: false,
  error: null,

  setMolecule: (molecule) => {
    set({ molecule, selectedAtomIds: [], error: null });
  },

  loadMolecule: (content, format) => {
    set({ isLoading: true, error: null });
    try {
      const molecule = parseMolecule(content, format);
      set({ molecule, selectedAtomIds: [], isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to parse molecule',
        isLoading: false,
      });
    }
  },

  clearMolecule: () => {
    set({ molecule: null, selectedAtomIds: [] });
  },

  toggleAtomSelection: (atomId) => {
    const { selectedAtomIds } = get();
    if (selectedAtomIds.includes(atomId)) {
      set({ selectedAtomIds: selectedAtomIds.filter(id => id !== atomId) });
    } else {
      set({ selectedAtomIds: [...selectedAtomIds, atomId] });
    }
  },

  clearSelection: () => {
    set({ selectedAtomIds: [] });
  },

  setSelectedAtoms: (atomIds) => {
    set({ selectedAtomIds: atomIds });
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  setError: (error) => {
    set({ error });
  },

  getAtomById: (id) => {
    const { molecule } = get();
    return molecule?.atoms.find(a => a.id === id);
  },
}));
