import React, { useState, useCallback, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Preloader } from './components/common/Preloader';
import { CustomCursor } from './components/common/CustomCursor';
import { ScrollIndicator } from './components/common/ScrollIndicator';
import { Header } from './components/navigation/Header';
import { PageTransition } from './components/transitions/PageTransition';

const HomePage = lazy(() =>
  import('./pages/Home/HomePage').then((m) => ({ default: m.HomePage }))
);
const AboutPage = lazy(() =>
  import('./pages/About/AboutPage').then((m) => ({ default: m.AboutPage }))
);

const ProjectsPage = lazy(() =>
  import('./pages/Projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/Projects/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);

const ExperiencePage = lazy(() =>
  import('./pages/Experience/ExperiencePage').then((m) => ({ default: m.ExperiencePage }))
);
const SkillsPage = lazy(() =>
  import('./pages/Skills/SkillsPage').then((m) => ({ default: m.SkillsPage }))
);
const ContactPage = lazy(() =>
  import('./pages/Contact/ContactPage').then((m) => ({ default: m.ContactPage }))
);

export const App: React.FC = () => {
  const [preloaderDone, setPreloaderDone] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-text font-sans">
      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}

      <CustomCursor />
      <ScrollIndicator />
      <Header />

      <main>
        <PageTransition>
          <Suspense
            fallback={
              <div className="min-h-screen bg-background flex items-center justify-center font-mono text-xs uppercase tracking-[0.22em] text-text-muted">
                Initializing View...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </main>
    </div>
  );
};
