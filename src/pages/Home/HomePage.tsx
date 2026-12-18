import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowRight, FileText, MapPin, Sparkles } from 'lucide-react';
import { profileData } from '../../data/profile';
import { projectsData } from '../../data/projects';
import { experienceData } from '../../data/experience';
import { educationData } from '../../data/education';
import { useDevice } from '../../context/DeviceContext';
import { HomeCanvas } from '../../scenes/HomeScene/HomeCanvas';
import { InteractivePortrait3D } from '../../scenes/HomeScene/InteractivePortrait3D';
import { MagneticButton } from '../../components/common/MagneticButton';
import { CrosshairDivider } from '../../components/common/CrosshairDivider';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.home-hero-line', {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.home-hero-fade', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.2,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });

      gsap.from('.home-scroll-card', {
        y: 28,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.home-selected-grid',
          start: 'top 98%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const primaryExp = experienceData[0];
  const primaryEdu = educationData[0];

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text overflow-x-clip">
      <SeoHead
        title="Sahaya Amir Vishwa — Software Engineer | AI SaaS, RAG & Full-Stack (Dubai, UAE)"
        description="Official portfolio of Sahaya Amir Vishwa, Software Engineer based in Rashidiya, Dubai, UAE (UAE Visit Visa, Available Immediately). Builds production SaaS products with React, FastAPI, PostgreSQL, Qdrant & OpenAI RAG pipelines, WhatsApp Business API, and AWS SES."
        breadcrumbs={[{ name: 'Home', path: '/' }]}
        schemaType="ProfilePage"
      />
      {/* Isolated Background Three.js Neural Space Field */}
      <HomeCanvas />

      <div className="relative z-10">
        {/* STAGE 01 — HERO */}
        <section
          aria-label="Hero Introduction"
          className="editorial-container min-h-[min(100svh,940px)] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-12"
        >
          {/* Top Technical Telemetry Bar */}
          <div className="home-hero-fade flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-4">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]">
              <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-accent">01 // PORTFOLIO INDEX</span>
              <span className="hidden sm:inline text-border">|</span>
              <span className="hidden sm:inline text-text-muted">{profileData.name}</span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-text-muted">
              <MapPin className="w-3.5 h-3.5 text-electric" />
              <span>{profileData.location}</span>
            </div>
          </div>

          {/* Center Monumental Typography + Interactive 3D Portrait Stage */}
          <div className="my-auto py-8 sm:py-10 editorial-grid items-center gap-y-10">
            {/* LEFT 7 COLUMNS — HEADLINE + BRIEFING + CTAS */}
            <div className="col-span-6 md:col-span-12 lg:col-span-7 space-y-6 sm:space-y-8">
              <div>
                <p className="home-hero-fade font-mono text-xs uppercase tracking-[0.22em] text-electric mb-4">
                  {profileData.headlineProfession}
                </p>

                <h1
                  className="font-heading font-semibold uppercase tracking-[-0.04em] leading-[0.9] text-chalk"
                  style={{ fontSize: 'clamp(2.55rem, 6vw, 6.75rem)' }}
                >
                  <span className="line-mask">
                    <span className="home-hero-line block">FULL-STACK</span>
                  </span>
                  <span className="line-mask">
                    <span className="home-hero-line block text-chalk/90">ENGINEERING</span>
                  </span>
                  <span className="line-mask">
                    <span className="home-hero-line block">
                      <span className="text-accent">&amp; AI</span> SYSTEMS.
                    </span>
                  </span>
                </h1>
              </div>

              {/* Compact Verified Engineering Briefing */}
              <div className="home-hero-fade max-w-2xl bg-secondary/75 backdrop-blur-md border border-border rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
                  <span className="text-accent">{primaryExp.role}</span>
                  <span className="text-text-muted">{primaryExp.period}</span>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-chalk/90">
                  {profileData.summary}
                </p>

                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-text-muted">
                    <span>{profileData.additionalInfo.visa}</span>
                    <span className="text-border">&bull;</span>
                    <span className="text-accent">{profileData.additionalInfo.availability}</span>
                  </div>
                </div>
              </div>

              <div className="home-hero-fade flex flex-wrap items-center gap-3">
                <MagneticButton to="/projects" variant="accent">
                  Explore Work
                </MagneticButton>
                <MagneticButton to="/about" variant="slate">
                  About Me
                </MagneticButton>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS — INTERACTIVE 3D GESTURE PORTRAIT */}
            <div className="col-span-6 md:col-span-12 lg:col-span-5">
              <InteractivePortrait3D />
            </div>
          </div>

          {/* Bottom Hero Strip */}
          <div className="home-hero-fade flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-border/80">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-text-muted">
              <span>React &bull; FastAPI &bull; PostgreSQL</span>
              <span className="hidden md:inline">&bull;</span>
              <span className="hidden md:inline">Qdrant RAG &bull; OpenAI APIs &bull; AWS SES</span>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={profileData.resumeUrl}
                download={profileData.resumeFileName}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-chalk hover:text-accent transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-accent" />
                Download CV
              </a>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-text-muted hidden sm:inline">
                Scroll &darr;
              </span>
            </div>
          </div>
        </section>

        <div className="editorial-container">
          <CrosshairDivider label="SELECTED SYSTEMS PREVIEW" rightLabel="02 DEPLOYED WORKS" />
        </div>

        {/* STAGE 02 — SELECTED WORK GATEWAY */}
        <section aria-label="Selected Systems" className="editorial-container py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
            <div>
              <span className="font-mono text-xs text-accent tracking-[0.22em] block mb-3">
                02 // SELECTED SYSTEMS
              </span>
              <h2
                className="font-heading font-semibold tracking-[-0.03em] leading-[0.95] text-chalk uppercase"
                style={{ fontSize: 'var(--text-display-section)' }}
              >
                FEATURED WORK
              </h2>
            </div>

            <Link
              to="/projects"
              className="group inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-chalk hover:text-accent transition-colors self-start md:self-end"
            >
              <span>Open Full Projects Showcase (02)</span>
              <span className="w-9 h-9 rounded-full border border-border group-hover:border-accent group-hover:bg-accent group-hover:text-background flex items-center justify-center transition-all duration-300">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>

          {/* Two Architectural Project Preview Cards */}
          <div className="home-selected-grid grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {projectsData.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="home-scroll-card group relative flex flex-col bg-secondary/90 tech-grid-fine border border-border hover:border-accent/60 rounded-2xl overflow-hidden transition-all duration-500"
              >
                {/* Visual Frame */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-background">
                  {project.image && (
                    <img
                      src={project.image}
                      alt={`${project.title} — ${project.subtitle}`}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent"
                  />

                  {/* Corner Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-background/85 border border-border backdrop-blur-md font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                      Project {project.index}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-background/85 border border-border group-hover:border-accent group-hover:bg-accent group-hover:text-background flex items-center justify-center transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                {/* Metadata Footer */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-electric">
                      {project.category}
                    </div>
                    <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-chalk group-hover:text-accent transition-colors tracking-tight">
                      {project.title}
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {project.overview}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border/80">
                    {project.technologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-background/90 border border-border font-mono text-[10px] text-chalk/80"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* STAGE 03 — ARCHITECTURAL STUDIO INDEX */}
        <section aria-label="Portfolio Chapters" className="editorial-container py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <Link
              to="/about"
              className="group p-6 sm:p-7 rounded-2xl bg-secondary/80 border border-border hover:border-accent/50 transition-all duration-300 flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-accent tracking-[0.2em]">02 // ABOUT</span>
                <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-accent transition-colors" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-medium text-chalk mb-2">
                  Engineering Mindset &amp; Education
                </h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {primaryEdu.degree} at {primaryEdu.institution} ({primaryEdu.year}
                  {primaryEdu.score ? ` • ${primaryEdu.score}` : ''}).
                </p>
              </div>
            </Link>

            <Link
              to="/experience"
              className="group p-6 sm:p-7 rounded-2xl bg-secondary/80 border border-border hover:border-electric/50 transition-all duration-300 flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-electric tracking-[0.2em]">
                  04 // EXPERIENCE
                </span>
                <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-electric transition-colors" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-medium text-chalk mb-2">
                  {primaryExp.company}
                </h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {primaryExp.role} &bull; {primaryExp.period} ({primaryExp.location}).
                </p>
              </div>
            </Link>

            <Link
              to="/skills"
              className="group p-6 sm:p-7 rounded-2xl bg-secondary/80 border border-border hover:border-accent/50 transition-all duration-300 flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-accent tracking-[0.2em]">
                  05 // EXPERTISE
                </span>
                <Sparkles className="w-4 h-4 text-text-muted group-hover:text-accent transition-colors" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-medium text-chalk mb-2">
                  Interactive Stack Graph
                </h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  Explore RAG, Qdrant, OpenAI APIs, WhatsApp Business API, AWS SES, FastAPI,
                  PostgreSQL, React, Claude Code &amp; Cursor.
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* STAGE 04 — GEO & RECRUITER QUICK FACTS SUMMARY */}
        <section aria-label="Engineering Overview Facts" className="editorial-container py-10 sm:py-14">
          <div className="rounded-2xl bg-secondary/75 border border-border p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
                03 // VERIFIED PROFILE BRIEFING
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-muted">
                Dubai, UAE &bull; {profileData.additionalInfo.availability}
              </span>
            </div>

            <dl className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <dt className="font-heading text-base font-medium text-chalk">
                  Who is Sahaya Amir Vishwa?
                </dt>
                <dd className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {profileData.role} based in Rashidiya, Dubai, UAE, holding a {primaryEdu.degree}{' '}
                  ({primaryEdu.year}).
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="font-heading text-base font-medium text-chalk">
                  What AI &amp; SaaS products did he deliver?
                </dt>
                <dd className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  Built production features for Sellofy.app including a RAG chatbot (Qdrant +
                  OpenAI APIs), WhatsApp Business API automation, AWS SES email marketing, and
                  FastAPI/PostgreSQL CRM modules.
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="font-heading text-base font-medium text-chalk">
                  Is he available immediately in UAE?
                </dt>
                <dd className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  Yes &mdash; holds a {profileData.additionalInfo.visa} ({profileData.additionalInfo.availability})
                  with six deployed SEO-ready client websites built at {primaryExp.company}.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="02"
          nextLabel="ABOUT"
          nextTitle="ENGINEERING CRAFT"
          nextTo="/about"
          nextSubtitle="Background, computer science foundation, and full-stack product philosophy."
        />
      </div>
    </div>
  );
};
