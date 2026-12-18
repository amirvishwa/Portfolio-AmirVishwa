import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { HorizontalBlurShader, VerticalBlurShader } from 'three-stdlib';
import { Volume2, VolumeX, ArrowLeft, Monitor, Lightbulb } from 'lucide-react';
import { MODEL_PATHS, TEXTURE_PATHS, preloadSceneModels } from './models';
import { NormalizedModel } from './NormalizedModel';
import { RoomEnvironment } from './RoomEnvironment';
import { CrtStandbyScreen, CRT_SCREEN_LOCAL } from './CrtStandbyScreen';
import { PostEffects } from './PostEffects';
import { useDevice } from '../context/DeviceContext';
import { soundEngine } from './soundEngine';
import { PortfolioRoute } from './os/PortfolioApp';
import { RetroOS } from './os/RetroOS';

preloadSceneModels();

const DESK_WIDTH = 1.54;
const DESK_DEPTH = 0.8;
const DESK_HEIGHT = 0.78;
// Seat retro-computer 2.5mm snug into desk contact plane so monitor stand sits dead flush
const RETRO_PC_POS: [number, number, number] = [0.14, DESK_HEIGHT - 0.0025, -0.09];

const DESK_CAM_POS = new THREE.Vector3(0.03, 1.31, 1.33);
const DESK_CAM_TARGET = new THREE.Vector3(0.02, 1.04, -0.10);

const SCREEN_WORLD_CENTER = new THREE.Vector3(
  RETRO_PC_POS[0] + CRT_SCREEN_LOCAL.position[0],
  RETRO_PC_POS[1] + CRT_SCREEN_LOCAL.position[1],
  RETRO_PC_POS[2] + CRT_SCREEN_LOCAL.position[2]
);

const SCREEN_NORMAL = new THREE.Vector3(0, 0, 1).applyEuler(
  new THREE.Euler(
    CRT_SCREEN_LOCAL.rotation[0],
    CRT_SCREEN_LOCAL.rotation[1],
    CRT_SCREEN_LOCAL.rotation[2]
  )
);

interface DeskContactShadowsProps {
  position: [number, number, number];
  width: number;
  depth: number;
  far: number;
  blur: number;
  opacity: number;
  color: string;
  resolution?: number;
  frames?: number;
  hideRefs?: Array<React.RefObject<THREE.Group | null>>;
}

/**
 * Depth-tested orthographic contact shadow catcher.
 * Unlike drei's default ContactShadows (depthTest=false), depth-testing keeps
 * the lowest footprint pixels from being overwritten by overhanging geometry
 * such as the CRT bezel or desk lamp shade.
 */
const DeskContactShadows: React.FC<DeskContactShadowsProps> = ({
  position,
  width,
  depth,
  far,
  blur,
  opacity,
  color,
  resolution = 512,
  frames = 10,
  hideRefs,
}) => {
  const { scene, gl } = useThree();
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const frameCountRef = useRef(0);
  const prevClearColorRef = useRef(new THREE.Color());

  const resources = useMemo(() => {
    const rtA = new THREE.WebGLRenderTarget(resolution, resolution, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const rtB = new THREE.WebGLRenderTarget(resolution, resolution, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    rtA.texture.generateMipmaps = false;
    rtB.texture.generateMipmaps = false;

    const planeGeo = new THREE.PlaneGeometry(width, depth);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const depthMat = new THREE.MeshDepthMaterial();
    depthMat.depthTest = true;
    depthMat.depthWrite = true;
    depthMat.transparent = false;
    depthMat.side = THREE.DoubleSide;
    depthMat.onBeforeCompile = (shader) => {
      shader.uniforms.ucolor = { value: new THREE.Color(color) };
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform vec3 ucolor;\nvoid main() {')
        .replace(
          'vec4( vec3( 1.0 - fragCoordZ ), opacity );',
          'vec4( ucolor, clamp(1.0 - fragCoordZ, 0.0, 1.0) * (0.35 + 0.65 * clamp(1.0 - fragCoordZ, 0.0, 1.0)) );'
        );
    };

    const hBlurMat = new THREE.ShaderMaterial(HorizontalBlurShader);
    const vBlurMat = new THREE.ShaderMaterial(VerticalBlurShader);
    hBlurMat.depthTest = vBlurMat.depthTest = false;
    hBlurMat.depthWrite = vBlurMat.depthWrite = false;
    hBlurMat.toneMapped = vBlurMat.toneMapped = false;

    const quadMesh = new THREE.Mesh(quadGeo, hBlurMat);
    const blurScene = new THREE.Scene();
    blurScene.add(quadMesh);

    const captureCam = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      depth / 2,
      -depth / 2,
      0.0005,
      far
    );
    captureCam.position.set(position[0], DESK_HEIGHT - 0.0034, position[2]);
    captureCam.up.set(0, 0, 1);
    captureCam.lookAt(position[0], DESK_HEIGHT + 1, position[2]);
    captureCam.updateMatrixWorld();

    // Near/far [-1, 1] keeps the z=0 fullscreen blur quad cleanly inside clip volume
    const blurCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    blurCam.updateProjectionMatrix();

    return {
      rtA,
      rtB,
      planeGeo,
      quadGeo,
      depthMat,
      hBlurMat,
      vBlurMat,
      quadMesh,
      blurScene,
      captureCam,
      blurCam,
    };
  }, [width, depth, far, color, resolution, position[0], position[2]]);

  useEffect(() => {
    frameCountRef.current = 0;
    return () => {
      resources.rtA.dispose();
      resources.rtB.dispose();
      resources.planeGeo.dispose();
      resources.quadGeo.dispose();
      resources.depthMat.dispose();
      resources.hBlurMat.dispose();
      resources.vBlurMat.dispose();
    };
  }, [resources]);

  useFrame(() => {
    if (frameCountRef.current >= frames) return;
    frameCountRef.current += 1;

    const prevBg = scene.background;
    const prevOverride = scene.overrideMaterial;
    const prevTarget = gl.getRenderTarget();
    gl.getClearColor(prevClearColorRef.current);
    const prevClearAlpha = gl.getClearAlpha();

    const savedVis: Array<{ obj: THREE.Object3D; visible: boolean }> = [];
    if (hideRefs) {
      for (const ref of hideRefs) {
        if (ref.current) {
          savedVis.push({ obj: ref.current, visible: ref.current.visible });
          ref.current.visible = false;
        }
      }
    }
    const prevSelfVisible = shadowMeshRef.current ? shadowMeshRef.current.visible : true;
    if (shadowMeshRef.current) shadowMeshRef.current.visible = false;

    scene.background = null;
    scene.overrideMaterial = resources.depthMat;

    gl.setRenderTarget(resources.rtA);
    gl.setClearColor(0x000000, 0);
    gl.clear(true, true, false);
    gl.render(scene, resources.captureCam);

    scene.overrideMaterial = prevOverride;
    scene.background = prevBg;

    const blurPass = (radius: number) => {
      resources.quadMesh.material = resources.hBlurMat;
      resources.hBlurMat.uniforms.tDiffuse.value = resources.rtA.texture;
      resources.hBlurMat.uniforms.h.value = radius / 256;
      gl.setRenderTarget(resources.rtB);
      gl.clear(true, false, false);
      gl.render(resources.blurScene, resources.blurCam);

      resources.quadMesh.material = resources.vBlurMat;
      resources.vBlurMat.uniforms.tDiffuse.value = resources.rtB.texture;
      resources.vBlurMat.uniforms.v.value = radius / 256;
      gl.setRenderTarget(resources.rtA);
      gl.clear(true, false, false);
      gl.render(resources.blurScene, resources.blurCam);
    };

    blurPass(blur);
    blurPass(blur * 0.45);

    for (const item of savedVis) {
      item.obj.visible = item.visible;
    }
    if (shadowMeshRef.current) shadowMeshRef.current.visible = prevSelfVisible;

    gl.setClearColor(prevClearColorRef.current, prevClearAlpha);
    gl.setRenderTarget(prevTarget);
  });

  return (
    <mesh
      ref={shadowMeshRef}
      position={position}
      rotation={[Math.PI / 2, 0, 0]}
      geometry={resources.planeGeo}
      renderOrder={2}
      raycast={() => null}
    >
      <meshBasicMaterial
        transparent
        map={resources.rtA.texture}
        opacity={opacity}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

const RoomSurfaces: React.FC = () => {
  const [
    deskDiffuse,
    deskNormal,
    deskRough,
    wallDiffuse,
    wallNormal,
    wallRough,
  ] = useTexture([
    TEXTURE_PATHS.deskWoodDiffuse,
    TEXTURE_PATHS.deskWoodNormal,
    TEXTURE_PATHS.deskWoodRough,
    TEXTURE_PATHS.wallDiffuse,
    TEXTURE_PATHS.wallNormal,
    TEXTURE_PATHS.wallRough,
  ]);

  const walnutMaterial = useMemo(() => {
    deskDiffuse.colorSpace = THREE.SRGBColorSpace;
    wallDiffuse.colorSpace = THREE.SRGBColorSpace;

    [deskDiffuse, deskNormal, deskRough].forEach((tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2.0, 1.1);
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    });

    [wallDiffuse, wallNormal, wallRough].forEach((tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4.8, 3.0);
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    });

    const mat = new THREE.MeshStandardMaterial({
      map: deskDiffuse,
      normalMap: deskNormal,
      roughnessMap: deskRough,
      color: new THREE.Color('#9c846b'),
      roughness: 1.0,
      metalness: 0,
      envMapIntensity: 0.1,
    });
    // Keep wood grain variation while preventing glossy specular hotspot sheets under CRT/lamp
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
        float roughnessFactor = roughness;
        #ifdef USE_ROUGHNESSMAP
          vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
          roughnessFactor *= mix(0.92, 0.99, texelRoughness.g);
        #endif
        `
      );
    };
    return mat;
  }, [deskDiffuse, deskNormal, deskRough, wallDiffuse, wallNormal, wallRough]);

  useEffect(() => {
    return () => {
      walnutMaterial.dispose();
    };
  }, [walnutMaterial]);

  return (
    <group>
      {/* Back room wall behind desk & bookshelf */}
      <mesh position={[0, 1.55, -0.84]} receiveShadow>
        <planeGeometry args={[7.8, 3.8]} />
        <meshStandardMaterial
          map={wallDiffuse}
          normalMap={wallNormal}
          roughnessMap={wallRough}
          color="#eadfd0"
          roughness={0.9}
          metalness={0}
        />
      </mesh>

      {/* Left return wall */}
      <mesh position={[-2.5, 1.55, 0.9]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.6, 3.8]} />
        <meshStandardMaterial
          map={wallDiffuse}
          normalMap={wallNormal}
          roughnessMap={wallRough}
          color="#dfd3c4"
          roughness={0.9}
          metalness={0}
        />
      </mesh>

      {/* Right return wall */}
      <mesh position={[2.5, 1.55, 0.9]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.6, 3.8]} />
        <meshStandardMaterial
          map={wallDiffuse}
          normalMap={wallNormal}
          roughnessMap={wallRough}
          color="#dad0c1"
          roughness={0.9}
          metalness={0}
        />
      </mesh>

      {/* Floor */}
      <mesh position={[0, 0, 0.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.8, 5.4]} />
        <meshStandardMaterial
          map={deskDiffuse}
          normalMap={deskNormal}
          roughnessMap={deskRough}
          color="#a8947d"
          roughness={0.85}
          metalness={0}
        />
      </mesh>

      {/* Baseboard trim against back wall */}
      <mesh position={[0, 0.055, -0.825]} receiveShadow>
        <boxGeometry args={[7.5, 0.11, 0.03]} />
        <meshStandardMaterial
          map={deskDiffuse}
          normalMap={deskNormal}
          roughnessMap={deskRough}
          color="#967c62"
          roughness={0.8}
          metalness={0}
        />
      </mesh>

      {/* Matte oiled walnut tabletop */}
      <mesh
        position={[0, DESK_HEIGHT - 0.011, 0]}
        receiveShadow
        castShadow
        material={walnutMaterial}
      >
        <boxGeometry args={[DESK_WIDTH, 0.022, DESK_DEPTH]} />
      </mesh>
    </group>
  );
};

interface DeskLampRigProps {
  lampOn: boolean;
  booted: boolean;
  isZoomed: boolean;
  isMobile: boolean;
  showHint: boolean;
  onToggleLamp: () => void;
}

const BULB_OFF_COLOR = new THREE.Color('#34322e');
const BULB_ON_COLOR = new THREE.Color('#ffe5be');
const SHADE_OFF_COLOR = new THREE.Color('#3b404c');

const DeskLampRig: React.FC<DeskLampRigProps> = ({
  lampOn,
  booted,
  isZoomed,
  isMobile,
  showHint,
  onToggleLamp,
}) => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);
  const bounceLightRef = useRef<THREE.PointLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampShadeMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const lampShadeBaseColorRef = useRef<THREE.Color>(new THREE.Color('#f2ece1'));
  const haloMatRef = useRef<THREE.SpriteMaterial>(null);
  const factorRef = useRef(lampOn ? 1 : 0);
  const [hovered, setHovered] = useState(false);

  const haloTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255, 224, 170, 0.95)');
      grad.addColorStop(0.35, 'rgba(255, 180, 105, 0.45)');
      grad.addColorStop(0.7, 'rgba(255, 160, 80, 0.12)');
      grad.addColorStop(1, 'rgba(255, 160, 80, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      haloTexture.dispose();
    };
  }, [haloTexture]);

  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current;
      spotRef.current.target.updateMatrixWorld();
    }
  }, []);

  useEffect(() => {
    if (!hovered || !booted) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, booted]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const f = THREE.MathUtils.damp(factorRef.current, lampOn ? 1 : 0, 7.2, dt);
    factorRef.current = f;

    if (spotRef.current) {
      spotRef.current.intensity = 1.35 * f;
      spotRef.current.visible = f > 0.005;
    }
    if (innerLightRef.current) {
      innerLightRef.current.intensity = 0.5 * f;
      innerLightRef.current.visible = f > 0.005;
    }
    if (bounceLightRef.current) {
      bounceLightRef.current.intensity = 0.22 * f;
      bounceLightRef.current.visible = f > 0.005;
    }
    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = 3.2 * f;
      bulbMatRef.current.color.lerpColors(BULB_OFF_COLOR, BULB_ON_COLOR, f);
    }
    if (lampShadeMatRef.current) {
      lampShadeMatRef.current.emissiveIntensity = 1.65 * f;
      lampShadeMatRef.current.color.lerpColors(
        SHADE_OFF_COLOR,
        lampShadeBaseColorRef.current,
        f
      );
    }
    if (haloMatRef.current) {
      haloMatRef.current.opacity = 0.42 * f;
    }
  });

  return (
    <group>
      <object3D ref={targetRef} position={[-0.42, DESK_HEIGHT + 0.01, 0.14]} />

      <group
        position={[-0.51, DESK_HEIGHT, -0.14]}
        rotation={[0, -0.24, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (!booted) return;
          onToggleLamp();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (booted) setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
      >
        <NormalizedModel
          name="desk-lamp"
          path={MODEL_PATHS.deskLamp}
          targetHeight={0.44}
          onMaterialProcess={(mat) => {
            if (mat.name === 'lamp') {
              mat.roughness = 0.58;
              mat.emissive = new THREE.Color('#ffb46b');
              mat.emissiveIntensity = lampOn ? 1.65 : 0;
              lampShadeBaseColorRef.current = mat.color.clone();
              lampShadeMatRef.current = mat;
            } else {
              mat.roughness = 0.78;
              mat.metalness = 0;
            }
          }}
        />

        {/* Small glowing bulb inside shade */}
        <mesh position={[0.106, 0.357, -0.011]}>
          <sphereGeometry args={[0.016, 16, 16]} />
          <meshStandardMaterial
            ref={bulbMatRef}
            color="#ffe5be"
            emissive="#ffbe78"
            emissiveIntensity={3.2}
            roughness={0.25}
            metalness={0}
          />
        </mesh>

        {/* Soft glow halo sprite around shade mouth */}
        <sprite position={[0.14, 0.336, -0.012]} scale={[0.19, 0.19, 1]} raycast={() => null}>
          <spriteMaterial
            ref={haloMatRef}
            map={haloTexture}
            transparent
            opacity={lampOn ? 0.42 : 0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>

        {/* Subtle warm glow illuminating inside of shade */}
        <pointLight
          ref={innerLightRef}
          color="#ffb46b"
          intensity={0.5}
          distance={0.5}
          decay={2}
          position={[0.122, 0.344, -0.012]}
        />

        {/* Warm key SpotLight with tight normalBias (2mm) so shadows ground cleanly without gaps */}
        <spotLight
          ref={spotRef}
          color="#ffb46b"
          intensity={1.35}
          distance={4.5}
          decay={1.65}
          angle={0.74}
          penumbra={1}
          position={[0.165, 0.326, -0.012]}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.00015}
          shadow-normalBias={0.002}
        />

        {/* Gentle warm shade-spill bounce */}
        <pointLight
          ref={bounceLightRef}
          color="#ffb46b"
          intensity={0.22}
          distance={2.8}
          decay={1.65}
          position={[0.02, 0.44, -0.04]}
        />

        {/* Non-blocking hover / onboarding label above lamp shade */}
        {booted && !isZoomed && !isMobile && (hovered || showHint) && (
          <Html
            position={[0.05, 0.49, 0]}
            center
            zIndexRange={[16, 1]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="px-2 py-0.5 rounded bg-black/80 border border-white/20 text-[#e8dfd0] font-bios text-[11px] whitespace-nowrap shadow-md">
              {hovered ? `Click lamp · Turn ${lampOn ? 'Off' : 'On'}` : 'Click lamp'}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

const BG_WARM = new THREE.Color('#1d1712');
const BG_COOL = new THREE.Color('#070b12');
const HEMI_SKY_WARM = new THREE.Color('#ffe6c8');
const HEMI_SKY_COOL = new THREE.Color('#6386c4');
const HEMI_GND_WARM = new THREE.Color('#4a3b2c');
const HEMI_GND_COOL = new THREE.Color('#0e1522');
const AMB_WARM = new THREE.Color('#ffe6c8');
const AMB_COOL = new THREE.Color('#6380b8');
const BOUNCE_WARM = new THREE.Color('#ffe2bf');
const BOUNCE_COOL = new THREE.Color('#6b8cc9');

const SceneLightingRig: React.FC<{ lampOn: boolean }> = ({ lampOn }) => {
  const { scene } = useThree();
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const bounceRef = useRef<THREE.PointLight>(null);
  const factorRef = useRef(lampOn ? 1 : 0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const f = THREE.MathUtils.damp(factorRef.current, lampOn ? 1 : 0, 6.2, dt);
    factorRef.current = f;

    scene.environmentIntensity = THREE.MathUtils.lerp(0.035, 0.28, f);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerpColors(BG_COOL, BG_WARM, f);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.04, 0.22, f);
      hemiRef.current.color.lerpColors(HEMI_SKY_COOL, HEMI_SKY_WARM, f);
      hemiRef.current.groundColor.lerpColors(HEMI_GND_COOL, HEMI_GND_WARM, f);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(0.015, 0.08, f);
      ambientRef.current.color.lerpColors(AMB_COOL, AMB_WARM, f);
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.lerp(0.28, 0.42, f);
    }
    if (bounceRef.current) {
      bounceRef.current.intensity = THREE.MathUtils.lerp(0.01, 0.22, f);
      bounceRef.current.color.lerpColors(BOUNCE_COOL, BOUNCE_WARM, f);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} args={['#ffe6c8', '#4a3b2c', 0.22]} />
      <ambientLight ref={ambientRef} color="#ffe6c8" intensity={0.08} />
      <directionalLight ref={rimRef} position={[1.8, 1.7, -0.45]} intensity={0.42} color="#9db8ff" />
      <pointLight
        ref={bounceRef}
        color="#ffe2bf"
        intensity={0.22}
        distance={4.5}
        decay={1.5}
        position={[0.2, 2.1, 1.5]}
      />
    </>
  );
};

type MobileOverlayPhase =
  | 'desk'
  | 'dollying-in'
  | 'fading-in'
  | 'open'
  | 'fading-out'
  | 'dollying-out';

interface CameraRigProps {
  isZoomed: boolean;
  isMobile: boolean;
  isTouch: boolean;
  useMobileOverlay: boolean;
  prefersReducedMotion: boolean;
  mobilePanRef: React.MutableRefObject<number>;
  onDollyComplete?: (zoomedTarget: boolean) => void;
}

const DOLLY_DURATION_SEC = 1.25;
const MOBILE_DOLLY_DURATION_SEC = 1.15;
const DOLLY_ARC_OFFSET = new THREE.Vector3(0.032, 0.04, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_X = new THREE.Vector3(1, 0, 0);

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const CameraRig: React.FC<CameraRigProps> = ({
  isZoomed,
  isMobile,
  isTouch,
  useMobileOverlay,
  prefersReducedMotion,
  mobilePanRef,
  onDollyComplete,
}) => {
  const { camera, size } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const parallaxRef = useRef({ x: 0, y: 0 });
  const parallaxWeightRef = useRef(isZoomed ? 0 : 1);
  const dampedMobilePanRef = useRef(0);
  const currentPosRef = useRef(DESK_CAM_POS.clone());
  const currentTargetRef = useRef(DESK_CAM_TARGET.clone());
  const prevZoomedRef = useRef(isZoomed);
  const initializedRef = useRef(false);
  const onDollyCompleteRef = useRef(onDollyComplete);
  onDollyCompleteRef.current = onDollyComplete;
  const transitionRef = useRef({
    active: false,
    elapsed: 0,
    duration: DOLLY_DURATION_SEC,
    targetZoomed: isZoomed,
    notified: false,
    fromPos: DESK_CAM_POS.clone(),
    fromTarget: DESK_CAM_TARGET.clone(),
  });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const fovRad = THREE.MathUtils.degToRad(38.5);
    const aspect = size.width / Math.max(1, size.height);

    const dForHeight = CRT_SCREEN_LOCAL.height / 0.93 / (2 * Math.tan(fovRad / 2));
    const dForWidth =
      CRT_SCREEN_LOCAL.width / 0.88 / (2 * Math.tan(fovRad / 2) * aspect);
    const zoomDist = Math.max(dForHeight, dForWidth);

    const targetMobilePan = useMobileOverlay && !isZoomed ? mobilePanRef.current : 0;
    if (prefersReducedMotion) {
      dampedMobilePanRef.current = targetMobilePan;
    } else {
      dampedMobilePanRef.current = THREE.MathUtils.damp(
        dampedMobilePanRef.current,
        targetMobilePan,
        8.5,
        dt
      );
    }

    let desiredPos: THREE.Vector3;
    let desiredTarget: THREE.Vector3;

    if (isZoomed) {
      desiredPos = SCREEN_WORLD_CENTER.clone().addScaledVector(SCREEN_NORMAL, zoomDist);
      desiredTarget = SCREEN_WORLD_CENTER.clone();
    } else if (isMobile) {
      const mobileDist = Math.max(
        0.52 / (2 * Math.tan(fovRad / 2) * aspect),
        1.15
      );
      const pan = dampedMobilePanRef.current;
      const panX = pan * 0.62;
      const panShift = new THREE.Vector3(panX, 0, 0);

      desiredTarget = SCREEN_WORLD_CENTER.clone()
        .add(new THREE.Vector3(0, -0.02, 0))
        .add(panShift);
      desiredPos = SCREEN_WORLD_CENTER.clone()
        .addScaledVector(SCREEN_NORMAL, mobileDist)
        .add(new THREE.Vector3(0, 0.1, 0))
        .add(panShift);

      if (Math.abs(pan) > 0.0005) {
        const orbitOffset = desiredPos.clone().sub(desiredTarget);
        orbitOffset.applyAxisAngle(AXIS_Y, -pan * THREE.MathUtils.degToRad(11));
        desiredPos = desiredTarget.clone().add(orbitOffset);
      }
    } else {
      const pan = dampedMobilePanRef.current;
      const panShift = new THREE.Vector3(pan * 0.45, 0, 0);
      desiredPos = DESK_CAM_POS.clone().add(panShift);
      desiredTarget = DESK_CAM_TARGET.clone().add(panShift);
      if (Math.abs(pan) > 0.0005) {
        const orbitOffset = desiredPos.clone().sub(desiredTarget);
        orbitOffset.applyAxisAngle(AXIS_Y, -pan * THREE.MathUtils.degToRad(8));
        desiredPos = desiredTarget.clone().add(orbitOffset);
      }
    }

    const allowParallax = !isZoomed && !useMobileOverlay && !isTouch && !prefersReducedMotion;
    const targetPx = allowParallax ? pointerRef.current.x : 0;
    const targetPy = allowParallax ? pointerRef.current.y : 0;

    if (prefersReducedMotion) {
      parallaxRef.current.x = targetPx;
      parallaxRef.current.y = targetPy;
      parallaxWeightRef.current = allowParallax ? 1 : 0;
    } else {
      parallaxRef.current.x = THREE.MathUtils.damp(parallaxRef.current.x, targetPx, 4.2, dt);
      parallaxRef.current.y = THREE.MathUtils.damp(parallaxRef.current.y, targetPy, 4.2, dt);
      parallaxWeightRef.current = THREE.MathUtils.damp(
        parallaxWeightRef.current,
        allowParallax ? 1 : 0,
        4.5,
        dt
      );
    }

    if (
      parallaxWeightRef.current > 0.001 &&
      (Math.abs(parallaxRef.current.x) > 0.0001 || Math.abs(parallaxRef.current.y) > 0.0001)
    ) {
      const offset = desiredPos.clone().sub(desiredTarget);
      const yawAngle =
        -parallaxRef.current.x * THREE.MathUtils.degToRad(2.0) * parallaxWeightRef.current;
      const pitchAngle =
        -parallaxRef.current.y * THREE.MathUtils.degToRad(1.2) * parallaxWeightRef.current;
      offset.applyAxisAngle(AXIS_Y, yawAngle);
      offset.applyAxisAngle(AXIS_X, pitchAngle);
      desiredPos = desiredTarget.clone().add(offset);
    }

    // Trigger timed easeInOutCubic dolly whenever zoom state flips after initial frame
    if (initializedRef.current && prevZoomedRef.current !== isZoomed) {
      prevZoomedRef.current = isZoomed;
      transitionRef.current = {
        active: true,
        elapsed: 0,
        duration: prefersReducedMotion
          ? 0.01
          : useMobileOverlay
            ? MOBILE_DOLLY_DURATION_SEC
            : DOLLY_DURATION_SEC,
        targetZoomed: isZoomed,
        notified: false,
        fromPos: currentPosRef.current.clone(),
        fromTarget: currentTargetRef.current.clone(),
      };
    } else if (!initializedRef.current) {
      prevZoomedRef.current = isZoomed;
    }

    if (!initializedRef.current || prefersReducedMotion) {
      currentPosRef.current.copy(desiredPos);
      currentTargetRef.current.copy(desiredTarget);
      if (transitionRef.current.active && !transitionRef.current.notified) {
        transitionRef.current.notified = true;
        onDollyCompleteRef.current?.(transitionRef.current.targetZoomed);
      }
      transitionRef.current.active = false;
      initializedRef.current = true;
    } else if (transitionRef.current.active) {
      const tr = transitionRef.current;
      tr.elapsed = Math.min(tr.duration, tr.elapsed + dt);
      const rawT = tr.duration > 0 ? tr.elapsed / tr.duration : 1;
      const eased = easeInOutCubic(rawT);
      const arcWeight = useMobileOverlay ? 0 : Math.sin(eased * Math.PI);

      currentPosRef.current
        .lerpVectors(tr.fromPos, desiredPos, eased)
        .addScaledVector(DOLLY_ARC_OFFSET, arcWeight);
      currentTargetRef.current.lerpVectors(tr.fromTarget, desiredTarget, eased);

      // Cross-fade into OS cleanly right as dolly reaches final settle (92%), or complete dolly-out at 100%
      const triggerT = tr.targetZoomed ? 0.92 : 1;
      if (rawT >= triggerT && !tr.notified) {
        tr.notified = true;
        onDollyCompleteRef.current?.(tr.targetZoomed);
      }

      if (rawT >= 1) {
        tr.active = false;
      }
    } else {
      currentPosRef.current.copy(desiredPos);
      currentTargetRef.current.copy(desiredTarget);
    }

    camera.position.copy(currentPosRef.current);
    camera.lookAt(currentTargetRef.current);
  });

  return null;
};

export interface DeskSceneViewProps {
  booted?: boolean;
  initialZoom?: boolean;
  initialPortfolioRoute?: PortfolioRoute;
  onSwitchTo2D?: () => void;
}

export const DeskSceneView: React.FC<DeskSceneViewProps> = ({
  booted = true,
  initialZoom = false,
  initialPortfolioRoute = { view: 'home' },
  onSwitchTo2D,
}) => {
  const { isMobile, isTouch, isIOS, prefersReducedMotion } = useDevice();
  const useMobileOverlay = isMobile || isIOS;
  const [isZoomed, setIsZoomed] = useState(initialZoom);
  const [mobilePhase, setMobilePhase] = useState<MobileOverlayPhase>(
    initialZoom ? 'open' : 'desk'
  );
  const mobilePhaseRef = useRef<MobileOverlayPhase>(mobilePhase);
  mobilePhaseRef.current = mobilePhase;
  const [overlayOpaque, setOverlayOpaque] = useState(initialZoom);
  const [portfolioRoute, setPortfolioRoute] = useState<PortfolioRoute>(initialPortfolioRoute);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [lampOn, setLampOn] = useState(true);
  const [lampHintVisible, setLampHintVisible] = useState(true);
  const roomAndEnvRef = useRef<THREE.Group>(null);
  const shadowCatchersRef = useRef<THREE.Group>(null);
  const pointerDownPosRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
    startPan: number;
    startedOnButton: boolean;
  } | null>(null);
  const mobilePanRef = useRef(0);
  const wasDraggingRef = useRef(false);
  const mobilePhaseTimerRef = useRef<number | null>(null);
  const mobileFadeRafRef = useRef<number | null>(null);
  const autoZoomInTimerRef = useRef<number | null>(null);
  const autoZoomOutTimerRef = useRef<number | null>(null);
  const manualExitLockRef = useRef(false);
  const isMonitorHoveredRef = useRef(false);
  const zoomEnteredAtRef = useRef(0);
  const hoverReadyAtRef = useRef(0);

  const isMobileTransitioning =
    useMobileOverlay && mobilePhase !== 'desk' && mobilePhase !== 'open';
  const hoverAutoZoomEnabled = booted && !useMobileOverlay && !isTouch && !prefersReducedMotion;

  useEffect(() => {
    if (booted) {
      hoverReadyAtRef.current = performance.now() + 1350;
      if (autoZoomInTimerRef.current !== null) {
        window.clearTimeout(autoZoomInTimerRef.current);
        autoZoomInTimerRef.current = null;
      }
    }
  }, [booted]);

  const clearHoverTimers = () => {
    if (autoZoomInTimerRef.current !== null) {
      window.clearTimeout(autoZoomInTimerRef.current);
      autoZoomInTimerRef.current = null;
    }
    if (autoZoomOutTimerRef.current !== null) {
      window.clearTimeout(autoZoomOutTimerRef.current);
      autoZoomOutTimerRef.current = null;
    }
  };

  const clearMobileAnimTimers = () => {
    if (mobilePhaseTimerRef.current !== null) {
      window.clearTimeout(mobilePhaseTimerRef.current);
      mobilePhaseTimerRef.current = null;
    }
    if (mobileFadeRafRef.current !== null) {
      window.cancelAnimationFrame(mobileFadeRafRef.current);
      mobileFadeRafRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearHoverTimers();
      clearMobileAnimTimers();
    };
  }, []);

  useEffect(() => {
    return soundEngine.subscribe(setMuted);
  }, []);

  // Dismiss initial lamp tooltip automatically once seen in desk view
  useEffect(() => {
    if (!booted || !lampHintVisible) return;
    const id = window.setTimeout(() => setLampHintVisible(false), 6500);
    return () => window.clearTimeout(id);
  }, [booted, lampHintVisible]);

  useEffect(() => {
    if (!booted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isZoomed) {
        exitZoom();
        return;
      }
      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1) {
        soundEngine.playKeydown();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted, isZoomed, mobilePhase]);

  const startMobileFadeIn = () => {
    clearMobileAnimTimers();
    setOverlayOpaque(false);
    setMobilePhase('fading-in');

    // Two-frame rAF ensures opacity:0/scale(0.96) paints cleanly before transitioning to opacity:1/scale(1)
    mobileFadeRafRef.current = window.requestAnimationFrame(() => {
      mobileFadeRafRef.current = window.requestAnimationFrame(() => {
        setOverlayOpaque(true);
      });
    });

    const fadeMs = prefersReducedMotion ? 190 : 340;
    mobilePhaseTimerRef.current = window.setTimeout(() => {
      mobilePhaseTimerRef.current = null;
      setMobilePhase('open');
    }, fadeMs);
  };

  const handleMobileDollyComplete = (zoomedTarget: boolean) => {
    if (!useMobileOverlay || prefersReducedMotion) return;
    if (zoomedTarget && mobilePhaseRef.current === 'dollying-in') {
      startMobileFadeIn();
    } else if (!zoomedTarget && mobilePhaseRef.current === 'dollying-out') {
      clearMobileAnimTimers();
      setMobilePhase('desk');
    }
  };

  const enterZoom = (fromHover = false) => {
    if (isMobileTransitioning || (useMobileOverlay && mobilePhase !== 'desk')) {
      return;
    }
    clearHoverTimers();
    clearMobileAnimTimers();
    manualExitLockRef.current = false;
    mobilePanRef.current = 0;
    zoomEnteredAtRef.current = performance.now();
    if (!fromHover) {
      soundEngine.unlockAudio();
      soundEngine.playClick();
      soundEngine.startAmbient();
    }

    if (useMobileOverlay) {
      if (prefersReducedMotion) {
        setIsZoomed(true);
        startMobileFadeIn();
      } else {
        setOverlayOpaque(false);
        setMobilePhase('dollying-in');
        setIsZoomed(true);
      }
      return;
    }

    setIsZoomed(true);
  };

  const exitZoom = () => {
    if (isMobileTransitioning || (useMobileOverlay && mobilePhase !== 'open')) {
      return;
    }
    soundEngine.playClick();
    clearHoverTimers();
    clearMobileAnimTimers();
    manualExitLockRef.current = true;

    if (useMobileOverlay) {
      setOverlayOpaque(false);
      setMobilePhase('fading-out');

      if (prefersReducedMotion) {
        mobilePhaseTimerRef.current = window.setTimeout(() => {
          mobilePhaseTimerRef.current = null;
          setIsZoomed(false);
          setMobilePhase('desk');
        }, 200);
      } else {
        // Cross-fade OS out while starting smooth reverse dolly back out to desk
        mobilePhaseTimerRef.current = window.setTimeout(() => {
          mobilePhaseTimerRef.current = null;
          setMobilePhase('dollying-out');
          setIsZoomed(false);
        }, 260);
      }
      return;
    }

    setIsZoomed(false);
  };

  const toggleLamp = () => {
    soundEngine.unlockAudio();
    soundEngine.playClick();
    setLampHintVisible(false);
    setLampOn((prev) => !prev);
  };

  const handleMonitorHoverChange = (hovering: boolean) => {
    isMonitorHoveredRef.current = hovering;
    if (!hoverAutoZoomEnabled) return;

    if (!hovering) {
      manualExitLockRef.current = false;
      if (autoZoomInTimerRef.current !== null) {
        window.clearTimeout(autoZoomInTimerRef.current);
        autoZoomInTimerRef.current = null;
      }
      return;
    }

    if (performance.now() < hoverReadyAtRef.current) return;
    if (isZoomed || manualExitLockRef.current) return;
    if (autoZoomInTimerRef.current !== null) return;
    autoZoomInTimerRef.current = window.setTimeout(() => {
      autoZoomInTimerRef.current = null;
      if (
        isMonitorHoveredRef.current &&
        !manualExitLockRef.current &&
        performance.now() >= hoverReadyAtRef.current
      ) {
        enterZoom(true);
      }
    }, 110);
  };

  // While zoomed via desktop pointer, keep zoomed while pointer stays inside monitor/bezel area
  // and smoothly zoom back out after a short delay when pointer clearly moves out to the desk.
  useEffect(() => {
    if (!hoverAutoZoomEnabled || !isZoomed) {
      if (autoZoomOutTimerRef.current !== null) {
        window.clearTimeout(autoZoomOutTimerRef.current);
        autoZoomOutTimerRef.current = null;
      }
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (performance.now() - zoomEnteredAtRef.current < 1350) {
        return;
      }

      const targetEl = e.target instanceof Element ? e.target : null;
      const osRoot = document.querySelector('[data-crt-os-root="true"]');
      let insideMonitor = Boolean(targetEl?.closest('[data-crt-os-root="true"]'));

      if (!insideMonitor && osRoot) {
        const rect = osRoot.getBoundingClientRect();
        const pad = 76;
        insideMonitor =
          e.clientX >= rect.left - pad &&
          e.clientX <= rect.right + pad &&
          e.clientY >= rect.top - pad &&
          e.clientY <= rect.bottom + pad;
      }

      if (insideMonitor || e.buttons > 0) {
        if (autoZoomOutTimerRef.current !== null) {
          window.clearTimeout(autoZoomOutTimerRef.current);
          autoZoomOutTimerRef.current = null;
        }
        return;
      }

      if (autoZoomOutTimerRef.current === null) {
        autoZoomOutTimerRef.current = window.setTimeout(() => {
          autoZoomOutTimerRef.current = null;
          setIsZoomed(false);
        }, 480);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (autoZoomOutTimerRef.current !== null) {
        window.clearTimeout(autoZoomOutTimerRef.current);
        autoZoomOutTimerRef.current = null;
      }
    };
  }, [hoverAutoZoomEnabled, isZoomed]);

  const showMobileOverlay =
    booted &&
    useMobileOverlay &&
    (mobilePhase === 'fading-in' || mobilePhase === 'open' || mobilePhase === 'fading-out');

  return (
    <div
      className="relative w-screen h-[100dvh] bg-[#15110d] overflow-hidden"
      style={{ touchAction: booted && useMobileOverlay && !isZoomed ? 'none' : undefined }}
      onPointerDownCapture={(e) => {
        if (isMobileTransitioning) return;
        const targetEl = e.target instanceof Element ? e.target : null;
        pointerDownPosRef.current = {
          pointerId: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          startPan: mobilePanRef.current,
          startedOnButton: Boolean(targetEl?.closest('button')),
        };
        wasDraggingRef.current = false;
      }}
      onPointerMoveCapture={(e) => {
        if (isMobileTransitioning) return;
        const down = pointerDownPosRef.current;
        if (!down || down.pointerId !== e.pointerId) return;
        const dx = e.clientX - down.x;
        const dy = e.clientY - down.y;
        if (Math.hypot(dx, dy) > 6) {
          wasDraggingRef.current = true;
        }
        if (booted && useMobileOverlay && mobilePhase === 'desk' && !down.startedOnButton) {
          const panRangePx = Math.max(190, window.innerWidth * 0.52);
          mobilePanRef.current = THREE.MathUtils.clamp(down.startPan - dx / panRangePx, -1, 1);
        }
      }}
      onPointerUpCapture={() => {
        pointerDownPosRef.current = null;
      }}
      onPointerCancelCapture={() => {
        pointerDownPosRef.current = null;
      }}
    >
      <Canvas
        shadows="soft"
        dpr={useMobileOverlay ? [1, 2] : [1, 1.75]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
          outputColorSpace: THREE.SRGBColorSpace,
          preserveDrawingBuffer: true,
        }}
        camera={{ position: [0.03, 1.31, 1.33], fov: 38.5, near: 0.05, far: 25 }}
        onPointerMissed={(event) => {
          if (useMobileOverlay || !isZoomed || wasDraggingRef.current) return;
          const target = event?.target;
          if (target instanceof Element && target.closest('[data-crt-os-root="true"]')) return;
          exitZoom();
        }}
      >
        <color attach="background" args={['#1d1712']} />

        <CameraRig
          isZoomed={isZoomed}
          isMobile={isMobile}
          isTouch={isTouch}
          useMobileOverlay={useMobileOverlay}
          prefersReducedMotion={prefersReducedMotion}
          mobilePanRef={mobilePanRef}
          onDollyComplete={handleMobileDollyComplete}
        />

        <RoomEnvironment intensity={0.28} />
        <SceneLightingRig lampOn={lampOn} />

        {/* Room surfaces & outer studio objects (clear outside click exits zoom) */}
        <group>
          <group
            ref={roomAndEnvRef}
            onClick={(e) => {
              if (!isZoomed || e.delta > 5 || wasDraggingRef.current) return;
              const target = e.nativeEvent?.target;
              if (target instanceof Element && target.closest('[data-crt-os-root="true"]')) return;
              e.stopPropagation();
              exitZoom();
            }}
          >
            <RoomSurfaces />

            <NormalizedModel
              name="office-desk"
              path={MODEL_PATHS.simpleOfficeDesk}
              targetWidth={DESK_WIDTH - 0.02}
              scaleMultiplier={[1, 1.02, 1.01]}
              position={[0, 0, 0]}
              onMaterialProcess={(mat) => {
                mat.metalness = 0;
                mat.roughness = THREE.MathUtils.clamp(mat.roughness || 0.72, 0.6, 0.9);
              }}
            />

            {/* Chair positioned cleanly out of awkward left-edge crop */}
            <NormalizedModel
              name="office-chair"
              path={MODEL_PATHS.oldLeatherOfficeChair}
              targetHeight={1.06}
              position={[-1.6, 0, 0.25]}
              rotation={[0, 1.02, 0]}
              onMaterialProcess={(mat) => {
                mat.metalness = 0;
                mat.roughness = THREE.MathUtils.clamp(mat.roughness || 0.82, 0.72, 0.9);
                mat.envMapIntensity = 0.35;
              }}
            />

            {/* Bookshelf framed cleanly on right background so shelves & books read clearly */}
            <NormalizedModel
              name="bookshelf"
              path={MODEL_PATHS.dustyOldBookshelf}
              normalizeRotation={[0, Math.PI, 0]}
              targetHeight={1.62}
              position={[0.92, 0, -0.60]}
              rotation={[0, -0.34, 0]}
              onMaterialProcess={(mat) => {
                mat.metalness = 0;
                mat.roughness = THREE.MathUtils.clamp(mat.roughness || 0.82, 0.62, 0.9);
              }}
            />

            <NormalizedModel
              name="potted-plant"
              path={MODEL_PATHS.pottedPlant}
              targetHeight={0.92}
              position={[-0.84, 0, -0.52]}
              rotation={[0, 0.35, 0]}
              onMaterialProcess={(mat) => {
                mat.metalness = 0;
                mat.roughness = THREE.MathUtils.clamp(mat.roughness || 0.75, 0.58, 0.9);
              }}
            />
          </group>

          {/* Interactive Desk Lamp (toggles warm lighting without affecting zoom) */}
          <DeskLampRig
            lampOn={lampOn}
            booted={booted}
            isZoomed={isZoomed}
            isMobile={useMobileOverlay}
            showHint={lampHintVisible}
            onToggleLamp={toggleLamp}
          />

          <NormalizedModel
            name="coffee-mug"
            path={MODEL_PATHS.usedCoffeeMug}
            targetHeight={0.095}
            position={[0.29, DESK_HEIGHT - 0.001, -0.07]}
            rotation={[0, -0.75, 0]}
            onMaterialProcess={(mat) => {
              return new THREE.MeshPhysicalMaterial({
                name: mat.name,
                map: mat.map,
                normalMap: mat.normalMap,
                normalScale: mat.normalScale,
                roughnessMap: mat.roughnessMap,
                aoMap: mat.aoMap,
                color: new THREE.Color('#f5efe6'),
                roughness: 0.58,
                metalness: 0,
                clearcoat: 0.45,
                clearcoatRoughness: 0.22,
              });
            }}
          />

          <NormalizedModel
            name="binder-notebook"
            path={MODEL_PATHS.binderNotebook}
            targetWidth={0.24}
            position={[0.57, DESK_HEIGHT - 0.001, 0.21]}
            rotation={[0, -1.02, 0]}
            onMaterialProcess={(mat) => {
              mat.metalness = 0;
              mat.roughness = THREE.MathUtils.clamp(mat.roughness || 0.74, 0.58, 0.88);
            }}
          />

          {/* Clipboard with clip seated tightly onto top edge of board */}
          <NormalizedModel
            name="clipboard"
            path={MODEL_PATHS.clipboard}
            targetWidth={0.21}
            position={[-0.45, DESK_HEIGHT - 0.001, 0.15]}
            rotation={[0, 0.22, 0]}
            onGeometryProcess={(geo) => {
              const pos = geo.attributes.position;
              for (let i = 0; i < pos.count; i++) {
                const z = pos.getZ(i);
                if (z > 0.0027) {
                  // Compress floating 3.9cm clip height onto board top with 0.6mm embed so it sits flush
                  pos.setZ(i, 0.0019 + (z - 0.00254) * 0.34);
                }
              }
              pos.needsUpdate = true;
              geo.computeVertexNormals();
            }}
            onMaterialProcess={(mat) => {
              mat.metalness = 0;
              mat.roughness = THREE.MathUtils.clamp(mat.roughness || 0.72, 0.58, 0.88);
              mat.color = new THREE.Color('#dcd5cc');
            }}
          />
        </group>

        {/* Hero Retro Computer Setup + OS Screen */}
        <group position={RETRO_PC_POS}>
          <NormalizedModel
            name="retro-computer"
            path={MODEL_PATHS.retroComputerSetup}
            targetWidth={0.94}
            onClick={(e) => {
              const ev = e as unknown as { stopPropagation?: () => void };
              ev.stopPropagation?.();
              // Clicking monitor zooms IN when at desk; ignore drags/swipes
              if (!booted || isZoomed || wasDraggingRef.current) return;
              enterZoom();
            }}
            onMaterialProcess={(mat) => {
              mat.metalness = 0;
              mat.roughness = 0.86;
              mat.color = new THREE.Color('#cfc4b0');
              mat.envMapIntensity = 0.28;
              mat.emissiveIntensity = 0.05;
            }}
          />
          <CrtStandbyScreen
            booted={booted}
            isZoomed={isZoomed}
            isMobile={isMobile}
            useStaticPreview={useMobileOverlay}
            lampOn={lampOn}
            onToggleLamp={toggleLamp}
            portfolioRoute={portfolioRoute}
            onPortfolioNavigate={setPortfolioRoute}
            onEnterZoom={() => enterZoom(false)}
            onExitZoom={exitZoom}
            onMonitorHoverChange={handleMonitorHoverChange}
            shouldIgnoreClick={() => wasDraggingRef.current}
          />
        </group>

        <group ref={shadowCatchersRef}>
          {/* Tight heavy contact crease directly hugging monitor stand, keyboard, tower, mug, lamp & clipboard */}
          <DeskContactShadows
            position={[0, DESK_HEIGHT + 0.001, -0.02]}
            width={1.56}
            depth={0.84}
            far={0.075}
            blur={1.65}
            opacity={0.92}
            color="#120904"
            resolution={1024}
            frames={4}
            hideRefs={[roomAndEnvRef, shadowCatchersRef]}
          />

          {/* Soft broad ambient weight shadow under monitor stand, keyboard & PC tower */}
          <DeskContactShadows
            position={[0, DESK_HEIGHT + 0.0006, -0.02]}
            width={1.62}
            depth={0.88}
            far={0.34}
            blur={3.6}
            opacity={0.72}
            color="#190d06"
            resolution={512}
            frames={4}
            hideRefs={[roomAndEnvRef, shadowCatchersRef]}
          />

          <ContactShadows
            position={[0, 0.002, 0]}
            opacity={0.5}
            scale={4.2}
            blur={2.2}
            far={1.5}
            resolution={512}
            color="#18100a"
          />
        </group>

        {!useMobileOverlay && (
          <PostEffects
            vignette={0.25}
            grain={0.03}
            animateGrain={!prefersReducedMotion}
          />
        )}
      </Canvas>

      {/* Input lock shield during mobile dolly / cross-fade to prevent double-tap glitches */}
      {isMobileTransitioning && (
        <div
          aria-hidden="true"
          data-mobile-transition-lock="true"
          className="fixed inset-0 z-40 cursor-wait"
        />
      )}

      {/* Mobile / iOS Full-Screen 2D OS Overlay (cross-fades & scales gently after monitor dolly) */}
      {showMobileOverlay && (
        <div
          data-mobile-os-overlay="true"
          data-mobile-phase={mobilePhase}
          className="fixed inset-0 z-30 bg-[#008080]"
          style={{
            opacity: overlayOpaque || mobilePhase === 'open' ? 1 : 0,
            transform:
              prefersReducedMotion || overlayOpaque || mobilePhase === 'open'
                ? 'scale(1)'
                : 'scale(0.96)',
            transition: prefersReducedMotion
              ? 'opacity 200ms ease-out'
              : 'opacity 300ms ease-out, transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'opacity, transform',
            pointerEvents: mobilePhase === 'open' ? 'auto' : 'none',
            paddingTop: 'env(safe-area-inset-top, 0px)',
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            paddingLeft: 'env(safe-area-inset-left, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)',
          }}
        >
          <RetroOS
            mode={isMobile ? 'mobile' : 'fullscreen'}
            portfolioRoute={portfolioRoute}
            onPortfolioNavigate={setPortfolioRoute}
            onExitToDesk={exitZoom}
            lampOn={lampOn}
            onToggleLamp={toggleLamp}
          />
        </div>
      )}

      {/* Subtle Bottom Cue in Desk View (Desktop keeps SAV-OS hint; mobile keeps 'Tap monitor to open' + Lamp + Mute + 2D) */}
      {booted && !isZoomed && (!useMobileOverlay || mobilePhase === 'desk') && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded bg-black/75 border border-white/20 backdrop-blur-sm text-[#e8dfd0] font-bios text-[11px] sm:text-xs whitespace-nowrap max-w-[calc(100vw-1rem)]"
          style={{ bottom: 'max(1rem, calc(env(safe-area-inset-bottom, 0px) + 0.5rem))' }}
        >
          <button
            type="button"
            onClick={() => enterZoom(false)}
            className="os-touch-target inline-flex items-center gap-1.5 hover:text-[#4ade80] cursor-pointer px-1"
          >
            <Monitor className="w-3.5 h-3.5 text-[#4ade80] shrink-0" />
            <span>
              {useMobileOverlay || isTouch
                ? 'Tap monitor to open'
                : 'Hover or click monitor to open SAV-OS'}
            </span>
          </button>
          <span className="text-white/25">|</span>
          <button
            type="button"
            aria-label={lampOn ? 'Turn desk lamp off' : 'Turn desk lamp on'}
            aria-pressed={lampOn}
            onClick={toggleLamp}
            className="os-touch-target inline-flex items-center gap-1.5 hover:text-[#facc15] cursor-pointer px-1"
          >
            <Lightbulb className={`w-3.5 h-3.5 ${lampOn ? 'text-[#facc15]' : 'text-[#9ca3af]'}`} />
            <span className="hidden sm:inline">{lampOn ? 'Lamp On' : 'Lamp Off'}</span>
          </button>
          <span className="text-white/25">|</span>
          <button
            type="button"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            onClick={() => {
              soundEngine.toggleMute();
              if (!soundEngine.isMuted()) soundEngine.playClick();
            }}
            className="os-touch-target inline-flex items-center gap-1 hover:text-white cursor-pointer px-1"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          {onSwitchTo2D && (
            <>
              <span className="text-white/25">|</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSwitchTo2D();
                }}
                className="os-touch-target hover:text-white cursor-pointer px-1"
              >
                <span className="sm:hidden">2D</span>
                <span className="hidden sm:inline">2D Mode</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Subtle Top-Right Return Pill when Zoomed on Desktop */}
      {booted && isZoomed && !useMobileOverlay && (
        <div
          className="fixed top-3 right-3 z-30 flex items-center gap-2 px-3 py-1.5 rounded bg-black/75 border border-white/20 backdrop-blur-sm text-[#e8dfd0] font-bios text-xs"
          style={{ top: 'max(0.75rem, env(safe-area-inset-top, 0px))' }}
        >
          <button
            type="button"
            onClick={exitZoom}
            className="inline-flex items-center gap-1.5 hover:text-[#4ade80] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Desk View (Esc)</span>
          </button>
          <span className="text-white/25">|</span>
          <button
            type="button"
            aria-label={lampOn ? 'Turn desk lamp off' : 'Turn desk lamp on'}
            aria-pressed={lampOn}
            onClick={toggleLamp}
            className="inline-flex items-center gap-1 hover:text-[#facc15] cursor-pointer"
          >
            <Lightbulb className={`w-3.5 h-3.5 ${lampOn ? 'text-[#facc15]' : 'text-[#9ca3af]'}`} />
          </button>
          <span className="text-white/25">|</span>
          <button
            type="button"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            onClick={() => {
              soundEngine.toggleMute();
              if (!soundEngine.isMuted()) soundEngine.playClick();
            }}
            className="inline-flex items-center hover:text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
};
