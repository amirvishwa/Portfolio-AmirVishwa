import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Globe, Layers } from 'lucide-react';
import { projectsData } from '../../data/projects';
import { useDevice } from '../../context/DeviceContext';
import { SellofyRagCanvas } from '../../components/projects/SellofyRagCanvas';
import { WebsitesGridOverlay } from '../../components/projects/WebsitesGridOverlay';
import { CrosshairDivider } from '../../components/common/CrosshairDivider';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';
import { cn } from '../../utils/cn';

gsap.registerPlugin(ScrollTrigger);

export const ProjectsPage: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.proj-title-line', {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.proj-meta-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });

      gsap.from('.proj-showcase-card', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.16,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: '.proj-grid-container',
          start: 'top 95%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text tech-grid-surface overflow-x-clip">
      <SeoHead
        title="Projects — Sahaya Amir Vishwa | Sellofy.app AI SaaS & Production Websites"
        description="Selected engineering work by Sahaya Amir Vishwa: Sellofy.app AI Powered WhatsApp/Email/Social Automation SaaS (RAG, Qdrant, OpenAI APIs, WhatsApp Business API, AWS SES) and six SEO-ready production client websites."
        image="/assets/projects/sellofy/visual.jpg"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
        ]}
        schemaType="CollectionPage"
      />
      <div className="relative z-10 pt-28 sm:pt-36">
        {/* TOP LUSION-INSPIRED PROJECTS HEADER */}
        <section className="editorial-container pb-12 sm:pb-16">
          <div className="proj-meta-reveal flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 mb-10 sm:mb-14">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
              <span className="text-accent">03</span>
              <span className="w-6 h-[1px] bg-border" />
              <span className="text-chalk">PROJECTS // SELECTED WORK</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
              Verified Production Engineering
            </span>
          </div>

          <div className="editorial-grid items-end gap-y-8">
            {/* Giant Selected Work Title + Superscript Count */}
            <div className="col-span-6 md:col-span-12 lg:col-span-8">
              <div className="flex items-start gap-3 sm:gap-5">
                <h1
                  className="font-heading font-semibold uppercase tracking-[-0.04em] leading-[0.9] text-chalk"
                  style={{ fontSize: 'clamp(3rem, 8.2vw, 8.75rem)' }}
                >
                  <span className="line-mask">
                    <span className="proj-title-line block">SELECTED</span>
                  </span>
                  <span className="line-mask">
                    <span className="proj-title-line block">WORK</span>
                  </span>
                </h1>

                <span className="proj-meta-reveal font-mono text-lg sm:text-2xl font-medium text-accent pt-2 sm:pt-4">
                  0{projectsData.length}
                </span>
              </div>
            </div>

            {/* Compact Right-Aligned Summary */}
            <div className="proj-meta-reveal col-span-6 md:col-span-12 lg:col-span-4 lg:pb-2">
              <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                AI-powered SaaS communication systems and SEO-ready web applications engineered with{' '}
                <span className="text-chalk">React</span>,{' '}
                <span className="text-chalk">FastAPI</span>,{' '}
                <span className="text-chalk">PostgreSQL</span>,{' '}
                <span className="text-accent">Qdrant &amp; OpenAI APIs</span>,{' '}
                <span className="text-electric">WhatsApp Business API</span>, and{' '}
                <span className="text-electric">AWS SES</span>.
              </p>
            </div>
          </div>
        </section>

        <div className="editorial-container">
          <CrosshairDivider label="PRODUCTION CASE STUDIES" rightLabel="CLICK CARD FOR ARCHITECTURE" />
        </div>

        {/* PROJECTS GRID — BESPOKE DARK TECHNICAL MODULES */}
        <section aria-label="Featured Projects" className="editorial-container py-10 sm:py-16">
          <div className="proj-grid-container space-y-12 sm:space-y-16">
            {projectsData.map((project) => {
              const isHovered = hoveredId === project.id;
              const isLime = project.theme.shaderVariant === 'rag-neural';

              return (
                <article
                  key={project.id}
                  onMouseEnter={() => setHoveredId(project.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    'proj-showcase-card group relative rounded-2xl bg-secondary/95 tech-grid-fine border transition-all duration-500 overflow-hidden',
                    isHovered
                      ? isLime
                        ? 'border-accent/70 shadow-[0_24px_80px_rgba(185,244,90,0.08)]'
                        : 'border-electric/70 shadow-[0_24px_80px_rgba(130,169,245,0.08)]'
                      : 'border-border'
                  )}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* LEFT 7 COLUMNS — BESPOKE INTERACTIVE VISUAL STAGE */}
                    <Link
                      to={`/projects/${project.id}`}
                      aria-label={`Open ${project.title} case study`}
                      className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[430px] overflow-hidden bg-background border-b lg:border-b-0 lg:border-r border-border block"
                    >
                      {project.image && (
                        <img
                          src={project.image}
                          alt={`${project.title} — ${project.subtitle}`}
                          className={cn(
                            'w-full h-full object-cover object-center transition-transform duration-700 ease-editorial',
                            isHovered ? 'scale-[1.04]' : 'scale-100'
                          )}
                        />
                      )}

                      {/* Subtle dark tint so interactive Canvas/SVG lines stay crisp */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-tr from-background/85 via-background/30 to-transparent"
                      />

                      {/* Per-Project Unique Live Interactive Animation */}
                      {project.theme.shaderVariant === 'rag-neural' ? (
                        <SellofyRagCanvas hovered={isHovered} />
                      ) : (
                        <WebsitesGridOverlay hovered={isHovered} />
                      )}

                      {/* Top Stage Telemetry Badges */}
                      <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-background/85 border border-border backdrop-blur-md">
                          <span
                            className={cn(
                              'w-1.5 h-1.5 rounded-full',
                              isLime ? 'bg-accent' : 'bg-electric'
                            )}
                          />
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk">
                            System {project.index} //{' '}
                            {isLime ? 'Live RAG Topology' : '6 Deployed Domains'}
                          </span>
                        </div>

                        <span
                          className={cn(
                            'w-10 h-10 rounded-full border flex items-center justify-center backdrop-blur-md transition-all duration-300',
                            isHovered
                              ? isLime
                                ? 'bg-accent text-background border-accent'
                                : 'bg-electric text-background border-electric'
                              : 'bg-background/80 text-chalk border-border'
                          )}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>

                      {/* Bottom Floating Interactive Cue */}
                      <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-chalk/80 bg-background/80 px-3 py-1.5 rounded-lg border border-border backdrop-blur-sm">
                          {project.category}
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent bg-background/85 px-3 py-1.5 rounded-lg border border-border">
                          <Layers className="w-3 h-3" />
                          Inspect Architecture
                        </span>
                      </div>
                    </Link>

                    {/* RIGHT 5 COLUMNS — TECHNICAL BRIEFING & LIVE LINKS */}
                    <div className="lg:col-span-5 p-6 sm:p-8 xl:p-10 flex flex-col justify-between gap-6">
                      <div className="space-y-5">
                        <div className="flex items-center justify-between gap-4">
                          <span
                            className={cn(
                              'font-mono text-xs tracking-[0.22em]',
                              isLime ? 'text-accent' : 'text-electric'
                            )}
                          >
                            {project.index} // {project.subtitle.toUpperCase()}
                          </span>
                        </div>

                        <Link to={`/projects/${project.id}`} className="block group/title">
                          <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-chalk group-hover/title:text-accent transition-colors">
                            {project.title}
                          </h2>
                        </Link>

                        <p className="text-sm sm:text-[15px] leading-relaxed text-text-muted">
                          {project.overview}
                        </p>

                        {/* Key Verified Responsibilities / Highlights */}
                        <ul className="space-y-2.5 pt-2 border-t border-border/80">
                          {project.highlights.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-xs sm:text-[13px] text-chalk/85 leading-relaxed"
                            >
                              <span
                                className={cn(
                                  'mt-1.5 w-1.5 h-1.5 rounded-full shrink-0',
                                  isLime ? 'bg-accent' : 'bg-electric'
                                )}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Interactive 6 Live Client Domain Grid inside Card 02 */}
                        {project.deployments && (
                          <div className="pt-2 space-y-2.5">
                            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-electric flex items-center gap-1.5">
                              <Globe className="w-3 h-3" />
                              Live Deployed Client Sites (6)
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {project.deployments.map((site) => (
                                <a
                                  key={site.domain}
                                  href={site.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group/site flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-background/90 border border-border hover:border-electric transition-colors"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-medium text-chalk truncate group-hover/site:text-electric transition-colors">
                                      {site.label}
                                    </div>
                                    <div className="font-mono text-[10px] text-text-muted truncate">
                                      {site.domain}
                                    </div>
                                  </div>
                                  <ArrowUpRight className="w-3.5 h-3.5 text-text-muted group-hover/site:text-electric shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Tech Stack & Action Controls */}
                      <div className="space-y-5 pt-4 border-t border-border">
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-md bg-background border border-border font-mono text-[10px] text-chalk/85"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <Link
                            to={`/projects/${project.id}`}
                            className={cn(
                              'inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full font-heading text-xs uppercase tracking-[0.08em] font-medium transition-all duration-300',
                              isLime
                                ? 'bg-accent text-background hover:bg-chalk'
                                : 'bg-electric text-background hover:bg-chalk'
                            )}
                          >
                            <span>View Case Study</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-border hover:border-accent text-xs font-mono uppercase tracking-[0.14em] text-chalk hover:text-accent transition-colors"
                            >
                              <span>Visit Live Platform</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="04"
          nextLabel="EXPERIENCE"
          nextTitle="WORK TIMELINE"
          nextTo="/experience"
          nextSubtitle="Full-stack engineering delivery and AI integration at Techjedi Software Company."
        />
      </div>
    </div>
  );
};
