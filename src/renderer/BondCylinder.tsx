import { useMemo } from 'react';
import * as THREE from 'three';
import type { Bond, Atom } from '@/types';
import { getElementColor } from '@/utils/chemistry';

interface BondCylinderProps {
  bond: Bond;
  atom1: Atom;
  atom2: Atom;
  radius?: number;
  showBondOrder?: boolean;
}

export function BondCylinder({
  bond,
  atom1,
  atom2,
  radius = 0.15,
  showBondOrder = true,
}: BondCylinderProps) {
  const { position, rotation, length } = useMemo(() => {
    const dx = atom2.x - atom1.x;
    const dy = atom2.y - atom1.y;
    const dz = atom2.z - atom1.z;
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);

    const midX = (atom1.x + atom2.x) / 2;
    const midY = (atom1.y + atom2.y) / 2;
    const midZ = (atom1.z + atom2.z) / 2;

    const axis = new THREE.Vector3(dx, dy, dz).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(up, axis);
    const euler = new THREE.Euler().setFromQuaternion(quaternion);

    return {
      position: [midX, midY, midZ] as [number, number, number],
      rotation: [euler.x, euler.y, euler.z] as [number, number, number],
      length,
    };
  }, [atom1, atom2]);

  const color1 = getElementColor(atom1.element);
  const color2 = getElementColor(atom2.element);
  const halfLength = length / 2;

  if (bond.order > 1 && showBondOrder) {
    return (
      <group position={position} rotation={rotation}>
        {renderMultipleBonds(bond.order, radius, halfLength, color1, color2)}
      </group>
    );
  }

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -halfLength / 2, 0]}>
        <cylinderGeometry args={[radius, radius, halfLength, 12]} />
        <meshStandardMaterial color={color1} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, halfLength / 2, 0]}>
        <cylinderGeometry args={[radius, radius, halfLength, 12]} />
        <meshStandardMaterial color={color2} metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
  );
}

function renderMultipleBonds(
  order: number,
  radius: number,
  halfLength: number,
  color1: string,
  color2: string
) {
  const elements: JSX.Element[] = [];
  const offset = radius * 1.8;

  for (let i = 0; i < order; i++) {
    const xOffset = (i - (order - 1) / 2) * offset;
    const bondRadius = radius * 0.7;

    elements.push(
      <group key={i} position={[xOffset, 0, 0]}>
        <mesh position={[0, -halfLength / 2, 0]}>
          <cylinderGeometry args={[bondRadius, bondRadius, halfLength, 8]} />
          <meshStandardMaterial color={color1} metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, halfLength / 2, 0]}>
          <cylinderGeometry args={[bondRadius, bondRadius, halfLength, 8]} />
          <meshStandardMaterial color={color2} metalness={0.3} roughness={0.4} />
        </mesh>
      </group>
    );
  }

  return elements;
}
