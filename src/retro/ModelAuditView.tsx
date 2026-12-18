import React, { Suspense, useCallback, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { MODEL_PATHS } from './models';
import { ModelInspection, NormalizedModel } from './NormalizedModel';

interface AuditEntry {
  key: string;
  label: string;
  path: string;
  slot: [number, number, number];
}

const AUDIT_ENTRIES: AuditEntry[] = [
  { key: 'retroComputerSetup', label: 'retro_computer_setup_free', path: MODEL_PATHS.retroComputerSetup, slot: [-4.5, 0, -1.8] },
  { key: 'retroPcBackup', label: 'retro-pc.glb (backup)', path: MODEL_PATHS.retroPcBackup, slot: [-2.7, 0, -1.8] },
  { key: 'simpleOfficeDesk', label: 'simple_office_desk_free', path: MODEL_PATHS.simpleOfficeDesk, slot: [-0.9, 0, -1.8] },
  { key: 'oldLeatherOfficeChair', label: 'old_leather_office_chair', path: MODEL_PATHS.oldLeatherOfficeChair, slot: [0.9, 0, -1.8] },
  { key: 'dustyOldBookshelf', label: 'dusty_old_bookshelf_free', path: MODEL_PATHS.dustyOldBookshelf, slot: [2.7, 0, -1.8] },
  { key: 'pottedPlant', label: 'potted_plant_01', path: MODEL_PATHS.pottedPlant, slot: [4.5, 0, -1.8] },
  { key: 'deskLamp', label: 'desk_lamp', path: MODEL_PATHS.deskLamp, slot: [-3.6, 0, 1.5] },
  { key: 'deskLampBackup', label: 'desk-lamp.glb (backup)', path: MODEL_PATHS.deskLampBackup, slot: [-1.8, 0, 1.5] },
  { key: 'usedCoffeeMug', label: 'game_ready_-_used_coffee_mug', path: MODEL_PATHS.usedCoffeeMug, slot: [0, 0, 1.5] },
  { key: 'binderNotebook', label: 'binder_notebook', path: MODEL_PATHS.binderNotebook, slot: [1.8, 0, 1.5] },
  { key: 'clipboard', label: 'clipboard', path: MODEL_PATHS.clipboard, slot: [3.6, 0, 1.5] },
];

const AuditPedestal: React.FC<{
  entry: AuditEntry;
  onReport: (key: string, info: ModelInspection) => void;
}> = ({ entry, onReport }) => {
  const [info, setInfo] = useState<ModelInspection | null>(null);

  const handleInspected = useCallback(
    (inspected: ModelInspection) => {
      setInfo(inspected);
      onReport(entry.key, inspected);
    },
    [entry.key, onReport]
  );

  // Normalize max dimension to ~1.1m so tiny mugs and tall bookshelves are equally visible
  const targetHeight = useMemo(() => {
    if (entry.key === 'usedCoffeeMug' || entry.key === 'binderNotebook' || entry.key === 'clipboard') {
      return undefined;
    }
    return 1.1;
  }, [entry.key]);

  const targetWidth = useMemo(() => {
    if (entry.key === 'usedCoffeeMug' || entry.key === 'binderNotebook' || entry.key === 'clipboard') {
      return 0.95;
    }
    return undefined;
  }, [entry.key]);

  return (
    <group position={entry.slot}>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[1.45, 0.04, 1.45]} />
        <meshStandardMaterial color="#343840" roughness={0.85} />
      </mesh>
      {/* +Z front indicator bar on pedestal edge */}
      <mesh position={[0, 0.005, 0.69]}>
        <boxGeometry args={[0.5, 0.01, 0.04]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>

      <NormalizedModel
        path={entry.path}
        targetHeight={targetHeight}
        targetWidth={targetWidth}
        onInspected={handleInspected}
      />

      <Html position={[0, 1.32, 0]} center style={{ pointerEvents: 'none' }}>
        <div className="px-2 py-1 rounded bg-black/85 border border-white/20 text-[11px] font-mono text-white whitespace-nowrap text-center">
          <div className="font-semibold text-amber-200">{entry.label}</div>
          {info && (
            <div className="text-[10px] text-neutral-300">
              tex:{info.texturedMaterialCount} noTex:{info.untexturedMaterialCount} tris:{info.triangleCount}
              {' | '}raw:[{info.rawSize.map((v) => v.toFixed(2)).join('×')}]
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};

export const ModelAuditView: React.FC = () => {
  const [reports, setReports] = useState<Record<string, ModelInspection>>({});

  const handleReport = useCallback((key: string, info: ModelInspection) => {
    setReports((prev) => {
      if (prev[key]) return prev;
      const next = { ...prev, [key]: info };
      if (Object.keys(next).length === AUDIT_ENTRIES.length) {
        console.log('ALL_MODELS_AUDITED', JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const loadedCount = Object.keys(reports).length;

  return (
    <div className="relative w-screen h-screen bg-[#1f2228] overflow-hidden">
      <div className="absolute top-3 left-3 z-20 px-3 py-2 rounded bg-black/80 border border-white/20 font-mono text-xs text-white">
        Model Texture &amp; Bounds Audit: {loadedCount}/{AUDIT_ENTRIES.length} loaded (Green bar = +Z front)
      </div>

      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          outputColorSpace: THREE.SRGBColorSpace,
          preserveDrawingBuffer: true,
        }}
        camera={{ position: [0, 3.2, 8.8], fov: 44, near: 0.1, far: 60 }}
      >
        <color attach="background" args={['#252930']} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 8, 6]} intensity={1.8} castShadow />
        <directionalLight position={[-5, 5, 4]} intensity={0.9} color="#ffdcb8" />
        <Environment preset="apartment" environmentIntensity={0.45} />

        <Suspense fallback={null}>
          {AUDIT_ENTRIES.map((entry) => (
            <AuditPedestal key={entry.key} entry={entry} onReport={handleReport} />
          ))}
        </Suspense>

        <OrbitControls target={[0, 0.4, -0.2]} />
      </Canvas>
    </div>
  );
};
