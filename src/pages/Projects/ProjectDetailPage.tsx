import React, { useEffect, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Globe } from 'lucide-react';
import { projectsData } from '../../data/projects';
import { useDevice } from '../../context/DeviceContext';
import { SellofyRagCanvas } from '../../components/projects/SellofyRagCanvas';
import { WebsitesGridOverlay } from '../../components/projects/WebsitesGridOverlay';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';
import { cn } from '../../utils/cn';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);

  const projectIndex = projectsData.findIndex((p) => p.id === id);
  const project = projectIndex >= 0 ? projectsData[projectIndex] : null;

  useEffect(() => {
    if (!project || prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.case-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [project, prefersReducedMotion]);

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  const nextProject = projectsData[(projectIndex + 1) % projectsData.length];
  const isLime = project.theme.shaderVariant === 'rag-neural';

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text tech-grid-surface overflow-x-clip">
      <SeoHead
        title={`${project.title} — ${project.subtitle} | Sahaya Amir Vishwa`}
        description={project.overview}
        image={project.image}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
          { name: project.title, path: `/projects/${project.id}` },
        ]}
        schemaType="SoftwareSourceCode"
        extraSchema={{
          programmingLanguage: project.technologies,
          author: {
            '@type': 'Person',
            name: 'Sahaya Amir Vishwa',
          },
        }}
      />
      <div className="relative z-10 pt-28 sm:pt-36">
        {/* TOP BREADCRUMB BAR */}
        <div className="editorial-container pb-8">
          <div className="case-reveal flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-text-muted hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Projects
            </Link>

            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-chalk">
              Case Study {project.index} // 0{projectsData.length}
            </div>
          </div>
        </div>

        {/* HERO HEADER & LIVE STAGE */}
        <section className="editorial-container pb-12 sm:pb-16 space-y-10">
          <div className="case-reveal grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div
                className={cn(
                  'font-mono text-xs uppercase tracking-[0.22em]',
                  isLime ? 'text-accent' : 'text-electric'
                )}
              >
                {project.category}
              </div>
              <h1
                className="font-heading font-semibold uppercase tracking-[-0.04em] leading-[0.92] text-chalk"
                style={{ fontSize: 'clamp(2.5rem, 6.5vw, 6.75rem)' }}
              >
                {project.title}
              </h1>
              <p className="text-lg sm:text-xl text-chalk/80 font-light max-w-2xl">
                {project.subtitle}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-accent text-background hover:bg-chalk font-heading text-xs uppercase tracking-[0.1em] font-medium transition-colors"
                >
                  <span>Launch Live Platform</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Interactive Case Study Canvas Frame */}
          <div className="case-reveal relative aspect-[16/8] min-h-[280px] rounded-2xl overflow-hidden border border-border bg-secondary">
            {project.image && (
              <img
                src={project.image}
                alt={`${project.title} system architecture`}
                className="w-full h-full object-cover object-center"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/20 to-transparent"
            />
            {isLime ? <SellofyRagCanvas hovered /> : <WebsitesGridOverlay hovered />}
          </div>
        </section>

        {/* ARCHITECTURAL CASE STUDY BREAKDOWN */}
        <section className="editorial-container py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* LEFT 8 COLUMNS — NARRATIVE & HIGHLIGHTS */}
            <div className="lg:col-span-8 space-y-8">
              <div className="case-reveal p-6 sm:p-8 rounded-2xl bg-secondary/90 border border-border space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  01 // Overview
                </div>
                <p className="text-base sm:text-lg text-chalk/90 leading-relaxed">
                  {project.overview}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="case-reveal p-6 sm:p-7 rounded-2xl bg-secondary/90 border border-border space-y-3">
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">
                    02 // System Purpose
                  </div>
                  <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                    {project.purpose}
                  </p>
                </div>

                <div className="case-reveal p-6 sm:p-7 rounded-2xl bg-secondary/90 border border-border space-y-3">
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    03 // My Responsibilities
                  </div>
                  <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                    {project.contribution}
                  </p>
                </div>
              </div>

              <div className="case-reveal p-6 sm:p-8 rounded-2xl bg-secondary/90 border border-border space-y-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-chalk">
                  04 // Verified Engineering Deliverables
                </div>
                <ul className="space-y-4">
                  {project.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle2
                        className={cn(
                          'w-5 h-5 shrink-0 mt-0.5',
                          isLime ? 'text-accent' : 'text-electric'
                        )}
                      />
                      <span className="text-sm sm:text-base text-chalk/90 leading-relaxed">
                        {highlight}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Client Deployments Grid (Business Websites) */}
              {project.deployments && (
                <div className="case-reveal p-6 sm:p-8 rounded-2xl bg-secondary/90 border border-border space-y-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-electric">
                    <Globe className="w-4 h-4" />
                    <span>05 // Production Deployed Client Domains ({project.deployments.length})</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {project.deployments.map((site) => (
                      <a
                        key={site.domain}
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group p-4 rounded-xl bg-background border border-border hover:border-electric transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-heading text-base font-medium text-chalk group-hover:text-electric transition-colors truncate">
                            {site.label}
                          </div>
                          <div className="font-mono text-[11px] text-text-muted truncate">
                            {site.domain}
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-electric shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT 4 COLUMNS — STACK & DISCIPLINES TELEMETRY */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="case-reveal p-6 sm:p-7 rounded-2xl bg-secondary/95 border border-border space-y-6">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted mb-3">
                    Disciplines
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.disciplines.map((d) => (
                      <span
                        key={d}
                        className="px-3 py-1 rounded-full bg-background border border-border font-mono text-[11px] text-chalk"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-border">
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted mb-3">
                    Technology Stack
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className={cn(
                          'px-3 py-1.5 rounded-lg bg-background border font-mono text-xs',
                          isLime
                            ? 'border-accent/35 text-accent'
                            : 'border-electric/35 text-electric'
                        )}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Next Project Switcher */}
              <Link
                to={`/projects/${nextProject.id}`}
                className="case-reveal group block p-6 sm:p-7 rounded-2xl bg-secondary/90 border border-border hover:border-accent/60 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
                  <span>Next Case Study</span>
                  <ArrowRight className="w-4 h-4 text-accent transition-transform group-hover:translate-x-1" />
                </div>
                <div className="font-heading text-2xl font-semibold text-chalk group-hover:text-accent transition-colors">
                  {nextProject.index} &mdash; {nextProject.title}
                </div>
                <p className="text-xs text-text-muted">{nextProject.subtitle}</p>
              </Link>
            </aside>
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="04"
          nextLabel="EXPERIENCE"
          nextTitle="WORK TIMELINE"
          nextTo="/experience"
          nextSubtitle="Associate Software Engineer responsibilities and technology delivery at Techjedi Software Company."
        />
      </div>
    </div>
  );
};
