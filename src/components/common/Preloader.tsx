import React, { useEffect, useState } from 'react';
import { useDevice } from '../../context/DeviceContext';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Non-blocking studio telemetry progress rail at the top edge that preserves
 * instant Largest Contentful Paint (LCP) while delivering a subtle entrance cue.
 */
export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const { prefersReducedMotion } = useDevice();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const timer = window.setTimeout(() => {
      setDone(true);
      window.setTimeout(onComplete, 250);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, onComplete]);

  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none transition-opacity duration-300 ${
        done ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className="h-full bg-accent origin-left transition-transform duration-500 ease-editorial"
        style={{ transform: done ? 'scaleX(1)' : 'scaleX(0.85)' }}
      />
    </div>
  );
};
