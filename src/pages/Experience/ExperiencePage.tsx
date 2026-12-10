import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, Calendar, FileText, MapPin } from 'lucide-react';
import { experienceData } from '../../data/experience';
import { profileData } from '../../data/profile';
import { useDevice } from '../../context/DeviceContext';
import { MagneticButton } from '../../components/common/MagneticButton';
import { CrosshairDivider } from '../../components/common/CrosshairDivider';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';
import { cn } from '../../utils/cn';

gsap.registerPlugin(ScrollTrigger);

export const ExperiencePage: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.exp-headline-line', {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.exp-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });

      gsap.fromTo(
        '.exp-spine-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.exp-timeline-track',
            start: 'top 75%',
            end: 'bottom 80%',
            scrub: 0.6,
          },
        }
      );

      gsap.from('.exp-milestone-card', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: '.exp-timeline-track',
          start: 'top 92%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const entry = experienceData[0];

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text tech-grid-surface overflow-x-clip">
      <SeoHead
        title="Experience — Sahaya Amir Vishwa | Techjedi Software Company"
        description="Work experience of Sahaya Amir Vishwa as Associate Software Engineer at Techjedi Software Company (Aug 2025 – Nov 2026): RAG chatbot (Qdrant + OpenAI APIs), Python/FastAPI, PostgreSQL, WhatsApp Business API, AWS SES, React.js, Claude Code, and Cursor."
        image="/assets/experience/timeline_art.jpg"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Experience', path: '/experience' },
        ]}
        schemaType="ProfilePage"
      />
      <div className="relative z-10 pt-28 sm:pt-36">
        {/* TOP HEADER */}
        <section className="editorial-container pb-12 sm:pb-16">
          <div className="exp-reveal flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 mb-10 sm:mb-14">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
              <span className="text-accent">04</span>
              <span className="w-6 h-[1px] bg-border" />
              <span className="text-chalk">EXPERIENCE // CAREER TIMELINE</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">
              {entry.period}
            </span>
          </div>

          <div className="editorial-grid items-end gap-y-8">
            <div className="col-span-6 md:col-span-12 lg:col-span-8">
              <h1
                className="font-heading font-semibold uppercase tracking-[-0.04em] leading-[0.9] text-chalk"
                style={{ fontSize: 'clamp(2.5rem, 6.8vw, 7.25rem)' }}
              >
                <span className="line-mask">
                  <span className="exp-headline-line block">WORK</span>
                </span>
                <span className="line-mask">
                  <span className="exp-headline-line block text-accent">EXPERIENCE</span>
                </span>
              </h1>
            </div>

            <div className="exp-reveal col-span-6 md:col-span-12 lg:col-span-4 space-y-4">
              <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                Multi-tenant SaaS engineering covering Qdrant &amp; OpenAI RAG pipelines, WhatsApp
                Business API flows, AWS SES email delivery, PostgreSQL CRM APIs, React UIs, and
                production hosting.
              </p>
              <a
                href={profileData.resumeUrl}
                download={profileData.resumeFileName}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent hover:text-chalk transition-colors"
              >
                <FileText className="w-4 h-4" />
                Download Verified CV
              </a>
            </div>
          </div>
        </section>

        <div className="editorial-container">
          <CrosshairDivider label={entry.company.toUpperCase()} rightLabel={entry.location.toUpperCase()} />
        </div>

        {/* MAIN INTERACTIVE TIMELINE + ARTWORK GRID */}
        <section aria-label="Career Responsibilities" className="editorial-container py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* LEFT 5 COLUMNS — COMPANY IDENTITY & INTERSECTED ARTWORK */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <div className="exp-reveal p-6 sm:p-8 rounded-2xl bg-secondary/95 border border-border space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-background border border-accent/40 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                    Full-Stack Role
                  </span>
                  <span className="font-mono text-xs text-text-muted">01 // VERIFIED</span>
                </div>

                <div className="space-y-2">
                  <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-chalk tracking-tight">
                    {entry.role}
                  </h2>
                  <div className="flex items-center gap-2 text-base font-medium text-electric">
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>{entry.company}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                  <div className="flex items-center gap-2 text-chalk/85">
                    <Calendar className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span>{entry.period}</span>
                  </div>
                  <div className="flex items-center gap-2 text-text-muted">
                    <MapPin className="w-3.5 h-3.5 text-electric shrink-0" />
                    <span>{entry.location}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-border space-y-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">
                    Production Stack Applied
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-background border border-border font-mono text-[11px] text-chalk/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Intersecting Beam Artwork */}
              <div className="exp-reveal relative aspect-[4/3] rounded-2xl overflow-hidden border border-border bg-secondary">
                <img
                  src="/assets/experience/timeline_art.jpg"
                  alt="Minimalist obsidian architectural planes intersected by neon lime beam"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-chalk/80">
                  <span>Continuous Delivery Spine</span>
                  <span className="text-accent">Active</span>
                </div>
              </div>
            </div>

            {/* RIGHT 7 COLUMNS — SCROLL-DRAWN VERTICAL SPINE & MILESTONES */}
            <div className="lg:col-span-7 exp-timeline-track relative pl-8 sm:pl-12">
              {/* Hairline Track Rail */}
              <div
                aria-hidden="true"
                className="absolute left-3 sm:left-4 top-2 bottom-2 w-px bg-border"
              />
              {/* Animated Neon-Lime Beam Fill */}
              <div
                aria-hidden="true"
                className="exp-spine-fill origin-top absolute left-[11px] sm:left-[15px] top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-accent via-accent to-electric shadow-[0_0_16px_rgba(185,244,90,0.45)]"
              />

              <div className="space-y-5 sm:space-y-6">
                {entry.responsibilities.map((item, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        'exp-milestone-card relative p-6 sm:p-7 rounded-2xl border transition-all duration-300 cursor-pointer',
                        isActive
                          ? 'bg-secondary border-accent/60 shadow-[0_14px_40px_rgba(0,0,0,0.35)]'
                          : 'bg-secondary/75 border-border hover:border-border/90 hover:bg-secondary'
                      )}
                    >
                      {/* Spine Anchor Node */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -left-[25px] sm:-left-[39px] top-8 w-3.5 h-3.5 rounded-full border-2 transition-all duration-300',
                          isActive
                            ? 'bg-accent border-background scale-125 shadow-[0_0_12px_rgba(185,244,90,0.7)]'
                            : 'bg-background border-border'
                        )}
                      />

                      <div className="flex items-center justify-between gap-4 mb-3">
                        <span
                          className={cn(
                            'font-mono text-xs tracking-[0.22em]',
                            isActive ? 'text-accent' : 'text-electric'
                          )}
                        >
                          DELIVERABLE // 0{idx + 1}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-muted">
                          {entry.company}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base leading-relaxed text-chalk/90">
                        {item}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-10 flex flex-wrap gap-4">
                <MagneticButton to="/projects" variant="accent">
                  See Projects Built
                </MagneticButton>
                <MagneticButton to="/skills" variant="slate">
                  Explore Tech Graph
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="05"
          nextLabel="EXPERTISE"
          nextTitle="SKILLS & STACK"
          nextTo="/skills"
          nextSubtitle="Interactive capability network spanning Python, TypeScript/JS, React, FastAPI, PostgreSQL & RAG AI."
        />
      </div>
    </div>
  );
};
