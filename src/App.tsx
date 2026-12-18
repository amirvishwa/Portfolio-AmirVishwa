import React, { Suspense, useMemo, useState } from 'react';
import { CanvasErrorBoundary } from './components/canvas/CanvasErrorBoundary';
import { useDevice } from './context/DeviceContext';
import { DeskSceneView } from './retro/DeskSceneView';
import { ModelAuditView } from './retro/ModelAuditView';
import { BiosBootScreen } from './retro/BiosBootScreen';
import { RetroOS } from './retro/os/RetroOS';
import { PortfolioRoute } from './retro/os/PortfolioApp';
import { MUSIC_PROJECT } from './data/music';

export const App: React.FC = () => {
  const { hasWebGL, isMobile } = useDevice();

  const params = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const isModelAudit = params.get('audit') === 'models';
  const skipBoot = params.get('skipboot') === '1';
  const initialZoom = params.get('zoom') === '1';
  const force2DParam = params.get('mode') === '2d';
  const initialViewParam = params.get('view');

  const initialPortfolioRoute: PortfolioRoute = useMemo(() => {
    if (initialViewParam === 'about') return { view: 'about' };
    if (initialViewParam === 'experience') return { view: 'experience' };
    if (initialViewParam === 'projects') return { view: 'projects' };
    if (initialViewParam === 'sellofy') return { view: 'project', id: 'sellofy-app' };
    if (initialViewParam === 'music') return { view: 'project', id: MUSIC_PROJECT.id };
    if (initialViewParam === 'contact') return { view: 'contact' };
    return { view: 'home' };
  }, [initialViewParam]);

  const [booted, setBooted] = useState(skipBoot || isModelAudit);
  const [overlayVisible, setOverlayVisible] = useState(!(skipBoot || isModelAudit));
  const [force2D, setForce2D] = useState(force2DParam);
  const [fallbackRoute, setFallbackRoute] = useState<PortfolioRoute>(initialPortfolioRoute);
  const [fallbackLampOn, setFallbackLampOn] = useState(true);

  const handleStartBoot = () => {
    setBooted(true);
    window.setTimeout(() => {
      setOverlayVisible(false);
    }, 1150);
  };

  if (isModelAudit) {
    return (
      <main className="w-screen h-[100dvh] overflow-hidden bg-[#1f2228]">
        <Suspense
          fallback={
            <div className="w-screen h-[100dvh] flex items-center justify-center bg-[#1f2228] text-white font-bios text-xs">
              Loading Model Audit...
            </div>
          }
        >
          <ModelAuditView />
        </Suspense>
      </main>
    );
  }

  const use2DFallback = !hasWebGL || force2D;

  return (
    <main className="w-screen h-[100dvh] overflow-hidden bg-black">
      {/* Screen-reader / keyboard accessible direct toggle to 2D OS */}
      {!use2DFallback && booted && (
        <button
          type="button"
          onClick={() => setForce2D(true)}
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:font-os focus:text-sm"
        >
          Switch to accessible 2D Retro OS view
        </button>
      )}

      {/* Layer 1: Retro BIOS Boot Screen (fades slowly into 3D desk scene after START unlocks audio) */}
      {overlayVisible && (
        <BiosBootScreen fadingOut={booted} onStart={handleStartBoot} />
      )}

      {/* Layer 2 & 3: Realistic 3D Desk + CRT OS, or full 2D fallback when WebGL unavailable */}
      {use2DFallback ? (
        <div className="w-screen h-[100dvh] bg-[#008080]">
          <RetroOS
            mode={isMobile ? 'mobile' : 'fullscreen'}
            portfolioRoute={fallbackRoute}
            onPortfolioNavigate={setFallbackRoute}
            onExitToDesk={hasWebGL ? () => setForce2D(false) : undefined}
            lampOn={fallbackLampOn}
            onToggleLamp={() => setFallbackLampOn((v) => !v)}
          />
        </div>
      ) : (
        <CanvasErrorBoundary
          fallback={
            <div className="w-screen h-[100dvh] bg-[#008080]">
              <RetroOS
                mode={isMobile ? 'mobile' : 'fullscreen'}
                portfolioRoute={fallbackRoute}
                onPortfolioNavigate={setFallbackRoute}
                lampOn={fallbackLampOn}
                onToggleLamp={() => setFallbackLampOn((v) => !v)}
              />
            </div>
          }
        >
          <Suspense
            fallback={<div className="w-screen h-[100dvh] bg-black" aria-hidden="true" />}
          >
            <DeskSceneView
              booted={booted}
              initialZoom={initialZoom}
              initialPortfolioRoute={initialPortfolioRoute}
              onSwitchTo2D={() => setForce2D(true)}
            />
          </Suspense>
        </CanvasErrorBoundary>
      )}
    </main>
  );
};
