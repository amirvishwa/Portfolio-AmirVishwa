import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MouseState } from '../../hooks/useMousePosition';

interface KineticSculptureProps {
  mouseRef: React.MutableRefObject<MouseState>;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisplacement;

  // Smooth procedural harmonic wave displacement
  float harmonicNoise(vec3 p, float t) {
    float n = sin(p.x * 2.1 + t * 0.9) * cos(p.y * 2.3 - t * 0.7) * sin(p.z * 2.1 + t * 0.6);
    n += 0.5 * sin(p.x * 4.2 - t * 1.1 + p.z * 3.1);
    return n;
  }

  void main() {
    float disp = harmonicNoise(position, uTime) * 0.14;
    // Pointer proximity subtle pull
    float pointerWave = sin(position.x * 2.5 + uPointer.x * 3.0) * cos(position.y * 2.5 + uPointer.y * 3.0) * 0.08;
    float totalDisp = disp + pointerWave;
    vDisplacement = totalDisp;

    vec3 displaced = position + normal * totalDisp;
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisplacement;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    // Architectural studio lighting calculation
    vec3 lightDir1 = normalize(vec3(1.0, 1.2, 0.8));
    vec3 lightDir2 = normalize(vec3(-1.0, -0.6, 0.4));

    float diff1 = max(dot(normal, lightDir1), 0.0);
    float diff2 = max(dot(normal, lightDir2), 0.0);

    // Specular highlight
    vec3 halfVec = normalize(lightDir1 + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 48.0);

    // Strong Fresnel rim glow in signature Electric Lime (#C5F467)
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

    vec3 baseObsidian = vec3(0.045, 0.05, 0.06);
    vec3 studioSilver = vec3(0.24, 0.26, 0.30);
    vec3 limeAccent = vec3(0.773, 0.957, 0.404); // #C5F467

    vec3 color = baseObsidian;
    color += studioSilver * diff1 * 0.75;
    color += vec3(0.12, 0.14, 0.18) * diff2 * 0.5;
    color += vec3(0.95, 0.95, 0.93) * spec * 0.65;
    color += limeAccent * fresnel * (0.65 + vDisplacement * 1.4);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * Custom GLSL refractive obsidian-lime manifold & minimal geometric orbit ring.
 */
export const KineticSculpture: React.FC<KineticSculptureProps> = ({ mouseRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value = clock.getElapsedTime();

    const targetX = mouseRef.current.isActive ? mouseRef.current.x : 0;
    const targetY = mouseRef.current.isActive ? mouseRef.current.y : 0;

    uniforms.uPointer.value.x += (targetX - uniforms.uPointer.value.x) * 0.06;
    uniforms.uPointer.value.y += (targetY - uniforms.uPointer.value.y) * 0.06;

    if (groupRef.current) {
      const scrollRatio = typeof window !== 'undefined' ? Math.min(1, window.scrollY / 900) : 0;
      const desiredRotY = clock.getElapsedTime() * 0.18 + targetX * 0.45;
      const desiredRotX = -targetY * 0.3 + scrollRatio * 0.6;

      groupRef.current.rotation.y += (desiredRotY - groupRef.current.rotation.y) * 4 * dt;
      groupRef.current.rotation.x += (desiredRotX - groupRef.current.rotation.x) * 4 * dt;
      groupRef.current.position.y = -scrollRatio * 0.8;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[1.55, 0.05, 0]} scale={0.88}>
      {/* Sculpted Continuous Torus-Knot Shader Manifold */}
      <mesh>
        <torusKnotGeometry args={[1.35, 0.38, 192, 36, 2, 3]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      {/* Precision Hairline Orbit Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[2.45, 0.008, 16, 128]} />
        <meshBasicMaterial color="#C5F467" transparent opacity={0.28} />
      </mesh>
    </group>
  );
};
