import { useMemo } from 'react';
import * as THREE from 'three';
import type { Molecule } from '@/types';
import type { ColorScheme } from '@/types';
import { getElementColor } from '@/utils/chemistry';

interface RibbonProps {
  molecule: Molecule;
  colorScheme?: ColorScheme;
  showHydrogens?: boolean;
}

export function Ribbon({
  molecule,
  colorScheme = 'element',
  showHydrogens = false,
}: RibbonProps) {
  const ribbonGeometry = useMemo(() => {
    const atoms = showHydrogens
      ? molecule.atoms
      : molecule.atoms.filter(a => a.element !== 'H');

    if (atoms.length < 2) return null;

    const points: THREE.Vector3[] = [];
    const colors: THREE.Color[] = [];

    atoms.forEach((atom, index) => {
      points.push(new THREE.Vector3(atom.x, atom.y, atom.z));

      let color = getElementColor(atom.element);
      if (colorScheme === 'chain' && atom.chainId) {
        color = getChainColor(atom.chainId);
      } else if (colorScheme === 'residue' && atom.residueName) {
        color = getResidueColor(atom.residueName);
      }
      colors.push(new THREE.Color(color));

      if (index < atoms.length - 1) {
        const nextAtom = atoms[index + 1];
        const midPoint = new THREE.Vector3(
          (atom.x + nextAtom.x) / 2,
          (atom.y + nextAtom.y) / 2,
          (atom.z + nextAtom.z) / 2
        );
        points.push(midPoint);
        colors.push(new THREE.Color(color));
      }
    });

    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
    const tubeGeometry = new THREE.TubeGeometry(curve, points.length * 8, 0.15, 12, false);

    const colorAttribute = new THREE.Float32BufferAttribute(colors.length * 3 * 12, 3);
    const colorArray = colorAttribute.array as Float32Array;

    for (let i = 0; i < points.length - 1; i++) {
      const color = colors[i];
      for (let j = 0; j < 12 * 8; j++) {
        const idx = (i * 12 * 8 + j) * 3;
        colorArray[idx] = color.r;
        colorArray[idx + 1] = color.g;
        colorArray[idx + 2] = color.b;
      }
    }

    tubeGeometry.setAttribute('color', colorAttribute);

    return tubeGeometry;
  }, [molecule, colorScheme, showHydrogens]);

  if (!ribbonGeometry) return null;

  return (
    <mesh geometry={ribbonGeometry}>
      <meshStandardMaterial
        vertexColors
        metalness={0.2}
        roughness={0.5}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function getResidueColor(residueName: string): string {
  const colors: Record<string, string> = {
    ALA: '#8CFF8C',
    ARG: '#00007C',
    ASN: '#FF7C70',
    ASP: '#A00042',
    CYS: '#FFFF70',
    GLN: '#FF4C4C',
    GLU: '#660000',
    GLY: '#FFFFFF',
    HIS: '#7070FF',
    ILE: '#004C00',
    LEU: '#455E45',
    LYS: '#4747B8',
    MET: '#B8A042',
    PHE: '#534C52',
    PRO: '#525252',
    SER: '#FF7042',
    THR: '#B84C00',
    TRP: '#4F4600',
    TYR: '#8C704C',
    VAL: '#FF8C00',
  };
  return colors[residueName] || '#909090';
}

function getChainColor(chainId: string): string {
  const colors = ['#00d4ff', '#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#f38181'];
  const index = chainId.charCodeAt(0) % colors.length;
  return colors[index];
}
