import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasErrorBoundary } from '../../components/canvas/CanvasErrorBoundary';
import { useDevice } from '../../context/DeviceContext';

interface ProjectDetailSceneProps {
  variant: 'rag-neural' | 'architectural-grid';
  accentColor: string;
}

const ArtifactMesh: React.FC<ProjectDetailSceneProps> = ({ variant, accentColor }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.25;
      groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.4) * 0.22;
    }
  });

  if (variant === 'rag-neural') {
    return (
      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[1.35, 2]} />
          <meshStandardMaterial
            color="#141b17"
            roughness={0.3}
            metalness={0.85}
            wireframe
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.45}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      <mesh>
        <torusGeometry args={[1.2, 0.28, 24, 96]} />
        <meshStandardMaterial
          color="#161b26"
          roughness={0.25}
          metalness={0.9}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.55, 0.015, 16, 100]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
    </group>
  );
};

export const ProjectDetailScene: React.FC<ProjectDetailSceneProps> = ({
  variant,
  accentColor,
}) => {
  const { hasWebGL, prefersReducedMotion } = useDevice();

  if (!hasWebGL || prefersReducedMotion) {
    return (
      <div className="w-full h-full flex items-center justify-center border border-border rounded-2xl bg-background/40">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted">
          ABSTRACT ARCHITECTURE // {variant.toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <CanvasErrorBoundary
      fallback={
        <div className="w-full h-full flex items-center justify-center border border-border rounded-2xl bg-background/40">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-text-muted">
            ABSTRACT ARCHITECTURE
          </span>
        </div>
      }
    >
      <Canvas camera={{ position: [0, 0, 4.2], fov: 42 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 5, 4]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-3, -2, 3]} intensity={1.6} color={accentColor} />
        <Suspense fallback={null}>
          <ArtifactMesh variant={variant} accentColor={accentColor} />
        </Suspense>
      </Canvas>
    </CanvasErrorBoundary>
  );
};
