import React, { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Mail, Play } from 'lucide-react';
import { BRAND } from '../data/films';
import CreditsWire from './CreditsWire';

export default function FilmDetailOverlay({ film, onClose }) {
  const [creditsView, setCreditsView] = useState('wire');
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!film) return null;

  const credits = [
    ['Director', film.director],
    ['Writer', film.writer],
    ['Producers', film.producers],
    ['Cinematography', film.cinematography],
    ['Editing', film.editing],
    ['Music', film.music],
    ['Cast', film.cast],
    ['Companies', film.companies],
  ];

  return (
    <div className="detail-overlay" role="dialog" aria-modal="true" aria-label={film.title}>
      <div className="detail-grid">
        <div className="detail-sticky">
          <img className="detail-poster" src={film.poster} alt={film.title} />
          <div className="detail-poster-actions">
            <a
              className="btn-solid"
              href={`mailto:${BRAND.salesEmail}?subject=${encodeURIComponent(
                `Screener Request — ${film.title}`
              )}`}
            >
              <Mail size={14} /> Request Screener
            </a>
            {film.externalLink && (
              <a
                className="btn-outline"
                href={film.externalLink}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={14} /> {film.externalLabel || 'Learn more'}
              </a>
            )}
          </div>
        </div>

        <div>
          <button className="back-btn" onClick={onClose}>
            <ArrowLeft size={14} /> Back to Screening Hall
          </button>

          <div className="list-eyebrow">
            {film.timecode} · {film.status} · {film.year}
          </div>
          <h1 className="detail-title">{film.title}</h1>
          <div className="hall-meta" style={{ marginBottom: 20 }}>
            {film.subtitle} · {film.runtime} · {film.rating} · {film.language}
          </div>

          {film.laurel && (
            <div
              style={{
                display: 'inline-block',
                border: '1px solid var(--brass-dim)',
                padding: '6px 12px',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--brass-bright)',
                marginBottom: 22,
              }}
            >
              ★ {film.laurel}
            </div>
          )}

          <p className="detail-logline">“{film.logline}”</p>
          <p className="detail-body">{film.details}</p>

          {film.trailerEmbed && (
            <div>
              <div className="list-eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Play size={12} /> Official Trailer
              </div>
              <iframe
                className="trailer-frame"
                src={film.trailerEmbed}
                title={`${film.title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 32,
              paddingBottom: 10,
              borderBottom: '1px solid var(--line)',
            }}
          >
            <div className="list-eyebrow" style={{ marginBottom: 0 }}>
              Cast &amp; Crew Rig
            </div>
            <div style={{ display: 'inline-flex', gap: 6 }}>
              <button
                className={`filter-chip ${creditsView === 'wire' ? 'active' : ''}`}
                onClick={() => setCreditsView('wire')}
              >
                Wire
              </button>
              <button
                className={`filter-chip ${creditsView === 'table' ? 'active' : ''}`}
                onClick={() => setCreditsView('table')}
              >
                Table
              </button>
            </div>
          </div>

          {creditsView === 'wire' ? (
            <CreditsWire credits={credits.filter(([, v]) => Boolean(v))} />
          ) : (
            <div className="credits-table" style={{ marginTop: 0, borderTop: 'none' }}>
              {credits.map(([label, value]) =>
                value ? (
                  <div key={label} className="credit-row">
                    <div className="credit-label">{label}</div>
                    <div>{value}</div>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
