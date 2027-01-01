import * as THREE from 'three';

const R = 1.8;
const toRad = (d) => (d * Math.PI) / 180;

// lat/lon -> unit vector. Matches the focus() maths below.
export function latLonToVec(lat, lon, r = 1) {
  const phi = toRad(lat);
  const lam = toRad(lon);
  return new THREE.Vector3(Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)).multiplyScalar(r);
}

function angleDiff(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function loadLandPoints(url, count) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = 1024, h = 512;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      let data;
      try { data = ctx.getImageData(0, 0, w, h).data; } catch { resolve(new Float32Array(0)); return; }
      const pts = [];
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const lat = Math.asin(y);
        const lon = ((i * golden) % (Math.PI * 2)) - Math.PI;
        const u = (lon + Math.PI) / (Math.PI * 2);
        const v = 0.5 - lat / Math.PI;
        const px = Math.min(w - 1, Math.floor(u * w));
        const py = Math.min(h - 1, Math.floor(v * h));
        const b = data[(py * w + px) * 4];
        // specular map: oceans bright (255), land/islands dark (<140)
        if (b < 140) pts.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
      }
      resolve(new Float32Array(pts));
    };
    img.onerror = () => resolve(new Float32Array(0));
    img.src = url;
  });
}

function buildGraticule(radius) {
  const verts = [];
  // Latitude rings every 20° from -60° to 60°
  for (let lat = -60; lat <= 60; lat += 20) {
    for (let lon = 0; lon < 360; lon += 4) {
      const a = latLonToVec(lat, lon, radius);
      const b = latLonToVec(lat, lon + 4, radius);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  // Longitude meridians every 20° from 0° to 340°
  for (let lon = 0; lon < 360; lon += 20) {
    for (let lat = -80; lat < 80; lat += 4) {
      const a = latLonToVec(lat, lon, radius);
      const b = latLonToVec(lat + 4, lon, radius);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: 0x45cbe8, transparent: true, opacity: 0.13, depthWrite: false })
  );
}

export function createGlobe({ canvas, dests, origins, labels, rtl = true, mapUrl }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 7.1);

  const root = new THREE.Group(); // centered & scaled by layout
  scene.add(root);
  const globe = new THREE.Group(); // rotated
  root.add(globe);

  // Start facing Europe / Middle East / Asia
  const state = {
    rtl,
    active: true,
    focus: 0,
    mode: 'world',
    yaw: -0.66, pitch: 0.44,
    dragYaw: 0, dragPitch: 0, dragging: false, vel: 0,
    px: 0, py: 0,
    pos: new THREE.Vector3(),
    posT: new THREE.Vector3(),
    sc: 1, scT: 1,
    time: 0,
  };

  // ---------- deep petrol-ocean core sphere (opaque so it renders before transparent dots/graticule) ----------
  const coreMat = new THREE.ShaderMaterial({
    transparent: false,
    uniforms: {},
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV;
      void main(){
        float f = pow(1.-max(dot(vN,vV),0.), 2.5);
        float lit = smoothstep(-0.55, 0.95, vN.y*0.52 + vN.x*0.42);
        vec3 base = mix(vec3(0.020, 0.115, 0.195), vec3(0.055, 0.275, 0.420), lit);
        vec3 rim = vec3(0.20, 0.79, 0.93);
        gl_FragColor = vec4(base + rim*f*0.62, 1.0);
      }`,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(R * 0.992, 96, 96), coreMat);
  core.renderOrder = 0;
  globe.add(core);

  // ---------- latitude / longitude graticule ----------
  const grat = buildGraticule(R * 0.996);
  grat.renderOrder = 1;
  globe.add(grat);

  // ---------- turquoise atmosphere halo ----------
  const atmos = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.16, 96, 96),
    new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV;
        void main(){
          float f = pow(max(dot(-vN, vV),0.), 3.1);
          gl_FragColor = vec4(vec3(0.16, 0.76, 0.90)*f*0.58, f*0.58);
        }`,
    })
  );
  root.add(atmos);

  // ---------- turquoise-cyan land dots ----------
  const dotMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aRand; uniform float uTime; uniform float uPx; varying float vA; varying float vF;
      void main(){
        vec4 wp = modelMatrix*vec4(position,1.);
        vec3 n = normalize((modelMatrix*vec4(normalize(position),0.)).xyz);
        vec3 v = normalize(cameraPosition-wp.xyz);
        float f = dot(n,v); vF = f;
        float tw = 0.88+0.12*sin(uTime*1.3+aRand*40.);
        vA = mix(0.18,1.0,smoothstep(-0.05,0.34,f))*tw;
        vec4 mv = viewMatrix*wp;
        gl_PointSize = uPx*(2.5+aRand*1.2)*(7.1/-mv.z)*1.15;
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vA; varying float vF;
      void main(){
        vec2 c = gl_PointCoord-.5; float d = length(c); if(d>.5) discard;
        float a = smoothstep(.5, .08, d)*vA;
        vec3 col = mix(vec3(0.20, 0.70, 0.86), vec3(0.56, 0.94, 1.0), smoothstep(0.0, 0.88, vF));
        gl_FragColor = vec4(col, a);
      }`,
  });
  let dots = null;

  const ready = loadLandPoints(mapUrl, 175000).then((pos) => {
    const n = pos.length / 3;
    const g = new THREE.BufferGeometry();
    for (let i = 0; i < pos.length; i++) pos[i] *= R * 1.002;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rnd = new Float32Array(n);
    for (let i = 0; i < n; i++) rnd[i] = Math.random();
    g.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
    dots = new THREE.Points(g, dotMat);
    dots.renderOrder = 2;
    globe.add(dots);
  });

  // ---------- golden-yellow markers & beacons ----------
  const markers = [];
  const outerGeo = new THREE.SphereGeometry(0.040, 16, 16);
  const innerGeo = new THREE.SphereGeometry(0.020, 14, 14);
  const ringGeo = new THREE.RingGeometry(0.055, 0.068, 48);
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xffc72c });
  const coreDotMat = new THREE.MeshBasicMaterial({ color: 0xfff6d6 });
  const hubMat = new THREE.MeshBasicMaterial({ color: 0x7ee8fa });

  function makeMarker(lat, lon, main) {
    const g = new THREE.Group();
    const n = latLonToVec(lat, lon, 1);
    g.position.copy(n).multiplyScalar(R);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);

    const beacon = new THREE.Group();
    const outer = new THREE.Mesh(outerGeo, main ? goldMat : hubMat);
    outer.scale.setScalar(main ? 1 : 0.78);
    beacon.add(outer);
    const inner = new THREE.Mesh(innerGeo, coreDotMat);
    inner.position.z = 0.014;
    beacon.add(inner);
    g.add(beacon);

    const rings = [];
    for (let i = 0; i < 2; i++) {
      const rm = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: 0xffc72c, transparent: true, side: THREE.DoubleSide, depthWrite: false })
      );
      g.add(rm);
      rings.push(rm);
    }
    globe.add(g);
    return { g, beacon, rings, lat, lon, n, main };
  }

  dests.forEach((d) => { const m = makeMarker(d.lat, d.lon, true); m.dest = d; markers.push(m); });
  const hubs = origins.map((o) => makeMarker(o.lat, o.lon, false));

  // ---------- flight arcs + planes ----------
  const arcs = [];
  function arcPoints(a, b, segs = 80) {
    const A = latLonToVec(a.lat, a.lon, 1), B = latLonToVec(b.lat, b.lon, 1);
    const ang = A.angleTo(B);
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = new THREE.Vector3().copy(A).multiplyScalar(Math.sin((1 - t) * ang)).addScaledVector(B, Math.sin(t * ang)).divideScalar(Math.sin(ang));
      p.normalize().multiplyScalar(R * (1 + 0.02 + 0.24 * (ang / Math.PI) * Math.sin(Math.PI * t) * 1.65));
      pts.push(p);
    }
    return pts;
  }
  const arcMat = (seed) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uOn: { value: 0.4 } },
    vertexShader: `attribute float aT; varying float vT; void main(){ vT=aT; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);} `,
    fragmentShader: `uniform float uTime; uniform float uSeed; uniform float uOn; varying float vT;
      void main(){
        float h = fract(uTime*0.18+uSeed); float d = abs(vT-h); d = min(d,1.-d);
        float head = smoothstep(0.18,0.0,d); float base = 0.36;
        vec3 col = mix(vec3(1.0, 0.78, 0.18), vec3(1.0, 0.96, 0.78), head);
        gl_FragColor = vec4(col, clamp((base+head*0.90)*uOn, 0.0, 1.0));
      }`,
  });
  const planeGeoParts = () => {
    const body = new THREE.ConeGeometry(0.015, 0.105, 10); body.rotateX(Math.PI / 2);
    const wing = new THREE.BoxGeometry(0.105, 0.004, 0.03); wing.translate(0, 0, -0.005);
    const tail = new THREE.BoxGeometry(0.042, 0.004, 0.017); tail.translate(0, 0, -0.043);
    const fin = new THREE.BoxGeometry(0.004, 0.024, 0.019); fin.translate(0, 0.012, -0.043);
    return [body, wing, tail, fin];
  };
  const planeMat = new THREE.MeshBasicMaterial({ color: 0xfff6d6 });
  dests.forEach((d, i) => {
    const o = origins[0];
    const pts = arcPoints(o, d);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(pts.map((_, k) => k / (pts.length - 1))), 1));
    const seed = (i * 0.137) % 1;
    const mat = arcMat(seed);
    const line = new THREE.Line(g, mat);
    globe.add(line);
    const plane = new THREE.Group();
    planeGeoParts().forEach((geo) => plane.add(new THREE.Mesh(geo, planeMat)));
    plane.scale.setScalar(1.05);
    globe.add(plane);
    arcs.push({ pts, mat, plane, seed, speed: 0.042 + (i % 5) * 0.004, dest: d });
  });
  const _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
  function placePlane(arc, t) {
    const n = arc.pts.length - 1;
    const f = t * n; const i = Math.min(n - 1, Math.floor(f)); const k = f - i;
    const p = arc.pts[i].clone().lerp(arc.pts[i + 1], k);
    _z.copy(arc.pts[i + 1]).sub(arc.pts[i]).normalize();
    _y.copy(p).normalize();
    _x.crossVectors(_y, _z).normalize();
    _y.crossVectors(_z, _x).normalize();
    _m.makeBasis(_x, _y, _z);
    arc.plane.quaternion.setFromRotationMatrix(_m);
    arc.plane.position.copy(p);
  }

  // ---------- subtle cyan-teal orbit rings + golden satellites ----------
  const orbits = [];
  [[R * 1.44, 0.5, 0.2, 0.16], [R * 1.68, -0.35, 0.9, 0.09]].forEach(([r, tx, tz, op], idx) => {
    const geo = new THREE.RingGeometry(r, r + 0.004, 220);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x3ec6e8, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
    mesh.rotation.set(Math.PI / 2 + tx, 0, tz);
    root.add(mesh);
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), goldMat);
    mesh.add(sat);
    orbits.push({ mesh, sat, r, sp: idx ? -0.16 : 0.24, ph: idx * 2 });
  });

  // ---------- subtle distant sky motes ----------
  {
    const N = 320, p = new Float32Array(N * 3), s = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(14 + Math.random() * 10);
      p.set([v.x, v.y, v.z], i * 3); s[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute float aRand; uniform float uTime; uniform float uPx; varying float vA;
        void main(){ vA = 0.25+0.75*(0.5+0.5*sin(uTime*(0.4+aRand)+aRand*60.)); vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = uPx*(0.9+aRand*1.3); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(0.65, 0.92, 1.0, vA*smoothstep(.5,.0,d)*0.25); }`,
    });
    const stars = new THREE.Points(g, m);
    scene.add(stars);
    state.stars = stars; state.starMat = m;
  }

  // ---------- centered layout inside .world-stage ----------
  let W = 1, H = 1;
  function layout() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    applyTargets();
  }
  function applyTargets() {
    const visH = 2 * Math.tan(toRad(camera.fov / 2)) * camera.position.z;
    const visW = visH * camera.aspect;
    const sc = Math.min(1.04, (Math.min(visW, visH) * 0.88) / (2 * R * 1.16));
    state.posT.set(0, 0, 0);
    state.scT = sc;
  }

  function setMode(mode) { state.mode = mode; applyTargets(); }
  function setFocus(idx) { state.focus = idx; arcs.forEach((a, i) => { a.on = idx === null || idx === i; }); }
  function setRtl(v) { state.rtl = v; applyTargets(); }
  function setActive(v) { state.active = v; }
  function resetView() {
    state.focus = null;
    state.dragYaw = 0;
    state.dragPitch = 0;
    state.vel = 0;
  }

  // ---------- input (scoped to .world-stage) ----------
  let last = { x: 0, y: 0 };
  const stageEl = canvas.parentElement;
  const interactive = 'a,button,input,select,textarea,label,[data-nodrag]';
  stageEl.addEventListener('pointerdown', (e) => {
    if (!state.active || e.target.closest(interactive)) return;
    state.dragging = true; last = { x: e.clientX, y: e.clientY }; state.vel = 0;
  });
  window.addEventListener('pointermove', (e) => {
    state.px = (e.clientX / window.innerWidth - 0.5) * 2;
    state.py = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!state.dragging) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    last = { x: e.clientX, y: e.clientY };
    state.dragYaw += dx * 0.007; state.vel = dx * 0.006;
    state.dragPitch = THREE.MathUtils.clamp(state.dragPitch + dy * 0.005, -0.75, 0.75);
  });
  const up = () => { state.dragging = false; };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);

  // ---------- loop ----------
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  function frame() {
    requestAnimationFrame(frame);
    if (!state.active) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    state.time += dt;
    const t = state.time;

    // rotation
    if (state.focus !== null) {
      const d = dests[state.focus];
      const ty = -toRad(d.lon), tp = toRad(d.lat) * 0.86 + 0.08;
      state.yaw += angleDiff(state.yaw, ty) * Math.min(1, dt * 3.6);
      state.pitch += (tp - state.pitch) * Math.min(1, dt * 3.6);
      if (!state.dragging) { state.dragYaw *= 0.93; state.dragPitch *= 0.93; }
    } else {
      state.yaw += dt * 0.08 + (state.dragging ? 0 : state.vel * 0.9);
      state.vel *= 0.94;
      if (!state.dragging) state.dragPitch *= 0.97;
      state.pitch += (0.40 - state.pitch) * Math.min(1, dt * 1.5);
    }
    const yawDraw = state.yaw + (state.focus !== null ? state.dragYaw : 0) + state.px * 0.04;
    if (state.focus === null && state.dragging) { state.yaw += state.dragYaw; state.dragYaw = 0; }
    globe.rotation.set(state.pitch + state.dragPitch + state.py * 0.03, yawDraw, 0, 'XYZ');

    // layout easing
    state.pos.lerp(state.posT, Math.min(1, dt * 4));
    state.sc += (state.scT - state.sc) * Math.min(1, dt * 4);
    root.position.copy(state.pos);
    root.scale.setScalar(state.sc);
    root.rotation.set(state.py * -0.025, state.px * 0.04, 0);

    dotMat.uniforms.uTime.value = t;
    state.starMat.uniforms.uTime.value = t;
    state.stars.rotation.y = t * 0.004;

    // markers pulse
    markers.forEach((m, i) => {
      const isFoc = state.focus === i;
      const active = state.focus === null || isFoc;
      m.rings.forEach((r, k) => {
        const p = ((t * 0.55 + k * 0.5 + i * 0.13) % 1);
        r.scale.setScalar(1 + p * (isFoc ? 4.4 : 2.3));
        r.material.opacity = (1 - p) * (isFoc ? 0.92 : active ? 0.55 : 0.16);
      });
      m.beacon.scale.setScalar((isFoc ? 1.55 : 0.96) + Math.sin(t * 3 + i) * 0.06);
    });
    hubs.forEach((h) => h.rings.forEach((r, k) => {
      const p = ((t * 0.42 + k * 0.5) % 1);
      r.scale.setScalar(1 + p * 2.1);
      r.material.opacity = (1 - p) * 0.50;
    }));

    // arcs + planes
    arcs.forEach((a, i) => {
      const on = state.focus === null ? 0.52 : state.focus === i ? 1.25 : 0.12;
      a.mat.uniforms.uOn.value += (on - a.mat.uniforms.uOn.value) * Math.min(1, dt * 4);
      a.mat.uniforms.uTime.value = t;
      const tt = (t * a.speed * 2 + a.seed) % 1;
      placePlane(a, tt);
      a.plane.visible = state.focus === null || state.focus === i;
      const s = Math.sin(Math.PI * tt);
      a.plane.scale.setScalar(1.05 * Math.min(1, s * 6));
    });

    // satellites
    orbits.forEach((o) => {
      const a = t * o.sp + o.ph;
      o.sat.position.set(Math.cos(a) * o.r, Math.sin(a) * o.r, 0);
    });

    // labels inside .world-stage
    const mobile = W < 440;
    const pillW = mobile ? 96 : 138;
    const pillH = mobile ? 30 : 36;
    const computed = labels.map((l) => {
      const mk = l.kind === 'dest' ? markers[l.index] : hubs[l.index];
      tmp.copy(mk.g.position).applyMatrix4(globe.matrixWorld);
      const worldN = mk.n.clone().transformDirection(globe.matrixWorld);
      const toCam = camera.position.clone().sub(tmp).normalize();
      const facing = worldN.dot(toCam);
      const p = tmp.clone().project(camera);
      const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
      const isFocused = state.focus !== null && l.kind === 'dest' && state.focus === l.index;
      const flip = state.rtl ? (x - 14 - pillW < 10) : (x + 14 + pillW > W - 10);
      const goesLeft = state.rtl ? !flip : flip;
      const boxCx = goesLeft ? (x - 14 - pillW * 0.5) : (x + 14 + pillW * 0.5);
      const inBounds = isFocused
        ? (x > 16 && x < W - 16 && y > 16 && y < H - 16)
        : (boxCx - pillW * 0.5 > 6 && boxCx + pillW * 0.5 < W - 6 && y > 18 && y < H - 18);
      const prio = isFocused ? 100 : l.kind === 'hub' ? 40 : facing;
      return { l, x, y, boxCx, flip, facing, isFocused, inBounds, prio };
    });

    computed.sort((a, b) => b.prio - a.prio);
    const placed = [];
    computed.forEach((item) => {
      const { l, x, y, boxCx, flip, facing, isFocused, inBounds } = item;
      l.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      l.el.classList.toggle('is-focused', isFocused);
      l.el.classList.toggle('is-flip', flip);
      let vis = facing > (isFocused ? 0.05 : 0.30) && state.active && inBounds;
      if (vis && !isFocused) {
        for (const q of placed) {
          if (Math.abs(boxCx - q.boxCx) < pillW * 0.92 && Math.abs(y - q.y) < pillH) {
            vis = false;
            break;
          }
        }
      }
      if (vis) placed.push({ boxCx, y });
      const focusDim = state.focus !== null && l.kind === 'dest' && !isFocused;
      l.el.style.opacity = vis ? (focusDim ? 0.32 : 1) : 0;
      l.el.style.pointerEvents = vis ? 'auto' : 'none';
    });

    renderer.render(scene, camera);
  }
  frame();

  window.addEventListener('resize', layout);
  new ResizeObserver(layout).observe(canvas.parentElement);
  layout();

  return { ready, setFocus, setMode, setRtl, setActive, layout, resetView };
}
