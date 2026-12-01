import { useEffect, useRef } from 'react';

export interface MouseState {
  x: number; // normalized [-1, 1]
  y: number; // normalized [-1, 1]
  clientX: number;
  clientY: number;
  isActive: boolean;
}

/**
 * Tracks smoothed pointer coordinates in a mutable ref so WebGL loops and
 * cursor followers can read pointer position at 60fps without triggering React re-renders.
 */
export const useMousePosition = (enabled = true) => {
  const targetRef = useRef<MouseState>({
    x: 0,
    y: 0,
    clientX: -100,
    clientY: -100,
    isActive: false,
  });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetRef.current.clientX = e.clientX;
      targetRef.current.clientY = e.clientY;
      targetRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      targetRef.current.isActive = true;
    };

    const handleLeave = () => {
      targetRef.current.isActive = false;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [enabled]);

  return targetRef;
};
