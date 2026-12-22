import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function CreditsWire({ credits }) {
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const clipRefs = useRef([]);
  const meterRef = useRef(null);

  const physicsRef = useRef({
    scrollX: 0,
    targetX: 0,
    vel: 0,
    isDragging: false,
    lastX: 0,
    angles: [],
    angVels: [],
    seeds: [],
  });

  const [activeIdx, setActiveIdx] = useState(0);
  const CARD_STRIDE = 236;

  // Initialize seeded physics state whenever credits change
  useEffect(() => {
    const p = physicsRef.current;
    p.angles = credits.map(() => 0);
    p.angVels = credits.map(() => 0);
    p.seeds = credits.map((_, i) => 0.78 + ((i * 37) % 100) / 220);
    p.scrollX = 0;
    p.targetX = 0;
    p.vel = 0;
    setActiveIdx(0);
  }, [credits]);

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let lastActive = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const el = trackRef.current;
      if (!el || credits.length === 0) return;

      const p = physicsRef.current;
      const width = el.clientWidth;
      const halfW = width * 0.5;
      const maxScroll = Math.max(0, (credits.length - 1) * CARD_STRIDE);

      // Clamp target
      p.targetX = Math.max(0, Math.min(maxScroll, p.targetX));

      const prevX = p.scrollX;
      p.scrollX += (p.targetX - p.scrollX) * 0.1;
      p.vel = (p.scrollX - prevX) / Math.max(dt, 0.008) / 380; // normalized velocity

      const sag = Math.min(28, width * 0.032);
      const wireY = 34;
      let totalSway = 0;
      let closestIdx = 0;
      let closestDist = Infinity;

      const t = now * 0.001;

      credits.forEach((_, idx) => {
        const card = cardRefs.current[idx];
        const clip = clipRefs.current[idx];
        if (!card || !clip) return;

        // Horizontal offset relative to center of container
        const offsetX = idx * CARD_STRIDE - p.scrollX;
        const m = Math.max(-1, Math.min(1, offsetX / Math.max(halfW, 1)));
        const y = wireY + sag * (1 - m * m);

        if (Math.abs(offsetX) < closestDist) {
          closestDist = Math.abs(offsetX);
          closestIdx = idx;
        }

        const g = p.seeds[idx] || 1;
        const breeze = 0.032 * Math.sin(1.15 * t + g * 6.283);
        const torque = Math.max(-0.38, Math.min(0.38, p.vel * 0.14 * g));

        // Damped spring-pendulum integration
        const accel = (torque + breeze - p.angles[idx]) * (26 / g) - 4.2 * p.angVels[idx];
        p.angVels[idx] += accel * dt;
        p.angles[idx] += p.angVels[idx] * dt;

        // Center spotlight stabilization
        const focus = Math.exp(-Math.pow(offsetX / (CARD_STRIDE * 0.9), 2));
        p.angles[idx] -= p.angles[idx] * Math.min(1, 4.5 * dt * focus);

        // Clamp rotation to ~±22 deg
        p.angles[idx] = Math.max(-0.38, Math.min(0.38, p.angles[idx]));
        totalSway += Math.abs(p.angles[idx]);

        const deg = (p.angles[idx] * 180) / Math.PI;
        const scale = 0.9 + 0.12 * focus;
        const opacity = 0.42 + 0.58 * focus;

        clip.style.transform = `translate3d(${halfW + offsetX}px, ${y}px, 0)`;
        card.style.transform = `translate3d(${halfW + offsetX}px, ${y + 18}px, 0) translateX(-50%) rotate(${deg.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(focus * 10));
      });

      if (meterRef.current) {
        const avgSway = Math.min(1, (totalSway / Math.max(credits.length, 1)) / 0.24);
        meterRef.current.style.transform = `scaleX(${Math.max(0.04, avgSway).toFixed(3)})`;
      }

      if (closestIdx !== lastActive) {
        lastActive = closestIdx;
        setActiveIdx(closestIdx);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [credits]);

  const onPointerDown = (e) => {
    const p = physicsRef.current;
    p.isDragging = true;
    p.lastX = e.clientX;
  };

  const onPointerMove = (e) => {
    const p = physicsRef.current;
    if (!p.isDragging) return;
    const dx = e.clientX - p.lastX;
    p.lastX = e.clientX;
    p.targetX -= dx * 1.15;
  };

  const onPointerUp = () => {
    physicsRef.current.isDragging = false;
  };

  const onWheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 0) {
      e.preventDefault();
      physicsRef.current.targetX += delta * 0.85;
    }
  };

  const stepTo = (idx) => {
    const clamped = Math.max(0, Math.min(credits.length - 1, idx));
    physicsRef.current.targetX = clamped * CARD_STRIDE;
  };

  return (
    <div style={{ marginTop: 18 }}>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
        style={{
          position: 'relative',
          height: 290,
          overflow: 'hidden',
          border: '1px solid var(--line)',
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(192, 138, 62, 0.12), transparent 68%), var(--bg-raised)',
          cursor: 'grab',
          userSelect: 'none',
          touchAction: 'pan-y',
        }}
      >
        {/* Tensioned catenary rigging wire */}
        <svg
          width="100%"
          height="90"
          preserveAspectRatio="none"
          style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          viewBox="0 0 1000 90"
        >
          <path
            d="M 0 34 Q 500 88 1000 34"
            fill="none"
            stroke="var(--brass)"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
        </svg>

        {/* Brass rigging clips */}
        {credits.map(([label], i) => (
          <div
            key={`clip-${label}`}
            ref={(el) => (clipRefs.current[i] = el)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 10,
              height: 22,
              marginLeft: -5,
              borderRadius: 2,
              background: 'linear-gradient(to bottom, var(--brass-bright), var(--brass-dim))',
              boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Hanging slate/call-sheet credit cards */}
        {credits.map(([label, value], i) => (
          <div
            key={label}
            ref={(el) => (cardRefs.current[i] = el)}
            onClick={() => stepTo(i)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 210,
              minHeight: 176,
              padding: '16px 16px 18px',
              background: 'var(--bg)',
              border: '1px solid var(--line)',
              borderTop: '3px solid var(--brass)',
              boxShadow: '0 22px 48px rgba(0,0,0,0.42)',
              transformOrigin: '50% -18px',
              cursor: 'pointer',
              willChange: 'transform, opacity',
            }}
          >
            {/* Sprocket hole motif */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 14,
                opacity: 0.45,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 5,
                  borderRadius: 1,
                  border: '1px solid var(--ink-muted)',
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  letterSpacing: '0.12em',
                  color: 'var(--ink-muted)',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span
                style={{
                  width: 8,
                  height: 5,
                  borderRadius: 1,
                  border: '1px solid var(--ink-muted)',
                }}
              />
            </div>

            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--brass-bright)',
                marginBottom: 10,
              }}
            >
              {label}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 16,
                lineHeight: 1.4,
                color: 'var(--ink)',
              }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom HUD: Live Sway Meter + Stepper */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 12,
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--ink-muted)',
            }}
          >
            SWAY
          </span>
          <div
            style={{
              width: 96,
              height: 2,
              background: 'var(--line)',
              overflow: 'hidden',
            }}
          >
            <div
              ref={meterRef}
              style={{
                width: '100%',
                height: '100%',
                background: 'var(--brass-bright)',
                transformOrigin: 'left center',
                transform: 'scaleX(0.08)',
              }}
            />
          </div>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--ink-muted)',
              letterSpacing: '0.08em',
            }}
          >
            {String(activeIdx + 1).padStart(2, '0')} / {String(credits.length).padStart(2, '0')}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className="icon-btn"
            style={{ width: 28, height: 28 }}
            onClick={() => stepTo(activeIdx - 1)}
            aria-label="Previous credit"
          >
            <ArrowLeft size={13} />
          </button>
          <button
            className="icon-btn"
            style={{ width: 28, height: 28 }}
            onClick={() => stepTo(activeIdx + 1)}
            aria-label="Next credit"
          >
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
