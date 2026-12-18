import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap, Globe, MapPin, ShieldCheck, Languages, FileText } from 'lucide-react';
import { profileData } from '../../data/profile';
import { educationData } from '../../data/education';
import { useDevice } from '../../context/DeviceContext';
import { MagneticButton } from '../../components/common/MagneticButton';
import { CrosshairDivider } from '../../components/common/CrosshairDivider';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';

gsap.registerPlugin(ScrollTrigger);

export const AboutPage: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-headline-line', {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.about-reveal-item', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });

      gsap.from('.about-sculpture-frame', {
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 1.05,
        ease: 'power3.out',
        clearProps: 'clipPath',
      });

      gsap.to('.about-parallax-svg', {
        y: -36,
        rotation: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const edu = educationData[0];

  const identityRows = [
    { icon: MapPin, label: 'Location', value: profileData.location },
    { icon: Globe, label: 'Nationality', value: profileData.additionalInfo.nationality },
    { icon: Languages, label: 'Languages', value: profileData.additionalInfo.languages },
    { icon: ShieldCheck, label: 'Visa Status', value: profileData.additionalInfo.visa },
  ];

  const pillars = [
    {
      code: '01',
      title: 'Frontend & Responsive UI Craft',
      detail:
        'Architecting modular React.js, Vite, and Tailwind CSS interfaces for both AI SaaS platforms and multi-domain production business sites.',
    },
    {
      code: '02',
      title: 'Backend Services, RAG & Integrations',
      detail:
        'Building Python/FastAPI REST APIs and PostgreSQL state management supporting Qdrant + OpenAI APIs RAG chatbots, WhatsApp Business API messaging flows, and AWS SES email marketing.',
    },
    {
      code: '03',
      title: 'AI-Assisted Delivery & Production Ops',
      detail:
        'Accelerating delivery with Claude Code and Cursor, verifying APIs via Swagger and Postman, and managing production deployments including hosting, SSL, and DNS.',
    },
  ];

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text tech-grid-surface overflow-x-clip">
      <SeoHead
        title="About — Sahaya Amir Vishwa | Software Engineer in Dubai, UAE"
        description="Background, B.E. Computer Science education at DMI Engineering College, full-stack RAG engineering approach, and immediate UAE availability of Sahaya Amir Vishwa."
        image="/assets/about/editorial_sculpture.jpg"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ]}
        schemaType="AboutPage"
      />
      {/* Subtle Ambient Vertical Light Beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-[8%] w-px bg-gradient-to-b from-transparent via-border to-transparent opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-[8%] w-px bg-gradient-to-b from-transparent via-border to-transparent opacity-60"
      />

      <div className="relative z-10 pt-28 sm:pt-36">
        {/* TOP PAGE HEADER */}
        <section className="editorial-container pb-12 sm:pb-16">
          <div className="about-reveal-item flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 mb-10 sm:mb-14">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
              <span className="text-accent">02</span>
              <span className="w-6 h-[1px] bg-border" />
              <span className="text-chalk">ABOUT // ENGINEERING BIOGRAPHY</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-electric">
              {profileData.additionalInfo.availability}
            </span>
          </div>

          {/* ASYMMETRICAL EDITORIAL GRID */}
          <div className="editorial-grid gap-y-12 items-start">
            {/* LEFT 7 COLUMNS — TYPOGRAPHY & NARRATIVE */}
            <div className="col-span-6 md:col-span-12 lg:col-span-7 lg:pr-10 space-y-10">
              <h1
                className="font-heading font-semibold uppercase tracking-[-0.035em] leading-[0.94] text-chalk"
                style={{ fontSize: 'clamp(2.5rem, 5.8vw, 6.25rem)' }}
              >
                <span className="line-mask">
                  <span className="about-headline-line block">CRAFTING</span>
                </span>
                <span className="line-mask">
                  <span className="about-headline-line block text-chalk/90">FULL-STACK</span>
                </span>
                <span className="line-mask">
                  <span className="about-headline-line block">
                    SYSTEMS <span className="text-accent">WITH</span>
                  </span>
                </span>
                <span className="line-mask">
                  <span className="about-headline-line block text-accent">CLARITY.</span>
                </span>
              </h1>

              {/* Editorial Narrative Paragraphs */}
              <div className="about-reveal-item space-y-5 max-w-2xl">
                {profileData.aboutNarrative.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-base sm:text-lg leading-relaxed text-chalk/85 font-light"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Engineering Focus Pillars */}
              <div className="about-reveal-item pt-4 space-y-4">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
                  Core Engineering Focus
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {pillars.map((pillar) => (
                    <div
                      key={pillar.code}
                      className="p-5 sm:p-6 rounded-2xl bg-secondary/90 border border-border hover:border-accent/40 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <span className="font-mono text-xs text-accent pt-0.5">{pillar.code}</span>
                        <div>
                          <h2 className="font-heading text-lg font-medium text-chalk mb-1.5">
                            {pillar.title}
                          </h2>
                          <p className="text-sm text-text-muted leading-relaxed">
                            {pillar.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Strip */}
              <div className="about-reveal-item flex flex-wrap items-center gap-4 pt-2">
                <MagneticButton to="/projects" variant="accent">
                  Inspect Projects
                </MagneticButton>
                <MagneticButton to="/experience" variant="slate">
                  Experience Timeline
                </MagneticButton>
                <a
                  href={profileData.resumeUrl}
                  download={profileData.resumeFileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 font-mono text-xs uppercase tracking-[0.16em] text-chalk hover:text-accent transition-colors"
                >
                  <FileText className="w-4 h-4 text-accent" />
                  Resume PDF
                </a>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS — SCULPTURAL FRAME & PROFILE TELEMETRY */}
            <div className="col-span-6 md:col-span-12 lg:col-span-5 space-y-6">
              <div className="relative">
                {/* Scroll-Reactive Geometric SVG Wireframe Behind Monolith */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 320"
                  className="about-parallax-svg hidden sm:block absolute -top-10 -right-8 w-52 h-52 text-electric/25 pointer-events-none z-0"
                  fill="none"
                >
                  <rect
                    x="28"
                    y="28"
                    width="264"
                    height="264"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="6 6"
                  />
                  <circle cx="160" cy="160" r="96" stroke="#B9F45A" strokeOpacity="0.3" strokeWidth="1" />
                  <line x1="160" y1="0" x2="160" y2="320" stroke="currentColor" strokeWidth="0.75" />
                  <line x1="0" y1="160" x2="320" y2="160" stroke="currentColor" strokeWidth="0.75" />
                </svg>

                {/* Clip-Path Image Reveal Container */}
                <div className="about-sculpture-frame relative z-10 aspect-[3/4] rounded-2xl overflow-hidden border border-border bg-secondary shadow-2xl">
                  <img
                    src="/assets/about/editorial_sculpture.jpg"
                    alt="Minimalist architectural titanium and smoked glass sculpture"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"
                  />

                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent mb-1">
                        Developer Identity
                      </div>
                      <div className="font-heading text-xl font-semibold text-chalk">
                        {profileData.name}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-background/85 border border-border font-mono text-[10px] uppercase tracking-[0.16em] text-electric">
                      {profileData.monogram} // DXB
                    </span>
                  </div>
                </div>
              </div>

              {/* Verified Profile Metadata Card */}
              <div className="about-reveal-item bg-secondary/95 border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
                    Verified Telemetry
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                    {profileData.additionalInfo.availability}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {identityRows.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-text-muted">
                          <Icon className="w-3 h-3 text-electric" />
                          <span>{row.label}</span>
                        </div>
                        <div className="text-sm font-medium text-chalk">{row.value}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="editorial-container">
          <CrosshairDivider label="ACADEMIC FOUNDATION" rightLabel="COMPUTER SCIENCE" />
        </div>

        {/* EDUCATION BAND */}
        <section aria-label="Education" className="editorial-container py-12 sm:py-16">
          <div className="about-reveal-item rounded-2xl bg-secondary/90 border border-border p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-electric">
                <GraduationCap className="w-4 h-4" />
                <span>02.B // ACADEMIC DEGREE</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-4xl font-semibold text-chalk tracking-tight">
                {edu.degree}
              </h2>
              <p className="text-base text-text-muted">
                {edu.institution} &mdash; {edu.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 shrink-0">
              <div className="px-5 py-4 rounded-xl bg-background border border-border">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-muted mb-1">
                  Period
                </div>
                <div className="font-heading text-2xl font-semibold text-chalk">{edu.year}</div>
              </div>
              {edu.score && (
                <div className="px-5 py-4 rounded-xl bg-background border border-accent/40">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-muted mb-1">
                    Academic Score
                  </div>
                  <div className="font-heading text-2xl font-semibold text-accent">{edu.score}</div>
                </div>
              )}
            </div>
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="03"
          nextLabel="PROJECTS"
          nextTitle="SELECTED WORK"
          nextTo="/projects"
          nextSubtitle="Production AI automation on Sellofy.app and six deployed client business platforms."
        />
      </div>
    </div>
  );
};
