import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SERVICES } from '../data/films';

function drawGraphic(ctx, index, t, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);

  // Subtle recessed monitor background
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(192,138,62,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;

  if (index === 0) {
    // Directing & Cinematography: Moving viewfinder reticle + REC dot
    const ox = Math.sin(t * 1.1) * 32;
    const oy = Math.cos(t * 0.85) * 14;
    ctx.strokeStyle = 'rgba(242,239,233,0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w / 3, 20); ctx.lineTo(w / 3, h - 20);
    ctx.moveTo((w * 2) / 3, 20); ctx.lineTo((w * 2) / 3, h - 20);
    ctx.stroke();

    ctx.strokeStyle = '#e0aa5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + ox - 56, cy + oy); ctx.lineTo(cx + ox - 24, cy + oy);
    ctx.moveTo(cx + ox + 24, cy + oy); ctx.lineTo(cx + ox + 56, cy + oy);
    ctx.moveTo(cx + ox, cy + oy - 56); ctx.lineTo(cx + ox, cy + oy - 24);
    ctx.moveTo(cx + ox, cy + oy + 24); ctx.lineTo(cx + ox, cy + oy + 56);
    ctx.stroke();

    ctx.fillStyle = Math.sin(t * 4) > 0 ? '#e05a47' : 'rgba(224,90,71,0.25)';
    ctx.beginPath();
    ctx.arc(34, 34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9a978f';
    ctx.font = '500 18px monospace';
    ctx.fillText('24 FPS', 52, 40);
  } else if (index === 1) {
    // Picture Editing: Multi-track timeline + sweeping playhead
    ctx.fillStyle = 'rgba(192,138,62,0.38)';
    ctx.fillRect(28, 52, 130, 38);
    ctx.fillStyle = 'rgba(242,239,233,0.12)';
    ctx.fillRect(166, 52, 170, 38);
    ctx.fillStyle = 'rgba(192,138,62,0.25)';
    ctx.fillRect(344, 52, 140, 38);
    ctx.fillStyle = 'rgba(242,239,233,0.1)';
    ctx.fillRect(28, 108, 220, 28);
    ctx.fillRect(256, 108, 228, 28);
    ctx.fillStyle = 'rgba(192,138,62,0.2)';
    ctx.fillRect(72, 152, 340, 24);

    const px = 36 + ((t * 90) % (w - 72));
    ctx.strokeStyle = '#e0aa5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 26); ctx.lineTo(px, h - 22);
    ctx.stroke();
    ctx.fillStyle = '#e0aa5c';
    ctx.beginPath();
    ctx.moveTo(px - 10, 18); ctx.lineTo(px + 10, 18); ctx.lineTo(px, 32);
    ctx.closePath();
    ctx.fill();
  } else if (index === 2) {
    // Colour Grading: Orbiting Lift / Gamma / Gain wheels
    const labels = ['LIFT', 'GAMMA', 'GAIN'];
    [98, cx, w - 98].forEach((wx, i) => {
      ctx.strokeStyle = 'rgba(242,239,233,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, cy - 10, 56, 0, Math.PI * 2);
      ctx.stroke();
      const ang = t * (0.9 + i * 0.35) + i * 2.1;
      const dx = Math.cos(ang) * 26;
      const dy = Math.sin(ang) * 26;
      ctx.fillStyle = i === 1 ? '#e0aa5c' : '#f2efe9';
      ctx.beginPath();
      ctx.arc(wx + dx, cy - 10 + dy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9a978f';
      ctx.font = '500 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], wx, h - 18);
    });
    ctx.textAlign = 'left';
  } else if (index === 3) {
    // Sound Post & Mixing: Animated multi-band VU meter
    const count = 15;
    const gap = (w - 80) / count;
    for (let i = 0; i < count; i++) {
      const wave = 0.28 + 0.72 * Math.abs(Math.sin(t * (2.6 + (i % 4) * 0.7) + i * 0.55));
      const bh = 28 + wave * (h - 78);
      ctx.fillStyle = i % 3 === 0 ? '#e0aa5c' : 'rgba(242,239,233,0.48)';
      ctx.fillRect(44 + i * gap, cy - bh / 2, 12, bh);
    }
  } else if (index === 4) {
    // Delivery & Mastering: Morphing DCP/IMF aspect frame
    const p = 0.5 + 0.5 * Math.sin(t * 1.2);
    const rw = 160 + p * 260;
    const rh = 170 - p * 56;
    ctx.strokeStyle = '#e0aa5c';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
    ctx.fillStyle = '#f2efe9';
    ctx.font = '500 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p > 0.5 ? '2.39:1 DCP' : '16:9 IMF', cx, cy + 8);
    ctx.textAlign = 'left';
  } else {
    // Trailers & Social Cutdowns: Staggered 16:9 / 4:5 / 9:16 frames
    const b1 = Math.sin(t * 2.2) * 10;
    const b2 = Math.sin(t * 2.2 + 1.4) * 10;
    const b3 = Math.sin(t * 2.2 + 2.8) * 10;
    ctx.strokeStyle = 'rgba(242,239,233,0.4)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(48, cy - 52 + b1, 168, 104);
    ctx.fillStyle = 'rgba(192,138,62,0.18)';
    ctx.fillRect(246, cy - 72 + b2, 108, 144);
    ctx.strokeStyle = '#c08a3e';
    ctx.strokeRect(246, cy - 72 + b2, 108, 144);
    ctx.strokeStyle = '#e0aa5c';
    ctx.strokeRect(386, cy - 88 + b3, 82, 176);

    ctx.fillStyle = '#f2efe9';
    ctx.font = '500 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('16:9', 132, cy + 6 + b1);
    ctx.fillText('4:5', 300, cy + 6 + b2);
    ctx.fillText('9:16', 427, cy + 6 + b3);
    ctx.textAlign = 'left';
  }

  ctx.restore();
}

function drawServiceCard(canvas, service, index, t) {
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 880);
  grad.addColorStop(0, '#181614');
  grad.addColorStop(1, '#0e0d0c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 880);

  ctx.fillStyle = '#c08a3e';
  ctx.fillRect(0, 0, 640, 8);
  ctx.strokeStyle = 'rgba(192,138,62,0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 584, 824);

  // Header timecode
  ctx.fillStyle = '#e0aa5c';
  ctx.font = '500 22px monospace';
  ctx.fillText(`CH ${String(index + 1).padStart(2, '0')} · ${service.tc}`, 64, 88);

  // Live animated graphic directly inside the card!
  drawGraphic(ctx, index, t, 64, 128, 512, 240);

  // Title
  ctx.fillStyle = '#f2efe9';
  ctx.font = '400 50px Georgia, serif';
  const words = service.title.split(' ');
  let line = '';
  let y = 442;
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 510) {
      ctx.fillText(line, 64, y);
      line = w;
      y += 60;
    } else {
      line = test;
    }
  });
  if (line) ctx.fillText(line, 64, y);

  // Brass divider
  ctx.fillStyle = 'rgba(192,138,62,0.55)';
  ctx.fillRect(64, y + 28, 120, 2);

  // Description
  ctx.fillStyle = '#b4b0a6';
  ctx.font = '400 24px system-ui, sans-serif';
  const dWords = service.desc.split(' ');
  let dLine = '';
  let dy = y + 78;
  dWords.forEach((w) => {
    const test = dLine ? `${dLine} ${w}` : w;
    if (ctx.measureText(test).width > 510) {
      ctx.fillText(dLine, 64, dy);
      dLine = w;
      dy += 36;
    } else {
      dLine = test;
    }
  });
  if (dLine) ctx.fillText(dLine, 64, dy);

  ctx.fillStyle = 'rgba(242,239,233,0.42)';
  ctx.font = '400 18px monospace';
  ctx.fillText('IMAGOFILM PRODUCTIONS · JHB', 64, 804);
}

export default function ServicesHall({ onClose }) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    angle: 0,
    targetAngle: 0,
    headX: 0,
    headY: 0,
    targetHeadX: 0,
    targetHeadY: 0,
    isDragging: false,
    lastX: 0,
  });
  const [activeIdx, setActiveIdx] = useState(0);

  const stepTo = (idx) => {
    const step = (Math.PI * 2) / SERVICES.length;
    const current = stateRef.current.targetAngle;
    const desired = -idx * step;
    let diff = desired - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    stateRef.current.targetAngle = current + diff;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth;
    const h = container.clientHeight;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f0e11');
    scene.fog = new THREE.FogExp2('#0f0e11', 0.032);

    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 100);
    camera.position.set(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const radius = 5.8;
    scene.add(new THREE.AmbientLight('#f7f0e4', 1.2));
    const spot = new THREE.SpotLight('#f2c886', 4.5, 24, Math.PI / 2.6, 0.65, 1.1);
    spot.position.set(0, 4.8, 0.4);
    scene.add(spot);

    const ring = new THREE.Group();
    scene.add(ring);

    const cardTextures = [];
    const step = (Math.PI * 2) / SERVICES.length;
    SERVICES.forEach((svc, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 880;
      drawServiceCard(canvas, svc, idx, 0);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      cardTextures.push({ canvas, tex, svc, idx });

      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: '#ffffff',
        emissiveIntensity: 0.25,
        roughness: 0.42,
        metalness: 0.08,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 3.38), mat);
      const theta = idx * step;
      mesh.position.set(Math.sin(theta) * radius, 0.22, -Math.cos(theta) * radius);
      mesh.rotation.y = -theta;
      ring.add(mesh);
    });

    const onPointerDown = (e) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastX = e.clientX;
    };
    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      stateRef.current.targetHeadX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      stateRef.current.targetHeadY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (stateRef.current.isDragging) {
        const dx = e.clientX - stateRef.current.lastX;
        stateRef.current.lastX = e.clientX;
        stateRef.current.targetAngle += dx * 0.0045;
      }
    };
    const onPointerUp = () => {
      stateRef.current.isDragging = false;
    };
    const onWheel = (e) => {
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      stateRef.current.targetAngle -= delta * 0.0012;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    let lastIdx = -1;
    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const t = now * 0.001;
      const s = stateRef.current;

      // Redraw live animations right onto each 3D card surface
      cardTextures.forEach(({ canvas, tex, svc, idx }) => {
        drawServiceCard(canvas, svc, idx, t);
        tex.needsUpdate = true;
      });

      if (!s.isDragging) s.targetAngle -= 0.00045;
      s.angle += (s.targetAngle - s.angle) * 0.08;
      ring.rotation.y = -s.angle;

      s.headX += (s.targetHeadX - s.headX) * 0.055;
      s.headY += (s.targetHeadY - s.headY) * 0.055;
      camera.position.x = s.headX * 0.28;
      camera.position.y = 0.15 + s.headY * 0.18;
      camera.lookAt(s.headX * 0.9, 0.2 + s.headY * 0.4, -5.8);

      let raw = Math.round(-s.angle / step) % SERVICES.length;
      if (raw < 0) raw += SERVICES.length;
      if (raw !== lastIdx) {
        lastIdx = raw;
        setActiveIdx(raw);
      }
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const current = SERVICES[activeIdx] || SERVICES[0];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 85, background: '#0f0e11' }}>
      <div ref={mountRef} style={{ position: 'absolute', inset: 0, cursor: 'grab' }} />
      <div className="hall-vignette" />

      <div style={{ position: 'fixed', top: 24, left: 24, zIndex: 90 }}>
        <button className="back-btn" onClick={onClose} style={{ marginBottom: 0 }}>
          <ArrowLeft size={14} /> Back to Hallway
        </button>
      </div>

      <div className="hall-hud">
        <div className="hall-kicker">
          {current.tc} · {String(activeIdx + 1).padStart(2, '0')} / {String(SERVICES.length).padStart(2, '0')}
        </div>
        <h1 className="hall-title">{current.title}</h1>
      </div>

      <div className="hall-nav">
        <div className="hall-arrows">
          <button
            className="icon-btn"
            onClick={() => stepTo((activeIdx - 1 + SERVICES.length) % SERVICES.length)}
            aria-label="Previous service"
          >
            <ArrowLeft size={15} />
          </button>
          <button
            className="icon-btn"
            onClick={() => stepTo((activeIdx + 1) % SERVICES.length)}
            aria-label="Next service"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
