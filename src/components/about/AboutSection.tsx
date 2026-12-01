import React, { useEffect, useRef } from 'react';
import { profileData } from '../../data/profile';
import { educationData } from '../../data/education';
import { useDevice } from '../../context/DeviceContext';
import { animateRevealOnScroll } from '../../animations/gsapConfig';
import { CrosshairDivider } from '../common/CrosshairDivider';

export const AboutSection: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const edu = educationData[0];

  useEffect(() => {
    const tween = animateRevealOnScroll(
      contentRef.current?.querySelectorAll('.about-reveal') || [],
      sectionRef.current,
      prefersReducedMotion
    );
    return () => {
      tween?.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative py-24 sm:py-32 border-t border-border"
    >
      <div ref={contentRef} className="editorial-container space-y-16 sm:space-y-24">
        {/* Top Asymmetric Headline */}
        <div className="editorial-grid gap-y-6 items-start">
          <div className="col-span-6 lg:col-span-4 font-mono text-xs uppercase tracking-[0.18em] text-accent">
            03 // ABOUT ME
          </div>

          <div className="col-span-6 lg:col-span-8">
            <h2
              className="about-reveal font-heading font-medium tracking-[-0.03em] leading-[0.96] text-text"
              style={{ fontSize: 'clamp(2.25rem, 5.2vw, 5.5rem)' }}
            >
              Engineering production{' '}
              <span className="italic font-normal text-accent">SaaS</span> &amp;{' '}
              <span className="block sm:pl-[6vw]">web experiences.</span>
            </h2>
          </div>
        </div>

        {/* Asymmetric Details Split */}
        <div className="editorial-grid gap-y-12 items-start">
          {/* Left Column: Location & Status Telemetry */}
          <div className="about-reveal col-span-6 lg:col-span-4 space-y-6">
            <div className="border-t border-border pt-4 space-y-4 font-mono text-xs">
              <div className="flex justify-between gap-4 border-b border-border/60 pb-3">
                <span className="text-text-muted uppercase tracking-wider">Location</span>
                <span className="text-text text-right">{profileData.location}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border/60 pb-3">
                <span className="text-text-muted uppercase tracking-wider">Qualification</span>
                <span className="text-text text-right">
                  {edu.degree} ({edu.year})
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border/60 pb-3">
                <span className="text-text-muted uppercase tracking-wider">Visa Status</span>
                <span className="text-accent text-right">{profileData.additionalInfo.visa}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border/60 pb-3">
                <span className="text-text-muted uppercase tracking-wider">Availability</span>
                <span className="text-text text-right">
                  {profileData.additionalInfo.availability}
                </span>
              </div>
              <div className="flex justify-between gap-4 pb-1">
                <span className="text-text-muted uppercase tracking-wider">Languages</span>
                <span className="text-text text-right">
                  {profileData.additionalInfo.languages}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Narrative */}
          <div className="about-reveal col-span-6 lg:col-span-7 lg:col-start-6 space-y-6">
            {profileData.aboutNarrative.map((paragraph, idx) => (
              <p
                key={idx}
                className="font-sans text-text/85 leading-relaxed"
                style={{
                  fontSize: idx === 0 ? 'var(--text-editorial-lead)' : 'var(--text-body-fluid)',
                }}
              >
                {paragraph}
              </p>
            ))}

            <div className="pt-4 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">
              <span>• REST API Architecture</span>
              <span>• OpenAI GPT-4o &amp; Qdrant RAG</span>
              <span>• Cloud Deployment &amp; SSL</span>
            </div>
          </div>
        </div>

        <CrosshairDivider count={4} rightLabel="TECH STACK" />
      </div>
    </section>
  );
};
