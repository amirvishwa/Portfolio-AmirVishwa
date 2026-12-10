import React, { useEffect, useRef } from 'react';
import { useDevice } from '../../context/DeviceContext';

interface SellofyRagCanvasProps {
  hovered: boolean;
}

interface NodeItem {
  id: string;
  label: string;
  rx: number;
  ry: number;
  accent: 'lime' | 'blue';
}

const RAG_NODES: NodeItem[] = [
  { id: 'wa', label: 'WHATSAPP API', rx: 0.16, ry: 0.3, accent: 'blue' },
  { id: 'api', label: 'FASTAPI', rx: 0.36, ry: 0.54, accent: 'blue' },
  { id: 'qdrant', label: 'QDRANT', rx: 0.54, ry: 0.25, accent: 'lime' },
  { id: 'openai', label: 'OPENAI APIS', rx: 0.72, ry: 0.48, accent: 'lime' },
  { id: 'pg', label: 'POSTGRESQL', rx: 0.52, ry: 0.78, accent: 'blue' },
  { id: 'ses', label: 'AWS SES', rx: 0.22, ry: 0.74, accent: 'lime' },
  { id: 'ui', label: 'REACT UI', rx: 0.86, ry: 0.28, accent: 'lime' },
];

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [1, 4],
  [1, 5],
  [3, 6],
  [2, 6],
  [4, 3],
];

/**
 * Interactive HTML5 Canvas neural data-flow overlay for Sellofy.app:
 * renders animated vector-retrieval packets moving cleanly across the RAG architecture.
 */
export const SellofyRagCanvas: React.FC<SellofyRagCanvasProps> = ({ hovered }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { prefersReducedMotion } = useDevice();
  const hoveredRef = useRef(hovered);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let tick = 0;

    const drawFrame = () => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const speed = hoveredRef.current ? 0.016 : 0.008;
      if (!prefersReducedMotion) {
        tick += speed;
      }

      const pts = RAG_NODES.map((n, idx) => ({
        x: n.rx * width + (prefersReducedMotion ? 0 : Math.sin(tick * 1.4 + idx) * 4),
        y: n.ry * height + (prefersReducedMotion ? 0 : Math.cos(tick * 1.1 + idx * 1.3) * 4),
        ...n,
      }));

      // Edges
      EDGES.forEach(([aIdx, bIdx], edgeIdx) => {
        const a = pts[aIdx];
        const b = pts[bIdx];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle =
          hoveredRef.current || edgeIdx % 2 === 0
            ? 'rgba(185, 244, 90, 0.36)'
            : 'rgba(130, 169, 245, 0.28)';
        ctx.lineWidth = hoveredRef.current ? 1.4 : 1;
        ctx.stroke();

        // Flowing packet pulse
        if (!prefersReducedMotion) {
          const progress = (tick * 0.8 + edgeIdx * 0.23) % 1;
          const px = a.x + (b.x - a.x) * progress;
          const py = a.y + (b.y - a.y) * progress;
          ctx.beginPath();
          ctx.arc(px, py, hoveredRef.current ? 3 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = edgeIdx % 2 === 0 ? '#B9F45A' : '#82A9F5';
          ctx.fill();
        }
      });

      // Nodes & micro labels
      pts.forEach((p) => {
        const color = p.accent === 'lime' ? '#B9F45A' : '#82A9F5';

        ctx.beginPath();
        ctx.arc(p.x, p.y, hoveredRef.current ? 11 : 8, 0, Math.PI * 2);
        ctx.strokeStyle =
          p.accent === 'lime' ? 'rgba(185, 244, 90, 0.28)' : 'rgba(130, 169, 245, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.font = '500 9px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(241, 241, 239, 0.78)';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, p.x, p.y - 13);
      });

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
