import React from 'react';
import { useScrollProgress } from '../../hooks/useScrollProgress';

/**
 * Fixed right-edge vertical scroll progress track matching Lusion's subtle rail.
 */
export const ScrollIndicator: React.FC = () => {
  const progress = useScrollProgress();

  return (
    <div
      aria-hidden="true"
      className="fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-[3px] sm:w-[4px] h-[18vh] rounded-full bg-text/15 z-30 pointer-events-none overflow-hidden"
    >
      <div
        className="w-full h-full bg-accent origin-top rounded-full will-change-transform"
        style={{ transform: `scaleY(${Math.max(0.06, progress)})` }}
      />
    </div>
  );
};
