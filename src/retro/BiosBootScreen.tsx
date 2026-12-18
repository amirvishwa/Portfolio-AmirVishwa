import React, { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { useDevice } from '../context/DeviceContext';

interface BiosBootScreenProps {
  fadingOut?: boolean;
  onStart: () => void;
}

/**
 * Minimal black entrance screen:
 * - Centered name + small subtitle
 * - Single thin loading bar with % tied monotonically to real 3D asset loading
 * - Automatically fades smoothly into the 3D desk when loading hits 100%,
 *   LoadingManager.onLoad fires, or after an 8-second failsafe timeout.
 */
export const BiosBootScreen: React.FC<BiosBootScreenProps> = ({
  fadingOut = false,
  onStart,
}) => {
  const { prefersReducedMotion } = useDevice();

  const [displayPct, setDisplayPct] = useState(prefersReducedMotion ? 100 : 0);
  const [readyToEnter, setReadyToEnter] = useState(prefersReducedMotion);

  const maxTargetPctRef = useRef(prefersReducedMotion ? 100 : 0);
  const easedPctRef = useRef(prefersReducedMotion ? 100 : 0);
  const settledRef = useRef(prefersReducedMotion);
  const onStartRef = useRef(onStart);
  onStartRef.current = onStart;

  // Track monotonic target progress via Drei's useProgress store, THREE.DefaultLoadingManager, & hard 8s failsafe
  useEffect(() => {
    if (prefersReducedMotion) return;

    let idleFinishTimer: number | null = null;
    const EXPECTED_MIN_ITEMS = 44; // 9 GLTFs + .bin buffers + textures so early .gltf batch doesn't jump to 96%

    const clearIdleFinish = () => {
      if (idleFinishTimer !== null) {
        window.clearTimeout(idleFinishTimer);
        idleFinishTimer = null;
      }
    };

    const markSettled = () => {
      settledRef.current = true;
      clearIdleFinish();
      maxTargetPctRef.current = 100;
    };

    const updateFromProgress = (state: {
      active: boolean;
      loaded: number;
      total: number;
      progress: number;
    }) => {
      if (state.total > 0) {
        const effectiveTotal = state.active ? Math.max(state.total, EXPECTED_MIN_ITEMS) : state.total;
        const ratioPct = (state.loaded / effectiveTotal) * 100;
        const settled = !state.active && state.loaded >= state.total;

        if (settled) {
          markSettled();
        } else {
          const capped = Math.min(94, ratioPct);
          if (capped > maxTargetPctRef.current) {
            maxTargetPctRef.current = capped;
          }
          // If most items are loaded and external env HDR stalls briefly, gracefully settle after pause
          if (state.loaded >= state.total - 1 && idleFinishTimer === null) {
            idleFinishTimer = window.setTimeout(markSettled, 1200);
          }
        }
      }
    };

    // Hook THREE.DefaultLoadingManager.onLoad & onError directly (preserving existing Drei callbacks)
    const manager = THREE.DefaultLoadingManager;
    const prevOnLoad = manager.onLoad;
    const prevOnError = manager.onError;

    manager.onLoad = () => {
      prevOnLoad?.();
      markSettled();
    };

    manager.onError = (url: string) => {
      console.warn('[BootLoader] Asset failed to load, continuing without blocking:', url);
      prevOnError?.(url);
      // Do not allow failed assets to trap user on boot screen
      const st = useProgress.getState();
      if (st.total > 0 && st.loaded >= st.total - 1 && idleFinishTimer === null) {
        idleFinishTimer = window.setTimeout(markSettled, 600);
      }
    };

    updateFromProgress(useProgress.getState());
    const unsub = useProgress.subscribe(updateFromProgress);

    // Fallback release if WebGL / asset loader never registers any items (e.g. 2D fallback)
    const emptyFallbackTimer = window.setTimeout(() => {
      if (useProgress.getState().total === 0) {
        markSettled();
      }
    }, 1500);

    // Hard 8-second failsafe so user can NEVER be trapped on boot screen
    const hardTimeoutTimer = window.setTimeout(() => {
      easedPctRef.current = 100;
      markSettled();
      setDisplayPct(100);
      setReadyToEnter(true);
    }, 8000);

    return () => {
      unsub();
      clearIdleFinish();
      window.clearTimeout(emptyFallbackTimer);
      window.clearTimeout(hardTimeoutTimer);
      manager.onLoad = prevOnLoad;
      manager.onError = prevOnError;
    };
  }, [prefersReducedMotion]);

  // Smooth continuous percentage glide (60fps scaleX + calm velocity cap, zero backward jumps)
  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const activeBaseline = settledRef.current ? 100 : Math.max(maxTargetPctRef.current, 14);
      const target = Math.min(100, activeBaseline);
      const current = easedPctRef.current;

      if (current < target) {
        const diff = target - current;
        const maxRate = settledRef.current ? 78 : 54;
        const speed = clamp(diff * 2.6, 12, maxRate);
        const step = Math.min(diff, speed * dt);
        const next = Math.min(target, current + step);
        easedPctRef.current = next;
        setDisplayPct(next);
        if (next >= 99.6) {
          setReadyToEnter(true);
        }
      } else if (settledRef.current && current >= 99.6) {
        setReadyToEnter(true);
      }

      if (easedPctRef.current < 100 || !settledRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    function clamp(v: number, min: number, max: number) {
      return Math.max(min, Math.min(max, v));
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  // Trigger transition cleanly once readyToEnter latches true (never cancelled by displayPct ticks)
  useEffect(() => {
    if (!readyToEnter) return;
    const delay = prefersReducedMotion ? 60 : 200;
    const enterTimer = window.setTimeout(() => {
      onStartRef.current();
    }, delay);

    return () => window.clearTimeout(enterTimer);
  }, [readyToEnter, prefersReducedMotion]);

  const pctRounded = Math.min(100, Math.round(displayPct));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sahaya Amir Vishwa — Portfolio Showcase 2026"
      className={`fixed inset-0 z-50 bg-black text-white flex items-center justify-center p-6 select-none transition-opacity ${
        prefersReducedMotion ? 'duration-150' : 'duration-[900ms] ease-out'
      } ${fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="w-full max-w-lg text-center space-y-8">
        <div className="space-y-2.5">
          <h1 className="font-editorial text-3xl sm:text-[42px] font-normal tracking-[-0.02em] text-white leading-tight">
            Sahaya Amir Vishwa
          </h1>
          <p className="font-bios text-[11px] sm:text-xs uppercase tracking-[0.26em] text-white/65">
            Portfolio Showcase 2026
          </p>
        </div>

        <div className="h-14 flex items-center justify-center">
          <div className="w-60 sm:w-72 flex flex-col items-center gap-2.5">
            <div className="w-full h-[2px] bg-white/15 overflow-hidden">
              <div
                className="w-full h-full bg-white origin-left will-change-transform"
                style={{ transform: `scaleX(${Math.max(0, Math.min(1, displayPct / 100))})` }}
              />
            </div>
            <span className="font-bios text-[11px] tabular-nums text-white/75 tracking-[0.14em]">
              {pctRounded}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
