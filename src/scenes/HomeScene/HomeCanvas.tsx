import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useDevice } from '../../context/DeviceContext';
import { useMousePosition } from '../../hooks/useMousePosition';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { CanvasErrorBoundary } from '../../components/canvas/CanvasErrorBoundary';
import { NeuralSpaceField } from './NeuralSpaceField';

const StaticHomeBackdrop: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
    <img
      src="/assets/home/node_architecture.jpg"
      alt=""
      aria-hidden="true"
      className="w-full h-full object-cover object-center opacity-55"
    />
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 65% 42%, rgba(13,14,18,0.22) 0%, rgba(13,14,18,0.88) 70%, #0D0E12 100%)',
      }}
    />
  </div>
);

/**
 * Isolated full-bleed background WebGL canvas for the Home page with graceful static fallback
 * for reduced-motion or non-WebGL browsers.
 */
export const HomeCanvas: React.FC = () => {
  const { hasWebGL, prefersReducedMotion, isMobile } = useDevice();
  const mouseRef = useMousePosition(!prefersReducedMotion && !isMobile);
  const scrollProgress = useScrollProgress();

  const shouldRender3D = hasWebGL && !prefersReducedMotion;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-background">
      {/* Subtle architectural fallback image underneath so canvas boot never flashes blank */}
      <StaticHomeBackdrop />

      {shouldRender3D && (
        <CanvasErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <Canvas
              dpr={isMobile ? [1, 1.5] : [1, 2]}
              camera={{ position: [0, 0, isMobile ? 7.6 : 6.4], fov: 42, near: 0.1, far: 45 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
              }}
              style={{ pointerEvents: 'none', background: 'transparent' }}
            >
              <fog attach="fog" args={['#0D0E12', 5.5, 16]} />
              <ambientLight intensity={0.45} />
              <directionalLight position={[5, 6, 5]} intensity={1.8} color="#F1F1EF" />
              <pointLight position={[-4, -2, 3]} intensity={1.6} color="#82A9F5" />
              <pointLight position={[3, 2, 4]} intensity={1.8} color="#B9F45A" />

              <NeuralSpaceField
                mouseRef={mouseRef}
                scrollProgress={scrollProgress}
                isMobile={isMobile}
              />
            </Canvas>
          </Suspense>
        </CanvasErrorBoundary>
      )}

      {/* Subtle directional vignette ensuring crisp typography contrast over 3D geometry */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(13,14,18,0.86) 0%, rgba(13,14,18,0.45) 48%, rgba(13,14,18,0.22) 100%), linear-gradient(180deg, rgba(13,14,18,0.35) 0%, transparent 25%, rgba(13,14,18,0.88) 100%)',
        }}
      />
    </div>
  );
};
