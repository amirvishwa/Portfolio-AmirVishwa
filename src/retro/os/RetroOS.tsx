import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Monitor, ExternalLink, Play, Square, Lightbulb } from 'lucide-react';
import { MUSIC_PROJECT } from '../../data/music';
import { soundEngine } from '../soundEngine';
import { PortfolioApp, PortfolioRoute } from './PortfolioApp';
import { YouTubeProjectPlayer } from './YouTubeProjectPlayer';

export type WindowId = 'portfolio' | 'music';

interface WindowState {
  id: WindowId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  z: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RetroOSProps {
  mode?: 'crt' | 'fullscreen' | 'mobile';
  portfolioRoute: PortfolioRoute;
  onPortfolioNavigate: (route: PortfolioRoute) => void;
  onExitToDesk?: () => void;
  initialViewMode?: 'desktop' | 'portfolio';
  lampOn?: boolean;
  onToggleLamp?: () => void;
}

const PixelIconPortfolio: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-8 h-8 mx-auto" shapeRendering="crispEdges">
    <rect x="4" y="4" width="24" height="18" fill="#c0c0c0" stroke="#000" strokeWidth="1.5" />
    <rect x="7" y="7" width="18" height="12" fill="#000080" />
    <rect x="9" y="9" width="14" height="8" fill="#ffffff" />
    <rect x="11" y="11" width="10" height="1.5" fill="#111111" />
    <rect x="11" y="14" width="7" height="1.5" fill="#666666" />
    <rect x="12" y="22" width="8" height="3" fill="#808080" />
    <rect x="8" y="25" width="16" height="3" fill="#c0c0c0" stroke="#000" strokeWidth="1.2" />
  </svg>
);

const PixelIconProjects: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-8 h-8 mx-auto" shapeRendering="crispEdges">
    <path d="M3 8 H12 L15 11 H29 V26 H3 Z" fill="#f7d560" stroke="#000" strokeWidth="1.5" />
    <rect x="5" y="13" width="22" height="11" fill="#ffe680" />
    <rect x="8" y="16" width="10" height="2" fill="#000080" />
    <rect x="8" y="20" width="14" height="2" fill="#808080" />
  </svg>
);

const PixelIconMusic: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-8 h-8 mx-auto" shapeRendering="crispEdges">
    <circle cx="16" cy="16" r="11" fill="#d8e4ef" stroke="#000" strokeWidth="1.5" />
    <circle cx="16" cy="16" r="4" fill="#008080" stroke="#000" strokeWidth="1" />
    <circle cx="16" cy="16" r="1.5" fill="#ffffff" />
    <path d="M21 5 V18" stroke="#000080" strokeWidth="2.5" />
    <rect x="17" y="16" width="5" height="4" fill="#000080" />
  </svg>
);

export const RetroOS: React.FC<RetroOSProps> = ({
  mode = 'crt',
  portfolioRoute,
  onPortfolioNavigate,
  onExitToDesk,
  lampOn = true,
  onToggleLamp,
}) => {
  const desktopRef = useRef<HTMLDivElement>(null);
  const isCompact = mode === 'mobile';
  const [startOpen, setStartOpen] = useState(false);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [musicPlaying, setMusicPlaying] = useState(() => soundEngine.isMusicPlaying());
  const [activeTrack, setActiveTrack] = useState(0);
  const [clockText, setClockText] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string | null>('portfolio');
  const zCounterRef = useRef(12);

  const [windows, setWindows] = useState<Record<WindowId, WindowState>>(() => ({
    portfolio: {
      id: 'portfolio',
      title: 'Sahaya Amir Vishwa — Portfolio',
      isOpen: true,
      isMinimized: false,
      isMaximized: isCompact,
      z: 11,
      x: 108,
      y: 16,
      w: 816,
      h: 748,
    },
    music: {
      id: 'music',
      title: 'Kadhal Solgiren — Sahaya Amir Vishwa',
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      z: 10,
      x: 130,
      y: 36,
      w: 560,
      h: 560,
    },
  }));

  // Live clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return soundEngine.subscribe((nextMuted) => {
      setMuted(nextMuted);
      if (nextMuted) setMusicPlaying(false);
    });
  }, []);

  const focusWindow = (id: WindowId) => {
    zCounterRef.current += 1;
    const next = zCounterRef.current;
    setWindows((curr) => ({
      ...curr,
      [id]: { ...curr[id], isOpen: true, isMinimized: false, z: next },
    }));
  };

  const openWindow = (id: WindowId, forcePortfolioRoute?: PortfolioRoute) => {
    soundEngine.playClick();
    setStartOpen(false);
    setSelectedIcon(id === 'portfolio' && forcePortfolioRoute?.view === 'projects' ? 'projects' : id);
    if (forcePortfolioRoute) {
      onPortfolioNavigate(forcePortfolioRoute);
    }
    focusWindow(id);
  };

  const toggleMinimize = (id: WindowId) => {
    soundEngine.playClick();
    setWindows((curr) => ({
      ...curr,
      [id]: { ...curr[id], isMinimized: !curr[id].isMinimized },
    }));
  };

  const toggleMaximize = (id: WindowId) => {
    soundEngine.playClick();
    setWindows((curr) => ({
      ...curr,
      [id]: { ...curr[id], isMaximized: !curr[id].isMaximized },
    }));
    focusWindow(id);
  };

  const closeWindow = (id: WindowId) => {
    soundEngine.playClick();
    if (id === 'music') {
      soundEngine.stopMusic();
      setMusicPlaying(false);
    }
    setWindows((curr) => ({
      ...curr,
      [id]: { ...curr[id], isOpen: false, isMinimized: false },
    }));
  };

  // Drag handler with automatic CSS3D scale normalization
  const handleTitleMouseDown = (id: WindowId, e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const win = windows[id];
    if (win.isMaximized || isCompact) return;
    e.stopPropagation();
    focusWindow(id);

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = win.x;
    const origY = win.y;

    const desktopEl = desktopRef.current;
    const rect = desktopEl?.getBoundingClientRect();
    const scaleX = desktopEl && rect && desktopEl.offsetWidth > 0 ? rect.width / desktopEl.offsetWidth : 1;
    const scaleY = desktopEl && rect && desktopEl.offsetHeight > 0 ? rect.height / desktopEl.offsetHeight : 1;
    const maxW = desktopEl ? desktopEl.offsetWidth : 928;
    const maxH = (desktopEl ? desktopEl.offsetHeight : 802) - 40;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scaleX;
      const dy = (ev.clientY - startY) / scaleY;
      setWindows((curr) => {
        const wState = curr[id];
        const clampedX = Math.max(0, Math.min(maxW - 180, origX + dx));
        const clampedY = Math.max(0, Math.min(maxH - 42, origY + dy));
        return {
          ...curr,
          [id]: { ...wState, x: clampedX, y: clampedY },
        };
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const activeWindowId = (Object.values(windows) as WindowState[])
    .filter((w) => w.isOpen && !w.isMinimized)
    .sort((a, b) => b.z - a.z)[0]?.id;

  const togglePlayMusic = () => {
    soundEngine.playClick();
    if (musicPlaying) {
      soundEngine.stopMusic();
      setMusicPlaying(false);
    } else {
      if (muted) {
        soundEngine.setMuted(false);
      }
      soundEngine.startMusic(activeTrack);
      setMusicPlaying(true);
    }
  };

  const renderWindowFrame = (
    win: WindowState,
    children: React.ReactNode
  ) => {
    if (!win.isOpen || win.isMinimized) return null;
    const isFocused = activeWindowId === win.id;
    const maximized = win.isMaximized || isCompact;

    const style: React.CSSProperties = maximized
      ? {
          left: isCompact ? 0 : 4,
          top: isCompact ? 0 : 4,
          right: isCompact ? 0 : 4,
          bottom: isCompact ? 48 : 38,
          zIndex: win.z,
        }
      : {
          left: win.x,
          top: win.y,
          width: win.w,
          height: win.h,
          zIndex: win.z,
        };

    return (
      <section
        key={win.id}
        aria-label={win.title}
        onPointerDown={() => focusWindow(win.id)}
        className="win95-outset absolute flex flex-col p-[3px] shadow-2xl select-none"
        style={style}
      >
        {/* Title Bar */}
        <div
          onPointerDown={(e) => handleTitleMouseDown(win.id, e)}
          className={`flex items-center justify-between gap-2 px-2 py-1 select-none ${
            isFocused ? 'win95-titlebar-active' : 'win95-titlebar-inactive'
          } ${maximized ? '' : 'cursor-move'}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-block w-3 h-3 bg-[#c0c0c0] border border-white/80 shrink-0" />
            <span className="font-os text-[13px] sm:text-[14px] font-bold tracking-wide truncate">
              {win.title}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label={`Minimise ${win.title}`}
              onClick={() => toggleMinimize(win.id)}
              className="os-touch-target win95-outset w-8 h-7 sm:w-5 sm:h-5 flex items-center justify-center font-os text-[13px] font-bold leading-none cursor-pointer"
            >
              _
            </button>
            {!isCompact && (
              <button
                type="button"
                aria-label={win.isMaximized ? `Restore ${win.title}` : `Maximise ${win.title}`}
                onClick={() => toggleMaximize(win.id)}
                className="win95-outset w-5 h-5 flex items-center justify-center font-os text-[12px] font-bold leading-none cursor-pointer"
              >
                {win.isMaximized ? '❐' : '□'}
              </button>
            )}
            <button
              type="button"
              aria-label={`Close ${win.title}`}
              onClick={() => closeWindow(win.id)}
              className="os-touch-target win95-outset w-8 h-7 sm:w-5 sm:h-5 flex items-center justify-center font-os text-[13px] font-bold leading-none cursor-pointer"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Window Menu Strip (for Portfolio) */}
        {win.id === 'portfolio' && (
          <div className="flex items-center justify-between px-2 py-0.5 bg-[#c0c0c0] border-b border-[#808080] font-os text-[12px] text-[#111111]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPortfolioNavigate({ view: 'home' });
                }}
                className="hover:underline cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPortfolioNavigate({ view: 'about' });
                }}
                className="hover:underline cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPortfolioNavigate({ view: 'experience' });
                }}
                className="hover:underline cursor-pointer"
              >
                Experience
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPortfolioNavigate({ view: 'projects' });
                }}
                className="hover:underline cursor-pointer"
              >
                Projects
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPortfolioNavigate({ view: 'contact' });
                }}
                className="hover:underline cursor-pointer"
              >
                Contact
              </button>
            </div>
            <span className="hidden sm:inline text-[11px] text-[#404040]">
              C:\AMIR\PORTFOLIO.HTM
            </span>
          </div>
        )}

        {/* Inner Content Area */}
        <div className="win95-inset flex-1 min-h-0 overflow-hidden select-text">
          {children}
        </div>
      </section>
    );
  };

  return (
    <div
      ref={desktopRef}
      onClick={() => {
        if (startOpen) setStartOpen(false);
      }}
      className="relative overflow-hidden select-none bg-[#008080] w-full h-full"
    >
      {/* Left Pixel Desktop Icon Column */}
      <nav
        aria-label="Desktop icons"
        className="absolute top-4 left-3 z-[2] flex flex-col gap-4 w-20"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openWindow('portfolio', { view: 'home' });
          }}
          className={`os-touch-target group flex flex-col items-center gap-1 p-1.5 cursor-pointer text-center ${
            selectedIcon === 'portfolio' ? 'bg-[#000080]/55 outline-1 outline-dotted outline-white' : ''
          }`}
        >
          <PixelIconPortfolio />
          <span className="font-os text-[12px] leading-tight text-white drop-shadow-[1px_1px_0_#000]">
            Portfolio
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openWindow('portfolio', { view: 'projects' });
          }}
          className={`os-touch-target group flex flex-col items-center gap-1 p-1.5 cursor-pointer text-center ${
            selectedIcon === 'projects' ? 'bg-[#000080]/55 outline-1 outline-dotted outline-white' : ''
          }`}
        >
          <PixelIconProjects />
          <span className="font-os text-[12px] leading-tight text-white drop-shadow-[1px_1px_0_#000]">
            Projects
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openWindow('music');
          }}
          className={`os-touch-target group flex flex-col items-center gap-1 p-1.5 cursor-pointer text-center ${
            selectedIcon === 'music' ? 'bg-[#000080]/55 outline-1 outline-dotted outline-white' : ''
          }`}
        >
          <PixelIconMusic />
          <span className="font-os text-[12px] leading-tight text-white drop-shadow-[1px_1px_0_#000]">
            Music
          </span>
        </button>
      </nav>

      {/* Open Windows */}
      {renderWindowFrame(
        windows.portfolio,
        <PortfolioApp
          route={portfolioRoute}
          onNavigate={onPortfolioNavigate}
          compactMobile={isCompact}
        />
      )}

      {renderWindowFrame(
        windows.music,
        <div className="w-full h-full bg-[#c0c0c0] p-4 overflow-y-auto win95-scroll flex flex-col gap-3.5 font-os text-[#111111]">
          {/* Featured Music Project */}
          <div className="bg-white border border-[#808080] p-3.5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e5e5e5] pb-2">
              <div>
                <div className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                  {MUSIC_PROJECT.category}
                </div>
                <h2 className="font-editorial text-xl text-[#111111] leading-snug">
                  {MUSIC_PROJECT.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openWindow('portfolio', { view: 'project', id: MUSIC_PROJECT.id })}
                className="os-touch-target font-sans text-[11px] text-[#000080] underline cursor-pointer shrink-0"
              >
                Open in Portfolio &rarr;
              </button>
            </div>

            <YouTubeProjectPlayer
              onBeforePlay={() => {
                soundEngine.stopMusic();
                setMusicPlaying(false);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 font-sans text-xs">
              <div className="text-[#222222]">
                <strong className="text-[#111111]">
                  &ldquo;{MUSIC_PROJECT.creditRole}&rdquo;
                </strong>{' '}
                by {MUSIC_PROJECT.creditBy}
              </div>
              <a
                href={MUSIC_PROJECT.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-1 text-[#000080] font-medium hover:underline shrink-0"
              >
                <span>Open on YouTube</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Synth & Desk Ambient Audio Bar */}
          <div className="bg-[#001818] text-[#45f0df] p-3 border-2 border-inset border-[#808080] space-y-2 font-bios text-xs">
            <div className="flex items-center justify-between gap-2">
              <span>SYNTH.EXE // AMBIENT DESK AUDIO</span>
              <span>{musicPlaying ? 'SYNTH PLAYING' : muted ? 'MUTED' : 'AMBIENT READY'}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {['01. Late Night Desk', '02. 1999 Modem'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveTrack(idx);
                      if (musicPlaying) soundEngine.startMusic(idx);
                    }}
                    className={`os-touch-target px-2 py-1 text-[11px] font-os text-[#111111] cursor-pointer ${
                      activeTrack === idx ? 'win95-outset win95-pressed font-bold' : 'win95-outset'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 font-os text-[#111111]">
                <button
                  type="button"
                  onClick={togglePlayMusic}
                  className="os-touch-target win95-outset px-3 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {musicPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{musicPlaying ? 'Stop' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    soundEngine.toggleMute();
                  }}
                  className="os-touch-target win95-outset px-2.5 py-1 text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  <span>{muted ? 'Unmute' : 'Mute'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Classic Start Menu Popup */}
      {startOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="win95-outset absolute left-1 w-60 z-[900] flex"
          style={{ bottom: isCompact ? 50 : 36 }}
        >
          <div className="w-7 bg-[#000080] text-[#c0c0c0] flex items-end justify-center pb-2">
            <span className="font-os text-xs font-bold tracking-widest -rotate-90 origin-center whitespace-nowrap">
              SAV-OS 95
            </span>
          </div>
          <div className="flex-1 p-1 space-y-0.5 font-os text-[13px]">
            <button
              type="button"
              onClick={() => openWindow('portfolio', { view: 'home' })}
              className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
            >
              Portfolio Home
            </button>
            <button
              type="button"
              onClick={() => openWindow('portfolio', { view: 'about' })}
              className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
            >
              About &amp; Skills
            </button>
            <button
              type="button"
              onClick={() => openWindow('portfolio', { view: 'experience' })}
              className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => openWindow('portfolio', { view: 'projects' })}
              className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => openWindow('portfolio', { view: 'contact' })}
              className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
            >
              Contact
            </button>
            <hr className="border-t border-[#808080] border-b border-white my-1" />
            <button
              type="button"
              onClick={() => openWindow('music')}
              className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
            >
              Music Project &amp; Audio
            </button>
            {onToggleLamp && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStartOpen(false);
                  onToggleLamp();
                }}
                className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
              >
                Desk Lamp: {lampOn ? 'Turn Off' : 'Turn On'}
              </button>
            )}
            {onExitToDesk && (
              <>
                <hr className="border-t border-[#808080] border-b border-white my-1" />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setStartOpen(false);
                    onExitToDesk();
                  }}
                  className="os-touch-target w-full text-left px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer font-bold"
                >
                  Back to 3D Desk (Esc)
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bottom Windows-95 Taskbar */}
      <footer
        aria-label="OS Taskbar"
        className={`win95-outset absolute bottom-0 left-0 right-0 z-[800] flex items-center justify-between gap-2 px-1.5 ${
          isCompact ? 'h-[48px]' : 'h-[34px]'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playClick();
              setStartOpen((o) => !o);
            }}
            className={`os-touch-target win95-outset px-2.5 py-0.5 inline-flex items-center gap-1.5 font-os text-[13px] font-bold shrink-0 cursor-pointer ${
              startOpen ? 'win95-pressed' : ''
            }`}
          >
            <span className="grid grid-cols-2 gap-[1px] w-3 h-3 shrink-0" aria-hidden="true">
              <span className="bg-[#d93829]" />
              <span className="bg-[#3ba64a]" />
              <span className="bg-[#2468d8]" />
              <span className="bg-[#eab308]" />
            </span>
            <span>Start</span>
          </button>

          <div className="w-[2px] h-5 border-l border-[#808080] border-r border-white mx-0.5" />

          {/* Open Window Buttons */}
          <div className="flex items-center gap-1 min-w-0 overflow-x-auto">
            {(Object.values(windows) as WindowState[])
              .filter((w) => w.isOpen)
              .map((w) => {
                const isActive = activeWindowId === w.id && !w.isMinimized;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      if (isActive) {
                        toggleMinimize(w.id);
                      } else {
                        focusWindow(w.id);
                      }
                    }}
                    className={`os-touch-target win95-outset px-2.5 py-0.5 font-os text-[12px] truncate max-w-[190px] cursor-pointer ${
                      isActive ? 'win95-pressed font-bold bg-[#dfdfdf]' : ''
                    }`}
                  >
                    {w.title}
                  </button>
                );
              })}
          </div>
        </div>

        {/* System Tray: Optional Desk Return + Lamp Toggle + Mute Toggle + Live Clock */}
        <div className="win95-inset px-2 py-0.5 h-[38px] sm:h-[24px] flex items-center gap-1.5 bg-[#c0c0c0] shrink-0">
          {onExitToDesk && isCompact && (
            <button
              type="button"
              aria-label="Return to 3D Desk"
              onClick={() => {
                soundEngine.playClick();
                onExitToDesk();
              }}
              className="os-touch-target inline-flex items-center gap-1 font-os text-[11px] px-1 text-[#000080] font-bold cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>3D</span>
            </button>
          )}
          {onToggleLamp && (
            <button
              type="button"
              aria-label={lampOn ? 'Turn desk lamp off' : 'Turn desk lamp on'}
              aria-pressed={lampOn}
              title={lampOn ? 'Desk Lamp: On' : 'Desk Lamp: Off'}
              onClick={() => {
                soundEngine.playClick();
                onToggleLamp();
              }}
              className={`os-touch-target inline-flex items-center justify-center p-0.5 cursor-pointer ${
                lampOn ? 'text-[#b45309] hover:text-[#92400e]' : 'text-[#555555] hover:text-[#000080]'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            onClick={() => {
              soundEngine.toggleMute();
              if (!soundEngine.isMuted()) soundEngine.playClick();
            }}
            className="os-touch-target inline-flex items-center justify-center p-0.5 text-[#111111] hover:text-[#000080] cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <time className="font-os text-[12px] text-[#111111] whitespace-nowrap">
            {clockText || '12:00 PM'}
          </time>
        </div>
      </footer>
    </div>
  );
};
