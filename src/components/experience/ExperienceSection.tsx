import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { experienceData } from '../../data/experience';
import { useDevice } from '../../context/DeviceContext';

export const ExperienceSection: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.from(lineRef.current, {
          scaleY: 0,
          transformOrigin: 'top',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }

      const items = rowsRef.current?.children;
      if (items && items.length > 0) {
        gsap.from(items, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: rowsRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative py-24 sm:py-32 border-t border-border"
    >
      <div className="editorial-container space-y-16">
        <div className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          05 // EXPERIENCE
        </div>

        {experienceData.map((exp) => (
          <div key={exp.id} className="editorial-grid gap-y-10 items-start relative">
            {/* Left Company & Period Identity (5 cols) */}
            <div className="col-span-6 lg:col-span-5 relative pl-6 sm:pl-8 space-y-5">
              {/* Animated vertical timeline bar */}
              <div
                ref={lineRef}
                aria-hidden="true"
                className="absolute left-0 top-1 bottom-1 w-[2px] bg-accent"
              />

              <div className="font-mono text-xs uppercase tracking-[0.16em] text-text-muted">
                {exp.period}
              </div>

              <div className="space-y-2">
                <h2
                  className="font-heading font-medium tracking-[-0.03em] leading-[1.0] text-text"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.75rem)' }}
                >
                  {exp.company}
                </h2>
                <p className="font-heading text-lg sm:text-xl text-accent">
                  {exp.role}
                </p>
              </div>

              <div className="font-mono text-xs uppercase tracking-[0.15em] text-text-muted pt-2">
                {exp.location}
              </div>

              {/* Relevant Technologies */}
              <div className="pt-4 flex flex-wrap gap-1.5">
                {exp.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] px-2.5 py-1 rounded border border-border text-text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Responsibilities Ledger (7 cols) */}
            <div className="col-span-6 lg:col-span-7">
              <ul ref={rowsRef} className="divide-y divide-border border-y border-border">
                {exp.responsibilities.map((item, idx) => (
                  <li
                    key={idx}
                    className="py-5 flex items-start gap-4 sm:gap-6 group"
                  >
                    <span className="font-mono text-xs text-accent pt-1 shrink-0">
                      0{idx + 1}
                    </span>
                    <p
                      className="font-sans text-text/85 leading-relaxed group-hover:text-text transition-colors"
                      style={{ fontSize: 'var(--text-body-fluid)' }}
                    >
                      {item}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
