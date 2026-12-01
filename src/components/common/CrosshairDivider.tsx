import React from 'react';
import { cn } from '../../utils/cn';

interface CrosshairDividerProps {
  label?: string;
  rightLabel?: string;
  className?: string;
  count?: 4 | 5;
}

/**
 * Architectural registration '+' divider strip inspired by studio grids.
 */
export const CrosshairDivider: React.FC<CrosshairDividerProps> = ({
  label,
  rightLabel,
  className,
  count = 4,
}) => {
  const marks = Array.from({ length: count });

  return (
    <div
      aria-hidden={!label && !rightLabel}
      className={cn(
        'relative w-full flex items-center justify-between py-4 text-text-muted/60',
        className
      )}
    >
      {/* Distributed registration marks */}
      <div className="w-full flex items-center justify-between relative">
        {marks.map((_, idx) => (
          <span
            key={idx}
            className={cn(
              'cross-mark transition-colors duration-300',
              idx > 0 && idx < count - 1 ? 'hidden md:block' : 'block'
            )}
          />
        ))}
      </div>

      {/* Centered or side micro-label */}
      {label && (
        <span className="absolute left-1/2 -translate-x-1/2 bg-background px-4 font-mono text-[11px] uppercase tracking-[0.18em] text-text-muted whitespace-nowrap">
          {label}
        </span>
      )}

      {rightLabel && (
        <span className="hidden sm:inline-block ml-6 font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted shrink-0">
          {rightLabel}
        </span>
      )}
    </div>
  );
};
