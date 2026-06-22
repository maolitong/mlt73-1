import { useMemo } from 'react';
import * as THREE from 'three';
import type { Measurement, Atom } from '@/types';
import { Text, Line } from '@react-three/drei';

interface MeasurementOverlayProps {
  measurements: Measurement[];
  atoms: Atom[];
}

export function MeasurementOverlay({ measurements, atoms }: MeasurementOverlayProps) {
  const atomMap = useMemo(() => {
    const map = new Map<number, Atom>();
    atoms.forEach(a => map.set(a.id, a));
    return map;
  }, [atoms]);

  return (
    <group>
      {measurements.map((measurement) => {
        const measurementAtoms = measurement.atomIds
          .map(id => atomMap.get(id))
          .filter((a): a is Atom => a !== undefined);

        if (measurementAtoms.length < 2) return null;

        switch (measurement.type) {
          case 'bond-length':
            return (
              <BondLengthMeasurement
                key={measurement.id}
                measurement={measurement}
                atoms={measurementAtoms}
              />
            );
          case 'bond-angle':
            return (
              <BondAngleMeasurement
                key={measurement.id}
                measurement={measurement}
                atoms={measurementAtoms}
              />
            );
          case 'dihedral':
            return (
              <DihedralMeasurement
                key={measurement.id}
                measurement={measurement}
                atoms={measurementAtoms}
              />
            );
          default:
            return null;
        }
      })}
    </group>
  );
}

interface BondLengthMeasurementProps {
  measurement: Measurement;
  atoms: Atom[];
}

function BondLengthMeasurement({ measurement, atoms }: BondLengthMeasurementProps) {
  if (atoms.length < 2) return null;

  const atom1 = atoms[0];
  const atom2 = atoms[1];

  const start: [number, number, number] = [atom1.x, atom1.y, atom1.z];
  const end: [number, number, number] = [atom2.x, atom2.y, atom2.z];
  const mid: [number, number, number] = [
    (atom1.x + atom2.x) / 2,
    (atom1.y + atom2.y) / 2 + 0.3,
    (atom1.z + atom2.z) / 2,
  ];

  return (
    <group>
      <Line points={[start, end]} color="#00ff88" lineWidth={2} />

      <mesh position={start}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>
      <mesh position={end}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>

      <Text
        position={mid}
        fontSize={0.25}
        color="#00ff88"
        anchorX="center"
        anchorY="middle"
      >
        {measurement.value.toFixed(3)} Å
      </Text>
    </group>
  );
}

interface BondAngleMeasurementProps {
  measurement: Measurement;
  atoms: Atom[];
}

function BondAngleMeasurement({ measurement, atoms }: BondAngleMeasurementProps) {
  if (atoms.length < 3) return null;

  const atom1 = atoms[0];
  const atom2 = atoms[1];
  const atom3 = atoms[2];

  const p1 = new THREE.Vector3(atom1.x, atom1.y, atom1.z);
  const p2 = new THREE.Vector3(atom2.x, atom2.y, atom2.z);
  const p3 = new THREE.Vector3(atom3.x, atom3.y, atom3.z);

  const v1 = new THREE.Vector3().subVectors(p1, p2).normalize();
  const v2 = new THREE.Vector3().subVectors(p3, p2).normalize();

  const arcRadius = 0.8;
  const segments = 32;
  const arcPoints: [number, number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = new THREE.Vector3()
      .lerpVectors(v1, v2, t)
      .normalize()
      .multiplyScalar(arcRadius)
      .add(p2);
    arcPoints.push([point.x, point.y, point.z]);
  }

  const midArc = arcPoints[Math.floor(segments / 2)];
  const midVec = new THREE.Vector3(midArc[0], midArc[1], midArc[2]);
  const labelDir = new THREE.Vector3().subVectors(midVec, p2).normalize();
  const labelPos: [number, number, number] = [
    midVec.x + labelDir.x * 0.3,
    midVec.y + labelDir.y * 0.3,
    midVec.z + labelDir.z * 0.3,
  ];

  return (
    <group>
      {[p1, p2, p3].map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="#ffaa00" />
        </mesh>
      ))}

      <Line points={arcPoints} color="#ffaa00" lineWidth={2} />

      <Text
        position={labelPos}
        fontSize={0.25}
        color="#ffaa00"
        anchorX="center"
        anchorY="middle"
      >
        {measurement.value.toFixed(1)}°
      </Text>
    </group>
  );
}

interface DihedralMeasurementProps {
  measurement: Measurement;
  atoms: Atom[];
}

function DihedralMeasurement({ measurement, atoms }: DihedralMeasurementProps) {
  if (atoms.length < 4) return null;

  const points: [number, number, number][] = atoms.map(a => [a.x, a.y, a.z]);
  const labelPos: [number, number, number] = [
    atoms[1].x,
    atoms[1].y + 0.5,
    atoms[1].z,
  ];

  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="#ff66ff" />
        </mesh>
      ))}

      <Line points={points} color="#ff66ff" lineWidth={1} />

      <Text
        position={labelPos}
        fontSize={0.25}
        color="#ff66ff"
        anchorX="center"
        anchorY="middle"
      >
        {measurement.value.toFixed(1)}°
      </Text>
    </group>
  );
}
