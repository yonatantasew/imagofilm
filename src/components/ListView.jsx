import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

const FILTERS = ['All', 'Released', 'Completed', 'In Post-Production', 'In Financing', 'In Development'];

export default function ListView({ films, onSelectFilm }) {
  const [filter, setFilter] = useState('All');
  const rowRefs = useRef([]);

  const visibleFilms =
    filter === 'All' ? films : films.filter((f) => f.status === filter);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-shown', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    rowRefs.current.forEach((el) => {
      if (el) {
        el.setAttribute('data-shown', 'false');
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [filter]);

  return (
    <section className="list-view" aria-label="Film slate list view">
      <div className="list-inner">
        <div className="list-header">
          <div>
            <div className="list-eyebrow">00:00:00:00 · The Screening Slate</div>
            <h1 className="list-title">
              From first frame to <em>cinema screen</em>.
            </h1>
          </div>
          <div className="filter-row">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`filter-chip ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          {visibleFilms.map((film, i) => (
            <button
              key={film.id}
              ref={(el) => (rowRefs.current[i] = el)}
              className="film-row"
              data-shown="false"
              style={{ transitionDelay: `${i * 45}ms` }}
              onClick={() => onSelectFilm(film)}
            >
              <div className="film-row__thumb">
                <img src={film.poster} alt={film.title} loading="lazy" />
              </div>
              <div className="film-row__info">
                <div className="film-row__tc">
                  {film.timecode} · {film.status} · {film.year}
                </div>
                <h2 className="film-row__title">{film.title}</h2>
                <p className="film-row__desc">{film.logline}</p>
              </div>
              <div className="film-row__right">
                {film.runtime}
                <span className="film-row__arrow">
                  <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
