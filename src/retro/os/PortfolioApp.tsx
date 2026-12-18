import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, FileText, ChevronDown, ChevronRight } from 'lucide-react';
import { profileData } from '../../data/profile';
import { projectsData, ProjectCaseStudy } from '../../data/projects';
import { MUSIC_PROJECT } from '../../data/music';
import { experienceData } from '../../data/experience';
import { educationData } from '../../data/education';
import { skillsData } from '../../data/skills';
import { soundEngine } from '../soundEngine';
import { YouTubeProjectPlayer } from './YouTubeProjectPlayer';

export type PortfolioRoute =
  | { view: 'home' }
  | { view: 'about' }
  | { view: 'experience' }
  | { view: 'projects' }
  | { view: 'project'; id: string }
  | { view: 'contact' };

interface PortfolioAppProps {
  route: PortfolioRoute;
  onNavigate: (route: PortfolioRoute) => void;
  compactMobile?: boolean;
}

export const PortfolioApp: React.FC<PortfolioAppProps> = ({
  route,
  onNavigate,
  compactMobile = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [route]);

  const navigate = (next: PortfolioRoute) => {
    soundEngine.playClick();
    onNavigate(next);
  };

  const handleCopyEmail = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(profileData.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${profileData.email}`;
    }
  };

  // HOME — centered editorial monograph cover
  if (route.view === 'home') {
    return (
      <div
        ref={scrollRef}
        className="w-full h-full bg-white text-[#141414] font-editorial editorial-prose overflow-y-auto win95-scroll flex flex-col justify-between px-6 sm:px-10 py-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-[#666666] border-b border-[#e5e5e5] pb-3 font-sans">
          <span>{profileData.location}</span>
          <span>{profileData.additionalInfo.availability}</span>
        </div>

        <div className="my-auto py-6 text-center max-w-2xl mx-auto space-y-5">
          <div className="mx-auto w-20 h-24 sm:w-24 sm:h-[116px] overflow-hidden border border-[#d4d4d4] bg-[#fafafa] shadow-sm">
            <img
              src="/assets/me.jpeg"
              alt="Sahaya Amir Vishwa"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <h1
            className="font-normal tracking-[-0.025em] leading-[0.98] text-[#111111]"
            style={{ fontSize: compactMobile ? 'clamp(2.2rem, 9vw, 3.4rem)' : 'clamp(2.7rem, 4.4vw, 3.9rem)' }}
          >
            {profileData.name}
          </h1>

          <p className="italic text-[19px] sm:text-[22px] text-[#3a3a3a] font-normal">
            {profileData.headlineProfession}
          </p>

          <p className="text-[14px] sm:text-[15px] leading-[1.65] text-[#454545] max-w-lg mx-auto font-sans">
            {profileData.summary}
          </p>

          <nav
            aria-label="Portfolio sections"
            className="pt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-[#d8d8d8]"
          >
            {(
              [
                { label: 'About', target: { view: 'about' } },
                { label: 'Experience', target: { view: 'experience' } },
                { label: 'Projects', target: { view: 'projects' } },
                { label: 'Contact', target: { view: 'contact' } },
              ] as { label: string; target: PortfolioRoute }[]
            ).map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.target)}
                className="os-touch-target font-sans text-[12px] uppercase tracking-[0.22em] font-medium text-[#141414] hover:text-[#000080] underline-offset-4 hover:underline transition-colors cursor-pointer px-1.5 py-1"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <footer className="text-center text-[12px] text-[#666666] border-t border-[#e5e5e5] pt-3 flex flex-wrap items-center justify-between gap-2 font-sans">
          <span>&copy; 2026 {profileData.name}. All rights reserved.</span>
          <a
            href={profileData.resumeUrl}
            download={profileData.resumeFileName}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playClick()}
            className="inline-flex items-center gap-1.5 text-[#141414] hover:underline uppercase tracking-[0.14em] text-[11px]"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Resume PDF</span>
          </a>
        </footer>
      </div>
    );
  }

  const activeProject: ProjectCaseStudy | undefined =
    route.view === 'project' ? projectsData.find((p) => p.id === route.id) : undefined;

  return (
    <div
      ref={scrollRef}
      className="w-full h-full bg-white text-[#141414] font-editorial editorial-prose overflow-y-auto win95-scroll"
    >
      <div
        className={
          compactMobile
            ? 'flex flex-col min-h-full'
            : 'grid grid-cols-[195px_minmax(0,1fr)] min-h-full'
        }
      >
        {/* LEFT SIDEBAR NAV (stacks cleanly on compact mobile) */}
        <aside
          aria-label="Portfolio navigation"
          className={
            compactMobile
              ? 'border-b border-[#dcdcdc] bg-[#fafafa] px-4 py-3 flex flex-wrap items-center justify-between gap-2'
              : 'border-r border-[#dcdcdc] bg-[#fafafa] px-5 py-6 flex flex-col justify-between sticky top-0 self-start min-h-full'
          }
        >
          <div className={compactMobile ? 'w-full space-y-2.5' : 'space-y-6'}>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigate({ view: 'home' })}
                className="text-left group cursor-pointer"
              >
                <div className="text-[15px] font-medium leading-snug text-[#111111] group-hover:underline">
                  {profileData.name}
                </div>
                {!compactMobile && (
                  <div className="text-[11px] italic text-[#666666] mt-0.5">
                    {profileData.role}
                  </div>
                )}
              </button>

              {compactMobile && (
                <button
                  type="button"
                  onClick={() => navigate({ view: 'home' })}
                  className="os-touch-target font-sans text-[11px] uppercase tracking-[0.14em] text-[#555555] underline px-2"
                >
                  Index
                </button>
              )}
            </div>

            {!compactMobile && <hr className="border-[#e2e2e2]" />}

            <nav
              className={
                compactMobile
                  ? 'flex flex-wrap gap-1.5 font-sans text-[11px] uppercase tracking-[0.12em]'
                  : 'space-y-1.5 font-sans text-[12px]'
              }
            >
              <button
                type="button"
                onClick={() => navigate({ view: 'about' })}
                className={`os-touch-target block w-full text-left px-2 py-1.5 cursor-pointer transition-colors ${
                  compactMobile ? '!w-auto rounded border border-[#dcdcdc]' : ''
                } ${
                  route.view === 'about'
                    ? 'font-semibold text-[#111111] bg-[#ededed]'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                About
              </button>

              <button
                type="button"
                onClick={() => navigate({ view: 'experience' })}
                className={`os-touch-target block w-full text-left px-2 py-1.5 cursor-pointer transition-colors ${
                  compactMobile ? '!w-auto rounded border border-[#dcdcdc]' : ''
                } ${
                  route.view === 'experience'
                    ? 'font-semibold text-[#111111] bg-[#ededed]'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                Experience
              </button>

              <div className={compactMobile ? 'flex flex-wrap items-center gap-1.5' : 'space-y-1'}>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      navigate({ view: 'projects' });
                      setProjectsExpanded(true);
                    }}
                    className={`os-touch-target flex-1 text-left px-2 py-1.5 cursor-pointer transition-colors ${
                      compactMobile ? 'rounded border border-[#dcdcdc]' : ''
                    } ${
                      route.view === 'projects' || route.view === 'project'
                        ? 'font-semibold text-[#111111] bg-[#ededed]'
                        : 'text-[#555555] hover:text-[#111111]'
                    }`}
                  >
                    Projects
                  </button>
                  {!compactMobile && (
                    <button
                      type="button"
                      aria-label={projectsExpanded ? 'Collapse projects' : 'Expand projects'}
                      onClick={() => {
                        soundEngine.playClick();
                        setProjectsExpanded((p) => !p);
                      }}
                      className="p-1 text-[#666666] hover:text-[#111111] cursor-pointer"
                    >
                      {projectsExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {(projectsExpanded || compactMobile) && (
                  <div
                    className={
                      compactMobile
                        ? 'flex flex-wrap gap-1.5'
                        : 'pl-3 border-l border-[#d8d8d8] ml-2 space-y-1'
                    }
                  >
                    {projectsData.map((proj) => {
                      const active = route.view === 'project' && route.id === proj.id;
                      return (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => navigate({ view: 'project', id: proj.id })}
                          className={`os-touch-target block w-full text-left px-2 py-1 text-[11px] cursor-pointer transition-colors ${
                            compactMobile ? '!w-auto rounded border border-[#e2e2e2]' : ''
                          } ${
                            active
                              ? 'font-semibold text-[#111111] underline underline-offset-4'
                              : 'text-[#666666] hover:text-[#111111]'
                          }`}
                        >
                          {proj.index}. {proj.id === 'sellofy-app' ? 'Sellofy.app' : 'Business & Event Sites'}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'project', id: MUSIC_PROJECT.id })}
                      className={`os-touch-target block w-full text-left px-2 py-1 text-[11px] cursor-pointer transition-colors ${
                        compactMobile ? '!w-auto rounded border border-[#e2e2e2]' : ''
                      } ${
                        route.view === 'project' && route.id === MUSIC_PROJECT.id
                          ? 'font-semibold text-[#111111] underline underline-offset-4'
                          : 'text-[#666666] hover:text-[#111111]'
                      }`}
                    >
                      {MUSIC_PROJECT.index}. {MUSIC_PROJECT.sidebarLabel}
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigate({ view: 'contact' })}
                className={`os-touch-target block w-full text-left px-2 py-1.5 cursor-pointer transition-colors ${
                  compactMobile ? '!w-auto rounded border border-[#dcdcdc]' : ''
                } ${
                  route.view === 'contact'
                    ? 'font-semibold text-[#111111] bg-[#ededed]'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                Contact
              </button>
            </nav>
          </div>

          {!compactMobile && (
            <div className="pt-6 border-t border-[#e2e2e2] space-y-2 text-[11px] font-sans text-[#666666]">
              <a
                href={profileData.resumeUrl}
                download={profileData.resumeFileName}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-1.5 text-[#141414] hover:underline font-medium"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Resume PDF</span>
              </a>
              <div>{profileData.location}</div>
            </div>
          )}
        </aside>

        {/* RIGHT CONTENT COLUMN */}
        <article className="px-6 sm:px-9 py-6 sm:py-8 space-y-7 max-w-3xl">
          {/* ABOUT PAGE */}
          {route.view === 'about' && (
            <>
              <header className="space-y-2 border-b border-[#141414] pb-4">
                <div className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  01 / Biography &amp; Academic Foundation
                </div>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                  About {profileData.name}
                </h2>
                <p className="italic text-[17px] text-[#454545]">
                  {profileData.headlineProfession} &mdash; {profileData.location}
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-6 items-start">
                <div className="space-y-4 text-[15px] leading-[1.7] text-[#222222] font-sans">
                  {profileData.aboutNarrative.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                <figure className="space-y-2">
                  <img
                    src="/assets/me.jpeg"
                    alt="Portrait of Sahaya Amir Vishwa"
                    className="w-full aspect-[4/5] object-cover object-top border border-[#d4d4d4]"
                  />
                  <figcaption className="italic text-[12px] text-[#555555] leading-snug">
                    Figure 1. {profileData.name} — {profileData.role}, {profileData.location}.
                  </figcaption>
                </figure>
              </div>

              <hr className="border-[#e2e2e2]" />

              {/* Verified Telemetry & Education */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <section className="space-y-3">
                  <h3 className="text-xl font-normal text-[#111111]">Education</h3>
                  {educationData.map((edu) => (
                    <div key={edu.id} className="space-y-1 font-sans text-[13px] text-[#2b2b2b]">
                      <div className="font-semibold text-[#111111]">{edu.degree}</div>
                      <div>{edu.institution}</div>
                      <div className="text-[#555555]">
                        {edu.year} &middot; {edu.location}
                        {edu.score ? ` · Score: ${edu.score}` : ''}
                      </div>
                    </div>
                  ))}
                </section>

                <section className="space-y-3">
                  <h3 className="text-xl font-normal text-[#111111]">Profile Details</h3>
                  <dl className="grid grid-cols-2 gap-y-2 gap-x-4 font-sans text-[13px]">
                    <dt className="text-[#666666]">Location</dt>
                    <dd className="text-[#141414]">{profileData.location}</dd>
                    <dt className="text-[#666666]">Nationality</dt>
                    <dd className="text-[#141414]">{profileData.additionalInfo.nationality}</dd>
                    <dt className="text-[#666666]">Languages</dt>
                    <dd className="text-[#141414]">{profileData.additionalInfo.languages}</dd>
                    <dt className="text-[#666666]">Visa Status</dt>
                    <dd className="text-[#141414]">{profileData.additionalInfo.visa}</dd>
                    <dt className="text-[#666666]">Availability</dt>
                    <dd className="font-medium text-[#111111]">
                      {profileData.additionalInfo.availability}
                    </dd>
                  </dl>
                </section>
              </div>

              <hr className="border-[#e2e2e2]" />

              {/* Technical Stack (from skillsData) */}
              <section className="space-y-4">
                <h3 className="text-xl font-normal text-[#111111]">Technical Capabilities</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {skillsData.map((group) => (
                    <div
                      key={group.index}
                      className="border border-[#dcdcdc] p-4 space-y-2 bg-[#fcfcfc]"
                    >
                      <div className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        {group.index} // {group.category}
                      </div>
                      <p className="font-sans text-[12px] text-[#454545] leading-relaxed">
                        {group.descriptor}
                      </p>
                      <div className="font-sans text-[12px] text-[#141414] font-medium pt-1">
                        {group.items.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* PROJECTS CATEGORY CARDS */}
          {route.view === 'projects' && (
            <>
              <header className="space-y-2 border-b border-[#141414] pb-4">
                <div className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  02 / Selected Production &amp; Creative Work ({projectsData.length + 1})
                </div>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                  Projects
                </h2>
                <p className="italic text-[17px] text-[#454545]">
                  Sellofy.app AI communication SaaS, responsive business &amp; event websites, and music work.
                </p>
              </header>

              <div className="space-y-7">
                {projectsData.map((proj) => (
                  <section
                    key={proj.id}
                    className="border border-[#d4d4d4] p-5 space-y-4 bg-[#ffffff]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ebebeb] pb-2.5">
                      <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#555555]">
                        {proj.index} &middot; {proj.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'project', id: proj.id })}
                        className="os-touch-target font-sans text-[11px] uppercase tracking-[0.14em] font-semibold text-[#111111] underline underline-offset-4 hover:text-[#000080] cursor-pointer"
                      >
                        Open Case Study &rarr;
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-5 items-stretch">
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'project', id: proj.id })}
                        className="text-left border border-[#141414] bg-[#fafafa] hover:bg-[#f2f2f2] p-4 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 font-sans text-[10px] uppercase tracking-[0.16em] text-[#555555]">
                          <span>No. {proj.index}</span>
                          <span>{proj.year}</span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="font-editorial text-lg leading-snug text-[#111111]">
                            {proj.title}
                          </div>
                          <div className="font-sans text-[11px] leading-relaxed text-[#454545]">
                            {proj.technologies.slice(0, 5).join(' · ')}
                          </div>
                        </div>
                      </button>

                      <div className="space-y-2.5">
                        <h3 className="text-2xl font-normal text-[#111111]">
                          <button
                            type="button"
                            onClick={() => navigate({ view: 'project', id: proj.id })}
                            className="text-left hover:underline cursor-pointer"
                          >
                            {proj.title}
                          </button>
                        </h3>
                        <div className="italic text-[14px] text-[#454545]">{proj.subtitle}</div>
                        <p className="font-sans text-[13px] leading-[1.6] text-[#2b2b2b]">
                          {proj.overview}
                        </p>
                        <div className="font-sans text-[11px] text-[#555555] pt-1">
                          {proj.technologies.join(' · ')}
                        </div>
                      </div>
                    </div>
                  </section>
                ))}

                {/* 03. Music Project Card */}
                <section className="border border-[#d4d4d4] p-5 space-y-4 bg-[#ffffff]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ebebeb] pb-2.5">
                    <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#555555]">
                      {MUSIC_PROJECT.index} &middot; {MUSIC_PROJECT.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'project', id: MUSIC_PROJECT.id })}
                      className="os-touch-target font-sans text-[11px] uppercase tracking-[0.14em] font-semibold text-[#111111] underline underline-offset-4 hover:text-[#000080] cursor-pointer"
                    >
                      Open {MUSIC_PROJECT.title} &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] gap-5 items-start">
                    <figure className="space-y-1.5">
                      <YouTubeProjectPlayer aspectClass="aspect-video" />
                      <figcaption className="italic text-[11px] text-[#555555]">
                        Figure {projectsData.length + 1}. {MUSIC_PROJECT.title} (YouTube).
                      </figcaption>
                    </figure>

                    <div className="space-y-2.5">
                      <h3 className="text-2xl font-normal text-[#111111]">
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'project', id: MUSIC_PROJECT.id })}
                          className="text-left hover:underline cursor-pointer"
                        >
                          {MUSIC_PROJECT.title}
                        </button>
                      </h3>
                      <div className="italic text-[14px] text-[#454545]">
                        &ldquo;{MUSIC_PROJECT.creditRole}&rdquo; by {MUSIC_PROJECT.creditBy}
                      </div>
                      <p className="font-sans text-[13px] leading-[1.6] text-[#2b2b2b]">
                        Vocal performance and additional keyboard programming by {MUSIC_PROJECT.creditBy}.
                      </p>
                      <div className="pt-1">
                        <a
                          href={MUSIC_PROJECT.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => soundEngine.playClick()}
                          className="inline-flex items-center gap-1 font-sans text-[12px] text-[#000080] underline"
                        >
                          <span>Watch on YouTube</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}

          {/* MUSIC PROJECT DETAIL PAGE */}
          {route.view === 'project' && route.id === MUSIC_PROJECT.id && (
            <>
              <header className="space-y-2 border-b border-[#141414] pb-4">
                <div className="flex items-center justify-between gap-4 font-sans text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                  <span className="min-w-0">
                    Project {MUSIC_PROJECT.index} / {MUSIC_PROJECT.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'projects' })}
                    className="whitespace-nowrap shrink-0 underline hover:text-[#111111] cursor-pointer"
                  >
                    &larr; All Projects
                  </button>
                </div>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                  {MUSIC_PROJECT.title}
                </h2>
                <p className="italic text-[17px] text-[#454545]">
                  &ldquo;{MUSIC_PROJECT.creditRole}&rdquo; by {MUSIC_PROJECT.creditBy}
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_205px] gap-6 items-start">
                <div className="space-y-4">
                  <YouTubeProjectPlayer aspectClass="aspect-video" />
                  <p className="font-sans text-[13.5px] leading-[1.68] text-[#222222]">
                    Credit: &ldquo;{MUSIC_PROJECT.creditRole}&rdquo; by {MUSIC_PROJECT.creditBy}.
                    Click the thumbnail above to stream directly in the window or open the track on YouTube.
                  </p>
                </div>

                <aside className="border border-[#d4d4d4] bg-[#fafafa] p-4 space-y-4 font-sans text-[12px]">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      Credit
                    </div>
                    <div className="font-medium text-[#111111]">
                      {MUSIC_PROJECT.creditRole}
                    </div>
                    <div className="text-[#454545]">by {MUSIC_PROJECT.creditBy}</div>
                  </div>

                  <hr className="border-[#e2e2e2]" />

                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      YouTube Link
                    </div>
                    <a
                      href={MUSIC_PROJECT.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => soundEngine.playClick()}
                      className="inline-flex items-center gap-1 font-medium text-[#000080] underline break-all"
                    >
                      <span>youtu.be/{MUSIC_PROJECT.youtubeId}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </aside>
              </div>
            </>
          )}

          {/* PROJECT DETAIL PAGE */}
          {route.view === 'project' && activeProject && (
            <>
              <header className="space-y-2 border-b border-[#141414] pb-4">
                <div className="flex items-center justify-between gap-4 font-sans text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                  <span className="min-w-0">
                    Project {activeProject.index} / {activeProject.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'projects' })}
                    className="whitespace-nowrap shrink-0 underline hover:text-[#111111] cursor-pointer"
                  >
                    &larr; All Projects
                  </button>
                </div>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                  {activeProject.title}
                </h2>
                <p className="italic text-[17px] text-[#454545]">{activeProject.subtitle}</p>
              </header>

              {/* Overview + Info Column (Period/Category, Links, Tech) */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_205px] gap-6 items-start">
                <div className="space-y-5 font-sans text-[13.5px] leading-[1.68] text-[#222222]">
                  <div className="space-y-1.5">
                    <h3 className="font-editorial text-xl font-normal text-[#111111]">Overview</h3>
                    <p>{activeProject.overview}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-editorial text-xl font-normal text-[#111111]">Purpose</h3>
                    <p>{activeProject.purpose}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-editorial text-xl font-normal text-[#111111]">
                      Contribution
                    </h3>
                    <p>{activeProject.contribution}</p>
                  </div>

                  <div className="space-y-2 pt-1">
                    <h3 className="font-editorial text-xl font-normal text-[#111111]">
                      Verified Deliverables
                    </h3>
                    <ul className="list-disc pl-5 space-y-2">
                      {activeProject.highlights.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Info Column */}
                <aside className="border border-[#d4d4d4] bg-[#fafafa] p-4 space-y-4 font-sans text-[12px]">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      Period &amp; Role
                    </div>
                    <div className="font-medium text-[#111111]">Aug 2025 – Nov 2026</div>
                    <div className="text-[#454545]">Associate Software Engineer</div>
                  </div>

                  <hr className="border-[#e2e2e2]" />

                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      Live Links
                    </div>
                    {activeProject.liveUrl && (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => soundEngine.playClick()}
                        className="inline-flex items-center gap-1 font-medium text-[#000080] underline break-all"
                      >
                        <span>{activeProject.liveUrl.replace('https://', '')}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    )}
                    {activeProject.deployments && (
                      <ul className="space-y-1">
                        {activeProject.deployments.map((site) => (
                          <li key={site.domain}>
                            <a
                              href={site.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => soundEngine.playClick()}
                              className="inline-flex items-center gap-1 text-[#000080] hover:underline"
                            >
                              <span>{site.domain}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <hr className="border-[#e2e2e2]" />

                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      Technologies
                    </div>
                    <ul className="space-y-0.5 text-[#222222]">
                      {activeProject.technologies.map((tech) => (
                        <li key={tech}>&bull; {tech}</li>
                      ))}
                    </ul>
                  </div>
                </aside>
              </div>

              <hr className="border-[#e2e2e2]" />

              {/* Clean Typographic Technical Specification */}
              <section className="space-y-3">
                <h3 className="text-xl font-normal text-[#111111]">Production Summary</h3>
                <div className="border border-[#d4d4d4] bg-[#fafafa] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans text-[12px]">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      Project &amp; Year
                    </div>
                    <div className="font-semibold text-[#111111]">
                      {activeProject.index}. {activeProject.title}
                    </div>
                    <div className="text-[#454545]">{activeProject.year}</div>
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                      Core Stack
                    </div>
                    <div className="text-[#111111] leading-relaxed">
                      {activeProject.technologies.join(' · ')}
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* EXPERIENCE TIMELINE */}
          {route.view === 'experience' && (
            <>
              <header className="space-y-2 border-b border-[#141414] pb-4">
                <div className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  03 / Professional Work History
                </div>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                  Experience
                </h2>
                <p className="italic text-[17px] text-[#454545]">
                  Production SaaS engineering, AI retrieval pipelines, and client web delivery.
                </p>
              </header>

              <div className="space-y-6">
                {experienceData.map((entry) => (
                  <section
                    key={entry.id}
                    className="border-l-2 border-[#141414] pl-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-2xl font-normal text-[#111111]">{entry.role}</h3>
                        <div className="italic text-[16px] text-[#454545]">
                          {entry.company} &mdash; {entry.location}
                        </div>
                      </div>
                      <span className="font-sans text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border border-[#cccccc] bg-[#fafafa] text-[#222222]">
                        {entry.period}
                      </span>
                    </div>

                    <ul className="list-disc pl-5 space-y-2.5 font-sans text-[13.5px] leading-[1.65] text-[#222222]">
                      {entry.responsibilities.map((resp, idx) => (
                        <li key={idx}>{resp}</li>
                      ))}
                    </ul>

                    <div className="pt-2 border-t border-[#e5e5e5] font-sans text-[12px] text-[#454545]">
                      <strong className="text-[#111111]">Stack applied:</strong>{' '}
                      {entry.technologies.join(' · ')}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}

          {/* CONTACT BLOCKS + SOCIALS */}
          {route.view === 'contact' && (
            <>
              <header className="space-y-2 border-b border-[#141414] pb-4">
                <div className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  04 / Direct Channels &amp; Availability
                </div>
                <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]">
                  Contact
                </h2>
                <p className="italic text-[17px] text-[#454545]">
                  Based in {profileData.location} &middot; {profileData.additionalInfo.visa}.
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans">
                <div className="border border-[#d4d4d4] p-4 space-y-2.5 bg-[#fafafa]">
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                    Direct Email
                  </div>
                  <a
                    href={`mailto:${profileData.email}`}
                    onClick={() => soundEngine.playClick()}
                    className="block text-[15px] font-semibold text-[#111111] hover:underline break-all"
                  >
                    {profileData.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="os-touch-target inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#141414] bg-white hover:bg-[#141414] hover:text-white text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="border border-[#d4d4d4] p-4 space-y-2 bg-[#fafafa]">
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                    Phone (UAE) &amp; Resume
                  </div>
                  <a
                    href={`tel:${profileData.phone.replace(/\s+/g, '')}`}
                    onClick={() => soundEngine.playClick()}
                    className="block text-[15px] font-semibold text-[#111111] hover:underline"
                  >
                    {profileData.phone}
                  </a>
                  <a
                    href={profileData.resumeUrl}
                    download={profileData.resumeFileName}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEngine.playClick()}
                    className="os-touch-target inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#141414] bg-white hover:bg-[#141414] hover:text-white text-[11px] uppercase tracking-[0.12em] transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Download Resume PDF</span>
                  </a>
                </div>
              </div>

              <section className="space-y-3">
                <h3 className="text-xl font-normal text-[#111111]">Social Profiles</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans">
                  {profileData.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => soundEngine.playClick()}
                      className="os-touch-target border border-[#d4d4d4] p-4 flex items-center justify-between gap-3 hover:border-[#141414] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                          {social.label}
                        </div>
                        <div className="text-[13px] font-medium text-[#111111] truncate">
                          {social.handle}
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#555555] shrink-0" />
                    </a>
                  ))}
                </div>
              </section>
            </>
          )}
        </article>
      </div>
    </div>
  );
};
