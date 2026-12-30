import { MotionConfig } from 'motion/react';
import { lazy, Suspense } from 'react';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { About } from './components/sections/About';
import { Contact } from './components/sections/Contact';
import { Experience } from './components/sections/Experience';
import { Hero } from './components/sections/Hero';
import { Projects } from './components/sections/Projects';
import { Skills } from './components/sections/Skills';
import { useLanguage } from './hooks/useLanguage';
import { usePreferences } from './hooks/usePreferences';
import { useScrollSection } from './hooks/useScrollSection';

// La mascota se descarga aparte para no retrasar el contenido profesional.
const RavenController = lazy(() => import('./components/raven/RavenController'));

export default function App() {
  const { t } = useLanguage();
  const { mascotEnabled, reducedMotion } = usePreferences();
  const section = useScrollSection();

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <div id="app-shell">
        <a href="#main" className="skip-link">
          {t.nav.skip}
        </a>
        <Navbar active={section} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Contact />
        </main>
        <Footer />
      </div>
      {mascotEnabled && (
        <Suspense>
          <RavenController section={section} />
        </Suspense>
      )}
    </MotionConfig>
  );
}
