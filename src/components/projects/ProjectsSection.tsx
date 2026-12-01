import React, { useState, useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { projectsData, ProjectCaseStudy } from '../../data/projects';
import { useDevice } from '../../context/DeviceContext';
import { ProjectCard } from './ProjectCard';
import { ProjectDetailModal } from './ProjectDetailModal';

export const ProjectsSection: React.FC = () => {
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(() => {
    if (typeof window !== 'undefined') {
      const id = new URLSearchParams(window.location.search).get('project');
      if (id) {
        return projectsData.find((p) => p.id === id) || null;
      }
    }
    return null;
  });
  const [ambientBg, setAmbientBg] = useState<string | null>(null);
  const { prefersReducedMotion } = useDevice();
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const projectCount = projectsData.length.toString().padStart(2, '0');
  const clientDeployments = projectsData.flatMap((p) => p.deployments || []);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !gridRef.current) return;

    const ctx = gsap.context(() => {
      const items = gridRef.current?.querySelectorAll('.project-editorial-item');
      if (items && items.length > 0) {
        gsap.from(items, {
          y: 44,
          opacity: 0,
          duration: 0.85,
          stagger: 0.16,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: gridRef.current,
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
      id="work"
      className="relative py-24 sm:py-32 transition-colors duration-700"
      style={{ backgroundColor: ambientBg || undefined }}
    >
      <div className="editorial-container space-y-16 sm:space-y-24">
        {/* Top Monumental Heading Row inspired by Lusion /projects */}
        <div className="editorial-grid items-end gap-y-6">
          <div className="col-span-6 lg:col-span-8">
            <div className="font-mono text-xs uppercase tracking-[0.18em] text-accent mb-4">
              02 // SELECTED WORK
            </div>

            <div className="flex items-start gap-3 sm:gap-5 flex-wrap sm:flex-nowrap">
              <h2
                className="font-heading font-medium uppercase tracking-[-0.04em] leading-[0.88] text-text"
                style={{ fontSize: 'clamp(2.5rem, 6vw, 7rem)' }}
              >
                SELECTED WORK
              </h2>
              <span className="font-mono text-lg sm:text-2xl lg:text-3xl text-accent inline-flex items-center gap-2 pt-1 shrink-0">
                {projectCount}
                <ArrowDownRight className="w-5 h-5 sm:w-7 sm:h-7 text-text" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="col-span-6 lg:col-span-4 lg:text-right">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-text-muted leading-relaxed">
              Production SaaS AI automation and responsive client web engineering verified from
              documented experience.
            </p>
          </div>
        </div>

        {/* Asymmetric Staggered 2-Column Project Showcase */}
        <div ref={gridRef} className="editorial-grid gap-y-16 md:gap-y-24">
          {projectsData.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              staggerOffset={idx % 2 === 1}
              onSelect={setActiveProject}
              onHoverChange={setAmbientBg}
            />
          ))}
        </div>

        {/* Live Production Client Domains Registry */}
        {clientDeployments.length > 0 && (
          <div className="pt-12 sm:pt-16 border-t border-border">
            <div className="editorial-grid gap-y-8 items-start">
              <div className="col-span-6 lg:col-span-4 space-y-2">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  LIVE CLIENT DEPLOYMENTS // 0{clientDeployments.length}
                </span>
                <h3 className="font-heading text-2xl sm:text-3xl font-medium text-text tracking-tight">
                  Shipped Business Websites
                </h3>
                <p className="font-sans text-sm text-text-muted leading-relaxed">
                  Responsive production websites developed with reusable React components, deployed
                  with hosting, SSL, and DNS configuration.
                </p>
              </div>

              <div className="col-span-6 lg:col-span-8 divide-y divide-border border-y border-border">
                {clientDeployments.map((site, i) => (
                  <a
                    key={site.domain}
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-4 sm:py-5 px-1 hover:px-3 transition-all duration-300 ease-editorial"
                  >
                    <div className="flex items-center gap-4 sm:gap-8">
                      <span className="font-mono text-xs text-text-muted group-hover:text-accent transition-colors">
                        0{i + 1}
                      </span>
                      <span className="font-heading text-lg sm:text-2xl text-text group-hover:text-accent transition-colors">
                        {site.domain}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-text-muted group-hover:text-text">
                      <span className="hidden sm:inline">Visit Live</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-accent" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Case Study Modal */}
      <ProjectDetailModal
        project={activeProject}
        allProjects={projectsData}
        onClose={() => setActiveProject(null)}
        onSelectProject={setActiveProject}
      />
    </section>
  );
};
