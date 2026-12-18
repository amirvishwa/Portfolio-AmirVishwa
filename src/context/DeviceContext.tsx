import React, { createContext, useContext, useEffect, useState } from 'react';

interface DeviceContextType {
  hasWebGL: boolean;
  prefersReducedMotion: boolean;
  isMobile: boolean;
  isTouch: boolean;
  isIOS: boolean;
}

const DeviceContext = createContext<DeviceContextType>({
  hasWebGL: true,
  prefersReducedMotion: false,
  isMobile: false,
  isTouch: false,
  isIOS: false,
});

function detectIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iP(hone|ad|od)/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export const DeviceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isTouch, setIsTouch] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    // 1. WebGL capability check
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setHasWebGL(Boolean(gl));
    } catch {
      setHasWebGL(false);
    }

    // 2. Reduced motion media query
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);
    const motionListener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener('change', motionListener);

    // 3. Mobile viewport, touch, & iOS WebKit check
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
      setIsIOS(detectIOS());
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      motionQuery.removeEventListener('change', motionListener);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  return (
    <DeviceContext.Provider value={{ hasWebGL, prefersReducedMotion, isMobile, isTouch, isIOS }}>
      {children}
    </DeviceContext.Provider>
  );
};

export const useDevice = () => useContext(DeviceContext);
