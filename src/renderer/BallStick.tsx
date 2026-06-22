import { useMemo } from 'react';
import type { Molecule } from '@/types';
import { AtomSphere } from './AtomSphere';
import { BondCylinder } from './BondCylinder';
import type { ColorScheme } from '@/types';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { useUIStore } from '@/stores/uiStore';
import type { Atom } from '@/types';

interface BallStickProps {
  molecule: Molecule;
  atomScale?: number;
  bondRadius?: number;
  colorScheme?: ColorScheme;
  showHydrogens?: boolean;
}

export function BallStick({
  molecule,
  atomScale = 0.33,
  bondRadius = 0.15,
  colorScheme = 'element',
  showHydrogens = true,
}: BallStickProps) {
  const { selectedAtomIds, toggleAtomSelection } = useMoleculeStore();
  const { hoveredAtomId, setHoveredAtomId, measurementMode, measurementAtomBuffer, addAtomToMeasurement } = useUIStore();

  const visibleAtoms = useMemo(() => {
    if (showHydrogens) return molecule.atoms;
    return molecule.atoms.filter(atom => atom.element !== 'H');
  }, [molecule.atoms, showHydrogens]);

  const visibleAtomIds = useMemo(() => {
    return new Set(visibleAtoms.map(a => a.id));
  }, [visibleAtoms]);

  const visibleBonds = useMemo(() => {
    return molecule.bonds.filter(
      bond => visibleAtomIds.has(bond.atom1) && visibleAtomIds.has(bond.atom2)
    );
  }, [molecule.bonds, visibleAtomIds]);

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

      {visibleBonds.map((bond) => {
        const atom1 = molecule.atoms.find(a => a.id === bond.atom1);
        const atom2 = molecule.atoms.find(a => a.id === bond.atom2);
        if (!atom1 || !atom2) return null;

        return (
          <BondCylinder
            key={`bond-${bond.id}`}
            bond={bond}
            atom1={atom1}
            atom2={atom2}
            radius={bondRadius}
          />
        );
      })}
    </group>
  );
}
