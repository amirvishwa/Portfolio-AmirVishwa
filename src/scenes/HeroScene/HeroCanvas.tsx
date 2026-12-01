import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { KineticSculpture } from './KineticSculpture';
import { CanvasErrorBoundary } from '../../components/canvas/CanvasErrorBoundary';
import { useDevice } from '../../context/DeviceContext';
import { MouseState } from '../../hooks/useMousePosition';

interface HeroCanvasProps {
  mouseRef: React.MutableRefObject<MouseState>;
}

const StaticArchitecturalFallback: React.FC = () => (
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none overflow-hidden"
  >
    <div className="absolute right-[-10%] top-[12%] w-[520px] h-[520px] rounded-full border border-accent/20 flex items-center justify-center">
      <div className="w-[380px] h-[380px] rounded-full border border-text/10 flex items-center justify-center">
        <div className="w-[240px] h-[240px] rounded-full bg-accent/[0.04] blur-2xl" />
      </div>
    </div>
  </div>
);

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ mouseRef }) => {
  const { hasWebGL, prefersReducedMotion, isMobile } = useDevice();

  // Render static fallback when WebGL is unsupported or reduced motion is preferred
  if (!hasWebGL || prefersReducedMotion) {
    return <StaticArchitecturalFallback />;
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
    >
      <CanvasErrorBoundary fallback={<StaticArchitecturalFallback />}>
        <Canvas
          camera={{ position: [0, 0, isMobile ? 7.2 : 5.6], fov: 42 }}
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <KineticSculpture mouseRef={mouseRef} />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
