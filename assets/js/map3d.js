/**
 * 3D Iceland — Three.js terrain built from the real Natural Earth coastline.
 * Procedural relief (highlands + real glacier positions), topographic contour lines,
 * glowing animated routes, HTML markers and smooth camera moves.
 * Falls back to an SVG map when WebGL isn't available.
 */
import { ICELAND } from './iceland-outline.js';
import { DATA } from './data.js';
import { reduced, isMobile, esc } from './util.js';

const LON0 = -18.75, LAT0 = 64.97, SCALE = 2.0, COSL = Math.cos(65 * Math.PI / 180);
export const proj = (lon, lat) => [(lon - LON0) * COSL * SCALE, -(lat - LAT0) * SCALE];

const COAST = ICELAND.map(([lo, la]) => proj(lo, la));
const GLACIERS = [ // [lon, lat, radiusX, radiusZ, height]
  [-16.75, 64.42, 1.05, 0.52, 0.34], // Vatnajökull
  [-15.9, 64.25, 0.45, 0.25, 0.22],
  [-20.05, 64.66, 0.30, 0.22, 0.24], // Langjökull
  [-18.85, 64.81, 0.26, 0.20, 0.22], // Hofsjökull
  [-19.10, 63.66, 0.26, 0.15, 0.2],  // Mýrdalsjökull
  [-19.62, 63.63, 0.12, 0.07, 0.15], // Eyjafjallajökull
  [-23.78, 64.80, 0.08, 0.07, 0.17], // Snæfellsjökull
  [-18.6, 65.17, 0.14, 0.12, 0.10],  // Tungnafellsjökull-ish
];
const LABEL_LEFT = new Set(['reykjavik', 'seljalandsfoss', 'reynisfjara', 'snaefellsnes']);
const LABEL_UP = new Set(['skogafoss']);
const pinClass = slug => 'pin' + (LABEL_LEFT.has(slug) ? ' left' : LABEL_UP.has(slug) ? ' up' : '');
const pinOffset = el => el.classList.contains('left') ? 'calc(-100% + 9px), -9px' : el.classList.contains('up') ? '-50%, calc(-100% + 9px)' : '-9px, -9px';

// Approximate road waypoints so routes follow Iceland's real roads instead of crossing the interior.
const W = {
  borgarnes: [-21.92, 64.54], blonduos: [-20.28, 65.66], budardalur: [-21.77, 65.11], klaustur: [-18.06, 63.79],
  skaftafell: [-16.97, 64.02], hella: [-20.40, 63.83], hveragerdi: [-21.19, 64.0], thingvellir: [-21.12, 64.26],
  fludir: [-20.31, 64.13], godafoss: [-17.55, 65.68], vatnaleid: [-22.8, 64.86], skogar: [-19.6, 63.56],
};
const LEGS = {
  'reykjavik>akureyri': ['borgarnes', 'blonduos'], 'snaefellsnes>akureyri': ['budardalur', 'blonduos'],
  'vik>jokulsarlon': ['klaustur', 'skaftafell'], 'reykjavik>snaefellsnes': ['borgarnes', 'vatnaleid'],
  'snaefellsnes>golden-circle': ['vatnaleid', 'borgarnes', 'thingvellir'], 'golden-circle>seljalandsfoss': ['fludir', 'hella'],
  'reykjavik>golden-circle': ['thingvellir'], 'reykjavik>seljalandsfoss': ['hveragerdi', 'hella'],
  'jokulsarlon>reykjavik': ['skaftafell', 'klaustur', 'skogar', 'hella', 'hveragerdi'], 'vik>reykjavik': ['skogar', 'hella', 'hveragerdi'],
  'akureyri>myvatn': ['godafoss'], 'akureyri>reykjavik': ['blonduos', 'borgarnes'], 'myvatn>reykjavik': ['godafoss', 'blonduos', 'borgarnes'],
  'skogafoss>vik': [], 'seljalandsfoss>skogafoss': [], 'golden-circle>reykjavik': ['thingvellir'],
};
function legWaypoints(a, b) {
  if (LEGS[`${a}>${b}`]) return LEGS[`${a}>${b}`];
  if (LEGS[`${b}>${a}`]) return [...LEGS[`${b}>${a}`]].reverse();
  return [];
}
export function routeLonLat(stops) {
  const pts = [];
  stops.forEach((s, i) => {
    const d = DATA.destinations.find(x => x.slug === s);
    if (i > 0) legWaypoints(stops[i - 1], s).forEach(w => pts.push(W[w]));
    pts.push([d.lon, d.lat]);
  });
  return pts;
}
export function legKm(a, b) {
  const pts = routeLonLat([a, b]);
  let km = 0;
  for (let i = 1; i < pts.length; i++) km += hav(pts[i - 1], pts[i]);
  return Math.round(km * 1.12);
}
function hav([lo1, la1], [lo2, la2]) {
  const R = 6371, r = Math.PI / 180;
  const dla = (la2 - la1) * r, dlo = (lo2 - lo1) * r;
  const a = Math.sin(dla / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dlo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/* ---------- geometry helpers ---------- */
function inside(x, z) {
  let c = false;
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [xi, zi] = COAST[i], [xj, zj] = COAST[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function coastDist(x, z) {
  let m = Infinity;
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [ax, az] = COAST[j], [bx, bz] = COAST[i];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const ex = ax + t * dx - x, ez = az + t * dz - z;
    const d = ex * ex + ez * ez;
    if (d < m) m = d;
  }
  return Math.sqrt(m);
}
// value noise
const PERM = new Uint8Array(512);
{ let s = 1337; for (let i = 0; i < 256; i++) PERM[i] = i; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [PERM[i], PERM[j]] = [PERM[j], PERM[i]]; } for (let i = 0; i < 256; i++) PERM[i + 256] = PERM[i]; }
const hash = (x, y) => PERM[(PERM[x & 255] + y) & 511] / 255;
const sm = t => t * t * (3 - 2 * t);
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  const u = sm(xf), v = sm(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let t = 0, a = 0.5, f = 1; for (let i = 0; i < 5; i++) { t += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return t; }
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const GL = GLACIERS.map(([lo, la, rx, rz, h]) => { const [x, z] = proj(lo, la); return { x, z, rx, rz, h }; });

function heightAt(x, z, dIn) {
  const d = dIn ?? (inside(x, z) ? coastDist(x, z) : -coastDist(x, z));
  if (d <= 0) return { h: -0.08 + Math.max(-0.12, d * 0.9), ice: 0 };
  const coast = smooth(0, 0.22, d);
  const high = smooth(0.15, 1.3, d);
  const n = fbm(x * 1.15 + 3.1, z * 1.15 - 7.4);
  const ridge = 1 - Math.abs(fbm(x * 2.4 + 9, z * 2.4 + 1) * 2 - 1);
  let h = coast * (0.02 + high * 0.2 + n * 0.24 * (0.3 + high) + ridge * ridge * 0.13 * high);
  let ice = 0;
  for (const g of GL) {
    const q = ((x - g.x) / g.rx) ** 2 + ((z - g.z) / g.rz) ** 2;
    if (q < 1.6) {
      h += g.h * 0.4 * smooth(1.1, 0.2, q + (n - 0.5) * 0.3) * coast;
      ice = Math.max(ice, smooth(1.0, 0.6, q + (n - 0.5) * 0.35));
    }
  }
  return { h, ice };
}
export const groundY = (lon, lat) => { const [x, z] = proj(lon, lat); return heightAt(x, z).h; };

/* ---------- public factory ---------- */
export async function createMap(el, opts = {}) {
  el.querySelector('.map3d__loading')?.remove();
  let THREE, OrbitControls;
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (gl) {
    try {
      THREE = await import('three');
      ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
    } catch (e) { console.warn('Three.js failed to load, using SVG fallback', e); }
  }
  const map = THREE ? new Map3D(el, opts, THREE, OrbitControls) : new MapSVG(el, opts);
  if (opts.route) map.setRoute(opts.route, 'a');
  return map;
}

class Emitter {
  constructor() { this._ev = {}; }
  on(e, f) { (this._ev[e] ||= []).push(f); return this; }
  emit(e, ...a) { (this._ev[e] || []).forEach(f => f(...a)); }
}

class Map3D extends Emitter {
  constructor(el, opts, THREE, OrbitControls) {
    super();
    this.T = THREE; this.el = el; this.opts = opts;
    this.mobile = isMobile();
    const T = THREE;
    const renderer = this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, this.mobile ? 1.6 : 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = !this.mobile;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    el.prepend(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = this.scene = new T.Scene();
    scene.fog = new T.Fog(0x0d2a30, 13, 30);
    const cam = this.camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
    const preview = opts.mode === 'preview';
    cam.position.set(0, preview ? 8.6 : 9.4, preview ? 8.4 : 7.6);

    const ctl = this.controls = new OrbitControls(cam, renderer.domElement);
    ctl.enableDamping = true; ctl.dampingFactor = 0.07;
    ctl.minDistance = 3.2; ctl.maxDistance = 17; ctl.maxPolarAngle = 1.22; ctl.minPolarAngle = 0.15;
    ctl.target.set(0, 0, 0.25);
    ctl.enableZoom = !preview || !this.mobile;
    ctl.zoomSpeed = 0.7; ctl.rotateSpeed = 0.55; ctl.panSpeed = 0.6;
    ctl.screenSpacePanning = false;
    ctl.autoRotate = preview && !reduced; ctl.autoRotateSpeed = 0.35;
    if (preview && this.mobile) ctl.enabled = true;
    ctl.addEventListener('start', () => { ctl.autoRotate = false; this.anim = null; });
    this.home = { pos: cam.position.clone(), target: ctl.target.clone() };

    // lights
    scene.add(new T.HemisphereLight(0xd8eeee, 0x0b2328, 0.7));
    const sun = new T.DirectionalLight(0xfff1dc, 2.0);
    sun.position.set(-7, 6.5, -3.5);
    sun.castShadow = !this.mobile;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 25 });
    sun.shadow.bias = -0.0008;
    scene.add(sun);
    const rim = new T.DirectionalLight(0x8fe3c8, 0.45);
    rim.position.set(6, 3, 6);
    scene.add(rim);

    this.buildTerrain();
    this.buildSea();
    this.buildAurora();
    this.buildParticles();

    // labels/pins
    this.labels = document.createElement('div');
    this.labels.className = 'map3d__labels';
    el.appendChild(this.labels);
    this.pins = {};
    this.stems = new T.Group();
    scene.add(this.stems);
    const stemMat = new T.LineBasicMaterial({ color: 0xbff3e2, transparent: true, opacity: 0.55 });
    DATA.destinations.forEach((d, i) => {
      const [x, z] = proj(d.lon, d.lat);
      const y = Math.max(0, heightAt(x, z).h);
      const base = new T.Vector3(x, y, z), top = new T.Vector3(x, y + 0.32, z);
      const stem = new T.Line(new T.BufferGeometry().setFromPoints([base, top]), stemMat.clone());
      this.stems.add(stem);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = pinClass(d.slug);
      b.setAttribute('aria-label', `${d.name} — open travel story`);
      b.innerHTML = `<span class="pin__dot"></span><span class="pin__label"><span class="pin__num" hidden></span>${esc(d.name)}</span>`;
      b.addEventListener('click', () => { if (opts.link) location.href = opts.link + '?d=' + d.slug; else this.emit('select', d.slug); });
      this.labels.appendChild(b);
      this.pins[d.slug] = { el: b, pos: top, stem, idx: i };
    });

    if (opts.mode === 'preview') {
      el.insertAdjacentHTML('beforeend', `<p class="map3d__hint">Drag to rotate · Click a destination to explore</p>`);
    } else {
      el.insertAdjacentHTML('beforeend', `<div class="map3d__ctrls"><button type="button" data-zin aria-label="Zoom in">+</button><button type="button" data-zout aria-label="Zoom out">−</button><button type="button" data-reset aria-label="Reset view"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg></button></div>
        <p class="map3d__legend">Illustrative routes · not live navigation<br>Relief exaggerated for clarity</p>`);
      el.querySelector('[data-zin]').onclick = () => this.dolly(0.75);
      el.querySelector('[data-zout]').onclick = () => this.dolly(1.3);
      el.querySelector('[data-reset]').onclick = () => this.resetView();
    }

    this.routeObjs = [];
    this.dayObj = null;
    this.clock = new T.Clock();
    this.visible = true;
    new ResizeObserver(() => this.resize()).observe(el);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(el);
    this.resize();
    this.loop = this.loop.bind(this);
    renderer.setAnimationLoop(this.loop);
  }

  buildTerrain() {
    const T = this.T;
    const xs = COAST.map(p => p[0]), zs = COAST.map(p => p[1]);
    const minX = Math.min(...xs) - 0.5, maxX = Math.max(...xs) + 0.5, minZ = Math.min(...zs) - 0.5, maxZ = Math.max(...zs) + 0.5;
    const nx = this.mobile ? 170 : 270, nz = Math.round(nx * (maxZ - minZ) / (maxX - minX));
    const pos = new Float32Array((nx + 1) * (nz + 1) * 3);
    const col = new Float32Array((nx + 1) * (nz + 1) * 3);
    const ins = new Uint8Array((nx + 1) * (nz + 1));
    const cLow = new T.Color('#3f705d'), cMoss = new T.Color('#5d7c5f'), cRock = new T.Color('#55605c'), cHigh = new T.Color('#7a827e'), cIce = new T.Color('#f3f9f9'), cSand = new T.Color('#141d1e'), c = new T.Color();
    let k = 0;
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++, k++) {
        const x = minX + (maxX - minX) * i / nx, z = minZ + (maxZ - minZ) * j / nz;
        const inn = inside(x, z);
        const near = coastDist(x, z);
        const d = inn ? near : -near;
        ins[k] = inn || near < 0.03 ? 1 : 0;
        const { h, ice } = heightAt(x, z, d);
        pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
        const t = Math.max(0, h) / 0.42;
        if (d < 0.025) c.copy(cSand);
        else if (t < 0.18) c.copy(cLow).lerp(cMoss, t / 0.18);
        else if (t < 0.5) c.copy(cMoss).lerp(cRock, (t - 0.18) / 0.32);
        else c.copy(cRock).lerp(cHigh, Math.min(1, (t - 0.5) / 0.4));
        if (ice > 0) c.lerp(cIce, ice);
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
    }
    const idx = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, cc = a + nx + 1, dd = cc + 1;
      if (ins[a] || ins[b] || ins[cc] || ins[dd]) idx.push(a, cc, b, b, cc, dd);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.0 });
    mat.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float lv = vH * 32.0;
          float w = fwidth(lv);
          float line = 1.0 - smoothstep(0.0, w * 1.4, abs(fract(lv) - 0.5) * 2.0 - (1.0 - w * 1.6));
          float major = 1.0 - smoothstep(0.0, w * 1.4, abs(fract(lv / 5.0) - 0.5) * 2.0 - (1.0 - w * 1.6 / 5.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.97, 0.96), step(0.004, vH) * (line * 0.10 + major * 0.16));`);
    };
    const mesh = new T.Mesh(g, mat);
    mesh.receiveShadow = true; mesh.castShadow = true;
    this.scene.add(mesh);
    this.terrain = mesh;

    // coastline glow
    const coastPts = COAST.map(([x, z]) => new T.Vector3(x, 0.012, z));
    coastPts.push(coastPts[0].clone());
    const coast = new T.Line(new T.BufferGeometry().setFromPoints(coastPts), new T.LineBasicMaterial({ color: 0x9fd9cf, transparent: true, opacity: 0.55 }));
    this.scene.add(coast);
  }

  buildSea() {
    const T = this.T;
    const sea = new T.Mesh(new T.PlaneGeometry(60, 60, 1, 1), new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: `varying vec3 vP; uniform float uTime;
        void main(){
          float r = length(vP.xz);
          vec3 base = mix(vec3(0.075,0.22,0.25), vec3(0.04,0.13,0.15), smoothstep(2.0, 16.0, r));
          vec2 g = abs(fract(vP.xz * 0.5) - 0.5);
          float grid = (1.0 - smoothstep(0.0, 0.012, min(g.x, g.y))) * 0.045 * (1.0 - smoothstep(4.0, 12.0, r));
          float shimmer = sin(vP.x * 3.0 + uTime * 0.6) * sin(vP.z * 3.2 - uTime * 0.4) * 0.012;
          gl_FragColor = vec4(base + grid + shimmer, 1.0 - smoothstep(14.0, 28.0, r));
        }`,
    }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.02;
    this.scene.add(sea);
    this.sea = sea;
  }

  buildAurora() {
    const T = this.T;
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      uniforms: { uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime;
        float h(float n){ return fract(sin(n)*43758.5453); }
        float n1(float x){ float i=floor(x), f=fract(x); return mix(h(i), h(i+1.0), f*f*(3.0-2.0*f)); }
        void main(){
          float x = vUv.x * 6.0;
          float wave = n1(x + uTime*0.15) * 0.35 + n1(x*2.3 - uTime*0.22) * 0.2;
          float band = smoothstep(0.0, 0.25, vUv.y - wave*0.4) * (1.0 - smoothstep(0.25, 1.0, vUv.y - wave*0.2));
          float rays = 0.6 + 0.4 * n1(vUv.x * 80.0 + uTime * 0.5);
          float edge = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
          vec3 c = mix(vec3(0.35,0.95,0.7), vec3(0.45,0.55,0.95), vUv.y);
          gl_FragColor = vec4(c, band * rays * edge * 0.28);
        }`,
    });
    const a = new T.Mesh(new T.PlaneGeometry(22, 4.2, 1, 1), m);
    a.position.set(0, 3.0, -8.5);
    a.rotation.x = -0.15;
    this.scene.add(a);
    this.aurora = a;
  }

  buildParticles() {
    const T = this.T;
    const n = this.mobile ? 250 : 600;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 16; p[i * 3 + 1] = Math.random() * 4.5; p[i * 3 + 2] = (Math.random() - 0.5) * 12; }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    this.snow = new T.Points(g, new T.PointsMaterial({ color: 0xe8f6f3, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
    this.scene.add(this.snow);
  }

  makeTube(lonlat, color, radius, opacity, glow = false) {
    const T = this.T;
    const raw = lonlat.map(([lo, la]) => { const [x, z] = proj(lo, la); return new T.Vector3(x, 0, z); });
    if (raw.length < 2) return null;
    const c0 = new T.CatmullRomCurve3(raw, false, 'centripetal', 0.5);
    const N = Math.max(60, raw.length * 40);
    const pts = c0.getPoints(N).map(v => new T.Vector3(v.x, Math.max(0, heightAt(v.x, v.z).h) + 0.05, v.z));
    const curve = new T.CatmullRomCurve3(pts);
    const geo = new T.TubeGeometry(curve, N * 2, radius, 8, false);
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uProg: { value: reduced ? 1 : 0 }, uColor: { value: new T.Color(color) }, uOp: { value: opacity }, uGlow: { value: glow ? 1 : 0 }, uLen: { value: curve.getLength() } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uProg, uOp, uGlow, uLen; uniform vec3 uColor;
        void main(){
          if (vUv.x > uProg) discard;
          float dash = 0.55 + 0.45 * smoothstep(0.2, 0.8, fract(vUv.x * uLen * 2.2 - uTime * 0.9));
          float head = smoothstep(uProg - 0.04, uProg, vUv.x) * (1.0 - step(0.999, uProg));
          float a = uOp * mix(dash, 1.0, uGlow) + head * 0.8;
          gl_FragColor = vec4(uColor * (1.0 + head), a);
        }`,
    });
    const mesh = new this.T.Mesh(geo, mat);
    mesh.renderOrder = 5;
    return mesh;
  }

  clearRoute() {
    this.routeObjs.forEach(o => { o.userData.fade = true; });
  }

  setRoute(slug, plan = 'a') {
    const p = DATA.packages.find(x => x.slug === slug);
    if (!p) return;
    this.clearRoute();
    const stops = plan === 'b' ? p.stops_b : p.stops_a;
    const color = plan === 'b' ? 0xf0b96a : 0x8fe3c8;
    const ll = routeLonLat(stops);
    const core = this.makeTube(ll, color, 0.016, 0.95);
    const glow = this.makeTube(ll, color, 0.05, 0.16, true);
    [glow, core].forEach(m => { if (m) { m.userData.born = this.clock.getElapsedTime(); this.scene.add(m); this.routeObjs.push(m); } });
    this.current = { slug, plan, stops };
    this.highlight(stops, true);
    return stops;
  }

  setDay(stops) {
    if (this.dayObj) { this.dayObj.userData.fade = true; this.routeObjs.push(this.dayObj); this.dayObj = null; }
    if (!stops || stops.length < 1) { this.highlight(this.current?.stops || [], true); return; }
    if (stops.length > 1) {
      const m = this.makeTube(routeLonLat(stops), 0xffffff, 0.026, 0.9, true);
      if (m) { m.userData.born = this.clock.getElapsedTime(); this.scene.add(m); this.dayObj = m; }
    }
    this.highlight(stops, false);
    this.focusStops(stops);
  }

  highlight(stops, numbered) {
    const set = new Set(stops);
    Object.entries(this.pins).forEach(([slug, p]) => {
      const on = set.size === 0 || set.has(slug);
      p.el.classList.toggle('dim', !on);
      p.stem.material.opacity = on ? 0.55 : 0.12;
      const num = p.el.querySelector('.pin__num');
      const i = (this.current?.stops || []).indexOf(slug);
      if (numbered !== undefined) { num.hidden = !(i >= 0 && this.current); num.textContent = i + 1; }
    });
  }

  select(slug) {
    Object.entries(this.pins).forEach(([s, p]) => p.el.classList.toggle('on', s === slug));
    if (slug) this.focusStops([slug], 6.2);
  }

  focusStops(stops, dist) {
    const T = this.T;
    const pts = stops.map(s => { const d = DATA.destinations.find(x => x.slug === s); const [x, z] = proj(d.lon, d.lat); return new T.Vector3(x, 0, z); });
    const box = new T.Box3().setFromPoints(pts);
    const center = box.getCenter(new T.Vector3());
    const size = box.getSize(new T.Vector3()).length();
    const r = dist || Math.max(4.6, Math.min(13, size * 1.7 + 4));
    if (this.mobile) { center.z += 0.2; }
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    dir.y = Math.max(dir.y, 0.62); dir.normalize();
    this.flyTo(center.clone().add(dir.multiplyScalar(r)), center);
  }

  flyTo(pos, target, dur = 1.5) {
    this.controls.autoRotate = false;
    this.anim = { t0: this.clock.getElapsedTime(), dur: reduced ? 0.01 : dur, p0: this.camera.position.clone(), t0v: this.controls.target.clone(), p1: pos, t1: target };
  }
  dolly(f) {
    const off = this.camera.position.clone().sub(this.controls.target).multiplyScalar(f);
    const len = Math.min(this.controls.maxDistance, Math.max(this.controls.minDistance, off.length()));
    off.setLength(len);
    this.flyTo(this.controls.target.clone().add(off), this.controls.target.clone(), 0.6);
  }
  resetView() { this.flyTo(this.home.pos.clone(), this.home.target.clone()); this.select(null); }

  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // keep the island framed on narrow screens
    this.camera.fov = w / h < 0.9 ? 50 : w / h < 1.3 ? 42 : 34;
    this.w = w; this.h = h;
    this.applyInsets();
  }

  /** Keep the island centred in the free space between overlay panels (desktop). */
  setInsets(left = 0, right = 0) { this.insets = [left, right]; this.applyInsets(); }
  applyInsets() {
    const [l, r] = this.insets || [0, 0];
    const target = (this.mobile ? 0 : (r - l) / 2);
    this.offX = target;
    if (this.w) this.camera.setViewOffset(this.w, this.h, this.offX, 0, this.w, this.h);
    this.camera.updateProjectionMatrix();
  }

  loop() {
    if (!this.visible || document.hidden) return;
    const t = this.clock.getElapsedTime();
    if (this.anim) {
      const a = this.anim;
      let k = Math.min(1, (t - a.t0) / a.dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.camera.position.lerpVectors(a.p0, a.p1, e);
      this.controls.target.lerpVectors(a.t0v, a.t1, e);
      if (k >= 1) this.anim = null;
    }
    this.controls.update();
    this.sea.material.uniforms.uTime.value = t;
    this.aurora.material.uniforms.uTime.value = t;
    if (!reduced) {
      const p = this.snow.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { let y = p.getY(i) - 0.0025; if (y < 0) y = 4.5; p.setY(i, y); }
      p.needsUpdate = true;
    }
    this.routeObjs = this.routeObjs.filter(m => {
      const u = m.material.uniforms;
      u.uTime.value = t;
      if (m.userData.fade) {
        u.uOp.value *= 0.88;
        if (u.uOp.value < 0.01) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); return false; }
      } else if (u.uProg.value < 1) {
        const k = Math.min(1, (t - m.userData.born) / 2.2);
        u.uProg.value = 1 - Math.pow(1 - k, 3);
      }
      return true;
    });
    if (this.dayObj) {
      const u = this.dayObj.material.uniforms; u.uTime.value = t;
      if (u.uProg.value < 1) u.uProg.value = Math.min(1, 1 - Math.pow(1 - Math.min(1, (t - this.dayObj.userData.born) / 1.4), 3));
    }
    this.renderer.render(this.scene, this.camera);
    // project pins
    const v = new this.T.Vector3();
    for (const p of Object.values(this.pins)) {
      v.copy(p.pos).project(this.camera);
      const x = (v.x * 0.5 + 0.5) * this.w, y = (-v.y * 0.5 + 0.5) * this.h;
      const hidden = v.z > 1 || x < -40 || x > this.w + 40 || y < -40 || y > this.h + 40;
      p.el.style.visibility = hidden ? 'hidden' : '';
      p.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(${pinOffset(p.el)})`;
      p.el.style.zIndex = String(1000 - Math.round(v.z * 1000));
    }
  }
}

/* ---------- SVG fallback (no WebGL) ---------- */
class MapSVG extends Emitter {
  constructor(el, opts) {
    super();
    this.el = el; this.opts = opts;
    const xs = COAST.map(p => p[0]), zs = COAST.map(p => p[1]);
    this.minX = Math.min(...xs) - 0.3; this.minZ = Math.min(...zs) - 0.3;
    const w = Math.max(...xs) - this.minX + 0.3, h = Math.max(...zs) - this.minZ + 0.3;
    const path = 'M' + COAST.map(([x, z]) => `${(x - this.minX).toFixed(3)},${(z - this.minZ).toFixed(3)}`).join('L') + 'Z';
    el.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${w} ${h}" style="position:absolute;inset:8%;width:84%;height:84%" aria-hidden="true">
      <path d="${path}" fill="#2f5a52" stroke="#9fd9cf" stroke-width="0.02"/><path data-route fill="none" stroke="#8FE3C8" stroke-width="0.035" stroke-linecap="round" stroke-dasharray="0.12 0.06"/></svg>`);
    this.svg = el.querySelector('svg');
    this.labels = document.createElement('div');
    this.labels.className = 'map3d__labels';
    this.labels.style.cssText = 'inset:8%;width:84%;height:84%';
    el.appendChild(this.labels);
    this.pins = {};
    DATA.destinations.forEach(d => {
      const [x, z] = proj(d.lon, d.lat);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = pinClass(d.slug);
      b.style.left = ((x - this.minX) / w * 100) + '%';
      b.style.top = ((z - this.minZ) / h * 100) + '%';
      b.innerHTML = `<span class="pin__dot"></span><span class="pin__label"><span class="pin__num" hidden></span>${esc(d.name)}</span>`;
      b.addEventListener('click', () => { if (opts.link) location.href = opts.link + '?d=' + d.slug; else this.emit('select', d.slug); });
      this.labels.appendChild(b);
      this.pins[d.slug] = { el: b };
    });
    el.insertAdjacentHTML('beforeend', '<p class="map3d__hint">2D map (3D not supported on this device)</p>');
  }
  setRoute(slug, plan = 'a') {
    const p = DATA.packages.find(x => x.slug === slug);
    const stops = plan === 'b' ? p.stops_b : p.stops_a;
    const d = 'M' + routeLonLat(stops).map(([lo, la]) => { const [x, z] = proj(lo, la); return `${(x - this.minX).toFixed(3)},${(z - this.minZ).toFixed(3)}`; }).join('L');
    const r = this.svg.querySelector('[data-route]');
    r.setAttribute('d', d);
    r.setAttribute('stroke', plan === 'b' ? '#F0B96A' : '#8FE3C8');
    this.current = { slug, plan, stops };
    this.highlight(stops, true);
    return stops;
  }
  setDay(stops) { this.highlight(stops && stops.length ? stops : this.current?.stops || [], false); }
  highlight(stops) {
    const set = new Set(stops);
    Object.entries(this.pins).forEach(([s, p]) => {
      p.el.classList.toggle('dim', set.size > 0 && !set.has(s));
      const i = (this.current?.stops || []).indexOf(s);
      const num = p.el.querySelector('.pin__num'); num.hidden = i < 0; num.textContent = i + 1;
    });
  }
  select(slug) { Object.entries(this.pins).forEach(([s, p]) => p.el.classList.toggle('on', s === slug)); }
  focusStops() {}
  resetView() { this.select(null); }
}
