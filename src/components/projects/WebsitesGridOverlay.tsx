import React from 'react';
import { cn } from '../../utils/cn';

interface WebsitesGridOverlayProps {
  hovered: boolean;
}

/**
 * Architectural SVG signal-wave & coordinate wireframe overlay for the
 * 6 deployed Business Websites showcase card.
 */
export const WebsitesGridOverlay: React.FC<WebsitesGridOverlayProps> = ({ hovered }) => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 450"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      {/* Precision architectural grid lines */}
      <g stroke="#292B31" strokeWidth="1" opacity="0.55">
        <line x1="160" y1="0" x2="160" y2="450" />
        <line x1="320" y1="0" x2="320" y2="450" />
        <line x1="480" y1="0" x2="480" y2="450" />
        <line x1="640" y1="0" x2="640" y2="450" />
        <line x1="0" y1="150" x2="800" y2="150" />
        <line x1="0" y1="300" x2="800" y2="300" />
      </g>

      {/* Electric Blue Architectural Harmonics */}
      <path
        d="M 0 280 C 180 210, 260 330, 440 230 C 580 150, 690 250, 800 175"
        fill="none"
        stroke="#82A9F5"
        strokeWidth={hovered ? '1.8' : '1.15'}
        strokeOpacity={hovered ? '0.85' : '0.45'}
        className="transition-all duration-700"
      />
      <path
        d="M 0 330 C 160 280, 310 190, 470 280 C 610 355, 710 215, 800 245"
        fill="none"
        stroke="#B9F45A"
        strokeWidth={hovered ? '1.5' : '1'}
        strokeOpacity={hovered ? '0.72' : '0.32'}
        strokeDasharray="6 6"
        className="transition-all duration-700"
      />

      {/* Coordinate Anchor Vertices for the 6 Deployed Domains */}
      {[
        [160, 240],
        [320, 255],
        [480, 205],
        [640, 215],
        [240, 150],
        [560, 300],
      ].map(([cx, cy], idx) => (
        <g key={idx} className={cn('transition-transform duration-500', hovered && 'scale-110')}>
          <circle
            cx={cx}
            cy={cy}
            r={hovered ? 7 : 5}
            fill="none"
            stroke={idx % 2 === 0 ? '#82A9F5' : '#B9F45A'}
            strokeOpacity="0.45"
          />
          <circle
            cx={cx}
            cy={cy}
            r="2.5"
            fill={idx % 2 === 0 ? '#82A9F5' : '#B9F45A'}
          />
        </g>
      ))}
    </svg>
  );
};
