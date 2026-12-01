import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ProjectCaseStudy } from '../../data/projects';
import { ProjectPreviewVisual } from '../../scenes/ProjectScene/ProjectPreviewVisual';
import { cn } from '../../utils/cn';

interface ProjectCardProps {
  project: ProjectCaseStudy;
  staggerOffset?: boolean;
  onSelect: (project: ProjectCaseStudy) => void;
  onHoverChange?: (bgColor: string | null) => void;
}

/**
 * Editorial project showcase item inspired by Lusion's Projects page:
 * borderless 16:10 canvas frame, uppercase discipline strip, and sliding arrow title.
 */
export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  staggerOffset = false,
  onSelect,
  onHoverChange,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleEnter = () => {
    setIsHovered(true);
    onHoverChange?.(project.theme.bg);
  };

  const handleLeave = () => {
    setIsHovered(false);
    onHoverChange?.(null);
  };

  return (
    <article
      className={cn(
        'project-editorial-item group col-span-6',
        staggerOffset && 'md:mt-24'
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        data-cursor="expand"
        aria-label={`Open ${project.title} case study`}
        className="w-full text-left cursor-pointer focus-visible:ring-accent rounded-2xl"
      >
        {/* 16:10 Rounded Visual Frame */}
        <div className="relative w-full pt-[65%] rounded-[15px] overflow-hidden border border-border group-hover:border-accent/40 transition-colors duration-400">
          <div
            className="absolute inset-0 transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
          >
            <ProjectPreviewVisual
              variant={project.theme.shaderVariant}
              accentColor={project.theme.accent}
              bgColor={project.theme.bg}
              isHovered={isHovered}
              index={project.index}
              title={project.title}
            />
          </div>
        </div>

        {/* Footer Metadata & Sliding Arrow Title */}
        <div className="pt-5 sm:pt-6 space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
            {project.disciplines.join(' • ')}
          </div>

          <div className="relative flex items-center overflow-hidden">
            <ArrowRight
              aria-hidden="true"
              className="w-6 h-6 sm:w-8 sm:h-8 text-accent absolute left-0 -translate-x-8 opacity-0 transition-all duration-400 ease-editorial group-hover:translate-x-0 group-hover:opacity-100"
            />
            <h3 className="font-heading font-medium text-text tracking-[-0.02em] leading-[1.05] text-3xl sm:text-4xl lg:text-5xl transition-transform duration-400 ease-editorial group-hover:translate-x-9 sm:group-hover:translate-x-11">
              {project.title}
            </h3>
          </div>

          <p className="font-sans text-sm sm:text-base text-text-muted max-w-xl leading-relaxed pt-1">
            {project.subtitle} — {project.overview}
          </p>
        </div>
      </button>
    </article>
  );
};
