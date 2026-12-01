import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useDevice } from '../../context/DeviceContext';
import { useSmoothScroll } from '../../context/SmoothScroll';

gsap.registerPlugin(ScrollTrigger);

interface PageTransitionProps {
  children: React.ReactNode;
}

/**
 * Coordinates smooth route changes:
 * - Resets scroll position to top cleanly via Lenis + window fallback
 * - Runs a brief non-blocking geometric accent wipe without delaying LCP on initial load
 * - Refreshes GSAP ScrollTrigger bounds after layout settles
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const { pathname } = useLocation();
  const { prefersReducedMotion } = useDevice();
  const { scrollTo } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    // Scroll to top cleanly on every route switch
    if (!isFirstMount.current) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      scrollTo(0, { immediate: true });
    }

    const container = containerRef.current;
    const sweep = sweepRef.current;

    if (!container) return;

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    if (prefersReducedMotion) {
      isFirstMount.current = false;
      return () => window.clearTimeout(refreshId);
    }

    // Subtle route entrance without hiding initial above-the-fold text
    const ctx = gsap.context(() => {
      if (!isFirstMount.current && sweep) {
        gsap.fromTo(
          sweep,
          { scaleX: 1, transformOrigin: 'left center', opacity: 0.9 },
          {
            scaleX: 0,
            transformOrigin: 'right center',
            opacity: 0,
            duration: 0.52,
            ease: 'power3.inOut',
          }
        );
      }

      gsap.fromTo(
        container,
        { y: isFirstMount.current ? 0 : 12 },
        {
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, containerRef);

    isFirstMount.current = false;

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [pathname, prefersReducedMotion, scrollTo]);

  return (
    <div className="relative min-h-screen">
      {/* Subtle 2px top transition sweep line on route switch */}
      <div
        ref={sweepRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent via-electric to-accent z-50 pointer-events-none opacity-0"
      />
      <div ref={containerRef} className="relative z-10">
        {children}
      </div>
    </div>
  );
};
