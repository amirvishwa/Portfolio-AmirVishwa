import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import gsap from 'gsap';
import { profileData } from '../../data/profile';
import { useSmoothScroll } from '../../context/SmoothScroll';
import { useDevice } from '../../context/DeviceContext';
import { MagneticButton } from '../common/MagneticButton';

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const { prefersReducedMotion } = useDevice();
  const closingRef = useRef<HTMLDivElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !closingRef.current || !underlineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(underlineRef.current, {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 1.0,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: closingRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, closingRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profileData.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section id="contact" className="relative border-t border-border">
      {/* Upper Monumental Invitation Band */}
      <div
        ref={closingRef}
        className="editorial-container py-24 sm:py-36 relative flex flex-col items-center text-center"
      >
        {/* Framing Crosshair Grid */}
        <div
          aria-hidden="true"
          className="w-full max-w-5xl flex items-center justify-between text-text-muted/50 mb-12 sm:mb-16"
        >
          <span className="cross-mark" />
          <span className="cross-mark hidden sm:block" />
          <span className="cross-mark" />
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent mb-6">
          07 // AVAILABLE IN DUBAI, UAE — {profileData.additionalInfo.availability.toUpperCase()}
        </p>

        <div className="relative inline-block">
          <a
            href={`mailto:${profileData.email}`}
            className="group block"
          >
            <h2
              className="font-heading font-medium uppercase tracking-[-0.04em] leading-[0.88] text-text group-hover:text-accent transition-colors duration-300"
              style={{ fontSize: 'var(--text-display-closing)' }}
            >
              LET&apos;S BUILD
              <span className="block">SOMETHING GREAT.</span>
            </h2>
          </a>
          <span
            ref={underlineRef}
            aria-hidden="true"
            className="block w-full h-[3px] sm:h-[5px] bg-accent mt-4 sm:mt-6"
          />
        </div>

        <p className="font-sans text-sm sm:text-lg text-text-muted max-w-xl mt-8 leading-relaxed">
          Open to Software Engineer and Full-Stack Web Developer roles across the UAE and remote
          collaborations.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <MagneticButton
            variant="accent"
            href={`mailto:${profileData.email}`}
            ariaLabel={`Email ${profileData.email}`}
          >
            Start a Conversation
          </MagneticButton>
          <MagneticButton
            variant="chalk"
            href={profileData.resumeUrl}
            download={profileData.resumeFileName}
            target="_blank"
            ariaLabel="Download Resume PDF"
          >
            Download Resume
          </MagneticButton>
        </div>

        <div
          aria-hidden="true"
          className="w-full max-w-5xl flex items-center justify-between text-text-muted/50 mt-14 sm:mt-20"
        >
          <span className="cross-mark" />
          <span className="cross-mark hidden sm:block" />
          <span className="cross-mark" />
        </div>
      </div>

      {/* High-Contrast Contrasting Chalk Footer inspired by Lusion #footer-section */}
      <footer className="bg-chalk text-background pt-16 sm:pt-24 pb-10">
        <div className="editorial-container space-y-16 sm:space-y-24">
          <div className="editorial-grid gap-y-12 items-start">
            {/* Location & Status */}
            <div className="col-span-6 lg:col-span-3 space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/50">
                Base Location
              </div>
              <div className="font-heading text-xl sm:text-2xl leading-snug">
                {profileData.location}
              </div>
              <div className="font-mono text-xs text-background/70">
                {profileData.additionalInfo.visa} • {profileData.additionalInfo.availability}
              </div>
            </div>

            {/* Social Links with Arrow Roll */}
            <div className="col-span-6 lg:col-span-3 space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/50">
                Profiles
              </div>
              <div className="space-y-2">
                {profileData.socials
                  .filter((s) => s.label !== 'Email')
                  .map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-2 font-heading text-xl sm:text-2xl w-fit"
                    >
                      <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      <span className="border-b border-transparent group-hover:border-background transition-colors">
                        {social.label}
                      </span>
                    </a>
                  ))}
              </div>
            </div>

            {/* Direct Contact: Email & Phone */}
            <div className="col-span-6 lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/50">
                  Direct Email
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${profileData.email}`}
                    className="font-heading text-2xl sm:text-3xl lg:text-4xl tracking-tight border-b-2 border-background/20 hover:border-background transition-colors"
                  >
                    {profileData.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/10 hover:bg-background text-background hover:text-chalk font-mono text-xs transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/50">
                  Phone / WhatsApp
                </div>
                <a
                  href={`tel:${profileData.phone.replace(/\s+/g, '')}`}
                  className="font-heading text-xl sm:text-2xl inline-block border-b border-background/20 hover:border-background transition-colors"
                >
                  {profileData.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Scroll-to-Top Circle */}
          <div className="pt-8 border-t border-black/15 flex flex-wrap items-center justify-between gap-4">
            <div className="font-mono text-xs text-background/70">
              © {new Date().getFullYear()} {profileData.name}
            </div>

            <div className="font-mono text-xs text-background/70 hidden sm:block">
              React.js • Vite • Three.js • GSAP
            </div>

            <button
              type="button"
              onClick={() => scrollTo('#hero', { offset: 0 })}
              aria-label="Scroll back to top"
              className="group w-12 h-12 rounded-full bg-background text-chalk flex items-center justify-center relative overflow-hidden cursor-pointer hover:scale-105 transition-transform"
            >
              <ArrowUp className="w-4 h-4 transition-transform duration-300 ease-editorial group-hover:-translate-y-8" />
              <ArrowUp
                aria-hidden="true"
                className="w-4 h-4 absolute translate-y-8 transition-transform duration-300 ease-editorial group-hover:translate-y-0 text-accent"
              />
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
};
