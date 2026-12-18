import React, { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { useDevice } from '../context/DeviceContext';
import { soundEngine } from './soundEngine';

interface BiosBootScreenProps {
  fadingOut?: boolean;
  onStart: () => void;
}

/**
 * Minimal black entrance screen:
 * - Centered name + small subtitle
 * - Single thin loading bar with % tied monotonically to real 3D asset loading
 * - Once 100% is reached, loader fades out and disappears, replaced in-place by START
 */
export const BiosBootScreen: React.FC<BiosBootScreenProps> = ({
  fadingOut = false,
  onStart,
}) => {
  const { prefersReducedMotion } = useDevice();

  const [displayPct, setDisplayPct] = useState(prefersReducedMotion ? 100 : 0);
  const [loaderFading, setLoaderFading] = useState(prefersReducedMotion);
  const [showStart, setShowStart] = useState(prefersReducedMotion);
  const [started, setStarted] = useState(false);

  const maxTargetPctRef = useRef(prefersReducedMotion ? 100 : 0);
  const easedPctRef = useRef(prefersReducedMotion ? 100 : 0);

  // Track monotonic target progress from Three.js DefaultLoadingManager via Drei's useProgress store
  useEffect(() => {
    if (prefersReducedMotion) return;

    const updateFromProgress = (state: {
      active: boolean;
      loaded: number;
      total: number;
      progress: number;
    }) => {
      if (state.total > 0) {
        const ratioPct = Math.round((state.loaded / state.total) * 100);
        const dreiPct = Math.round(state.progress || 0);
        const combined = Math.max(ratioPct, dreiPct);
        const settled = !state.active && state.loaded >= state.total;
        const next = settled ? 100 : Math.min(96, combined);
        if (next > maxTargetPctRef.current) {
          maxTargetPctRef.current = next;
        }
      }
    };

    updateFromProgress(useProgress.getState());
    const unsub = useProgress.subscribe(updateFromProgress);

    // Fallback release only if WebGL / asset loader never registers any items (e.g. 2D fallback)
    const fallbackTimer = window.setTimeout(() => {
      if (useProgress.getState().total === 0) {
        maxTargetPctRef.current = 100;
      }
    }, 1800);

    return () => {
      unsub();
      window.clearTimeout(fallbackTimer);
    };
  }, [prefersReducedMotion]);

  // Smooth eased percentage glide without backward jumps
  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const target = maxTargetPctRef.current;
      const current = easedPctRef.current;

      if (current < target) {
        const diff = target - current;
        const step = Math.min(diff, Math.max(10, diff * 3.8) * dt);
        const next = Math.min(target, current + step);
        easedPctRef.current = next;
        setDisplayPct(Math.round(next));
      }

      if (easedPctRef.current < 100 || target < 100) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  // When loading hits 100%, fade out the loader cleanly and replace it in-place with START
  useEffect(() => {
    if (displayPct < 100 || showStart) return;
    if (prefersReducedMotion) {
      setLoaderFading(true);
      setShowStart(true);
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setLoaderFading(true);
    }, 180);

    const swapTimer = window.setTimeout(() => {
      setShowStart(true);
    }, 460);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(swapTimer);
    };
  }, [displayPct, showStart, prefersReducedMotion]);

  const handleStart = () => {
    if (!showStart || started) return;
    setStarted(true);
    soundEngine.unlockAudio();
    soundEngine.playClick();
    soundEngine.playStartup();
    soundEngine.startAmbient();
    onStart();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && showStart) {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showStart, started]);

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

        {/* Fixed-height centered slot: loader fades out completely and START appears in the same place */}
        <div className="h-14 flex items-center justify-center">
          {!showStart ? (
            <div
              className={`w-60 sm:w-72 flex flex-col items-center gap-2.5 transition-opacity duration-250 ${
                loaderFading ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <div className="w-full h-[2px] bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-white transition-[width] duration-150 ease-out"
                  style={{ width: `${displayPct}%` }}
                />
              </div>
              <span className="font-bios text-[11px] tabular-nums text-white/75 tracking-[0.14em]">
                {displayPct}%
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleStart}
              className="os-touch-target inline-flex items-center justify-center px-9 py-2.5 border border-white/85 bg-black text-white hover:bg-white hover:text-black font-bios text-xs sm:text-sm uppercase tracking-[0.26em] transition-colors duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              START
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
