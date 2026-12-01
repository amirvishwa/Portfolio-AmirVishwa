import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, FileText } from 'lucide-react';
import { profileData } from '../../data/profile';

interface ScrollNextFooterProps {
  nextIndex: string;
  nextLabel: string;
  nextTitle: string;
  nextTo: string;
  nextSubtitle?: string;
}

export const ScrollNextFooter: React.FC<ScrollNextFooterProps> = ({
  nextIndex,
  nextLabel,
  nextTitle,
  nextTo,
  nextSubtitle,
}) => {
  return (
    <footer className="relative bg-background border-t border-border mt-24 sm:mt-32">
      {/* Next Chapter Studio Gateway */}
      <Link
        to={nextTo}
        className="group block editorial-container py-16 sm:py-24 transition-colors duration-500 hover:bg-secondary/60"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-accent tracking-[0.22em]">
                {nextIndex}
              </span>
              <span className="w-8 h-[1px] bg-border group-hover:w-14 group-hover:bg-accent transition-all duration-500" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
                Next Chapter // {nextLabel}
              </span>
            </div>

            <h2 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-medium tracking-[-0.03em] text-chalk group-hover:text-accent transition-colors duration-300 leading-none">
              {nextTitle}
            </h2>

            {nextSubtitle && (
              <p className="text-sm sm:text-base text-text-muted max-w-xl">
                {nextSubtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 self-start md:self-end">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-text-muted group-hover:text-chalk transition-colors">
              Explore {nextLabel}
            </span>
            <span className="w-12 h-12 rounded-full border border-border group-hover:border-accent group-hover:bg-accent group-hover:text-background flex items-center justify-center transition-all duration-300">
              <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>

      {/* Bottom Studio Utility Bar */}
      <div className="border-t border-border editorial-container py-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 font-mono text-[11px] text-text-muted">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="text-chalk uppercase tracking-[0.16em]">
              {profileData.name}
            </span>
            <span>{profileData.location}</span>
            <span className="text-accent">
              {profileData.additionalInfo.visa} &bull; {profileData.additionalInfo.availability}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={`mailto:${profileData.email}`}
              className="hover:text-accent transition-colors"
            >
              {profileData.email}
            </a>
            <a
              href={`tel:${profileData.phone.replace(/\s+/g, '')}`}
              className="hover:text-accent transition-colors"
            >
              {profileData.phone}
            </a>
            {profileData.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-chalk transition-colors"
              >
                {s.label}
                <ArrowUpRight className="w-3 h-3" />
              </a>
            ))}
            <a
              href={profileData.resumeUrl}
              download={profileData.resumeFileName}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-chalk hover:text-accent transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-accent" />
              Resume PDF
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
