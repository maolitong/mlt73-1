import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Atom } from '@/types';
import { getElementColor, getElementRadius } from '@/utils/chemistry';
import type { ColorScheme } from '@/types';
import { getChargeColor } from '@/utils/chemistry';

interface AtomSphereProps {
  atom: Atom;
  scale?: number;
  selected?: boolean;
  hovered?: boolean;
  colorScheme?: ColorScheme;
  onClick?: (atom: Atom) => void;
  onPointerOver?: (atom: Atom) => void;
  onPointerOut?: () => void;
}

export function AtomSphere({
  atom,
  scale = 1.0,
  selected = false,
  hovered = false,
  colorScheme = 'element',
  onClick,
  onPointerOver,
  onPointerOut,
}: AtomSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  const radius = useMemo(() => {
    return getElementRadius(atom.element) * scale;
  }, [atom.element, scale]);

  const color = useMemo(() => {
    switch (colorScheme) {
      case 'charge':
        return getChargeColor(atom.charge || 0);
      case 'residue':
        return getResidueColor(atom.residueName);
      case 'chain':
        return getChainColor(atom.chainId);
      default:
        return getElementColor(atom.element);
    }
  }, [atom, colorScheme]);

  useFrame(() => {
    if (glowRef.current) {
      const glowScale = selected ? 1.15 : hovered ? 1.08 : 1.0;
      glowRef.current.scale.setScalar(glowScale);
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity =
        selected ? 0.4 : hovered ? 0.25 : 0;
    }
  });

  return (
    <group position={[atom.x, atom.y, atom.z]}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.(atom);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onPointerOver?.(atom);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onPointerOut?.();
          document.body.style.cursor = 'default';
        }}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          color={color}
          metalness={0.3}
          roughness={0.4}
          emissive={color}
          emissiveIntensity={selected ? 0.3 : hovered ? 0.15 : 0.05}
        />
      </mesh>

      <mesh ref={glowRef} scale={1.0}>
        <sphereGeometry args={[radius * 1.1, 32, 32]} />
        <meshBasicMaterial
          color={selected ? '#00d4ff' : '#ffffff'}
          transparent
          opacity={0}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

function getResidueColor(residueName?: string): string {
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
  return colors[residueName || ''] || '#909090';
}

function getChainColor(chainId?: string): string {
  const colors = ['#00d4ff', '#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#f38181'];
  if (!chainId) return colors[0];
  const index = chainId.charCodeAt(0) % colors.length;
  return colors[index];
}
