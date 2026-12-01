import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MouseState } from '../../hooks/useMousePosition';

interface NeuralSpaceFieldProps {
  mouseRef: React.MutableRefObject<MouseState>;
  scrollProgress: number;
  isMobile: boolean;
}

const LIME = new THREE.Color('#B9F45A');
const BLUE = new THREE.Color('#82A9F5');
const WIRE = new THREE.Color('#292B31');

/**
 * Art-directed interactive Three.js architectural node topology on #0D0E12 void:
 * floating matte obsidian polyhedra, glowing #B9F45A core vertices, and #82A9F5 signal filaments.
 */
export const NeuralSpaceField: React.FC<NeuralSpaceFieldProps> = ({
  mouseRef,
  scrollProgress,
  isMobile,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const secondaryShellRef = useRef<THREE.Mesh>(null);
  const satelliteGroupRef = useRef<THREE.Group>(null);

  const nodeCount = isMobile ? 28 : 48;

  const { nodePositions, linePositions, lineColors, coreGeo, shellGeo, satGeo, ringGeo } =
    useMemo(() => {
      const nodes: THREE.Vector3[] = [];
      // Deterministic golden-spiral spherical distribution so renders stay clean & repeatable
      for (let i = 0; i < nodeCount; i++) {
        const t = i / nodeCount;
        const inclination = Math.acos(1 - 2 * t);
        const azimuth = Math.PI * (1 + Math.sqrt(5)) * i;
        const radius = 2.4 + (i % 5) * 0.42;

        nodes.push(
          new THREE.Vector3(
            radius * Math.sin(inclination) * Math.cos(azimuth),
            radius * Math.cos(inclination) * 0.78,
            radius * Math.sin(inclination) * Math.sin(azimuth)
          )
        );
      }

      const positions = new Float32Array(nodes.length * 3);
      nodes.forEach((p, idx) => {
        positions[idx * 3] = p.x;
        positions[idx * 3 + 1] = p.y;
        positions[idx * 3 + 2] = p.z;
      });

      const segments: number[] = [];
      const segColors: number[] = [];
      const maxDist = isMobile ? 2.15 : 1.95;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = nodes[i].distanceTo(nodes[j]);
          if (d < maxDist) {
            segments.push(
              nodes[i].x,
              nodes[i].y,
              nodes[i].z,
              nodes[j].x,
              nodes[j].y,
              nodes[j].z
            );
            const c1 = i % 3 === 0 ? LIME : i % 2 === 0 ? BLUE : WIRE;
            const c2 = j % 4 === 0 ? LIME : BLUE;
            segColors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
          }
        }
      }

      return {
        nodePositions: positions,
        linePositions: new Float32Array(segments),
        lineColors: new Float32Array(segColors),
        coreGeo: new THREE.IcosahedronGeometry(1.05, 1),
        shellGeo: new THREE.OctahedronGeometry(1.75, 0),
        satGeo: new THREE.OctahedronGeometry(0.16, 0),
        ringGeo: new THREE.TorusGeometry(2.35, 0.014, 12, 96),
      };
    }, [nodeCount]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      shellGeo.dispose();
      satGeo.dispose();
      ringGeo.dispose();
    };
  }, [coreGeo, shellGeo, satGeo, ringGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const { x, y } = mouseRef.current;

    if (rootRef.current) {
      const targetRotY = x * 0.36 + scrollProgress * 0.75;
      const targetRotX = -y * 0.24 + scrollProgress * 0.25;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        dt * 3.2
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        dt * 3.2
      );
    }

    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y += dt * 0.18;
      coreGroupRef.current.rotation.z = Math.sin(t * 0.35) * 0.08;
      coreGroupRef.current.position.y = Math.sin(t * 0.7) * 0.08;
    }

    if (secondaryShellRef.current) {
      secondaryShellRef.current.rotation.x -= dt * 0.14;
      secondaryShellRef.current.rotation.y += dt * 0.1;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.12;
      ringRef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.08;
    }

    if (satelliteGroupRef.current) {
      satelliteGroupRef.current.rotation.y -= dt * 0.08;
    }
  });

  const satelliteCoords = useMemo(
    () => [
      [2.1, 1.05, -0.4],
      [-2.25, -0.85, 0.65],
      [1.35, -1.45, 1.3],
      [-1.55, 1.3, -1.1],
      [0.4, 2.05, 0.9],
      [-0.6, -2.0, -0.8],
    ],
    []
  );

  return (
    <group ref={rootRef} position={[isMobile ? 0 : 1.1, -0.1, 0]}>
      {/* Central Matte Obsidian Polyhedron Core */}
      <group ref={coreGroupRef}>
        <mesh geometry={coreGeo}>
          <meshStandardMaterial
            color="#111318"
            metalness={0.86}
            roughness={0.26}
            flatShading
          />
        </mesh>

        {/* Crisp Electric-Lime Wireframe Cage */}
        <mesh geometry={coreGeo} scale={1.015}>
          <meshBasicMaterial color="#B9F45A" wireframe transparent opacity={0.42} />
        </mesh>

        {/* Inner Luminous Core Beacon */}
        <mesh scale={0.44}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#B9F45A" wireframe transparent opacity={0.7} />
        </mesh>
      </group>

      {/* Outer Chamfered Architectural Lattice */}
      <mesh ref={secondaryShellRef} geometry={shellGeo}>
        <meshBasicMaterial color="#82A9F5" wireframe transparent opacity={0.18} />
      </mesh>

      {/* Precision Orbital Ring */}
      <mesh ref={ringRef} geometry={ringGeo}>
        <meshBasicMaterial color="#B9F45A" transparent opacity={0.34} />
      </mesh>

      {/* Connected Node Filaments */}
      <group ref={satelliteGroupRef}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              array={linePositions}
              count={linePositions.length / 3}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-color"
              array={lineColors}
              count={lineColors.length / 3}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial vertexColors transparent opacity={0.28} />
        </lineSegments>

        {/* Luminous Node Points */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              array={nodePositions}
              count={nodePositions.length / 3}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#B9F45A"
            size={isMobile ? 0.075 : 0.06}
            sizeAttenuation
            transparent
            opacity={0.9}
          />
        </points>

        {/* Floating Obsidian Micro-Shards */}
        {satelliteCoords.map((pos, idx) => (
          <mesh
            key={idx}
            geometry={satGeo}
            position={[pos[0], pos[1], pos[2]]}
            rotation={[idx * 0.7, idx * 1.1, 0]}
          >
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#111318' : '#1b1f27'}
              metalness={0.8}
              roughness={0.22}
              emissive={idx % 2 === 0 ? '#B9F45A' : '#82A9F5'}
              emissiveIntensity={0.22}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
