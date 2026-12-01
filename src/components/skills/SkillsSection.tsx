import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { skillsData } from '../../data/skills';
import { useDevice } from '../../context/DeviceContext';
import { animateRevealOnScroll } from '../../animations/gsapConfig';
import { cn } from '../../utils/cn';

/**
 * Interactive typographic capabilities ledger without arbitrary proficiency percentages.
 */
export const SkillsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<string>(skillsData[0].index);
  const { prefersReducedMotion } = useDevice();
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tween = animateRevealOnScroll(
      listRef.current?.querySelectorAll('.skill-ledger-row') || [],
      sectionRef.current,
      prefersReducedMotion,
      { stagger: 0.08 }
    );
    return () => {
      tween?.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} id="skills" className="relative py-24 sm:py-32">
      <div className="editorial-container space-y-14 sm:space-y-20">
        {/* Heading Split */}
        <div className="editorial-grid items-end gap-y-6">
          <div className="col-span-6 lg:col-span-8">
            <div className="font-mono text-xs uppercase tracking-[0.18em] text-accent mb-4">
              04 // EXPERTISE
            </div>
            <h2
              className="font-heading font-medium uppercase tracking-[-0.035em] leading-[0.9] text-text"
              style={{ fontSize: 'var(--text-display-section)' }}
            >
              TECHNICAL
              <span className="block sm:pl-[6vw] text-text/90">CAPABILITIES</span>
            </h2>
          </div>

          <div className="col-span-6 lg:col-span-4 lg:text-right">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-text-muted leading-relaxed">
              Full-stack engineering, vector retrieval AI pipelines, relational databases, and
              production deployment.
            </p>
          </div>
        </div>

        {/* Interactive Typographic Index Rows */}
        <div ref={listRef} className="border-t border-border">
          {skillsData.map((group) => {
            const isActive = activeIndex === group.index;
            return (
              <div
                key={group.index}
                onMouseEnter={() => setActiveIndex(group.index)}
                onClick={() => setActiveIndex(group.index)}
                className={cn(
                  'skill-ledger-row border-b border-border py-6 sm:py-8 transition-colors duration-300 cursor-default',
                  isActive ? 'bg-secondary/60' : 'hover:bg-secondary/30'
                )}
              >
                <div className="editorial-grid items-start gap-y-5 px-2 sm:px-4">
                  {/* Index & Category Title */}
                  <div className="col-span-6 lg:col-span-5 flex items-start gap-4 sm:gap-6">
                    <span
                      className={cn(
                        'font-mono text-xs pt-1.5 transition-colors duration-300',
                        isActive ? 'text-accent' : 'text-text-muted'
                      )}
                    >
                      /{group.index}
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-text flex items-center gap-3">
                        <span
                          className={cn(
                            'transition-transform duration-300 ease-editorial',
                            isActive && 'translate-x-1 text-accent'
                          )}
                        >
                          {group.category}
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className={cn(
                            'w-4 h-4 text-accent transition-all duration-300',
                            isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
                          )}
                        />
                      </h3>
                      <p className="font-sans text-xs sm:text-sm text-text-muted max-w-md">
                        {group.descriptor}
                      </p>
                    </div>
                  </div>

                  {/* Skill Pills / Typography Tags */}
                  <div className="col-span-6 lg:col-span-7 flex flex-wrap gap-2 lg:justify-end">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className={cn(
                          'font-mono text-xs px-3.5 py-2 rounded-full border transition-all duration-300',
                          isActive
                            ? 'border-accent/40 text-text bg-background'
                            : 'border-border text-text-muted bg-transparent hover:border-text/30 hover:text-text'
                        )}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
