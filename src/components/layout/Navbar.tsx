import { AnimatePresence, motion } from 'motion/react';
import { Menu, Moon, SlidersHorizontal, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { usePreferences } from '../../hooks/usePreferences';
import { useTheme } from '../../hooks/useTheme';
import { asset } from '../../lib/asset';
import { SECTION_IDS, type SectionId } from '../../lib/sections';
import { Switch } from '../ui/Switch';

const ICON_BUTTON =
  'grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink';

export function Navbar({ active }: { active: SectionId }) {
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="shell flex h-18 items-center gap-2">
        <a href="#home" className="mr-auto flex items-center gap-3 rounded-md font-display text-3xl whitespace-nowrap" aria-label={personal.name}>
          <img src={asset('/raven.svg')} alt="" width={36} height={36} className="pixelated size-9" />
          <span className="max-[420px]:hidden">{personal.name}</span>
        </a>

        <nav aria-label={t.nav.label} className="hidden xl:block">
          <ul className="flex">
            {SECTION_IDS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className={`relative block rounded-md px-3 py-2 transition-colors hover:text-ink ${active === id ? 'text-ink' : 'text-muted'}`}
                >
                  {t.nav[id]}
                  {active === id && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-3 -bottom-0.5 h-1 bg-accent"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <LanguageSwitch />
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t.nav.toLight : t.nav.toDark}
          className={ICON_BUTTON}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <RavenSettingsMenu />
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
          className={`${ICON_BUTTON} -mr-2 xl:hidden`}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label={t.nav.label}
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden xl:hidden"
          >
            <ul className="border-t border-line px-5 py-3 sm:px-8">
              {SECTION_IDS.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active === id ? 'true' : undefined}
                    className={`block py-3 text-lg ${active === id ? 'font-semibold text-accent' : 'text-ink'}`}
                  >
                    {t.nav[id]}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t.nav.language} className="flex rounded-lg border border-line p-0.5 xl:ml-3">
      {(['es', 'en'] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={language === code}
          aria-label={code === 'es' ? 'Español' : 'English'}
          onClick={() => setLanguage(code)}
          className={`h-9 min-w-9 rounded-md px-2 text-sm font-semibold uppercase transition-colors ${language === code ? 'bg-raised text-ink' : 'text-muted hover:text-ink'}`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

function RavenSettingsMenu() {
  const { t } = useLanguage();
  const { mascotEnabled, setMascotEnabled, reducedMotion, setReducedMotion } = usePreferences();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="raven-settings"
        aria-label={t.settings.open}
        onClick={() => setOpen((value) => !value)}
        className={ICON_BUTTON}
      >
        <SlidersHorizontal size={20} />
      </button>
      {open && (
        <div
          id="raven-settings"
          role="group"
          aria-label={t.settings.title}
          className="absolute top-full right-0 mt-2 w-64 rounded-xl border border-line-strong bg-surface p-2 shadow-pop"
        >
          <Switch label={t.settings.mascot} checked={mascotEnabled} onChange={setMascotEnabled} />
          <Switch label={t.settings.reduce} checked={reducedMotion} onChange={setReducedMotion} />
        </div>
      )}
    </div>
  );
}
