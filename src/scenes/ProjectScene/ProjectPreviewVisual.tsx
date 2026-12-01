import React, { useEffect, useRef } from 'react';
import { useDevice } from '../../context/DeviceContext';

interface ProjectPreviewVisualProps {
  variant: 'rag-neural' | 'architectural-grid';
  accentColor: string;
  bgColor: string;
  isHovered: boolean;
  index: string;
  title: string;
}

/**
 * Original generative 2D canvas abstract visualization clearly labeled as an abstract
 * architectural preview (never masquerading as fabricated product screenshots).
 */
export const ProjectPreviewVisual: React.FC<ProjectPreviewVisualProps> = ({
  variant,
  accentColor,
  bgColor,
  isHovered,
  index,
  title,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { prefersReducedMotion } = useDevice();
  const hoverRef = useRef(isHovered);
  hoverRef.current = isHovered;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isVisible = true;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    resize();

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w === 0 || h === 0) return;

      const speed = hoverRef.current ? 0.025 : 0.011;
      if (!prefersReducedMotion && isVisible) {
        t += speed;
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(243, 243, 239, 0.05)';
      ctx.lineWidth = 1;
      const step = 36;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (variant === 'rag-neural') {
        // Concentric harmonic embedding waves + connected vector nodes
        const cx = w * 0.52;
        const cy = h * 0.5;
        const nodes: { x: number; y: number }[] = [];

        for (let ring = 1; ring <= 4; ring++) {
          const baseRadius = Math.min(w, h) * (0.11 * ring);
          ctx.beginPath();
          ctx.strokeStyle = ring === 2 ? accentColor : 'rgba(243, 243, 239, 0.14)';
          ctx.globalAlpha = ring === 2 ? (hoverRef.current ? 0.55 : 0.32) : 0.25;
          ctx.lineWidth = ring === 2 ? 1.5 : 1;

          for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.1) {
            const wave = Math.sin(a * 4 + t * (ring % 2 === 0 ? 1.4 : -1.1)) * (hoverRef.current ? 9 : 5);
            const r = baseRadius + wave;
            const px = cx + Math.cos(a) * r;
            const py = cy + Math.sin(a) * r;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + t * 0.35;
          const dist = Math.min(w, h) * (0.22 + (i % 3) * 0.09);
          nodes.push({
            x: cx + Math.cos(angle) * dist,
            y: cy + Math.sin(angle) * dist,
          });
        }

        // Vector retrieval edges
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
          const next = nodes[(i + 3) % nodes.length];
          ctx.globalAlpha = hoverRef.current ? 0.32 : 0.18;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(next.x, next.y);
          ctx.stroke();
        }

        // Vector nodes
        ctx.globalAlpha = 1;
        for (const node of nodes) {
          ctx.fillStyle = accentColor;
          ctx.beginPath();
          ctx.arc(node.x, node.y, hoverRef.current ? 3.5 : 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Architectural multi-plane responsive wave ribbons
        const lines = 7;
        for (let l = 0; l < lines; l++) {
          const norm = l / (lines - 1);
          const yBase = h * (0.22 + norm * 0.56);
          ctx.beginPath();
          ctx.strokeStyle = l === 3 ? accentColor : 'rgba(243, 243, 239, 0.18)';
          ctx.lineWidth = l === 3 ? 1.8 : 1;
          ctx.globalAlpha = l === 3 ? (hoverRef.current ? 0.75 : 0.45) : 0.35;

          for (let x = w * 0.08; x <= w * 0.92; x += 12) {
            const xNorm = x / w;
            const yOffset =
              Math.sin(xNorm * 5.5 + t + l * 0.65) * (hoverRef.current ? 24 : 14) *
              Math.cos(xNorm * 2.2 - t * 0.6);
            if (x === w * 0.08) ctx.moveTo(x, yBase + yOffset);
            else ctx.lineTo(x, yBase + yOffset);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    draw();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [variant, accentColor, bgColor, prefersReducedMotion]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Precision Corner Telemetry Overlay */}
      <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between pointer-events-none">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-text/70">
          <span className="px-2.5 py-1 rounded-full bg-background/70 backdrop-blur-sm border border-border">
            ABSTRACT VISUALIZATION
          </span>
          <span className="text-text-muted">REF // {index}</span>
        </div>

        <div className="flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="text-text-muted">SYSTEM // {title}</span>
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
        </div>
      </div>
    </div>
  );
};
