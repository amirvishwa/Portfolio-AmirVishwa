import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { profileData } from '../../data/profile';
import { useDevice } from '../../context/DeviceContext';
import { ConvergingCoreCanvas } from '../../scenes/ContactScene/ConvergingCoreCanvas';
import { CrosshairDivider } from '../../components/common/CrosshairDivider';
import { ScrollNextFooter } from '../../components/navigation/ScrollNextFooter';
import { SeoHead } from '../../components/seo/SeoHead';
import { cn } from '../../utils/cn';

export const ContactPage: React.FC = () => {
  const { prefersReducedMotion } = useDevice();
  const rootRef = useRef<HTMLDivElement>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [beaconEnergized, setBeaconEnergized] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.contact-headline-line', {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.contact-fade', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profileData.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${profileData.email}`;
    }
  };

  return (
    <div ref={rootRef} className="relative min-h-screen bg-background text-text tech-grid-surface overflow-x-clip">
      <SeoHead
        title="Contact — Sahaya Amir Vishwa | Software Engineer in Dubai, UAE"
        description="Contact Sahaya Amir Vishwa (amirvishwa@gmail.com, +971 50 737 0584, LinkedIn, GitHub) or download his verified CV PDF. Based in Rashidiya, Dubai, UAE with UAE Visit Visa — Available to Join Immediately."
        image="/assets/contact/beacon_visual.jpg"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]}
        schemaType="ContactPage"
      />
      <div className="relative z-10 pt-28 sm:pt-36">
        {/* TOP HEADER */}
        <section className="editorial-container pb-12 sm:pb-16">
          <div className="contact-fade flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5 mb-10 sm:mb-14">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
              <span className="text-accent">06</span>
              <span className="w-6 h-[1px] bg-border" />
              <span className="text-chalk">CONTACT // DIRECT BEACON</span>
            </div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              {profileData.additionalInfo.availability}
            </span>
          </div>

          <h1
            className="font-heading font-semibold uppercase tracking-[-0.04em] leading-[0.9] text-chalk max-w-5xl"
            style={{ fontSize: 'clamp(2.65rem, 7.2vw, 7.75rem)' }}
          >
            <span className="line-mask">
              <span className="contact-headline-line block">LET&apos;S BUILD</span>
            </span>
            <span className="line-mask">
              <span className="contact-headline-line block">
                SOMETHING <span className="text-accent">GREAT.</span>
              </span>
            </span>
          </h1>
        </section>

        <div className="editorial-container">
          <CrosshairDivider label="DIRECT COMMUNICATION CHANNELS" rightLabel={profileData.location.toUpperCase()} />
        </div>

        {/* MAIN SPLIT CONTACT STAGE */}
        <section aria-label="Contact Channels" className="editorial-container py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* LEFT 7 COLUMNS — INTERACTIVE COMMUNICATION CONSOLE */}
            <div className="contact-fade lg:col-span-7 flex flex-col justify-between gap-6">
              {/* Primary Email Beacon Card */}
              <div
                onMouseEnter={() => setBeaconEnergized(true)}
                onMouseLeave={() => setBeaconEnergized(false)}
                className="p-6 sm:p-9 rounded-2xl bg-secondary/95 border border-border hover:border-accent/60 transition-colors space-y-6"
              >
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
                  <span className="text-accent flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5" />
                    Direct Email
                  </span>
                  <span className="text-text-muted">Instant Response</span>
                </div>

                <a
                  href={`mailto:${profileData.email}`}
                  className="block font-heading text-2xl sm:text-4xl lg:text-5xl font-semibold text-chalk hover:text-accent transition-colors tracking-tight break-all"
                >
                  {profileData.email}
                </a>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={cn(
                      'inline-flex items-center gap-2.5 px-5 py-3 rounded-full font-heading text-xs uppercase tracking-[0.08em] font-medium transition-all duration-300 cursor-pointer',
                      copiedEmail
                        ? 'bg-accent text-background'
                        : 'bg-chalk text-background hover:bg-accent'
                    )}
                  >
                    {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedEmail ? 'Email Copied' : 'Copy Email Address'}</span>
                  </button>

                  <a
                    href={`mailto:${profileData.email}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-border hover:border-accent text-xs font-mono uppercase tracking-[0.16em] text-chalk hover:text-accent transition-colors"
                  >
                    <span>Open Mail Client</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Phone, Socials & Resume Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <a
                  href={`tel:${profileData.phone.replace(/\s+/g, '')}`}
                  onMouseEnter={() => setBeaconEnergized(true)}
                  onMouseLeave={() => setBeaconEnergized(false)}
                  className="group p-6 rounded-2xl bg-secondary/90 border border-border hover:border-electric/60 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-electric">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      Phone / UAE
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div className="font-heading text-xl sm:text-2xl font-medium text-chalk group-hover:text-electric transition-colors">
                    {profileData.phone}
                  </div>
                </a>

                <a
                  href={profileData.resumeUrl}
                  download={profileData.resumeFileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setBeaconEnergized(true)}
                  onMouseLeave={() => setBeaconEnergized(false)}
                  className="group p-6 rounded-2xl bg-secondary/90 border border-border hover:border-accent/60 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      Curriculum Vitae
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div className="font-heading text-xl sm:text-2xl font-medium text-chalk group-hover:text-accent transition-colors">
                    Download Resume PDF
                  </div>
                </a>
              </div>

              {/* Social Profiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {profileData.socials
                  .filter((social) => social.label !== 'Email')
                  .map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group p-5 sm:p-6 rounded-2xl bg-secondary/80 border border-border hover:border-chalk/50 transition-colors flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted mb-1">
                          {social.label}
                        </div>
                        <div className="text-sm font-medium text-chalk group-hover:text-accent transition-colors truncate">
                          {social.handle}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-accent shrink-0" />
                    </a>
                  ))}
              </div>
            </div>

            {/* RIGHT 5 COLUMNS — INTERACTIVE 3D CONVERGING BEACON + DUBAI STATUS */}
            <div className="contact-fade lg:col-span-5 flex flex-col gap-6">
              <div className="flex-1 min-h-[340px]">
                <ConvergingCoreCanvas energized={beaconEnergized} />
              </div>

              <div className="p-6 rounded-2xl bg-secondary/95 border border-border space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3 font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-text-muted flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-electric" />
                    Location &amp; Status
                  </span>
                  <span className="text-accent flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Dubai Ready
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-mono text-[10px] text-text-muted uppercase tracking-[0.16em]">
                      Base
                    </div>
                    <div className="text-chalk font-medium mt-0.5">{profileData.location}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-text-muted uppercase tracking-[0.16em]">
                      Visa
                    </div>
                    <div className="text-chalk font-medium mt-0.5">
                      {profileData.additionalInfo.visa}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-text-muted uppercase tracking-[0.16em]">
                      Languages
                    </div>
                    <div className="text-chalk font-medium mt-0.5">
                      {profileData.additionalInfo.languages}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-text-muted uppercase tracking-[0.16em]">
                      Joining
                    </div>
                    <div className="text-accent font-medium mt-0.5">
                      {profileData.additionalInfo.availability}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <ScrollNextFooter
          nextIndex="01"
          nextLabel="HOME"
          nextTitle="RETURN TO INDEX"
          nextTo="/"
          nextSubtitle="Revisit the 3D spatial hero field and studio overview."
        />
      </div>
    </div>
  );
};
