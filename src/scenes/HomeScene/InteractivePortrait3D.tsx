import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Move3d, Sparkles } from 'lucide-react';
import { useDevice } from '../../context/DeviceContext';
import { CanvasErrorBoundary } from '../../components/canvas/CanvasErrorBoundary';
import { profileData } from '../../data/profile';
import { cn } from '../../utils/cn';

interface GestureState {
  pointerX: number;
  pointerY: number;
  dragRotY: number;
  dragRotX: number;
  isDragging: boolean;
  isHovering: boolean;
  pulseTime: number;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uPulse;
  uniform vec2 uPointer;
  uniform sampler2D uTexture;

  varying vec2 vUv;
  varying float vLum;
  varying float vRipple;

  void main() {
    vUv = uv;
    vec3 pos = position;

    vec3 texel = texture2D(uTexture, uv).rgb;
    float lum = dot(texel, vec3(0.299, 0.587, 0.114));
    vLum = lum;

    vec2 centered = uv - 0.5;
    float radialMask = smoothstep(0.68, 0.08, length(centered));

    float distToCenter = length(centered);
    float rippleWave = sin(distToCenter * 22.0 - uPulse * 10.0) * exp(-uPulse * 2.4) * smoothstep(0.0, 0.15, uPulse);
    vRipple = rippleWave;

    float cursorProximity = smoothstep(0.65, 0.0, length(centered - uPointer * 0.32));
    float depthLift = (lum * 0.15 + cursorProximity * 0.07 * uHover) * radialMask;
    float idleBreath = sin(uTime * 1.4 + centered.y * 3.0) * 0.014;

    pos.z += depthLift + idleBreath + rippleWave * 0.09 * radialMask;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uPulse;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vLum;
  varying float vRipple;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 centered = vUv - 0.5;

    float shift = (0.0028 * uHover) + abs(vRipple) * 0.012;
    vec2 offset = vec2(uPointer.x * shift, uPointer.y * shift);

    float r = texture2D(uTexture, vUv + offset).r;
    float g = texture2D(uTexture, vUv).g;
    float b = texture2D(uTexture, vUv - offset).b;
    vec3 color = vec3(r, g, b);

    float specDist = length(centered - uPointer * 0.35);
    float sheen = smoothstep(0.55, 0.0, specDist) * (0.08 + 0.15 * uHover);
    color += vec3(0.725, 0.957, 0.353) * sheen * 0.36;
    color += vec3(0.51, 0.66, 0.96) * sheen * 0.28;

    color += vec3(0.725, 0.957, 0.353) * max(0.0, vRipple) * 0.45;

    float distBox = sdRoundedBox(centered, vec2(0.495, 0.495), 0.045);
    float alpha = 1.0 - smoothstep(-0.006, 0.006, distBox);

    float bottomFade = smoothstep(0.0, 0.28, vUv.y);
    color = mix(vec3(0.051, 0.055, 0.071), color, 0.35 + 0.65 * bottomFade);

    float rim = smoothstep(0.022, 0.0, abs(distBox + 0.006)) * (0.3 + 0.55 * uHover);
    color = mix(color, vec3(0.725, 0.957, 0.353), rim * 0.72);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

const PortraitMeshScene: React.FC<{
  gestureRef: React.MutableRefObject<GestureState>;
  onReady: () => void;
}> = ({ gestureRef, onReady }) => {
  const cardGroupRef = useRef<THREE.Group>(null);
  const frameRef = useRef<THREE.LineSegments>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const smoothRot = useRef({ x: 0.04, y: -0.1, hover: 0, px: 0, py: 0 });

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/assets/home/amir_portrait.jpg', () => {
      onReady();
    });
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }, [onReady]);

  const { planeGeo, frameGeo, outerRingGeo, innerRingGeo, uniforms } = useMemo(() => {
    const plane = new THREE.PlaneGeometry(2.65, 3.32, 48, 60);
    const edgeBase = new THREE.BoxGeometry(2.84, 3.5, 0.08);
    const edges = new THREE.EdgesGeometry(edgeBase);
    edgeBase.dispose();

    return {
      planeGeo: plane,
      frameGeo: edges,
      outerRingGeo: new THREE.TorusGeometry(2.12, 0.014, 12, 96),
      innerRingGeo: new THREE.TorusGeometry(1.76, 0.01, 12, 96),
      uniforms: {
        uTexture: { value: texture },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uPulse: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    };
  }, [texture]);

  useEffect(() => {
    return () => {
      texture.dispose();
      planeGeo.dispose();
      frameGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
    };
  }, [texture, planeGeo, frameGeo, outerRingGeo, innerRingGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const g = gestureRef.current;

    if (!g.isDragging) {
      g.dragRotX = THREE.MathUtils.lerp(g.dragRotX, 0, dt * 4.5);
      g.dragRotY = THREE.MathUtils.lerp(g.dragRotY, 0, dt * 4.5);
    }

    const hoverTiltY = g.isHovering ? g.pointerX * 0.28 : -0.08 + Math.sin(t * 0.55) * 0.05;
    const hoverTiltX = g.isHovering ? -g.pointerY * 0.2 : 0.03 + Math.cos(t * 0.45) * 0.03;

    const targetRotY = g.isDragging ? g.dragRotY * 0.7 : hoverTiltY;
    const targetRotX = g.isDragging ? g.dragRotX * 0.7 : hoverTiltX;

    smoothRot.current.y = THREE.MathUtils.lerp(smoothRot.current.y, targetRotY, dt * 8);
    smoothRot.current.x = THREE.MathUtils.lerp(smoothRot.current.x, targetRotX, dt * 8);
    smoothRot.current.hover = THREE.MathUtils.lerp(
      smoothRot.current.hover,
      g.isHovering || g.isDragging ? 1 : 0,
      dt * 6
    );
    smoothRot.current.px = THREE.MathUtils.lerp(smoothRot.current.px, g.pointerX, dt * 8);
    smoothRot.current.py = THREE.MathUtils.lerp(smoothRot.current.py, g.pointerY, dt * 8);

    const elapsedSincePulse = g.pulseTime > 0 ? (performance.now() - g.pulseTime) / 1000 : 0;

    uniforms.uTime.value = t;
    uniforms.uHover.value = smoothRot.current.hover;
    uniforms.uPulse.value = elapsedSincePulse > 0 && elapsedSincePulse < 2.2 ? elapsedSincePulse : 0;
    uniforms.uPointer.value.set(smoothRot.current.px, smoothRot.current.py);

    if (cardGroupRef.current) {
      cardGroupRef.current.rotation.y = smoothRot.current.y;
      cardGroupRef.current.rotation.x = smoothRot.current.x;
      cardGroupRef.current.position.y = Math.sin(t * 0.9) * 0.04;
    }

    if (frameRef.current) {
      frameRef.current.rotation.y = smoothRot.current.y * 1.18;
      frameRef.current.rotation.x = smoothRot.current.x * 1.18;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * (0.2 + smoothRot.current.hover * 0.28);
      outerRingRef.current.rotation.x = Math.PI * 0.26 + smoothRot.current.x * 0.55;
      outerRingRef.current.rotation.y = -0.3 + smoothRot.current.y * 0.55;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * (0.25 + smoothRot.current.hover * 0.3);
      innerRingRef.current.rotation.x = -Math.PI * 0.14 + smoothRot.current.x * 0.4;
      innerRingRef.current.rotation.y = Math.PI * 0.22 + smoothRot.current.y * 0.65;
    }
  });

  return (
    <group scale={0.86}>
      <mesh ref={outerRingRef} geometry={outerRingGeo} position={[0, 0, -0.45]}>
        <meshBasicMaterial color="#82A9F5" transparent opacity={0.62} />
      </mesh>
      <mesh ref={innerRingRef} geometry={innerRingGeo} position={[0, 0, -0.22]}>
        <meshBasicMaterial color="#B9F45A" transparent opacity={0.65} />
      </mesh>
      <lineSegments ref={frameRef} geometry={frameGeo} position={[0.08, -0.06, -0.24]}>
        <lineBasicMaterial color="#B9F45A" transparent opacity={0.48} />
      </lineSegments>

      <group ref={cardGroupRef}>
        <mesh geometry={planeGeo}>
          <shaderMaterial
            vertexShader={VERTEX_SHADER}
            fragmentShader={FRAGMENT_SHADER}
            uniforms={uniforms}
            transparent
          />
        </mesh>

        {[
          [-1.38, 1.72, 0.12],
          [1.38, 1.72, 0.12],
          [-1.38, -1.72, 0.12],
          [1.38, -1.72, 0.12],
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#B9F45A' : '#82A9F5'} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Hybrid Interactive 3D Hero Portrait:
 * Combines real WebGL shader depth-relief (when WebGL is active) with a multi-layer
 * hardware-accelerated CSS 3D perspective stage (tilt, drag orbit, depth offset plates,
 * orbital reticle rings, specular sheen, and tap shockwave pulse) so 3D interactivity
 * works seamlessly across every browser and device.
 */
export const InteractivePortrait3D: React.FC = () => {
  const { hasWebGL, prefersReducedMotion, isMobile } = useDevice();
  const [dragging, setDragging] = useState(false);
  const [pulsed, setPulsed] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [tilt, setTilt] = useState({ rx: 4, ry: -10, gx: 50, gy: 35, active: false });

  const containerRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef({ x: 0, y: 0, moved: false });

  const gestureRef = useRef<GestureState>({
    pointerX: 0,
    pointerY: 0,
    dragRotY: 0,
    dragRotX: 0,
    isDragging: false,
    isHovering: false,
    pulseTime: 0,
  });

  const interactiveEnabled = !prefersReducedMotion;
  const useWebGL = hasWebGL && !prefersReducedMotion;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactiveEnabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = { x: e.clientX, y: e.clientY, moved: false };
    gestureRef.current.isDragging = true;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactiveEnabled) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const pxPct = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    const pyPct = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);

    const nx = (pxPct / 100) * 2 - 1;
    const ny = -((pyPct / 100) * 2 - 1);
    gestureRef.current.pointerX = nx;
    gestureRef.current.pointerY = ny;
    gestureRef.current.isHovering = true;

    if (gestureRef.current.isDragging) {
      const dx = e.clientX - dragOriginRef.current.x;
      const dy = e.clientY - dragOriginRef.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragOriginRef.current.moved = true;
      }
      const rotY = THREE.MathUtils.clamp((dx / rect.width) * 44, -26, 26);
      const rotX = THREE.MathUtils.clamp(-(dy / rect.height) * 32, -20, 20);
      gestureRef.current.dragRotY = THREE.MathUtils.degToRad(rotY);
      gestureRef.current.dragRotX = THREE.MathUtils.degToRad(rotX);
      setTilt({ rx: rotX, ry: rotY, gx: pxPct, gy: pyPct, active: true });
    } else {
      setTilt({
        rx: ny * 9,
        ry: nx * 12,
        gx: pxPct,
        gy: pyPct,
        active: true,
      });
    }
  };

  const triggerPulse = () => {
    gestureRef.current.pulseTime = performance.now();
    setPulsed(true);
    window.setTimeout(() => setPulsed(false), 680);
  };

  const handlePointerUp = () => {
    if (!interactiveEnabled) return;
    if (!dragOriginRef.current.moved) {
      triggerPulse();
    }
    gestureRef.current.isDragging = false;
    setDragging(false);
    setTilt((prev) => ({ ...prev, rx: 4, ry: -10, active: false }));
  };

  const handlePointerLeave = () => {
    gestureRef.current.isHovering = false;
    gestureRef.current.isDragging = false;
    setDragging(false);
    setTilt({ rx: 4, ry: -10, gx: 50, gy: 35, active: false });
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      role="region"
      aria-label={`Interactive 3D portrait of ${profileData.name}`}
      style={{ perspective: '1200px' }}
      className={cn(
        'relative w-full max-w-[430px] mx-auto lg:ml-auto lg:mr-0 py-3 px-3 sm:px-5 select-none touch-pan-y',
        interactiveEnabled && (dragging ? 'cursor-grabbing' : 'cursor-grab')
      )}
    >
      {/* Ambient Radial Aura & Soft 3D Floor Shadow */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -inset-4 rounded-full blur-3xl transition-opacity duration-500',
          tilt.active || dragging ? 'opacity-45' : 'opacity-25'
        )}
        style={{
          background:
            'radial-gradient(circle at 55% 40%, rgba(185,244,90,0.28), rgba(130,169,245,0.16) 55%, transparent 75%)',
        }}
      />

      {/* 3D Transform Stage */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: prefersReducedMotion
            ? 'none'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${dragging ? 1.02 : 1})`,
          transition: dragging
            ? 'transform 0.06s linear'
            : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative aspect-[4/5] w-full"
      >
        {/* Back Offset Depth Frame Plate (True 3D Z Separation) */}
        <div
          aria-hidden="true"
          style={{ transform: 'translateZ(-34px) translate(14px, 14px)' }}
          className={cn(
            'absolute inset-0 rounded-2xl border transition-colors duration-300 pointer-events-none',
            dragging || tilt.active
              ? 'border-accent/60 bg-accent/5'
              : 'border-electric/35 bg-secondary/40'
          )}
        />

        {/* Floating Orbital Perspective Ring Behind Portrait */}
        <div
          aria-hidden="true"
          style={{
            transform: 'translateZ(-18px) rotateX(64deg) rotateZ(-14deg)',
          }}
          className="pointer-events-none absolute -inset-7 rounded-full border border-dashed border-accent/35"
        />

        {/* Main 3D Portrait Card Plane */}
        <div
          className={cn(
            'relative z-10 w-full h-full rounded-2xl border overflow-hidden bg-[#0D0E12] shadow-[0_28px_70px_rgba(0,0,0,0.72)] transition-colors duration-300',
            dragging
              ? 'border-accent'
              : tilt.active
                ? 'border-accent/65'
                : 'border-border'
          )}
        >
          {/* Portrait Fallback / Instant Visual */}
          <img
            src="/assets/home/amir_portrait.jpg"
            alt={`${profileData.name} — ${profileData.role}`}
            fetchPriority="high"
            className={cn(
              'relative z-[5] w-full h-full object-cover object-top transition-opacity duration-300',
              useWebGL && webglReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
            )}
          />

          {/* Three.js Depth-Relief Shader & 3D Rings Overlay (when WebGL is available) */}
          {useWebGL && (
            <div className="absolute inset-0 z-10 pointer-events-none">
              <CanvasErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <Canvas
                    dpr={isMobile ? [1, 1.5] : [1, 2]}
                    camera={{ position: [0, 0, 5.2], fov: 40, near: 0.1, far: 30 }}
                    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                    style={{ background: 'transparent' }}
                  >
                    <PortraitMeshScene gestureRef={gestureRef} onReady={() => setWebglReady(true)} />
                  </Canvas>
                </Suspense>
              </CanvasErrorBoundary>
            </div>
          )}

          {/* Dynamic Specular Sheen Following Cursor */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-15 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: tilt.active || dragging ? 0.85 : 0.32,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(185,244,90,0.18), rgba(130,169,245,0.08) 38%, transparent 70%)`,
            }}
          />

          {/* Tap Pulse Shockwave Ring */}
          {pulsed && (
            <div
              aria-hidden="true"
              className="absolute inset-4 z-20 rounded-xl border-2 border-accent/80 animate-ping pointer-events-none"
            />
          )}

          {/* Subtle Dark Bottom Vignette for Crisp Identity Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 z-15 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/65 to-transparent pointer-events-none"
          />

          {/* Top Floating HUD Telemetry (Popped forward on +Z) */}
          <div
            style={{ transform: 'translateZ(26px)' }}
            className="absolute top-3.5 left-3.5 right-3.5 z-30 flex items-center justify-between pointer-events-none"
          >
            <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-background/85 border border-border backdrop-blur-md font-mono text-[10px] uppercase tracking-[0.18em] text-chalk">
              <span
                className={cn(
                  'w-1.5 h-1.5 rounded-full transition-colors',
                  pulsed || dragging ? 'bg-accent scale-125' : 'bg-electric'
                )}
              />
              {profileData.monogram} // DXB
            </span>

            <span className="px-2.5 py-1 rounded-full bg-background/85 border border-border backdrop-blur-md font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              {profileData.additionalInfo.availability}
            </span>
          </div>

          {/* Bottom Identity + Interactive Gesture Hint (Popped forward on +Z) */}
          <div
            style={{ transform: 'translateZ(30px)' }}
            className="absolute bottom-3.5 left-3.5 right-3.5 z-30 flex items-end justify-between gap-2 pointer-events-none"
          >
            <div className="px-3 py-2 rounded-xl bg-background/85 border border-border backdrop-blur-md">
              <div className="font-heading text-sm font-semibold text-chalk leading-tight">
                {profileData.name}
              </div>
              <div className="font-mono text-[10px] text-text-muted uppercase tracking-[0.16em] mt-0.5">
                {profileData.role}
              </div>
            </div>

            {interactiveEnabled && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-background/85 border border-accent/40 backdrop-blur-md font-mono text-[10px] uppercase tracking-[0.16em] text-chalk">
                {dragging ? (
                  <>
                    <Sparkles className="w-3 h-3 text-accent" />
                    <span className="text-accent">Orbiting 3D</span>
                  </>
                ) : (
                  <>
                    <Move3d className="w-3 h-3 text-accent" />
                    <span>Drag &bull; Tap</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
