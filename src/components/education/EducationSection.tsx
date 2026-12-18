import React, { useEffect, useRef } from 'react';
import { educationData } from '../../data/education';
import { useDevice } from '../../context/DeviceContext';
import { animateRevealOnScroll } from '../../animations/gsapConfig';

export const EducationSection: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const sectionRef = useRef<HTMLElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tween = animateRevealOnScroll(
      blockRef.current,
      sectionRef.current,
      prefersReducedMotion
    );
    return () => {
      tween?.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="education"
      className="relative py-20 sm:py-28 border-t border-border"
    >
      <div className="editorial-container">
        <div ref={blockRef} className="editorial-grid gap-y-8 items-start">
          <div className="col-span-6 lg:col-span-4 font-mono text-xs uppercase tracking-[0.18em] text-accent">
            06 // EDUCATION
          </div>

          <div className="col-span-6 lg:col-span-8 space-y-6">
            {educationData.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-border"
              >
                <div className="space-y-2">
                  <h2
                    className="font-heading font-medium tracking-[-0.025em] leading-[1.08] text-text"
                    style={{ fontSize: 'clamp(1.75rem, 3.2vw, 3rem)' }}
                  >
                    {edu.degree}
                  </h2>
                  <p className="font-sans text-base sm:text-lg text-text-muted">
                    {edu.institution} — {edu.location}
                  </p>
                </div>

                <div className="flex items-center gap-3 font-mono text-sm shrink-0">
                  <span className="px-4 py-1.5 rounded-full border border-accent/40 text-accent bg-accent/5">
                    {edu.year}
                    {edu.score ? ` • ${edu.score}` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
