import { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import type { Molecule } from '@/types';
import { BallStick } from './BallStick';
import { SpaceFill } from './SpaceFill';
import { Ribbon } from './Ribbon';
import { MeasurementOverlay } from './MeasurementOverlay';
import { useRendererStore } from '@/stores/rendererStore';
import { useUIStore } from '@/stores/uiStore';
import { computeBoundingBox } from '@/utils/geometry';
import * as THREE from 'three';

interface MoleculeSceneProps {
  molecule: Molecule;
}

function AxesHelper({ size = 5 }: { size?: number }) {
  const ref = useRef<THREE.AxesHelper>(null);

  return (
    <primitive object={new THREE.AxesHelper(size)} ref={ref} />
  );
}

function SceneContent({ molecule }: MoleculeSceneProps) {
  const {
    mode,
    colorScheme,
    showHydrogens,
    bondRadius,
    atomScale,
    showAxes,
    showGrid,
    autoRotate,
    rotationSpeed,
  } = useRendererStore();

  const { measurements } = useUIStore();
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    const { center, size } = computeBoundingBox(molecule.atoms);
    const maxDim = Math.max(size.x, size.y, size.z);
    const distance = maxDim * 2.5;

    camera.position.set(distance, distance * 0.6, distance);
    camera.lookAt(center.x, center.y, center.z);

    if (controlsRef.current) {
      controlsRef.current.target.set(center.x, center.y, center.z);
      controlsRef.current.update();
    }
  }, [molecule, camera]);

  const renderMode = () => {
    const baseProps = {
      molecule,
      colorScheme,
      showHydrogens,
    };

    switch (mode) {
      case 'ball-stick':
        return <BallStick {...baseProps} atomScale={atomScale * 0.33} bondRadius={bondRadius} />;
      case 'space-fill':
        return <SpaceFill {...baseProps} atomScale={atomScale} />;
      case 'ribbon':
        return <Ribbon {...baseProps} />;
      default:
        return <BallStick {...baseProps} atomScale={atomScale * 0.33} bondRadius={bondRadius} />;
    }
  };

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, -5, -5]} intensity={0.3} />
      <pointLight position={[0, 10, 0]} intensity={0.5} color="#00d4ff" />
      <pointLight position={[0, -10, 0]} intensity={0.3} color="#7c3aed" />

      <Environment preset="night" />

      {renderMode()}

      <MeasurementOverlay measurements={measurements} atoms={molecule.atoms} />

      {showGrid && (
        <Grid
          position={[0, -5, 0]}
          args={[20, 20]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#1a2332"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#2a3a4a"
          fadeDistance={30}
          fadeStrength={1}
          followCamera={false}
        />
      )}

      {showAxes && <AxesHelper size={5} />}

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        autoRotate={autoRotate}
        autoRotateSpeed={rotationSpeed * 2}
        minDistance={1}
        maxDistance={100}
      />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          intensity={0.5}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export function MoleculeScene({ molecule }: MoleculeSceneProps) {
  const { backgroundColor } = useRendererStore();

  return (
    <Canvas
      camera={{ position: [10, 5, 10], fov: 50 }}
      gl={{ antialias: true, alpha: false }}
      style={{ background: `linear-gradient(180deg, ${backgroundColor} 0%, #050810 100%)` }}
      shadows
    >
      <fog attach="fog" args={[backgroundColor, 20, 80]} />
      <SceneContent molecule={molecule} />
    </Canvas>
  );
}
