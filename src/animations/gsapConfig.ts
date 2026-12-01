import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const EDITORIAL_EASE = 'power3.out';

/**
 * Helper to run scroll-triggered reveal animations safely with reduced-motion fallback.
 */
export const animateRevealOnScroll = (
  target: gsap.TweenTarget,
  trigger: Element | null,
  prefersReducedMotion: boolean,
  options?: {
    y?: number;
    stagger?: number;
    duration?: number;
    start?: string;
  }
) => {
  if (prefersReducedMotion || !trigger) return null;

  return gsap.from(target, {
    y: options?.y ?? 28,
    opacity: 0,
    duration: options?.duration ?? 0.75,
    stagger: options?.stagger ?? 0.08,
    ease: EDITORIAL_EASE,
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger,
      start: options?.start ?? 'top 96%',
      once: true,
    },
  });
};
