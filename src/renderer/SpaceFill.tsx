import { useMemo } from 'react';
import type { Molecule } from '@/types';
import { AtomSphere } from './AtomSphere';
import type { ColorScheme } from '@/types';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { useUIStore } from '@/stores/uiStore';
import type { Atom } from '@/types';

interface SpaceFillProps {
  molecule: Molecule;
  atomScale?: number;
  colorScheme?: ColorScheme;
  showHydrogens?: boolean;
}

export function SpaceFill({
  molecule,
  atomScale = 1.0,
  colorScheme = 'element',
  showHydrogens = true,
}: SpaceFillProps) {
  const { selectedAtomIds, toggleAtomSelection } = useMoleculeStore();
  const { hoveredAtomId, setHoveredAtomId, measurementMode, measurementAtomBuffer, addAtomToMeasurement } = useUIStore();

  const visibleAtoms = useMemo(() => {
    if (showHydrogens) return molecule.atoms;
    return molecule.atoms.filter(atom => atom.element !== 'H');
  }, [molecule.atoms, showHydrogens]);

  const handleAtomClick = (atom: Atom) => {
    if (measurementMode) {
      addAtomToMeasurement(atom.id);
    } else {
      toggleAtomSelection(atom.id);
    }
  };

  const isSelected = (atomId: number) => {
    if (measurementMode) {
      return measurementAtomBuffer.includes(atomId);
    }
    return selectedAtomIds.includes(atomId);
  };

  return (
    <group>
      {visibleAtoms.map((atom) => (
        <AtomSphere
          key={`atom-${atom.id}`}
          atom={atom}
          scale={atomScale}
          selected={isSelected(atom.id)}
          hovered={hoveredAtomId === atom.id}
          colorScheme={colorScheme}
          onClick={handleAtomClick}
          onPointerOver={(a) => setHoveredAtomId(a.id)}
          onPointerOut={() => setHoveredAtomId(null)}
        />
      ))}
    </group>
  );
}
