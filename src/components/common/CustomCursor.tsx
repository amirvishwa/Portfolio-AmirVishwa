import React, { useEffect, useRef } from 'react';
import { useDevice } from '../../context/DeviceContext';
import { useMousePosition } from '../../hooks/useMousePosition';

/**
 * Subtle damped cursor ring on non-touch desktop devices that expands over interactive targets.
 */
export const CustomCursor: React.FC = () => {
  const { isTouch, prefersReducedMotion } = useDevice();
  const enabled = !isTouch && !prefersReducedMotion;
  const mouseRef = useMousePosition(enabled);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !dotRef.current) return;

    const el = dotRef.current;
    let cx = -100;
    let cy = -100;
    let currentScale = 1;
    let targetScale = 1;
    let rafId = 0;

    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, [data-cursor="expand"]')) {
        targetScale = 2.4;
      } else {
        targetScale = 1;
      }
    };

    const tick = () => {
      const { clientX, clientY, isActive } = mouseRef.current;
      cx += (clientX - cx) * 0.18;
      cy += (clientY - cy) * 0.18;
      currentScale += (targetScale - currentScale) * 0.15;

      el.style.opacity = isActive ? '1' : '0';
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${currentScale})`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mouseover', handleOver, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mouseover', handleOver);
      cancelAnimationFrame(rafId);
    };
  }, [enabled, mouseRef]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-3 h-3 rounded-full bg-accent/80 mix-blend-difference pointer-events-none z-50 opacity-0 will-change-transform"
    />
  );
};
