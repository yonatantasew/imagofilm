import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Moon, Sun } from 'lucide-react';
import { BRAND, FILMS } from './data/films';
import ScreeningHall from './components/ScreeningHall';
import ListView from './components/ListView';
import FilmDetailOverlay from './components/FilmDetailOverlay';
import InfoOverlay from './components/InfoOverlay';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [view, setView] = useState('hall'); // 'hall' | 'list'
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusSignal, setFocusSignal] = useState(null);
  const [selectedFilm, setSelectedFilm] = useState(null);
  const [infoSection, setInfoSection] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Sync URL hash <-> app state so the browser Back button navigates cleanly
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash || hash === 'hall') {
        setSelectedFilm(null);
        setInfoSection(null);
        setView('hall');
      } else if (hash === 'list') {
        setSelectedFilm(null);
        setInfoSection(null);
        setView('list');
      } else if (hash === 'about' || hash === 'services' || hash === 'contact') {
        setSelectedFilm(null);
        setInfoSection(hash);
      } else if (hash.startsWith('film/')) {
        const id = hash.slice(5);
        const found = FILMS.find((f) => f.id === id) || null;
        setInfoSection(null);
        setSelectedFilm(found);
      }
    };
    syncFromHash();
    window.addEventListener('popstate', syncFromHash);
    return () => window.removeEventListener('popstate', syncFromHash);
  }, []);

  const openFilm = useCallback((film) => {
    setInfoSection(null);
    setSelectedFilm(film);
    window.history.pushState({ film: film.id }, '', `#/film/${film.id}`);
  }, []);

  const openInfo = useCallback((section) => {
    setSelectedFilm(null);
    setInfoSection(section);
    window.history.pushState({ section }, '', `#/${section}`);
  }, []);

  const switchView = useCallback((nextView) => {
    setSelectedFilm(null);
    setInfoSection(null);
    setView(nextView);
    window.history.pushState({ view: nextView }, '', nextView === 'hall' ? '#/' : '#/list');
  }, []);

  const closeOverlay = useCallback(() => {
    if (window.location.hash && window.location.hash !== '#/' && window.location.hash !== '#hall') {
      window.history.back();
    } else {
      setSelectedFilm(null);
      setInfoSection(null);
    }
  }, []);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const handleStep = useCallback(
    (dir) => {
      const next = (activeIndex + dir + FILMS.length) % FILMS.length;
      setFocusSignal({ index: next, stamp: Date.now() });
    },
    [activeIndex]
  );

  const activeFilm = FILMS[activeIndex] || FILMS[0];

  return (
    <>
      {/* Persistent SVG film grain overlay */}
      <div className="scene__grain" aria-hidden="true" />

      {/* Minimal frosted top header */}
      <header className="top-bar">
        <div className="top-bar__group">
          <button
            className="brand-btn"
            onClick={() => switchView('hall')}
          >
            <img src={BRAND.logo} alt={BRAND.name} />
            <span className="brand-wordmark">{BRAND.shortName}</span>
          </button>

          <nav className="top-bar__group top-bar__nav-links" aria-label="Primary navigation">
            <button className="nav-link" onClick={() => openInfo('about')}>
              About
            </button>
            <button className="nav-link" onClick={() => openInfo('services')}>
              Services
            </button>
            <button className="nav-link" onClick={() => switchView(view === 'list' ? 'hall' : 'list')}>
              Films
            </button>
            <button className="nav-link" onClick={() => openInfo('contact')}>
              Contact
            </button>
          </nav>
        </div>

        <div className="top-bar__group">
          <button
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} room`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} room`}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button className="cta-pill" onClick={() => openInfo('contact')}>
            Enquire
          </button>
        </div>
      </header>

      {/* Floating Hall | List switcher */}
      {!selectedFilm && !infoSection && (
        <div className="view-switches" role="tablist" aria-label="View mode">
          <button
            role="tab"
            aria-selected={view === 'hall'}
            className={`view-switch-btn ${view === 'hall' ? 'active' : ''}`}
            onClick={() => switchView('hall')}
          >
            Hall
          </button>
          <button
            role="tab"
            aria-selected={view === 'list'}
            className={`view-switch-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => switchView('list')}
          >
            List
          </button>
        </div>
      )}

      {/* 3D Cylindrical Screening Hall */}
      <ScreeningHall
        films={FILMS}
        theme={theme}
        activeIndex={activeIndex}
        onActiveChange={setActiveIndex}
        onSelectFilm={openFilm}
        focusSignal={focusSignal}
      />

      {/* Hall HUD (hidden in List mode or while overlays are open) */}
      {view === 'hall' && !selectedFilm && !infoSection && (
        <>
          <div className="hall-stamp">
            <div>
              <span className="rec-dot" />
              {activeFilm.timecode} · {activeFilm.status}
            </div>
            <div>JOHANNESBURG · EST. {BRAND.founded}</div>
          </div>

          <div className="hall-hud">
            <div className="hall-kicker">
              NOW SCREENING · {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(FILMS.length).padStart(2, '0')}
            </div>
            <h1 className="hall-title">{activeFilm.title}</h1>
            <div className="hall-meta">
              {activeFilm.subtitle} · {activeFilm.year} · {activeFilm.runtime}
            </div>
            <button className="hall-enter-btn" onClick={() => openFilm(activeFilm)}>
              Enter the screening →
            </button>
          </div>

          <div className="hall-nav">
            <div className="hall-arrows">
              <button
                className="icon-btn"
                onClick={() => handleStep(-1)}
                aria-label="Previous film"
              >
                <ArrowLeft size={15} />
              </button>
              <button className="icon-btn" onClick={() => handleStep(1)} aria-label="Next film">
                <ArrowRight size={15} />
              </button>
            </div>
            <div className="hall-hint">
              Scroll or drag to walk round
              <br />
              Click a poster to look closer · Double-click to open
            </div>
          </div>
        </>
      )}

      {/* Editorial List View */}
      {view === 'list' && !selectedFilm && !infoSection && (
        <ListView films={FILMS} onSelectFilm={openFilm} />
      )}

      {/* Film Screening Detail Overlay */}
      <FilmDetailOverlay film={selectedFilm} onClose={closeOverlay} />

      {/* About / Services / Contact Overlay */}
      <InfoOverlay section={infoSection} onClose={closeOverlay} />
    </>
  );
}
