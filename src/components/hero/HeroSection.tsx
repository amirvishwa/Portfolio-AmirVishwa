import React, { useEffect, useRef, useState, Suspense, lazy } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { profileData } from '../../data/profile';
import { useSmoothScroll } from '../../context/SmoothScroll';
import { useDevice } from '../../context/DeviceContext';
import { useMousePosition } from '../../hooks/useMousePosition';
import { MagneticButton } from '../common/MagneticButton';
import { CrosshairDivider } from '../common/CrosshairDivider';

const HeroCanvas = lazy(() =>
  import('../../scenes/HeroScene/HeroCanvas').then((m) => ({ default: m.HeroCanvas }))
);

export const HeroSection: React.FC = () => {
  const { scrollTo } = useSmoothScroll();
  const { prefersReducedMotion, isTouch } = useDevice();
  const mouseRef = useMousePosition(!prefersReducedMotion && !isTouch);
  const [dubaiTime, setDubaiTime] = useState('');

  const sectionRef = useRef<HTMLElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => {
      setDubaiTime(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dubai',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from(metaRef.current, { opacity: 0, y: 12, duration: 0.55 })
        .from([line1Ref.current, line2Ref.current], {
          yPercent: 105,
          duration: 0.8,
          stagger: 0.1,
          clearProps: 'transform',
        }, '-=0.35')
        .from(bottomRef.current, { opacity: 0, y: 20, duration: 0.65, clearProps: 'transform,opacity' }, '-=0.45');
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[min(100svh,980px)] flex flex-col justify-between pt-28 sm:pt-32 pb-6 sm:pb-8 overflow-hidden"
    >
      {/* Interactive 3D Background Manifold (Decoupled from DOM interaction) */}
      <Suspense fallback={null}>
        <HeroCanvas mouseRef={mouseRef} />
      </Suspense>

      {/* Subtle architectural vignette ensuring effortless typography legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background pointer-events-none z-[1]"
      />

      <div className="editorial-container relative z-10 flex-1 flex flex-col justify-between">
        {/* Top Metadata Row */}
        <div
          ref={metaRef}
          className="editorial-grid items-center pt-4 sm:pt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-text-muted"
        >
          <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
            <span className="text-text">{profileData.headlineProfession}</span>
          </div>

          <div className="col-span-6 sm:col-span-7 flex flex-wrap items-center sm:justify-end gap-x-3 gap-y-1 mt-1 sm:mt-0">
            <span>{profileData.location}</span>
            <span className="hidden md:inline text-text-muted/40">/</span>
            <span className="hidden md:inline">GST {dubaiTime || '—'}</span>
          </div>
        </div>

        {/* Centerpiece Oversized Asymmetric Display Title */}
        <div className="my-auto py-10 sm:py-14">
          <h1
            className="font-heading font-medium uppercase tracking-[-0.035em] leading-[0.88] text-text"
            style={{ fontSize: 'var(--text-display-hero)' }}
          >
            <span className="line-mask">
              <span ref={line1Ref} className="block">
                SAHAYA
              </span>
            </span>
            <span className="line-mask sm:pl-[8vw]">
              <span ref={line2Ref} className="block text-text">
                AMIR VISHWA
              </span>
            </span>
          </h1>
        </div>

        {/* Lower Asymmetric Editorial Composition */}
        <div ref={bottomRef} className="space-y-8">
          <div className="editorial-grid items-end gap-y-6">
            {/* Left Micro Telemetry */}
            <div className="col-span-6 md:col-span-4 space-y-2 font-mono text-[11px] uppercase tracking-[0.15em] text-text-muted">
              <div className="text-accent">01 // INTRODUCTION</div>
              <div>{profileData.role}</div>
              <div>
                {profileData.additionalInfo.visa} • {profileData.additionalInfo.availability}
              </div>
            </div>

            {/* Right Editorial Narrative + Morphing Pill CTAs */}
            <div className="col-span-6 md:col-span-7 md:col-start-6 space-y-6">
              <p
                className="font-sans text-text/85 leading-relaxed max-w-2xl"
                style={{ fontSize: 'var(--text-body-fluid)' }}
              >
                {profileData.summary}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton
                  variant="accent"
                  onClick={() => scrollTo('#work', { offset: 0 })}
                  ariaLabel="Explore selected work"
                >
                  Selected Work
                </MagneticButton>

                <MagneticButton
                  variant="slate"
                  href={profileData.resumeUrl}
                  download={profileData.resumeFileName}
                  target="_blank"
                  ariaLabel="Download Sahaya Amir Vishwa resume PDF"
                >
                  Download Resume
                </MagneticButton>
              </div>
            </div>
          </div>

          {/* Bottom Crosshair Registration Strip */}
          <div className="pt-2">
            <CrosshairDivider label="SCROLL TO EXPLORE" count={4} />
            <div className="flex justify-center -mt-2 md:hidden">
              <ArrowDown className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
