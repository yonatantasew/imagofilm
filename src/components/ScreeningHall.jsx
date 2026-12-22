import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const GLARE_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLARE_FRAG = `
  uniform float uRoom;
  varying vec2 vUv;
  void main() {
    float band = smoothstep(0.42, 0.0, abs((vUv.x - vUv.y * 0.55) - 0.28));
    float fall = smoothstep(0.0, 0.55, vUv.y);
    gl_FragColor = vec4(vec3(0.88, 0.78, 0.62), band * fall * (0.09 + uRoom * 0.08));
  }
`;

const SHADOW_FRAG = `
  uniform vec2 uHalf;
  uniform float uRadius;
  uniform float uSpread;
  uniform float uPlane;
  varying vec2 vUv;
  float rbox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * uPlane;
    float d = rbox(p, uHalf, uRadius);
    float a = smoothstep(uSpread, 0.0, d) * 0.7 * step(0.0, d);
    gl_FragColor = vec4(0.0, 0.0, 0.0, a);
  }
`;

export default function ScreeningHall({
  films,
  theme,
  activeIndex,
  onActiveChange,
  onSelectFilm,
  focusSignal,
}) {
  const mountRef = useRef(null);
  const pillRef = useRef(null);

  const POSTER_SPACING = 5.2;
  const START_Z = 5.8;
  const minZ = -((films.length - 1) * POSTER_SPACING + 2.0);
  const maxZ = START_Z + 1.5;

  const stateRef = useRef({
    camZ: START_Z,
    targetZ: START_Z,
    focusBlend: 0,
    focusSide: 1,
    focusPosterZ: 0,
    headX: 0,
    headY: 0,
    targetHeadX: 0,
    targetHeadY: 0,
    isDragging: false,
    lastY: 0,
    lastX: 0,
    dragDistance: 0,
    hoveredIdx: -1,
    focusedIdx: -1,
    room: theme === 'light' ? 1 : 0,
    targetRoom: theme === 'light' ? 1 : 0,
    lastClickTime: 0,
    lastClickIdx: -1,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [hoveredFilm, setHoveredFilm] = useState(false);
  const [focusedIdx, setFocusedIdx] = useState(-1);

  useEffect(() => {
    stateRef.current.targetRoom = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    if (!focusSignal) return;
    const idx = focusSignal.index;
    const posterZ = -idx * POSTER_SPACING;
    const side = idx % 2 === 0 ? -1 : 1;
    stateRef.current.targetZ = posterZ;
    stateRef.current.focusSide = side;
    stateRef.current.focusPosterZ = posterZ;
    stateRef.current.focusedIdx = idx;
    setFocusedIdx(idx);
  }, [focusSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme === 'light' ? '#ebe6dc' : '#100f12');
    scene.fog = new THREE.FogExp2(theme === 'light' ? '#ebe6dc' : '#100f12', 0.026);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0.15, START_Z);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const halfWidth = 3.6;
    const wallHeight = 5.4;
    const hallLen = films.length * POSTER_SPACING + 16;
    const hallCenterZ = -hallLen / 2 + 8;

    const wallMat = new THREE.MeshStandardMaterial({
      color: theme === 'light' ? '#e5dfd4' : '#121214',
      roughness: 0.9,
      metalness: 0.04,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: theme === 'light' ? '#d9d2c5' : '#0c0c0e',
      roughness: 0.35,
      metalness: 0.25,
    });
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: theme === 'light' ? '#ece7dd' : '#0a0a0c',
      roughness: 0.95,
      metalness: 0.02,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#c08a3e',
      roughness: 0.32,
      metalness: 0.85,
      emissive: '#3d280d',
      emissiveIntensity: 0.35,
    });

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, wallHeight), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-halfWidth, 0.4, hallCenterZ);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, wallHeight), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(halfWidth, 0.4, hallCenterZ);
    scene.add(rightWall);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(halfWidth * 2 + 0.5, hallLen), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -2.3, hallCenterZ);
    scene.add(floor);

    const railGeo = new THREE.BoxGeometry(0.05, 0.02, hallLen);
    const leftRail = new THREE.Mesh(railGeo, brassMat);
    leftRail.position.set(-1.35, -2.28, hallCenterZ);
    scene.add(leftRail);
    const rightRail = new THREE.Mesh(railGeo, brassMat);
    rightRail.position.set(1.35, -2.28, hallCenterZ);
    scene.add(rightRail);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfWidth * 2 + 0.5, hallLen), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.1, hallCenterZ);
    scene.add(ceiling);

    // Architectural warm cinema downlight pucks (no vertical poles)
    const puckTrimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24);
    const puckLensGeo = new THREE.CircleGeometry(0.18, 24);
    const puckLensMat = new THREE.MeshBasicMaterial({ color: '#ffdfa8' });

    for (let z = 3.5; z >= -hallLen + 10; z -= 5.2) {
      const trim = new THREE.Mesh(puckTrimGeo, brassMat);
      trim.position.set(0, 3.06, z);
      scene.add(trim);

      const lens = new THREE.Mesh(puckLensGeo, puckLensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 3.035, z);
      scene.add(lens);

      const poolLight = new THREE.PointLight('#f5cb86', 4.5, 11, 1.4);
      poolLight.position.set(0, 2.75, z);
      scene.add(poolLight);
    }

    // End-of-hallway neon marquee board with proportional Imagofilm logo
    const endZ = -(films.length * POSTER_SPACING + 4);
    const endWall = new THREE.Mesh(new THREE.PlaneGeometry(halfWidth * 2 + 0.5, wallHeight), wallMat);
    endWall.position.set(0, 0.4, endZ);
    scene.add(endWall);

    const loader = new THREE.TextureLoader();

    const boardMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 3.5, 0.14),
      new THREE.MeshStandardMaterial({ color: '#0e0d0c', roughness: 0.35, metalness: 0.4 })
    );
    boardMesh.position.set(0, 0.45, endZ + 0.1);
    scene.add(boardMesh);

    const neonMat = new THREE.MeshBasicMaterial({ color: '#f2b85e' });
    const barThick = 0.045;
    const hBar = new THREE.BoxGeometry(3.62, barThick, 0.04);
    const vBar = new THREE.BoxGeometry(barThick, 3.62, 0.04);
    const topNeon = new THREE.Mesh(hBar, neonMat);
    topNeon.position.set(0, 2.22, endZ + 0.16);
    scene.add(topNeon);
    const botNeon = new THREE.Mesh(hBar, neonMat);
    botNeon.position.set(0, -1.32, endZ + 0.16);
    scene.add(botNeon);
    const lNeon = new THREE.Mesh(vBar, neonMat);
    lNeon.position.set(-1.79, 0.45, endZ + 0.16);
    scene.add(lNeon);
    const rNeon = new THREE.Mesh(vBar, neonMat);
    rNeon.position.set(1.79, 0.45, endZ + 0.16);
    scene.add(rNeon);

    const haloMat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: GLARE_VERT,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          float d = length((vUv - 0.5) * 2.0);
          float a = smoothstep(1.0, 0.15, d) * 0.42;
          gl_FragColor = vec4(0.95, 0.68, 0.28, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), haloMat);
    haloMesh.position.set(0, 0.45, endZ + 0.03);
    scene.add(haloMesh);

    const logoMat = new THREE.MeshBasicMaterial({ transparent: true, color: '#fff4dc' });
    loader.load('./images/imagofilm-logo-light.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      logoMat.map = tex;
      logoMat.needsUpdate = true;
    });
    const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.4), logoMat);
    logoMesh.position.set(0, 0.45, endZ + 0.2);
    scene.add(logoMesh);

    const endLight = new THREE.PointLight('#f5b95b', 10, 14, 1.3);
    endLight.position.set(0, 0.45, endZ + 2.2);
    scene.add(endLight);

    const ambient = new THREE.AmbientLight('#f7f0e4', 1.25);
    scene.add(ambient);

    const glareMaterials = [];
    const interactiveMeshes = [];

    films.forEach((film, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      const z = -idx * POSTER_SPACING;

      const frameGroup = new THREE.Group();
      frameGroup.position.set(side * (halfWidth - 0.12), 0.25, z);
      frameGroup.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

      const posterW = 2.0;
      const posterH = 3.0;

      const shadowPlane = 4.0;
      const shadowMat = new THREE.ShaderMaterial({
        uniforms: {
          uHalf: { value: new THREE.Vector2(posterW * 0.5 + 0.08, posterH * 0.5 + 0.08) },
          uRadius: { value: 0.08 },
          uSpread: { value: 0.55 },
          uPlane: { value: shadowPlane },
        },
        vertexShader: GLARE_VERT,
        fragmentShader: SHADOW_FRAG,
        transparent: true,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(shadowPlane, shadowPlane), shadowMat);
      shadowMesh.position.z = -0.06;
      frameGroup.add(shadowMesh);

      const bezelMat = new THREE.MeshStandardMaterial({
        color: '#181715',
        roughness: 0.42,
        metalness: 0.6,
      });
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(posterW + 0.18, posterH + 0.18, 0.08), bezelMat);
      bezel.position.z = 0.0;
      frameGroup.add(bezel);

      const posterMat = new THREE.MeshStandardMaterial({
        color: '#221f1c',
        roughness: 0.42,
        metalness: 0.04,
        emissive: '#ffffff',
        emissiveIntensity: 0.28,
      });
      loader.load(film.poster, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        posterMat.color.set('#ffffff');
        posterMat.map = tex;
        posterMat.emissiveMap = tex;
        posterMat.needsUpdate = true;
      });

      const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(posterW, posterH), posterMat);
      posterMesh.position.z = 0.06;
      posterMesh.userData = { filmIndex: idx };
      frameGroup.add(posterMesh);
      interactiveMeshes.push(posterMesh);

      const glareMat = new THREE.ShaderMaterial({
        uniforms: { uRoom: { value: stateRef.current.room } },
        vertexShader: GLARE_VERT,
        fragmentShader: GLARE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      glareMaterials.push(glareMat);
      const glareMesh = new THREE.Mesh(new THREE.PlaneGeometry(posterW, posterH), glareMat);
      glareMesh.position.z = 0.085;
      frameGroup.add(glareMesh);

      const posterLight = new THREE.PointLight('#ffdfaa', 6.5, 9.5, 1.35);
      posterLight.position.set(side * (halfWidth - 1.55), 1.9, z);
      scene.add(posterLight);

      scene.add(frameGroup);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);

    const updateCursorPill = (e, text) => {
      if (!pillRef.current) return;
      pillRef.current.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY + 14}px, 0)`;
      if (text) {
        pillRef.current.textContent = text;
        pillRef.current.classList.add('visible');
      } else {
        pillRef.current.classList.remove('visible');
      }
    };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      stateRef.current.targetHeadX = pointer.x;
      stateRef.current.targetHeadY = pointer.y;

      if (stateRef.current.isDragging) {
        const dy = e.clientY - stateRef.current.lastY;
        const dx = e.clientX - stateRef.current.lastX;
        stateRef.current.lastY = e.clientY;
        stateRef.current.lastX = e.clientX;
        stateRef.current.dragDistance += Math.abs(dy) + Math.abs(dx);
        const delta = Math.abs(dy) > Math.abs(dx) ? dy : dx;
        stateRef.current.targetZ = Math.max(
          minZ,
          Math.min(maxZ, stateRef.current.targetZ + delta * 0.028)
        );
        if (stateRef.current.dragDistance > 8 && stateRef.current.focusedIdx !== -1) {
          stateRef.current.focusedIdx = -1;
          setFocusedIdx(-1);
        }
        updateCursorPill(e, null);
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.filmIndex;
        stateRef.current.hoveredIdx = idx;
        setHoveredFilm(true);
        updateCursorPill(e, stateRef.current.focusedIdx === idx ? 'Open screening' : 'Step closer');
      } else {
        stateRef.current.hoveredIdx = -1;
        setHoveredFilm(false);
        updateCursorPill(e, null);
      }
    };

    const onPointerDown = (e) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastY = e.clientY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.dragDistance = 0;
      setIsDragging(true);
    };

    const onPointerUp = (e) => {
      const wasClick = stateRef.current.dragDistance < 8;
      stateRef.current.isDragging = false;
      setIsDragging(false);
      if (!wasClick) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);

      if (hits.length > 0) {
        const idx = hits[0].object.userData.filmIndex;
        const now = performance.now();
        const isDouble = now - stateRef.current.lastClickTime < 380 && stateRef.current.lastClickIdx === idx;
        stateRef.current.lastClickTime = now;
        stateRef.current.lastClickIdx = idx;

        if (isDouble || stateRef.current.focusedIdx === idx) {
          onSelectFilm(films[idx]);
          return;
        }

        const side = idx % 2 === 0 ? -1 : 1;
        const posterZ = -idx * POSTER_SPACING;
        stateRef.current.targetZ = posterZ;
        stateRef.current.focusSide = side;
        stateRef.current.focusPosterZ = posterZ;
        stateRef.current.focusedIdx = idx;
        setFocusedIdx(idx);
      } else if (stateRef.current.focusedIdx !== -1) {
        stateRef.current.focusedIdx = -1;
        setFocusedIdx(-1);
      }
    };

    const onWheel = (e) => {
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      stateRef.current.targetZ = Math.max(
        minZ,
        Math.min(maxZ, stateRef.current.targetZ - delta * 0.01)
      );
      if (stateRef.current.focusedIdx !== -1) {
        stateRef.current.focusedIdx = -1;
        setFocusedIdx(-1);
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && stateRef.current.focusedIdx !== -1) {
        stateRef.current.focusedIdx = -1;
        setFocusedIdx(-1);
      } else if (e.key === 'Enter' && stateRef.current.focusedIdx !== -1) {
        onSelectFilm(films[stateRef.current.focusedIdx]);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const darkBg = new THREE.Color('#100f12');
    const lightBg = new THREE.Color('#ebe6dc');
    const darkWall = new THREE.Color('#121214');
    const lightWall = new THREE.Color('#e5dfd4');
    const darkFloor = new THREE.Color('#0c0c0e');
    const lightFloor = new THREE.Color('#d9d2c5');
    const darkCeil = new THREE.Color('#0a0a0c');
    const lightCeil = new THREE.Color('#ece7dd');

    let rafId;
    let lastReportedIdx = -1;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const s = stateRef.current;

      s.camZ += (s.targetZ - s.camZ) * 0.08;
      s.headX += (s.targetHeadX - s.headX) * 0.055;
      s.headY += (s.targetHeadY - s.headY) * 0.055;

      const targetFocus = s.focusedIdx !== -1 ? 1 : 0;
      s.focusBlend += (targetFocus - s.focusBlend) * 0.075;

      const headParallax = s.isDragging ? 0.2 : s.focusedIdx !== -1 ? 0.35 : 1;

      const hallPosX = s.headX * 0.42 * headParallax;
      const hallPosY = 0.15 + s.headY * 0.22 * headParallax;
      const hallLookX = s.headX * 1.15 * headParallax;
      const hallLookY = 0.18 + s.headY * 0.65 * headParallax;
      const hallLookZ = s.camZ - 6.5;

      const posterPosX = -s.focusSide * 1.4 + s.headX * 0.22 * headParallax;
      const posterPosY = 0.25 + s.headY * 0.14 * headParallax;
      const posterLookX = s.focusSide * (halfWidth - 0.12);
      const posterLookY = 0.25 + s.headY * 0.22 * headParallax;
      const posterLookZ = s.focusPosterZ;

      const b = s.focusBlend;
      camera.position.x = hallPosX + (posterPosX - hallPosX) * b;
      camera.position.y = hallPosY + (posterPosY - hallPosY) * b;
      camera.position.z = s.camZ;
      camera.lookAt(
        hallLookX + (posterLookX - hallLookX) * b,
        hallLookY + (posterLookY - hallLookY) * b,
        hallLookZ + (posterLookZ - hallLookZ) * b
      );

      s.room += (s.targetRoom - s.room) * 0.06;
      scene.background.copy(darkBg).lerp(lightBg, s.room);
      scene.fog.color.copy(scene.background);
      wallMat.color.copy(darkWall).lerp(lightWall, s.room);
      floorMat.color.copy(darkFloor).lerp(lightFloor, s.room);
      ceilingMat.color.copy(darkCeil).lerp(lightCeil, s.room);
      glareMaterials.forEach((m) => (m.uniforms.uRoom.value = s.room));

      const rawIdx = Math.max(
        0,
        Math.min(films.length - 1, Math.round((2.6 - s.camZ) / POSTER_SPACING))
      );
      if (rawIdx !== lastReportedIdx) {
        lastReportedIdx = rawIdx;
        onActiveChange(rawIdx);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [films, onActiveChange, onSelectFilm]);

  return (
    <>
      <div
        ref={mountRef}
        className={`hall-stage ${isDragging ? 'dragging' : ''} ${hoveredFilm ? 'hovering-film' : ''}`}
      />
      <div className="hall-vignette" />
      <div ref={pillRef} className="cursor-pill">
        {focusedIdx !== -1 ? 'Open screening' : 'Step closer'}
      </div>
    </>
  );
}
