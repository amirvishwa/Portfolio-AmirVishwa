import React, { Suspense } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { CanvasErrorBoundary } from '../components/canvas/CanvasErrorBoundary';

interface RoomEnvironmentProps {
  intensity?: number;
}

const ProceduralApartmentEnvironment: React.FC<{ intensity: number }> = ({ intensity }) => (
  <Environment resolution={256} frames={1} environmentIntensity={intensity}>
    <color attach="background" args={['#2b241d']} />
    {/* Warm ceiling bounce */}
    <Lightformer
      form="rect"
      intensity={1.6}
      color="#fff0dc"
      position={[0, 4, 0]}
      rotation={[Math.PI / 2, 0, 0]}
      scale={[6, 6, 1]}
    />
    {/* Soft window bounce from right/side */}
    <Lightformer
      form="rect"
      intensity={1.2}
      color="#dbe7ff"
      position={[5, 2, 2]}
      rotation={[0, -Math.PI / 2, 0]}
      scale={[4, 3, 1]}
    />
    {/* Warm lamp-side bounce */}
    <Lightformer
      form="circle"
      intensity={1.5}
      color="#ffb46b"
      position={[-3, 1.8, 1]}
      rotation={[0, Math.PI / 2, 0]}
      scale={[2.5, 2.5, 1]}
    />
    {/* Warm room floor bounce */}
    <Lightformer
      form="rect"
      intensity={0.5}
      color="#6b4a33"
      position={[0, -3, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[8, 8, 1]}
    />
  </Environment>
);

export const RoomEnvironment: React.FC<RoomEnvironmentProps> = ({ intensity = 0.35 }) => {
  return (
    <CanvasErrorBoundary fallback={<ProceduralApartmentEnvironment intensity={intensity} />}>
      <Suspense fallback={<ProceduralApartmentEnvironment intensity={intensity} />}>
        <Environment preset="apartment" environmentIntensity={intensity} />
      </Suspense>
    </CanvasErrorBoundary>
  );
};
