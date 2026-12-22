import React from 'react';

export default function ServiceGraphic({ index }) {
  switch (index) {
    case 0:
      // Directing & Cinematography: Animated camera viewfinder reticle
      return (
        <svg viewBox="0 0 180 100" width="180" height="100" aria-hidden="true">
          <rect x="12" y="12" width="156" height="76" fill="none" stroke="var(--line)" strokeWidth="1" />
          {/* Corner brackets */}
          <path d="M12 26 V12 H26 M154 12 H168 V26 M12 74 V88 H26 M154 88 H168 V74" fill="none" stroke="var(--brass-bright)" strokeWidth="1.5" />
          {/* Rule of thirds */}
          <line x1="64" y1="12" x2="64" y2="88" stroke="var(--line-soft)" strokeWidth="0.75" />
          <line x1="116" y1="12" x2="116" y2="88" stroke="var(--line-soft)" strokeWidth="0.75" />
          {/* Breathing focus reticle */}
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="-8 -2; 10 3; -8 -2"
              dur="5.5s"
              repeatCount="indefinite"
            />
            <circle cx="90" cy="50" r="14" fill="none" stroke="var(--brass)" strokeWidth="1.2" />
            <line x1="72" y1="50" x2="82" y2="50" stroke="var(--ink)" strokeWidth="1" />
            <line x1="98" y1="50" x2="108" y2="50" stroke="var(--ink)" strokeWidth="1" />
            <line x1="90" y1="32" x2="90" y2="42" stroke="var(--ink)" strokeWidth="1" />
            <line x1="90" y1="58" x2="90" y2="68" stroke="var(--ink)" strokeWidth="1" />
          </g>
          {/* REC indicator */}
          <circle cx="26" cy="24" r="3" fill="#e05a47">
            <animate attributeName="opacity" values="1;0.2;1" dur="1.4s" repeatCount="indefinite" />
          </circle>
          <text x="34" y="27" fill="var(--ink-muted)" fontFamily="var(--font-mono)" fontSize="8" letterSpacing="1">
            24 FPS
          </text>
        </svg>
      );

    case 1:
      // Picture Editing: Animated Avid-style timeline with sweeping playhead
      return (
        <svg viewBox="0 0 180 100" width="180" height="100" aria-hidden="true">
          {/* V1 track */}
          <rect x="12" y="24" width="44" height="16" fill="var(--brass)" fillOpacity="0.35" stroke="var(--brass)" strokeWidth="0.8" />
          <rect x="59" y="24" width="60" height="16" fill="var(--bg-raised-2)" stroke="var(--line)" strokeWidth="0.8" />
          <rect x="122" y="24" width="46" height="16" fill="var(--brass)" fillOpacity="0.22" stroke="var(--brass-dim)" strokeWidth="0.8" />
          {/* A1 track */}
          <rect x="12" y="48" width="84" height="12" fill="var(--bg-raised-2)" stroke="var(--line)" strokeWidth="0.8" />
          <rect x="99" y="48" width="69" height="12" fill="var(--bg-raised-2)" stroke="var(--line)" strokeWidth="0.8" />
          {/* A2 track */}
          <rect x="26" y="66" width="128" height="10" fill="var(--brass)" fillOpacity="0.16" stroke="var(--brass-dim)" strokeWidth="0.7" />
          {/* Sweeping playhead */}
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="14 0; 164 0; 14 0"
              dur="6s"
              repeatCount="indefinite"
            />
            <polygon points="-4,12 4,12 0,18" fill="var(--brass-bright)" />
            <line x1="0" y1="18" x2="0" y2="86" stroke="var(--brass-bright)" strokeWidth="1.25" />
          </g>
        </svg>
      );

    case 2:
      // Colour Grading: Animated Lift / Gamma / Gain color wheels
      return (
        <svg viewBox="0 0 180 100" width="180" height="100" aria-hidden="true">
          {[36, 90, 144].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy="48" r="22" fill="none" stroke="var(--line)" strokeWidth="1" />
              <circle cx={cx} cy="48" r="14" fill="none" stroke="var(--line-soft)" strokeWidth="0.7" strokeDasharray="2 3" />
              <circle cx={cx} cy="48" r="3" fill={i === 1 ? 'var(--brass-bright)' : 'var(--ink)'}>
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from={`0 ${cx} 48`}
                  to={`360 ${cx} 48`}
                  dur={`${5 + i * 1.4}s`}
                  repeatCount="indefinite"
                />
                <animate attributeName="cx" values={`${cx + 8};${cx - 6};${cx + 8}`} dur={`${4 + i}s`} repeatCount="indefinite" />
              </circle>
            </g>
          ))}
          <text x="26" y="84" fill="var(--ink-muted)" fontFamily="var(--font-mono)" fontSize="7.5" letterSpacing="1">
            LIFT
          </text>
          <text x="76" y="84" fill="var(--ink-muted)" fontFamily="var(--font-mono)" fontSize="7.5" letterSpacing="1">
            GAMMA
          </text>
          <text x="134" y="84" fill="var(--ink-muted)" fontFamily="var(--font-mono)" fontSize="7.5" letterSpacing="1">
            GAIN
          </text>
        </svg>
      );

    case 3:
      // Sound Post & Mixing: Animated multi-band VU meter / waveform
      return (
        <svg viewBox="0 0 180 100" width="180" height="100" aria-hidden="true">
          {Array.from({ length: 13 }).map((_, i) => {
            const x = 18 + i * 11.5;
            const dur = 0.9 + ((i * 19) % 10) * 0.14;
            const maxH = 18 + ((i * 23) % 44);
            return (
              <rect
                key={x}
                x={x}
                y={50 - maxH / 2}
                width="5"
                height={maxH}
                rx="2"
                fill={i % 3 === 0 ? 'var(--brass-bright)' : 'var(--ink)'}
                fillOpacity={i % 3 === 0 ? 0.95 : 0.45}
              >
                <animate
                  attributeName="height"
                  values={`${Math.max(8, maxH * 0.3)};${maxH};${Math.max(8, maxH * 0.45)};${Math.max(8, maxH * 0.3)}`}
                  dur={`${dur}s`}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="y"
                  values={`${50 - Math.max(8, maxH * 0.3) / 2};${50 - maxH / 2};${50 - Math.max(8, maxH * 0.45) / 2};${50 - Math.max(8, maxH * 0.3) / 2}`}
                  dur={`${dur}s`}
                  repeatCount="indefinite"
                />
              </rect>
            );
          })}
        </svg>
      );

    case 4:
      // Delivery & Mastering: Animated aspect-ratio container morph
      return (
        <svg viewBox="0 0 180 100" width="180" height="100" aria-hidden="true">
          <rect x="20" y="26" width="140" height="48" fill="none" stroke="var(--brass)" strokeWidth="1.2">
            <animate attributeName="x" values="20;36;58;20" dur="6s" repeatCount="indefinite" />
            <animate attributeName="width" values="140;108;64;140" dur="6s" repeatCount="indefinite" />
            <animate attributeName="y" values="26;20;14;26" dur="6s" repeatCount="indefinite" />
            <animate attributeName="height" values="48;60;72;48" dur="6s" repeatCount="indefinite" />
          </rect>
          <text x="90" y="53" textAnchor="middle" fill="var(--ink)" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.2">
            DCP · IMF
          </text>
        </svg>
      );

    default:
      // Trailers & Social Cutdowns: Staggered 16:9 / 4:5 / 9:16 frames
      return (
        <svg viewBox="0 0 180 100" width="180" height="100" aria-hidden="true">
          <rect x="18" y="34" width="66" height="36" fill="var(--bg-raised-2)" stroke="var(--line)" strokeWidth="1">
            <animate attributeName="y" values="34;28;34" dur="3.6s" repeatCount="indefinite" />
          </rect>
          <rect x="94" y="24" width="40" height="50" fill="var(--brass)" fillOpacity="0.18" stroke="var(--brass)" strokeWidth="1">
            <animate attributeName="y" values="24;30;24" dur="3.6s" repeatCount="indefinite" />
          </rect>
          <rect x="142" y="16" width="24" height="68" fill="var(--bg-raised-2)" stroke="var(--brass-bright)" strokeWidth="1">
            <animate attributeName="y" values="16;22;16" dur="3.6s" repeatCount="indefinite" />
          </rect>
          <text x="51" y="55" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)" fontSize="7.5">16:9</text>
          <text x="114" y="52" textAnchor="middle" fill="var(--brass-bright)" fontFamily="var(--font-mono)" fontSize="7.5">4:5</text>
          <text x="154" y="52" textAnchor="middle" fill="var(--ink)" fontFamily="var(--font-mono)" fontSize="6.5">9:16</text>
        </svg>
      );
  }
}
