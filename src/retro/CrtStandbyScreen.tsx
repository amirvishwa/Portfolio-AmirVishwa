import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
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
  useStaticPreview: boolean;
  lampOn: boolean;
  onToggleLamp: () => void;
  portfolioRoute: PortfolioRoute;
  onPortfolioNavigate: (route: PortfolioRoute) => void;
  onEnterZoom: () => void;
  onExitZoom: () => void;
  onMonitorHoverChange?: (hovering: boolean) => void;
  shouldIgnoreClick?: () => boolean;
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

function drawWin95Bevel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = '#c0c0c0'
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w, 2);
  ctx.fillRect(x, y, 2, h);
  ctx.fillStyle = '#404040';
  ctx.fillRect(x, y + h - 2, w, 2);
  ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillStyle = '#808080';
  ctx.fillRect(x + 2, y + h - 4, w - 4, 2);
  ctx.fillRect(x + w - 4, y + 2, 2, h - 4);
}

const STATIC_PREVIEW_SCALE = 2;

function drawStaticOsPreviewCanvas(
  canvas: HTMLCanvasElement,
  portraitImg: HTMLImageElement | null
) {
  const W = OS_PIXEL_WIDTH;
  const H = OS_PIXEL_HEIGHT;
  const scale = canvas.width / W;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Classic Win95 Teal Desktop
  ctx.fillStyle = '#008080';
  ctx.fillRect(0, 0, W, H);

  // 2. Left Desktop Icons (Portfolio, Projects, Music)
  const drawIcon = (yTop: number, label: string, kind: 'portfolio' | 'projects' | 'music') => {
    const cx = 52;
    if (kind === 'portfolio') {
      ctx.fillStyle = '#000080';
      ctx.fillRect(cx - 24, yTop - 6, 48, 56);
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(cx - 16, yTop, 32, 22);
      ctx.fillStyle = '#000080';
      ctx.fillRect(cx - 13, yTop + 3, 26, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 11, yTop + 5, 22, 12);
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(cx - 10, yTop + 24, 20, 4);
    } else if (kind === 'projects') {
      ctx.fillStyle = '#f7d560';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 2;
      ctx.fillRect(cx - 17, yTop + 4, 34, 22);
      ctx.strokeRect(cx - 17, yTop + 4, 34, 22);
      ctx.fillRect(cx - 17, yTop, 14, 6);
    } else {
      ctx.fillStyle = '#d8e4ef';
      ctx.beginPath();
      ctx.arc(cx, yTop + 14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#008080';
      ctx.beginPath();
      ctx.arc(cx, yTop + 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000000';
    ctx.fillText(label, cx + 1, yTop + 42);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, cx, yTop + 41);
  };

  drawIcon(26, 'Portfolio', 'portfolio');
  drawIcon(108, 'Projects', 'projects');
  drawIcon(190, 'Music', 'music');

  // 3. Portfolio Window Frame
  const winX = 108;
  const winY = 16;
  const winW = 816;
  const winH = 748;
  drawWin95Bevel(ctx, winX, winY, winW, winH);

  // Titlebar gradient
  const titleGrad = ctx.createLinearGradient(winX + 5, 0, winX + winW - 5, 0);
  titleGrad.addColorStop(0, '#000080');
  titleGrad.addColorStop(1, '#1084d0');
  ctx.fillStyle = titleGrad;
  ctx.fillRect(winX + 5, winY + 5, winW - 10, 28);

  ctx.textAlign = 'left';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Sahaya Amir Vishwa — Portfolio', winX + 30, winY + 24);

  // Window buttons [ _ ] [ □ ] [ × ]
  ['_', '□', '×'].forEach((sym, i) => {
    const bx = winX + winW - 76 + i * 23;
    const by = winY + 8;
    drawWin95Bevel(ctx, bx, by, 21, 21);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sym, bx + 10.5, by + 15);
  });

  // Menu bar
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(winX + 5, winY + 34, winW - 10, 24);
  ctx.fillStyle = '#808080';
  ctx.fillRect(winX + 5, winY + 58, winW - 10, 1);
  ctx.textAlign = 'left';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#111111';
  ctx.fillText('Home    About    Experience    Projects    Contact', winX + 16, winY + 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#404040';
  ctx.font = '11px monospace';
  ctx.fillText('C:\\AMIR\\PORTFOLIO.HTM', winX + winW - 16, winY + 50);

  // Inner white paper portfolio page
  const pageX = winX + 7;
  const pageY = winY + 61;
  const pageW = winW - 30;
  const pageH = winH - 68;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(pageX, pageY, pageW, pageH);

  // Top location / availability line
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#666666';
  ctx.fillText('RASHIDIYA, DUBAI, UAE', pageX + 42, pageY + 42);
  ctx.textAlign = 'right';
  ctx.fillText('IMMEDIATE JOINER', pageX + pageW - 42, pageY + 42);
  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(pageX + 42, pageY + 56, pageW - 84, 1);

  // Center portrait photo
  const centerX = pageX + pageW / 2;
  const photoW = 94;
  const photoH = 114;
  const photoX = centerX - photoW / 2;
  const photoY = pageY + 124;
  ctx.fillStyle = '#f1f1f1';
  ctx.fillRect(photoX, photoY, photoW, photoH);
  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    const srcRatio = portraitImg.naturalWidth / portraitImg.naturalHeight;
    const dstRatio = photoW / photoH;
    let sx = 0;
    let sy = 0;
    let sw = portraitImg.naturalWidth;
    let sh = portraitImg.naturalHeight;
    if (srcRatio > dstRatio) {
      sw = sh * dstRatio;
      sx = (portraitImg.naturalWidth - sw) / 2;
    } else {
      sh = sw / dstRatio;
      sy = 0; // object-top crop
    }
    ctx.drawImage(portraitImg, sx, sy, sw, sh, photoX, photoY, photoW, photoH);
  }
  ctx.strokeStyle = '#d4d4d4';
  ctx.lineWidth = 2;
  ctx.strokeRect(photoX, photoY, photoW, photoH);

  // Editorial Name & Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#111111';
  ctx.font = '56px Georgia, "Times New Roman", serif';
  ctx.fillText('Sahaya Amir Vishwa', centerX, photoY + photoH + 66);

  ctx.fillStyle = '#3a3a3a';
  ctx.font = 'italic 24px Georgia, "Times New Roman", serif';
  ctx.fillText('Software Engineer', centerX, photoY + photoH + 106);

  // Summary block lines
  ctx.fillStyle = '#454545';
  ctx.font = '16px system-ui, -apple-system, sans-serif';
  const summaryLines = [
    'Software Engineer with production experience building customer-facing web',
    'applications and AI-enabled SaaS features. Specialised in React UI,',
    'FastAPI, PostgreSQL, Qdrant RAG chatbots, WhatsApp & AWS SES workflows,',
    'and responsive client websites deployed live.',
  ];
  summaryLines.forEach((line, idx) => {
    ctx.fillText(line, centerX, photoY + photoH + 150 + idx * 25);
  });

  // Navigation strip
  const navY = photoY + photoH + 278;
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(pageX + 90, navY - 30, pageW - 180, 1);
  ctx.fillStyle = '#111111';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('ABOUT          EXPERIENCE          PROJECTS          CONTACT', centerX, navY);

  // Bottom paper footer
  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(pageX + 42, pageY + pageH - 64, pageW - 84, 1);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#666666';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('© 2026 Sahaya Amir Vishwa. All rights reserved.', pageX + 42, pageY + pageH - 36);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#111111';
  ctx.fillText('RESUME PDF', pageX + pageW - 42, pageY + pageH - 36);

  // Scrollbar right strip
  ctx.fillStyle = '#dfdfdf';
  ctx.fillRect(winX + winW - 22, pageY, 16, pageH);
  drawWin95Bevel(ctx, winX + winW - 22, pageY + 20, 16, 460);

  // 4. Bottom Win95 Taskbar
  const barY = H - 36;
  drawWin95Bevel(ctx, 0, barY, W, 36);
  drawWin95Bevel(ctx, 6, barY + 5, 76, 26);
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Start', 30, barY + 23);

  // Four-color Windows flag mark
  ctx.fillStyle = '#d93829';
  ctx.fillRect(14, barY + 11, 5, 5);
  ctx.fillStyle = '#3ba64a';
  ctx.fillRect(20, barY + 11, 5, 5);
  ctx.fillStyle = '#2468d8';
  ctx.fillRect(14, barY + 17, 5, 5);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(20, barY + 17, 5, 5);

  drawWin95Bevel(ctx, 90, barY + 5, 200, 26, '#dfdfdf');
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('Sahaya Amir Vishwa - Port...', 100, barY + 22);

  // Tray right
  ctx.fillStyle = '#808080';
  ctx.fillRect(W - 92, barY + 5, 86, 26);
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(W - 90, barY + 7, 82, 22);
  ctx.fillStyle = '#111111';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('20:26', W - 16, barY + 22);

  // 5. Subtle CRT curved vignette + scanlines + diagonal glass sheen
  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.64);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.84, 'rgba(0,0,0,0.12)');
  vig.addColorStop(1, 'rgba(0,0,0,0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.032)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }

  const sheen = ctx.createLinearGradient(0, 0, W * 0.7, H * 0.5);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.065)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.01)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/**
 * Glowing CRT phosphor surface, adaptive RectAreaLight spill, subtle reflection/scanline
 * glass shader feel, and edge-to-edge Windows-95 OS plane fitted inside the CRT bezel.
 * On mobile/iOS WebKit, renders a sharp 2x static OS preview CanvasTexture on the 3D CRT glass
 * instead of CSS-transformed <Html> (avoiding iOS WebKit matrix3d projection glitches).
 */
export const CrtStandbyScreen: React.FC<CrtStandbyScreenProps> = ({
  booted,
  isZoomed,
  isMobile,
  useStaticPreview,
  lampOn,
  onToggleLamp,
  portfolioRoute,
  onPortfolioNavigate,
  onEnterZoom,
  onExitZoom,
  onMonitorHoverChange,
  shouldIgnoreClick,
}) => {
  const { gl } = useThree();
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
    if (!isZoomed && hovered && booted && !useStaticPreview) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, isZoomed, booted, useStaticPreview]);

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

  // Slightly convex phosphor glass recessed neatly inside the CRT bezel without poking behind geometry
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
      pos.setZ(i, -0.006 + dome * 0.0065);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const standbyTexture = useMemo(() => {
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
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return tex;
  }, [gl]);

  const staticPreviewTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = OS_PIXEL_WIDTH * STATIC_PREVIEW_SCALE; // 1888px wide
    canvas.height = OS_PIXEL_HEIGHT * STATIC_PREVIEW_SCALE; // 1640px tall
    drawStaticOsPreviewCanvas(canvas, null);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  }, [gl]);

  // Load portrait photo onto static CRT preview texture when available
  useEffect(() => {
    if (!useStaticPreview) return;
    let active = true;
    const img = new Image();
    img.src = '/assets/me.jpeg';
    img.onload = () => {
      if (!active) return;
      const canvas = staticPreviewTexture.image as HTMLCanvasElement;
      drawStaticOsPreviewCanvas(canvas, img);
      staticPreviewTexture.needsUpdate = true;
    };
    return () => {
      active = false;
    };
  }, [useStaticPreview, staticPreviewTexture]);

  useEffect(() => {
    return () => {
      curvedGlassGeo.dispose();
      standbyTexture.dispose();
      staticPreviewTexture.dispose();
    };
  }, [curvedGlassGeo, standbyTexture, staticPreviewTexture]);

  // Never mount Drei <Html transform> on mobile or iOS WebKit
  const showHtmlScreen = booted && !useStaticPreview;
  const activeMap = useStaticPreview ? staticPreviewTexture : standbyTexture;

  return (
    <group
      position={CRT_SCREEN_LOCAL.position}
      rotation={CRT_SCREEN_LOCAL.rotation}
    >
      {/* Glowing curved CRT phosphor glass backing with subtle satin anti-glare clearcoat */}
      <mesh geometry={curvedGlassGeo}>
        <meshPhysicalMaterial
          map={activeMap}
          emissiveMap={activeMap}
          emissive={useStaticPreview ? '#ffffff' : '#7ae0e0'}
          emissiveIntensity={useStaticPreview ? (lampOn ? 0.56 : 0.80) : 0.85}
          color={useStaticPreview ? '#ffffff' : '#0a3838'}
          roughness={useStaticPreview ? 0.36 : 0.54}
          metalness={0}
          clearcoat={0.36}
          clearcoatRoughness={0.3}
          reflectivity={0.38}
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

      {/* Crisp clickable Windows-95 OS plane fitted flush edge-to-edge inside CRT aperture (Desktop only) */}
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
      {isZoomed && !useStaticPreview && (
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
            if (!booted || shouldIgnoreClick?.()) return;
            onEnterZoom();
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
