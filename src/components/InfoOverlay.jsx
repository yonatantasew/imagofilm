import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { BRAND, SERVICES } from '../data/films';
import ServicesHall from './ServicesHall';

export default function InfoOverlay({ section, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [activeService, setActiveService] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    setSubmitted(false);
  }, [section]);

  if (!section) return null;

  if (section === 'services') {
    return <ServicesHall onClose={onClose} />;
  }

  return (
    <div className="info-overlay" role="dialog" aria-modal="true" aria-label={section}>
      <div className="info-inner" style={{ maxWidth: 1040 }}>
        <button className="back-btn" onClick={onClose}>
          <ArrowLeft size={14} /> Back to Hallway
        </button>

        {section === 'about' && (
          <>
            <div className="list-eyebrow">00:00:00:00 — Studio Profile</div>
            <h1 className="list-title" style={{ maxWidth: '18ch' }}>
              Johannesburg filmmakers since <em>{BRAND.founded}</em>.
            </h1>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 48,
                marginTop: 44,
                paddingTop: 32,
                borderTop: '1px solid var(--line)',
              }}
            >
              <div>
                <div className="film-row__tc" style={{ marginBottom: 12 }}>
                  00:03:20:00 — Origin
                </div>
                <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
                  Founded in Johannesburg as a close corporation and formerly traded as{' '}
                  <em>iFilm</em> until 2021, Imagofilm Productions brings nearly two decades of
                  hands-on production and finishing craft to every film it touches.
                </p>
              </div>
              <div>
                <div className="film-row__tc" style={{ marginBottom: 12 }}>
                  00:07:45:00 — Under One Banner
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink-muted)', margin: 0 }}>
                  Imagofilm Productions leads feature film, scripted series, and theatrical post.
                  Our sister company, <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>{BRAND.sisterCompany}</strong>,
                  produces live event coverage and long-form documentary.
                </p>
              </div>
            </div>

            <div style={{ marginTop: 48, borderTop: '1px solid var(--line)' }}>
              {[
                ['Picture Editing', 'Avid Media Composer · Remote Frame.io review'],
                ['Colour Finishing', 'DaVinci Resolve · HDR10 standard, Dolby Vision on request'],
                ['Sound & Mix', 'Avid Pro Tools · 5.1 standard, 7.1 & Dolby Atmos on request'],
                ['Registration', `Imagofilm Productions · Reg. ${BRAND.reg}`],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(160px, 240px) 1fr',
                    gap: 16,
                    padding: '18px 0',
                    borderBottom: '1px solid var(--line-soft)',
                    alignItems: 'baseline',
                  }}
                >
                  <span className="credit-label">{k}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>{v}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {section === 'services' && (() => {
          const specs = [
            {
              tools: ['ARRI / Sony Log & HDR Workflows', 'On-Set DIT Supervision', 'Anamorphic & Spherical Packages'],
              deliver: ['Principal Photography', 'Visual Lookbook', 'Dailies & Camera Reports'],
            },
            {
              tools: ['Avid Media Composer', 'Frame.io Remote Review', 'ScriptSync & Multi-Cam'],
              deliver: ['Assembly & Director’s Cut', 'Picture Lock', 'EDL / AAF Turnover'],
            },
            {
              tools: ['DaVinci Resolve Studio', 'HDR10 & Dolby Vision', 'SDR Rec.709 Trim Pass'],
              deliver: ['Show LUT Development', 'Theatrical Color Master', 'Broadcast Legalized Master'],
            },
            {
              tools: ['Avid Pro Tools HDX', '5.1 Standard · 7.1 & Atmos', 'ADR, Foley & Sound Design'],
              deliver: ['Theatrical Mix', 'M&E Foreign Stems', 'Loudness-Compliant TV Mix'],
            },
            {
              tools: ['Encrypted Cinema DCP & KDM', 'IMF App2E (Netflix Photon)', 'LTO Archive & QC'],
              deliver: ['Theatrical Release Package', 'Streaming/VOD Masters', 'Multi-Language Subtitles'],
            },
            {
              tools: ['Theatrical Trailer Cutting', 'Bespoke Sound & Title Design', 'Multi-Ratio Reframing'],
              deliver: ['16:9 Trailer & Teasers', '9:16 TikTok / Reels / Shorts', '15s / 30s / 60s Cutdowns'],
            },
          ];
          const current = SERVICES[activeService];
          const detail = specs[activeService];

          return (
            <>
              <div className="list-eyebrow">00:00:00:00 — The Production Pipeline</div>
              <h1 className="list-title">
                From camera negative to <em>every screen</em>.
              </h1>

              {/* Interactive chapter rail */}
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  marginTop: 32,
                  paddingBottom: 16,
                  borderBottom: '1px solid var(--line)',
                  flexWrap: 'wrap',
                }}
              >
                {SERVICES.map((s, i) => (
                  <button
                    key={s.tc}
                    className={`filter-chip ${activeService === i ? 'active' : ''}`}
                    onClick={() => setActiveService(i)}
                  >
                    {String(i + 1).padStart(2, '0')} · {s.title.split(' ')[0]}
                  </button>
                ))}
              </div>

              {/* Large cinema monitor showcase */}
              <div
                style={{
                  marginTop: 32,
                  border: '1px solid var(--line)',
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(192, 138, 62, 0.14), transparent 68%), var(--bg-raised)',
                  padding: 'clamp(28px, 5vw, 56px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    left: 20,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    color: 'var(--brass-bright)',
                  }}
                >
                  CH {String(activeService + 1).padStart(2, '0')} / {String(SERVICES.length).padStart(2, '0')}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 20,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {current.tc}
                </div>
                <div style={{ width: '100%', maxWidth: 460 }}>
                  <div style={{ transform: 'scale(1.1)', transformOrigin: 'center', display: 'flex', justifyContent: 'center' }}>
                    <ServiceGraphic index={activeService} />
                  </div>
                </div>
              </div>

              {/* Rich editorial breakdown */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: 40,
                  marginTop: 36,
                  paddingBottom: 32,
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <div>
                  <h2
                    style={{
                      margin: '0 0 12px',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 400,
                      fontSize: 'clamp(26px, 3vw, 34px)',
                    }}
                  >
                    {current.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--ink-muted)' }}>
                    {current.desc}
                  </p>
                </div>

                <div>
                  <div className="credit-label" style={{ marginBottom: 12 }}>
                    Pipeline &amp; Tools
                  </div>
                  {detail.tools.map((t) => (
                    <div
                      key={t}
                      style={{
                        padding: '10px 0',
                        borderBottom: '1px solid var(--line-soft)',
                        fontSize: 14,
                      }}
                    >
                      {t}
                    </div>
                  ))}
                </div>

                <div>
                  <div className="credit-label" style={{ marginBottom: 12 }}>
                    Deliverables
                  </div>
                  {detail.deliver.map((d) => (
                    <div
                      key={d}
                      style={{
                        padding: '10px 0',
                        borderBottom: '1px solid var(--line-soft)',
                        fontSize: 14,
                        color: 'var(--brass-bright)',
                      }}
                    >
                      {d}
                    </div>
                  ))}
                </div>
              </div>

              {/* Prev / Next department stepper */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 24,
                }}
              >
                <button
                  className="back-btn"
                  style={{ marginBottom: 0 }}
                  onClick={() =>
                    setActiveService((i) => (i - 1 + SERVICES.length) % SERVICES.length)
                  }
                >
                  ← Previous Department
                </button>
                <button
                  className="back-btn"
                  style={{ marginBottom: 0 }}
                  onClick={() => setActiveService((i) => (i + 1) % SERVICES.length)}
                >
                  Next Department →
                </button>
              </div>
            </>
          );
        })()}

        {section === 'contact' && (
          <>
            <div className="list-eyebrow">REC 00:00:01:09 — Office &amp; Enquiries</div>
            <h1 className="list-title" style={{ maxWidth: '18ch' }}>
              Have a locked cut, script, or <em>co-production</em>?
            </h1>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 56,
                marginTop: 44,
                paddingTop: 32,
                borderTop: '1px solid var(--line)',
              }}
            >
              <div>
                {[
                  ['Studio', BRAND.location, null],
                  ['General', BRAND.email, `mailto:${BRAND.email}`],
                  ['Sales / Screeners', BRAND.salesEmail, `mailto:${BRAND.salesEmail}`],
                  ['Phone / WhatsApp', BRAND.phone, BRAND.whatsapp],
                ].map(([label, val, href]) => (
                  <div
                    key={label}
                    style={{
                      padding: '16px 0',
                      borderBottom: '1px solid var(--line-soft)',
                    }}
                  >
                    <div className="credit-label" style={{ marginBottom: 6 }}>
                      {label}
                    </div>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 19,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        {val} <ArrowUpRight size={15} style={{ color: 'var(--brass-bright)' }} />
                      </a>
                    ) : (
                      <div style={{ fontSize: 15, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                        {val}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
              >
                {submitted ? (
                  <div style={{ padding: '24px 0', borderBottom: '1px solid var(--brass)' }}>
                    <div className="film-row__tc" style={{ marginBottom: 8 }}>
                      Note Logged
                    </div>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: 0 }}>
                      Thank you — reach us directly at {BRAND.email} for urgent deadlines.
                    </p>
                  </div>
                ) : (
                  <>
                    {[
                      ['Name', 'text', 'Your name'],
                      ['Email', 'email', 'you@production.com'],
                      ['Project / Film Title', 'text', 'Optional'],
                    ].map(([label, type, placeholder]) => (
                      <label key={label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span className="credit-label">{label}</span>
                        <input
                          type={type}
                          required={label !== 'Project / Film Title'}
                          placeholder={placeholder}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            borderBottom: '1px solid var(--line)',
                            padding: '10px 0',
                            color: 'var(--ink)',
                            fontSize: 15,
                            outline: 'none',
                            fontFamily: 'var(--font-body)',
                          }}
                        />
                      </label>
                    ))}
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span className="credit-label">Brief</span>
                      <textarea
                        rows={3}
                        required
                        placeholder="Locked cut, grading, sound mix, DCP delivery, or screener request..."
                        style={{
                          background: 'transparent',
                          border: 'none',
                          borderBottom: '1px solid var(--line)',
                          padding: '10px 0',
                          color: 'var(--ink)',
                          fontSize: 15,
                          outline: 'none',
                          resize: 'vertical',
                          fontFamily: 'var(--font-body)',
                        }}
                      />
                    </label>
                    <div style={{ marginTop: 8 }}>
                      <button type="submit" className="btn-solid">
                        Send Enquiry
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
