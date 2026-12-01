import React, { useEffect, useRef, Suspense, lazy } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { ProjectCaseStudy } from '../../data/projects';
import { useSmoothScroll } from '../../context/SmoothScroll';
import { MagneticButton } from '../common/MagneticButton';

const ProjectDetailScene = lazy(() =>
  import('../../scenes/ProjectScene/ProjectDetailScene').then((m) => ({
    default: m.ProjectDetailScene,
  }))
);

interface ProjectDetailModalProps {
  project: ProjectCaseStudy | null;
  allProjects: ProjectCaseStudy[];
  onClose: () => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
}

/**
 * Full-screen Case Study modal using native top-layer <dialog> for accessibility,
 * Escape dismissal, focus management, and pure-CSS overscroll containment.
 */
export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  allProjects,
  onClose,
  onSelectProject,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { stopScroll, startScroll } = useSmoothScroll();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
      stopScroll();
      scrollContainerRef.current?.scrollTo({ top: 0 });
    } else if (dialog.open) {
      dialog.close();
      startScroll();
    }

    return () => {
      startScroll();
    };
  }, [project, stopScroll, startScroll]);

  const handleDialogClose = () => {
    startScroll();
    onClose();
  };

  if (!project) {
    return <dialog ref={dialogRef} className="case-study-dialog" />;
  }

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      onClose={handleDialogClose}
      className="case-study-dialog"
    >
      <div
        ref={scrollContainerRef}
        className="w-full h-full overflow-y-auto transition-colors duration-500"
        style={{
          backgroundColor: project.theme.bg,
          color: project.theme.text,
        }}
      >
        {/* Top Floating Bar with Lusion-style Back Pill */}
        <div
          className="sticky top-0 z-20 flex items-center justify-between backdrop-blur-md border-b border-white/10"
          style={{
            paddingInline: 'var(--base-padding-x)',
            paddingBlock: '1rem',
            backgroundColor: `${project.theme.bg}CC`,
          }}
        >
          <span className="font-mono text-xs uppercase tracking-[0.18em] opacity-70">
            CASE STUDY // {project.index}
          </span>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            autoFocus
            className="group inline-flex items-center gap-2.5 h-10 px-5 rounded-full bg-chalk text-background hover:bg-accent font-heading text-xs uppercase tracking-[0.08em] font-medium transition-colors duration-300 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Back</span>
          </button>

          <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.16em] opacity-70">
            {project.category}
          </span>
        </div>

        {/* Main Editorial Split */}
        <div
          className="editorial-container py-12 sm:py-16 space-y-16"
          style={{ maxWidth: '1440px', marginInline: 'auto' }}
        >
          <div className="editorial-grid gap-y-12 items-start">
            {/* Left Sticky Case Narrative (7 cols) */}
            <div className="col-span-6 lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <div
                  className="font-mono text-xs uppercase tracking-[0.18em]"
                  style={{ color: project.theme.accent }}
                >
                  {project.subtitle}
                </div>
                <h1
                  id="case-study-title"
                  className="font-heading font-medium tracking-[-0.03em] leading-[0.92]"
                  style={{ fontSize: 'clamp(2.5rem, 6vw, 5.5rem)' }}
                >
                  {project.title}
                </h1>
              </div>

              {/* Overview & Purpose */}
              <div className="space-y-6 max-w-2xl">
                <div className="space-y-2">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">
                    Overview
                  </h2>
                  <p className="font-sans text-base sm:text-lg leading-relaxed opacity-90">
                    {project.overview}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">
                    Purpose
                  </h2>
                  <p className="font-sans text-sm sm:text-base leading-relaxed opacity-80">
                    {project.purpose}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">
                    My Contribution
                  </h2>
                  <p className="font-sans text-sm sm:text-base leading-relaxed opacity-80">
                    {project.contribution}
                  </p>
                </div>
              </div>

              {/* Documented Implementation Highlights */}
              <div className="space-y-3 pt-4 border-t border-white/10 max-w-2xl">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">
                  Documented Implementation
                </h2>
                <ul className="space-y-3">
                  {project.highlights.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm sm:text-base opacity-90">
                      <CheckCircle2
                        className="w-4 h-4 mt-1 shrink-0"
                        style={{ color: project.theme.accent }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {project.liveUrl && (
                <div className="pt-2">
                  <MagneticButton
                    variant="chalk"
                    href={project.liveUrl}
                    target="_blank"
                    ariaLabel={`Launch ${project.title}`}
                  >
                    Launch {project.title}
                  </MagneticButton>
                </div>
              )}
            </div>

            {/* Right Interactive 3D Artifact & Specs Column (5 cols) */}
            <div className="col-span-6 lg:col-span-5 space-y-8">
              <div className="relative h-72 sm:h-80 rounded-2xl border border-white/10 overflow-hidden bg-black/25">
                <Suspense fallback={null}>
                  <ProjectDetailScene
                    variant={project.theme.shaderVariant}
                    accentColor={project.theme.accent}
                  />
                </Suspense>
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] opacity-60 pointer-events-none">
                  <span>ABSTRACT 3D REPRESENTATION</span>
                  <span>INTERACTIVE MESH</span>
                </div>
              </div>

              {/* Technologies Side List */}
              <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.03] space-y-6">
                <div>
                  <h3
                    className="font-mono text-[11px] uppercase tracking-[0.18em] mb-3"
                    style={{ color: project.theme.accent }}
                  >
                    Technologies Used
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs px-3 py-1.5 rounded-full border border-white/15 bg-black/25"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Production Deployed Client Sites (when present) */}
                {project.deployments && project.deployments.length > 0 && (
                  <div className="pt-4 border-t border-white/10">
                    <h3
                      className="font-mono text-[11px] uppercase tracking-[0.18em] mb-3"
                      style={{ color: project.theme.accent }}
                    >
                      Production-Deployed Client Websites
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {project.deployments.map((site) => (
                        <a
                          key={site.domain}
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-white/10 hover:border-white/30 bg-black/20 font-mono text-xs transition-colors"
                        >
                          <span className="truncate">{site.domain}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Next Project Footer Preview Strip */}
          {nextProject && nextProject.id !== project.id && (
            <div className="pt-12 border-t border-white/10">
              <button
                type="button"
                onClick={() => onSelectProject(nextProject)}
                className="group w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 py-6 text-left cursor-pointer"
              >
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] opacity-60 block mb-2">
                    Next Project ({nextProject.index})
                  </span>
                  <span
                    className="font-heading font-medium tracking-[-0.03em] leading-none block group-hover:translate-x-3 transition-transform duration-300 ease-editorial"
                    style={{ fontSize: 'clamp(2.25rem, 5vw, 4.5rem)' }}
                  >
                    {nextProject.title}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em]">
                  <span>Inspect Case Study</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};
