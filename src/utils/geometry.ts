import type { Atom } from '@/types';
import * as THREE from 'three';

export function vectorFromAtom(atom: Atom): THREE.Vector3 {
  return new THREE.Vector3(atom.x, atom.y, atom.z);
}

export function distance(a: THREE.Vector3, b: THREE.Vector3): number {
  return a.distanceTo(b);
}

export function distanceBetweenAtoms(atom1: Atom, atom2: Atom): number {
  const dx = atom1.x - atom2.x;
  const dy = atom1.y - atom2.y;
  const dz = atom1.z - atom2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function angleBetweenThreePoints(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3
): number {
  const ba = new THREE.Vector3().subVectors(a, b).normalize();
  const bc = new THREE.Vector3().subVectors(c, b).normalize();
  const dot = ba.dot(bc);
  const clampedDot = Math.max(-1, Math.min(1, dot));
  return Math.acos(clampedDot);
}

export function angleBetweenThreeAtoms(
  atom1: Atom,
  atom2: Atom,
  atom3: Atom
): number {
  const a = vectorFromAtom(atom1);
  const b = vectorFromAtom(atom2);
  const c = vectorFromAtom(atom3);
  return angleBetweenThreePoints(a, b, c);
}

export function dihedralAngle(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  d: THREE.Vector3
): number {
  const b1 = new THREE.Vector3().subVectors(b, a);
  const b2 = new THREE.Vector3().subVectors(c, b);
  const b3 = new THREE.Vector3().subVectors(d, c);

  const n1 = new THREE.Vector3().crossVectors(b1, b2).normalize();
  const n2 = new THREE.Vector3().crossVectors(b2, b3).normalize();

  const m1 = new THREE.Vector3().crossVectors(n1, b2.clone().normalize());

  const x = n1.dot(n2);
  const y = m1.dot(n2);

  return Math.atan2(y, x);
}

export function dihedralAngleBetweenAtoms(
  atom1: Atom,
  atom2: Atom,
  atom3: Atom,
  atom4: Atom
): number {
  const a = vectorFromAtom(atom1);
  const b = vectorFromAtom(atom2);
  const c = vectorFromAtom(atom3);
  const d = vectorFromAtom(atom4);
  return dihedralAngle(a, b, c, d);
}

export function radiansToDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

export function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function computeCenterOfMass(atoms: Atom[]): THREE.Vector3 {
  if (atoms.length === 0) return new THREE.Vector3(0, 0, 0);

  let totalMass = 0;
  const center = new THREE.Vector3(0, 0, 0);

  atoms.forEach(atom => {
    const mass = getElementMass(atom.element);
    totalMass += mass;
    center.x += atom.x * mass;
    center.y += atom.y * mass;
    center.z += atom.z * mass;
  });

  if (totalMass > 0) {
    center.x /= totalMass;
    center.y /= totalMass;
    center.z /= totalMass;
  }

  return center;
}

export function computeBoundingBox(atoms: Atom[]): {
  min: THREE.Vector3;
  max: THREE.Vector3;
  center: THREE.Vector3;
  size: THREE.Vector3;
} {
  if (atoms.length === 0) {
    const zero = new THREE.Vector3(0, 0, 0);
    return { min: zero, max: zero, center: zero, size: zero };
  }

  const min = new THREE.Vector3(
    Math.min(...atoms.map(a => a.x)),
    Math.min(...atoms.map(a => a.y)),
    Math.min(...atoms.map(a => a.z))
  );
  const max = new THREE.Vector3(
    Math.max(...atoms.map(a => a.x)),
    Math.max(...atoms.map(a => a.y)),
    Math.max(...atoms.map(a => a.z))
  );
  const center = new THREE.Vector3().addVectors(min, max).multiplyScalar(0.5);
  const size = new THREE.Vector3().subVectors(max, min);

  return { min, max, center, size };
}

function getElementMass(element: string): number {
  const masses: Record<string, number> = {
    H: 1.008, C: 12.011, N: 14.007, O: 15.999,
    P: 30.974, S: 32.06, F: 18.998, Cl: 35.45,
  };
  return masses[element] || 12.0;
}

export function midpoint(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 {
  return new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
}

export function normalizeAngle(angle: number): number {
  while (angle > Math.PI) angle -= 2 * Math.PI;
  while (angle < -Math.PI) angle += 2 * Math.PI;
  return angle;
}
