import React, { Component, Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

class ModelAssetBoundary extends Component<
  { path: string; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    console.warn(`[NormalizedModel] Skipping failed model (${this.props.path}):`, error.message);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface ModelInspection {
  path: string;
  meshCount: number;
  triangleCount: number;
  texturedMaterialCount: number;
  untexturedMaterialCount: number;
  rawSize: [number, number, number];
  normalizedSize: [number, number, number];
  materialNames: string[];
}

export interface NormalizedModelProps {
  path: string;
  /** Target width (X) in metres; mutually exclusive priority: targetHeight -> targetWidth -> targetDepth -> uniformScale */
  targetHeight?: number;
  targetWidth?: number;
  targetDepth?: number;
  uniformScale?: number;
  /** Non-uniform scale multiplier applied on top of normalized size */
  scaleMultiplier?: [number, number, number];
  /** Rotation applied to model geometry BEFORE bounding-box grounding (so +Z is front, +Y is up) */
  normalizeRotation?: [number, number, number];
  /** Placement in parent space after normalization (origin = bottom-center on support surface) */
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  onInspected?: (info: ModelInspection) => void;
  onMaterialProcess?: (
    material: THREE.MeshStandardMaterial,
    meshName: string
  ) => THREE.Material | void;
  onGeometryProcess?: (geometry: THREE.BufferGeometry, meshName: string) => void;
  onClick?: (e: THREE.Event) => void;
  name?: string;
}

const NormalizedModelInner: React.FC<NormalizedModelProps> = ({
  path,
  targetHeight,
  targetWidth,
  targetDepth,
  uniformScale,
  scaleMultiplier = [1, 1, 1],
  normalizeRotation = [0, 0, 0],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
  onInspected,
  onMaterialProcess,
  onGeometryProcess,
  onClick,
  name,
}) => {
  const gltf = useGLTF(path);

  const { wrapper, inspection } = useMemo(() => {
    const cloned = gltf.scene.clone(true);

    // Clone materials per instance so per-prop adjustments never mutate shared cache
    const processedMaterials = new Map<THREE.Material, THREE.Material>();
    let meshCount = 0;
    let triangleCount = 0;
    let texturedMaterialCount = 0;
    let untexturedMaterialCount = 0;
    const materialNames: string[] = [];

    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        meshCount += 1;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;

        if (onGeometryProcess && mesh.geometry) {
          mesh.geometry = mesh.geometry.clone();
          onGeometryProcess(mesh.geometry, mesh.name);
        }

        const geo = mesh.geometry;
        if (geo) {
          if (geo.index) {
            triangleCount += Math.round(geo.index.count / 3);
          } else if (geo.attributes.position) {
            triangleCount += Math.round(geo.attributes.position.count / 3);
          }
        }

        const handleMat = (mat: THREE.Material): THREE.Material => {
          const existing = processedMaterials.get(mat);
          if (existing) return existing;

          let copy: THREE.Material = mat.clone();

          if ((copy as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            const std = copy as THREE.MeshStandardMaterial;
            materialNames.push(std.name || 'unnamed');
            if (std.map) {
              texturedMaterialCount += 1;
              std.map.colorSpace = THREE.SRGBColorSpace;
              std.map.anisotropy = 8;
              std.map.needsUpdate = true;
            } else {
              untexturedMaterialCount += 1;
            }
            if (std.emissiveMap) {
              std.emissiveMap.colorSpace = THREE.SRGBColorSpace;
              std.emissiveMap.needsUpdate = true;
            }
            if (onMaterialProcess) {
              const replaced = onMaterialProcess(std, mesh.name);
              if (replaced) {
                copy.dispose();
                copy = replaced;
              }
            }
          }
          processedMaterials.set(mat, copy);
          return copy;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(handleMat);
        } else if (mesh.material) {
          mesh.material = handleMat(mesh.material);
        }
      }
    });

    // Apply pre-normalization rotation so +Y up and +Z front are aligned before measuring Box3
    const rotGroup = new THREE.Group();
    rotGroup.rotation.set(normalizeRotation[0], normalizeRotation[1], normalizeRotation[2]);
    rotGroup.add(cloned);
    rotGroup.updateMatrixWorld(true);

    const rawBox = new THREE.Box3().setFromObject(rotGroup);
    const rawSizeVec = new THREE.Vector3();
    rawBox.getSize(rawSizeVec);

    let s = 1;
    if (targetHeight !== undefined && rawSizeVec.y > 0) {
      s = targetHeight / rawSizeVec.y;
    } else if (targetWidth !== undefined && rawSizeVec.x > 0) {
      s = targetWidth / rawSizeVec.x;
    } else if (targetDepth !== undefined && rawSizeVec.z > 0) {
      s = targetDepth / rawSizeVec.z;
    } else if (uniformScale !== undefined) {
      s = uniformScale;
    }

    const sx = s * scaleMultiplier[0];
    const sy = s * scaleMultiplier[1];
    const sz = s * scaleMultiplier[2];

    const scaleGroup = new THREE.Group();
    scaleGroup.scale.set(sx, sy, sz);
    scaleGroup.add(rotGroup);
    scaleGroup.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(scaleGroup);
    const scaledCenter = new THREE.Vector3();
    const scaledSize = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    scaledBox.getSize(scaledSize);

    // Center on X and Z, and rest bottom (min.y) flush at Y = 0
    const rootGroup = new THREE.Group();
    scaleGroup.position.set(-scaledCenter.x, -scaledBox.min.y, -scaledCenter.z);
    rootGroup.add(scaleGroup);
    rootGroup.updateMatrixWorld(true);

    const info: ModelInspection = {
      path,
      meshCount,
      triangleCount,
      texturedMaterialCount,
      untexturedMaterialCount,
      rawSize: [rawSizeVec.x, rawSizeVec.y, rawSizeVec.z],
      normalizedSize: [scaledSize.x, scaledSize.y, scaledSize.z],
      materialNames,
    };

    return { wrapper: rootGroup, inspection: info };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    gltf.scene,
    path,
    targetHeight,
    targetWidth,
    targetDepth,
    uniformScale,
    scaleMultiplier[0],
    scaleMultiplier[1],
    scaleMultiplier[2],
    normalizeRotation[0],
    normalizeRotation[1],
    normalizeRotation[2],
    castShadow,
    receiveShadow,
  ]);

  useEffect(() => {
    if (onInspected) {
      onInspected(inspection);
    }
  }, [inspection, onInspected]);

  return (
    <group
      name={name}
      position={position}
      rotation={rotation}
      onClick={onClick as unknown as ((e: unknown) => void) | undefined}
    >
      <primitive object={wrapper} />
    </group>
  );
};

export const NormalizedModel: React.FC<NormalizedModelProps> = (props) => (
  <ModelAssetBoundary path={props.path}>
    <Suspense fallback={null}>
      <NormalizedModelInner {...props} />
    </Suspense>
  </ModelAssetBoundary>
);
