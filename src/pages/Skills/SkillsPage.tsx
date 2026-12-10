import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Cpu, Database, Code2, ServerCog, Layers, Sparkles } from 'lucide-react';
import { skillsData } from '../../data/skills';
import { useDevice } from '../../context/DeviceContext';
import { MagneticButton } from '../../components/common/MagneticButton';
import { CrosshairDivider } from '../../components/common/CrosshairDivider';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';
import { cn } from '../../utils/cn';

const ICONS = [Code2, Layers, Cpu, Database, ServerCog];

// Fixed architectural node coordinates on 900x420 interactive graph stage
const NODE_LAYOUT = [
  { x: 165, y: 115, tone: 'electric' as const },
  { x: 350, y: 80, tone: 'lime' as const },
  { x: 600, y: 130, tone: 'lime' as const },
  { x: 735, y: 285, tone: 'electric' as const },
  { x: 245, y: 315, tone: 'electric' as const },
];

const CORE_X = 450;
const CORE_Y = 215;

export const SkillsPage: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0); // Default highlight AI & Integrations
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.skills-headline-line', {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.skills-fade', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const activeGroup = skillsData[selectedIdx];

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text tech-grid-surface overflow-x-clip">
      <SeoHead
        title="Technical Expertise & Stack — Sahaya Amir Vishwa | RAG, FastAPI, React"
        description="Verified engineering capabilities of Sahaya Amir Vishwa across RAG, Qdrant, OpenAI APIs, WhatsApp Business API, AWS SES, Python, FastAPI, PostgreSQL, React, JavaScript, Tailwind CSS, Vite, Claude Code, and Cursor."
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Expertise', path: '/skills' },
        ]}
        schemaType="CollectionPage"
      />
      <div className="relative z-10 pt-28 sm:pt-36">
        {/* TOP HEADER */}
        <section className="editorial-container pb-12 sm:pb-16">
          <div className="skills-fade flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 mb-10 sm:mb-14">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
              <span className="text-accent">05</span>
              <span className="w-6 h-[1px] bg-border" />
              <span className="text-chalk">EXPERTISE // SYSTEMS GRAPH</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-text-muted">
              05 Core Engineering Domains
            </span>
          </div>

          <div className="editorial-grid items-end gap-y-8">
            <div className="col-span-6 md:col-span-12 lg:col-span-8">
              <h1
                className="font-heading font-semibold uppercase tracking-[-0.04em] leading-[0.9] text-chalk"
                style={{ fontSize: 'clamp(2.5rem, 6.8vw, 7.25rem)' }}
              >
                <span className="line-mask">
                  <span className="skills-headline-line block">TECHNICAL</span>
                </span>
                <span className="line-mask">
                  <span className="skills-headline-line block text-accent">ARCHITECTURE</span>
                </span>
              </h1>
            </div>

            <div className="skills-fade col-span-6 md:col-span-12 lg:col-span-4">
              <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                Select any engineering node below to inspect the interconnected technologies used
                across <span className="text-chalk">Sellofy.app</span>, backend APIs, and production
                client builds.
              </p>
            </div>
          </div>
        </section>

        <div className="editorial-container">
          <CrosshairDivider label="INTERACTIVE CAPABILITY NETWORK" rightLabel="CLICK NODE TO FOCUS" />
        </div>

        {/* INTERACTIVE NODE NETWORK + ACTIVE CLUSTER PANEL */}
        <section aria-label="Interactive Capability Graph" className="editorial-container py-8 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* LEFT 7 COLUMNS — INTERACTIVE SVG NODE NETWORK */}
            <div className="skills-fade lg:col-span-7 relative rounded-2xl bg-secondary/95 tech-grid-fine border border-border overflow-hidden p-4 sm:p-6 min-h-[360px] flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">
                <span>Architecture Topology // {activeGroup.index}</span>
                <span className="text-accent">Interactive Signal Map</span>
              </div>

              <div className="relative w-full aspect-[900/420] my-4">
                <svg
                  viewBox="0 0 900 420"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Interactive skill category network diagram"
                >
                  {/* Inter-category subtle mesh edges */}
                  {NODE_LAYOUT.map((node, i) => {
                    const next = NODE_LAYOUT[(i + 1) % NODE_LAYOUT.length];
                    return (
                      <line
                        key={`mesh-${i}`}
                        x1={node.x}
                        y1={node.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="#292B31"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Edges radiating from Central System Hub */}
                  {NODE_LAYOUT.map((node, idx) => {
                    const isActive = selectedIdx === idx;
                    const strokeColor =
                      isActive || node.tone === 'lime' ? '#B9F45A' : '#82A9F5';
                    return (
                      <g key={`hub-edge-${idx}`}>
                        <line
                          x1={CORE_X}
                          y1={CORE_Y}
                          x2={node.x}
                          y2={node.y}
                          stroke={strokeColor}
                          strokeOpacity={isActive ? 0.9 : 0.25}
                          strokeWidth={isActive ? 2.2 : 1.1}
                        />
                        {isActive && !prefersReducedMotion && (
                          <circle r="4" fill="#B9F45A">
                            <animateMotion
                              dur="2.2s"
                              repeatCount="indefinite"
                              path={`M ${CORE_X} ${CORE_Y} L ${node.x} ${node.y}`}
                            />
                          </circle>
                        )}
                      </g>
                    );
                  })}

                  {/* Central Engineering Core */}
                  <g transform={`translate(${CORE_X}, ${CORE_Y})`}>
                    <circle
                      r="52"
                      fill="#0D0E12"
                      stroke="#B9F45A"
                      strokeOpacity="0.4"
                      strokeWidth="1.2"
                    />
                    <circle
                      r="36"
                      fill="#111318"
                      stroke="#82A9F5"
                      strokeOpacity="0.4"
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      y="-3"
                      fill="#F1F1EF"
                      fontSize="11"
                      fontFamily="Space Grotesk, sans-serif"
                      fontWeight="600"
                    >
                      FULL-STACK
                    </text>
                    <text
                      textAnchor="middle"
                      y="13"
                      fill="#B9F45A"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      CORE HUB
                    </text>
                  </g>

                  {/* Category Nodes */}
                  {skillsData.map((group, idx) => {
                    const pos = NODE_LAYOUT[idx];
                    const isActive = selectedIdx === idx;
                    const accent = isActive
                      ? '#B9F45A'
                      : pos.tone === 'lime'
                        ? '#B9F45A'
                        : '#82A9F5';

                    return (
                      <g
                        key={group.index}
                        transform={`translate(${pos.x}, ${pos.y})`}
                        onClick={() => {
                          setSelectedIdx(idx);
                          setSelectedSkill(null);
                        }}
                        className="cursor-pointer group"
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${group.category}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedIdx(idx);
                            setSelectedSkill(null);
                          }
                        }}
                      >
                        <circle
                          r={isActive ? 42 : 34}
                          fill={isActive ? '#171b16' : '#0D0E12'}
                          stroke={accent}
                          strokeWidth={isActive ? 2 : 1.1}
                          strokeOpacity={isActive ? 1 : 0.45}
                        />
                        <text
                          textAnchor="middle"
                          y="-4"
                          fill={accent}
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                        >
                          {group.index}
                        </text>
                        <text
                          textAnchor="middle"
                          y="12"
                          fill="#F1F1EF"
                          fontSize="10"
                          fontFamily="Inter, sans-serif"
                        >
                          {group.category.split(/[ ,&]+/)[0]}
                        </text>
                        <text
                          textAnchor="middle"
                          y={isActive ? 60 : 52}
                          fill={isActive ? '#F1F1EF' : '#85858D'}
                          fontSize="11"
                          fontFamily="Space Grotesk, sans-serif"
                          fontWeight="500"
                        >
                          {group.category}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Quick Cluster Selector Pills */}
              <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
                {skillsData.map((group, idx) => (
                  <button
                    key={group.index}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setSelectedSkill(null);
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer',
                      selectedIdx === idx
                        ? 'bg-accent text-background border-accent font-medium'
                        : 'bg-background text-text-muted border-border hover:text-chalk hover:border-chalk/40'
                    )}
                  >
                    {group.index} &bull; {group.category}
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT 5 COLUMNS — ACTIVE CLUSTER INSPECTOR */}
            <div className="skills-fade lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-secondary/95 border border-accent/40 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-accent tracking-[0.22em]">
                    ACTIVE NODE // {activeGroup.index}
                  </span>
                  <Sparkles className="w-4 h-4 text-accent" />
                </div>

                <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-chalk tracking-tight">
                  {activeGroup.category}
                </h2>

                <p className="text-sm text-text-muted leading-relaxed">
                  {activeGroup.descriptor}
                </p>

                <div className="pt-4 border-t border-border space-y-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-electric">
                    Verified Technologies ({activeGroup.items.length})
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {activeGroup.items.map((item) => {
                      const activeItem = selectedSkill === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedSkill(activeItem ? null : item)}
                          className={cn(
                            'px-3.5 py-2 rounded-xl font-mono text-xs border transition-all duration-200 cursor-pointer',
                            activeItem
                              ? 'bg-accent text-background border-accent font-medium shadow-[0_0_20px_rgba(185,244,90,0.3)]'
                              : 'bg-background text-chalk border-border hover:border-electric hover:text-electric'
                          )}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-border space-y-4">
                <div className="font-mono text-[11px] text-text-muted leading-relaxed">
                  {selectedSkill ? (
                    <span>
                      Focused capability:{' '}
                      <strong className="text-accent font-medium">{selectedSkill}</strong> inside{' '}
                      <span className="text-chalk">{activeGroup.category}</span>.
                    </span>
                  ) : (
                    <span>
                      All capabilities listed directly reflect production software delivery without
                      artificial proficiency scores.
                    </span>
                  )}
                </div>

                <MagneticButton to="/projects" variant="chalk">
                  See Applied In Work
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>

        {/* FULL 5-GROUP STRUCTURAL MATRIX */}
        <section aria-label="Complete Technology Index" className="editorial-container py-8 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {skillsData.map((group, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              const isSelected = selectedIdx === idx;
              return (
                <div
                  key={group.index}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    'p-6 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-5',
                    isSelected
                      ? 'bg-secondary border-accent/60'
                      : 'bg-secondary/75 border-border hover:border-electric/50'
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-accent tracking-[0.2em]">
                        {group.index}
                      </span>
                      <Icon
                        className={cn(
                          'w-4 h-4',
                          isSelected ? 'text-accent' : 'text-electric'
                        )}
                      />
                    </div>
                    <h3 className="font-heading text-xl font-medium text-chalk">
                      {group.category}
                    </h3>
                    <p className="text-xs text-text-muted leading-relaxed">
                      {group.descriptor}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border/80">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-md bg-background border border-border font-mono text-[11px] text-chalk/85"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="06"
          nextLabel="CONTACT"
          nextTitle="LET'S CONNECT"
          nextTo="/contact"
          nextSubtitle="Available for immediate joining in Dubai, UAE. Reach out via email, phone, LinkedIn, or GitHub."
        />
      </div>
    </div>
  );
};
