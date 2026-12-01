import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useDevice } from '../../context/DeviceContext';
import { useMousePosition, type MouseState } from '../../hooks/useMousePosition';
import { CanvasErrorBoundary } from '../../components/canvas/CanvasErrorBoundary';

interface CoreGeometryProps {
  mouseRef: React.MutableRefObject<MouseState>;
  energized: boolean;
}

const ConvergingStructure: React.FC<CoreGeometryProps> = ({ mouseRef, energized }) => {
  const rootRef = useRef<THREE.Group>(null);
  const platesRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const { prismGeo, ringGeo, coreGeo } = useMemo(
    () => ({
      prismGeo: new THREE.OctahedronGeometry(0.55, 0),
      ringGeo: new THREE.TorusGeometry(1.7, 0.018, 12, 72),
      coreGeo: new THREE.IcosahedronGeometry(0.62, 1),
    }),
    []
  );

  useEffect(() => {
    return () => {
      prismGeo.dispose();
      ringGeo.dispose();
      coreGeo.dispose();
    };
  }, [prismGeo, ringGeo, coreGeo]);

  const radialOffsets = useMemo(() => {
    const items: { angle: number; z: number; scale: number }[] = [];
    for (let i = 0; i < 8; i++) {
      items.push({
        angle: (i / 8) * Math.PI * 2,
        z: i % 2 === 0 ? 0.18 : -0.18,
        scale: i % 2 === 0 ? 1 : 0.78,
      });
    }
    return items;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const { x, y } = mouseRef.current;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        x * 0.4,
        dt * 3
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -y * 0.3,
        dt * 3
      );
    }

    if (platesRef.current) {
      platesRef.current.rotation.z += dt * (energized ? 0.35 : 0.14);
      const targetRadius = energized ? 1.18 : 1.38 + Math.sin(t * 0.8) * 0.06;
      platesRef.current.children.forEach((child, idx) => {
        const angle = (idx / 8) * Math.PI * 2;
        child.position.x = Math.cos(angle) * targetRadius;
        child.position.y = Math.sin(angle) * targetRadius;
        child.rotation.z = angle + Math.PI * 0.25;
      });
    }

    if (coreRef.current) {
      coreRef.current.rotation.y -= dt * (energized ? 0.85 : 0.3);
      const s = energized ? 1.12 + Math.sin(t * 4) * 0.04 : 1 + Math.sin(t * 1.5) * 0.03;
      coreRef.current.scale.setScalar(s);
    }

    if (haloRef.current) {
      haloRef.current.rotation.x = Math.sin(t * 0.5) * 0.4;
      haloRef.current.rotation.y += dt * 0.25;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Central Luminous Beacon Core */}
      <mesh ref={coreRef} geometry={coreGeo}>
        <meshStandardMaterial
          color="#B9F45A"
          emissive="#B9F45A"
          emissiveIntensity={energized ? 1.15 : 0.65}
          metalness={0.35}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {/* Subtle Secondary Electric Blue Outer Orbital Ring */}
      <mesh ref={haloRef} geometry={ringGeo}>
        <meshBasicMaterial color="#82A9F5" transparent opacity={energized ? 0.55 : 0.28} />
      </mesh>

      {/* Converging Matte Obsidian Prisms */}
      <group ref={platesRef}>
        {radialOffsets.map((item, idx) => (
          <mesh
            key={idx}
            geometry={prismGeo}
            position={[Math.cos(item.angle) * 1.38, Math.sin(item.angle) * 1.38, item.z]}
            scale={[item.scale * 0.72, item.scale * 1.28, item.scale * 0.52]}
          >
            <meshStandardMaterial
              color="#111318"
              metalness={0.88}
              roughness={0.24}
              emissive={idx % 2 === 0 ? '#B9F45A' : '#82A9F5'}
              emissiveIntensity={energized ? 0.25 : 0.08}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

interface ConvergingCoreCanvasProps {
  energized: boolean;
}

export const ConvergingCoreCanvas: React.FC<ConvergingCoreCanvasProps> = ({ energized }) => {
  const { hasWebGL, prefersReducedMotion, isMobile } = useDevice();
  const mouseRef = useMousePosition(!prefersReducedMotion && !isMobile);

  return (
    <div className="relative w-full h-full min-h-[320px] overflow-hidden bg-background rounded-2xl border border-border">
      {/* Static Art-Directed Fallback Beacon */}
      <img
        src="/assets/contact/beacon_visual.jpg"
        alt="Converging obsidian polyhedra around a neon lime central beacon"
        className="w-full h-full object-cover object-center opacity-70"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-background/40 pointer-events-none"
      />

      {hasWebGL && !prefersReducedMotion && (
        <div className="absolute inset-0 pointer-events-none">
          <CanvasErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <Canvas
                dpr={isMobile ? [1, 1.5] : [1, 2]}
                camera={{ position: [0, 0, 5.2], fov: 42 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                style={{ pointerEvents: 'none', background: 'transparent' }}
              >
                <ambientLight intensity={0.45} />
                <directionalLight position={[4, 5, 5]} intensity={1.7} color="#F1F1EF" />
                <pointLight position={[0, 0, 2]} intensity={2.2} color="#B9F45A" />
                <pointLight position={[-3, -2, 3]} intensity={1.4} color="#82A9F5" />
                <ConvergingStructure mouseRef={mouseRef} energized={energized} />
              </Canvas>
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      )}
    </div>
  );
};
