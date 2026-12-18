import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { RetroOS } from './os/RetroOS';
import { PortfolioRoute } from './os/PortfolioApp';

let rectAreaInitialized = false;

// Measured directly from NormalizedModel(targetWidth=0.94) CRT screen mesh vertices:
// Corner aperture = 0.3926m x 0.3414m, center apex (+0.8mm clearance) = [-0.22736, 0.28156, 0.06465]
export const CRT_SCREEN_LOCAL = {
  position: [-0.22736, 0.28156, 0.06465] as [number, number, number],
  rotation: [-0.08267, 0.18108, 0.01492] as [number, number, number],
  width: 0.394,
  height: 0.342,
};

// Logical OS pixel size matched closely to 0.394m x 0.342m CRT aperture (1px = distanceFactor/400)
const OS_PIXEL_WIDTH = 944;
const OS_PIXEL_HEIGHT = 820;
const HTML_DISTANCE_FACTOR = (CRT_SCREEN_LOCAL.width * 400) / OS_PIXEL_WIDTH;

export interface CrtStandbyScreenProps {
  booted: boolean;
  isZoomed: boolean;
  isMobile: boolean;
  lampOn: boolean;
  onToggleLamp: () => void;
  portfolioRoute: PortfolioRoute;
  onPortfolioNavigate: (route: PortfolioRoute) => void;
  onEnterZoom: () => void;
  onExitZoom: () => void;
  onMonitorHoverChange?: (hovering: boolean) => void;
}

const OS_SHIELD_EVENTS = [
  'click',
  'dblclick',
  'pointerdown',
  'pointerup',
  'mousedown',
  'mouseup',
  'touchstart',
  'touchend',
  'wheel',
] as const;

/**
 * Stops native DOM events at Drei <Html>'s createRoot host container in bubble phase.
 * Because ReactDOM.createRoot(el) binds delegation listeners onto `el` first, attaching
 * bubble stopPropagation on `el` lets inner OS clicks finish normally while preventing
 * native events from escaping up into R3F's canvas event container.
 */
const OsEventShield: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = innerRef.current;
    if (!node) return;
    // Html.js hierarchy: el (createRoot) -> transformOuterRef -> transformInnerRef -> inner div -> node
    const hostEl =
      node.parentElement?.parentElement?.parentElement?.parentElement || node;

    const stopBubble = (ev: Event) => {
      ev.stopPropagation();
    };

    OS_SHIELD_EVENTS.forEach((evt) => hostEl.addEventListener(evt, stopBubble, false));
    return () => {
      OS_SHIELD_EVENTS.forEach((evt) => hostEl.removeEventListener(evt, stopBubble, false));
    };
  }, []);

  return (
    <div
      ref={innerRef}
      data-crt-os-root="true"
      className="relative w-full h-full"
      onClick={(e) => {
        e.stopPropagation();
        e.nativeEvent.stopPropagation();
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.nativeEvent.stopPropagation();
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        e.nativeEvent.stopPropagation();
      }}
    >
      {children}
    </div>
  );
};

/**
 * Glowing CRT phosphor surface, adaptive RectAreaLight spill, subtle reflection/scanline
 * glass shader feel, and edge-to-edge Windows-95 OS plane fitted inside the CRT bezel.
 */
export const CrtStandbyScreen: React.FC<CrtStandbyScreenProps> = ({
  booted,
  isZoomed,
  isMobile,
  lampOn,
  onToggleLamp,
  portfolioRoute,
  onPortfolioNavigate,
  onEnterZoom,
  onExitZoom,
  onMonitorHoverChange,
}) => {
  const [hovered, setHovered] = useState(false);
  const screenLightRef = useRef<THREE.RectAreaLight>(null);
  const screenSpillLightRef = useRef<THREE.PointLight>(null);

  useEffect(() => {
    if (!rectAreaInitialized) {
      RectAreaLightUniformsLib.init();
      rectAreaInitialized = true;
    }
  }, []);

  useEffect(() => {
    if (!isZoomed && hovered && booted) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, isZoomed, booted]);

  // Smoothly boost CRT light spill onto keyboard/desk when desk lamp turns off
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (screenLightRef.current) {
      screenLightRef.current.intensity = THREE.MathUtils.damp(
        screenLightRef.current.intensity,
        lampOn ? 0.42 : 1.25,
        6.0,
        dt
      );
    }
    if (screenSpillLightRef.current) {
      screenSpillLightRef.current.intensity = THREE.MathUtils.damp(
        screenSpillLightRef.current.intensity,
        lampOn ? 0.04 : 0.44,
        6.0,
        dt
      );
    }
  });

  // Slightly convex phosphor glass recessed neatly behind the OS plane
  const curvedGlassGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      CRT_SCREEN_LOCAL.width * 0.996,
      CRT_SCREEN_LOCAL.height * 0.996,
      16,
      16
    );
    const pos = geo.attributes.position;
    const hw = CRT_SCREEN_LOCAL.width * 0.5;
    const hh = CRT_SCREEN_LOCAL.height * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / hw;
      const y = pos.getY(i) / hh;
      const dome = Math.max(0, 1 - 0.55 * (x * x + y * y));
      pos.setZ(i, -0.0165 + dome * 0.0155);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const screenTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 444;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(256, 222, 30, 256, 222, 320);
      grad.addColorStop(0, '#0c8282');
      grad.addColorStop(0.65, '#076b6b');
      grad.addColorStop(0.92, '#044242');
      grad.addColorStop(1, '#021616');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      for (let y = 0; y < canvas.height; y += 3) {
        ctx.fillRect(0, y, canvas.width, 1);
      }

      const cornerGrad = ctx.createRadialGradient(256, 222, 180, 256, 222, 305);
      cornerGrad.addColorStop(0, 'rgba(0,0,0,0)');
      cornerGrad.addColorStop(0.82, 'rgba(0,0,0,0.22)');
      cornerGrad.addColorStop(1, 'rgba(2,10,10,0.92)');
      ctx.fillStyle = cornerGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      curvedGlassGeo.dispose();
      screenTexture.dispose();
    };
  }, [curvedGlassGeo, screenTexture]);

  // Hide 3D Html portal while full-screen mobile OS or boot overlay covers the screen
  const showHtmlScreen = booted && !(isMobile && isZoomed);

  return (
    <group
      position={CRT_SCREEN_LOCAL.position}
      rotation={CRT_SCREEN_LOCAL.rotation}
    >
      {/* Glowing curved CRT phosphor glass backing with subtle satin anti-glare clearcoat */}
      <mesh geometry={curvedGlassGeo}>
        <meshPhysicalMaterial
          map={screenTexture}
          emissiveMap={screenTexture}
          emissive="#7ae0e0"
          emissiveIntensity={0.85}
          color="#0a3838"
          roughness={0.54}
          metalness={0}
          clearcoat={0.42}
          clearcoatRoughness={0.32}
          reflectivity={0.42}
        />
      </mesh>

      {/* Soft teal-white RectAreaLight radiating forward onto keyboard & monitor chin */}
      <rectAreaLight
        ref={screenLightRef}
        color="#8ae2e2"
        intensity={0.42}
        width={CRT_SCREEN_LOCAL.width * 0.9}
        height={CRT_SCREEN_LOCAL.height * 0.84}
        position={[0, 0, 0.024]}
        rotation={[0, Math.PI, 0]}
      />

      {/* Forward cyan CRT bounce over keyboard keys when desk lamp is off */}
      <pointLight
        ref={screenSpillLightRef}
        color="#7fe8e8"
        intensity={0.04}
        distance={1.15}
        decay={1.85}
        position={[0, -0.11, 0.24]}
      />

      {/* Crisp clickable Windows-95 OS plane fitted flush edge-to-edge inside CRT aperture */}
      {showHtmlScreen && (
        <Html
          transform
          position={[0, 0, 0.0005]}
          distanceFactor={HTML_DISTANCE_FACTOR}
          zIndexRange={[18, 1]}
          pointerEvents={isZoomed && !isMobile ? 'auto' : 'none'}
          style={{
            width: `${OS_PIXEL_WIDTH}px`,
            height: `${OS_PIXEL_HEIGHT}px`,
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.38)',
          }}
        >
          <OsEventShield>
            <RetroOS
              mode="crt"
              portfolioRoute={portfolioRoute}
              onPortfolioNavigate={onPortfolioNavigate}
              onExitToDesk={onExitZoom}
              lampOn={lampOn}
              onToggleLamp={onToggleLamp}
            />
            {/* Subtle CRT curved glass reflection sheen + micro scanlines + subtle vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[999]"
              style={{
                borderRadius: '4px',
                backgroundImage: [
                  'linear-gradient(128deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 24%, rgba(255,255,255,0) 48%, rgba(160,220,235,0.02) 86%, rgba(255,255,255,0.04) 100%)',
                  'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.09) 92%, rgba(0,0,0,0.26) 100%)',
                  'repeating-linear-gradient(to bottom, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 3px)',
                ].join(','),
                boxShadow: 'inset 0 0 18px rgba(0,0,0,0.34)',
              }}
            />
          </OsEventShield>
        </Html>
      )}

      {/* When zoomed on desktop, shield 3D clicks across exact OS aperture */}
      {isZoomed && !isMobile && (
        <mesh
          position={[0, 0, -0.002]}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
        >
          <planeGeometry
            args={[CRT_SCREEN_LOCAL.width * 1.02, CRT_SCREEN_LOCAL.height * 1.02]}
          />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Desk-view invisible click & hover catcher over CRT glass + inner bezel */}
      {!isZoomed && (
        <mesh
          position={[0, 0, 0.003]}
          onClick={(e) => {
            e.stopPropagation();
            if (booted) onEnterZoom();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            onMonitorHoverChange?.(true);
          }}
          onPointerOut={() => {
            setHovered(false);
            onMonitorHoverChange?.(false);
          }}
        >
          <planeGeometry args={[CRT_SCREEN_LOCAL.width * 1.18, CRT_SCREEN_LOCAL.height * 1.2]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
