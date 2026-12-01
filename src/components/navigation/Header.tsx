import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { profileData } from '../../data/profile';
import { cn } from '../../utils/cn';

const navLinks = [
  { index: '01', label: 'Home', to: '/' },
  { index: '02', label: 'About', to: '/about' },
  { index: '03', label: 'Projects', to: '/projects' },
  { index: '04', label: 'Experience', to: '/experience' },
  { index: '05', label: 'Expertise', to: '/skills' },
  { index: '06', label: 'Contact', to: '/contact' },
];

export const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  const isRouteActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header
      ref={menuContainerRef}
      className="fixed top-0 left-0 right-0 z-40 pointer-events-none"
      style={{
        paddingInline: 'var(--base-padding-x)',
        paddingBlock: 'var(--base-padding-y)',
      }}
    >
      {/* Subtle scrim when menu is open */}
      <div
        aria-hidden="true"
        className={cn(
          'fixed inset-0 bg-background/65 backdrop-blur-sm transition-opacity duration-300 -z-10',
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setMenuOpen(false)}
      />

      <div className="flex items-center justify-between w-full">
        {/* Top-Left Brand Mark */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="pointer-events-auto group flex items-center gap-3 mix-blend-difference text-text"
          aria-label="Sahaya Amir Vishwa Home"
        >
          <span className="font-heading font-bold text-lg sm:text-xl tracking-tight leading-none">
            {profileData.monogram}
          </span>
          <span className="hidden sm:inline-block w-4 h-[1px] bg-current opacity-40" />
          <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.18em] opacity-80 group-hover:opacity-100 transition-opacity">
            {profileData.shortName}
          </span>
        </Link>

        {/* Top-Right Studio Controls: Let's talk + Menu/Close */}
        <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
          {/* Primary Talk / Contact Pill */}
          <Link
            to="/contact"
            onClick={() => setMenuOpen(false)}
            className="hidden sm:inline-flex items-center gap-2.5 h-11 px-5 rounded-full bg-secondary/90 hover:bg-accent text-text hover:text-background border border-border hover:border-accent backdrop-blur-md transition-all duration-300 ease-editorial group"
          >
            <span className="font-heading text-xs uppercase tracking-[0.08em] font-medium">
              Let&apos;s talk
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent group-hover:bg-background transition-colors" />
          </Link>

          {/* Menu Toggle Pill with Rotating Dual Dots */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="studio-drawer-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={cn(
              'inline-flex items-center gap-3 h-11 px-5 rounded-full font-heading text-xs uppercase tracking-[0.08em] font-medium transition-all duration-300 ease-editorial cursor-pointer shadow-lg',
              menuOpen
                ? 'bg-chalk text-background'
                : 'bg-chalk text-background hover:bg-accent'
            )}
          >
            <span className="relative h-4 overflow-hidden flex flex-col justify-center">
              <span
                className={cn(
                  'block transition-transform duration-300 ease-editorial',
                  menuOpen ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                )}
              >
                Menu
              </span>
              <span
                className={cn(
                  'absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-editorial',
                  menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                )}
              >
                Close
              </span>
            </span>

            {/* Dual rotating dots */}
            <span
              aria-hidden="true"
              className={cn(
                'relative w-3.5 h-3.5 flex items-center justify-between transition-transform duration-300 ease-editorial',
                menuOpen ? 'rotate-90' : 'rotate-0'
              )}
            >
              <span className="w-1 h-1 rounded-full bg-current" />
              <span className="w-1 h-1 rounded-full bg-current" />
            </span>
          </button>
        </div>
      </div>

      {/* Floating Stacked Menu Panel */}
      <nav
        id="studio-drawer-menu"
        aria-label="Primary Navigation"
        className={cn(
          'absolute right-4 sm:right-[var(--base-padding-x)] top-[calc(var(--base-padding-y)+3.4rem)] w-[calc(100vw-2rem)] max-w-[22rem] flex flex-col gap-2.5 transition-all duration-400 ease-editorial origin-top-right',
          menuOpen
            ? 'opacity-100 translate-y-0 rotate-0 pointer-events-auto'
            : 'opacity-0 translate-y-6 rotate-1 pointer-events-none'
        )}
      >
        {/* Stacked Chalk Links Card */}
        <div className="bg-chalk text-background rounded-2xl p-2 shadow-2xl border border-black/10">
          {navLinks.map((item) => {
            const active = isRouteActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'group relative flex items-center justify-between px-4 py-3 rounded-xl overflow-hidden transition-colors duration-200',
                  active ? 'bg-background/10' : 'hover:bg-background/5'
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-background/50">
                    {item.index}
                  </span>
                  <div className="relative h-6 overflow-hidden">
                    <span className="block font-heading text-lg uppercase tracking-tight transition-transform duration-300 ease-editorial group-hover:-translate-y-full">
                      {item.label}
                    </span>
                    <span className="block font-heading text-lg uppercase tracking-tight transition-transform duration-300 ease-editorial group-hover:-translate-y-full text-background">
                      {item.label}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {active ? (
                    <span className="w-2 h-2 rounded-full bg-background ring-4 ring-accent" />
                  ) : (
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 transition-all duration-300 ease-editorial group-hover:opacity-100 group-hover:translate-x-0" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Contrast Resume Download Card */}
        <a
          href={profileData.resumeUrl}
          download={profileData.resumeFileName}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setMenuOpen(false)}
          className="group flex items-center justify-between px-5 py-4 rounded-2xl bg-secondary text-text border border-border hover:border-accent/60 shadow-2xl transition-colors duration-300"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-4 h-4 text-accent" />
            <div>
              <div className="font-heading text-sm uppercase tracking-wider font-medium">
                Download Resume
              </div>
              <div className="font-mono text-[10px] text-text-muted">
                PDF // Verified CV
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </nav>
    </header>
  );
};
