/* Symbio 3D models: parametric three.js models for every design, an orbit viewer,
   thumbnails, and STL export. Markup hooks (work on content added later too):
     <div data-model="id" data-controls="full|basic" data-params='{"lip":8}' data-color="#hex" data-name="file"></div>
     <img data-model-thumb="id" data-params=... data-color=...>
     <button data-model-open="id" data-params=... data-color=... data-name=...>   (opens a 3D dialog) */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide }, o));
const METAL = () => mat(0xd3d7de, { metalness: 0.45, roughness: 0.35 });
const WOOD = () => mat(0xc8935a, { roughness: 0.7 });
const DARK = () => mat(0x2b2f3a, { roughness: 0.6 });

function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
const extrude = (shape, depth, bevel = 1) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 });
const annulus = (rOut, rIn, h, seg = 64) => new THREE.LatheGeometry([new THREE.Vector2(rIn, 0), new THREE.Vector2(rOut, 0), new THREE.Vector2(rOut, h), new THREE.Vector2(rIn, h), new THREE.Vector2(rIn, 0)], seg);
const mesh = (g, m) => new THREE.Mesh(g, m);
const unit = d => d.unit != null ? d.unit : d.label.includes('°') ? '' : ' mm';

/* ---------- Models (units: millimetres) ---------- */
export const MODELS = {
  'hair-tie-ring': {
    color: '#f5c400',
    params: { size: { label: 'Finger size (inner diameter)', min: 15, max: 23, value: 18 }, lip: { label: 'Lip width', min: 3, max: 12, value: 9 } },
    build(p, c) {
      const r = p.size / 2, t = 2.4, h = 10, L = p.lip;
      const pts = [[r, 0], [r, h], [r + L * 0.35, h + 2.2], [r + L, h + 3.2], [r + L + 0.8, h + 2.2], [r + L * 0.9, h + 1.2], [r + L * 0.3, h + 0.2], [r + t, h - 1.5], [r + t, 0.6], [r + t - 0.6, 0], [r, 0]];
      const g = new THREE.Group();
      g.add(mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96), mat(c)));
      const tab = mesh(new THREE.BoxGeometry(t + 1.6, 6, 7), mat(c)); tab.position.set(r + t / 2, 3.5, 0); g.add(tab);
      return g;
    }
  },
  'jar-opener': {
    color: '#9aa3ad',
    params: { jar: { label: 'Largest lid diameter', min: 50, max: 110, value: 80 }, arm: { label: 'Lever length', min: 100, max: 220, value: 160 } },
    build(p) {
      const g = new THREE.Group(), R = p.jar / 2;
      g.add(mesh(annulus(R + 7, R, 14), METAL()));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, tooth = mesh(new THREE.ConeGeometry(2.2, 5, 4), METAL());
        tooth.position.set(Math.cos(a) * (R - 1.5), 7, Math.sin(a) * (R - 1.5)); tooth.rotation.z = Math.PI / 2; tooth.rotation.y = -a; g.add(tooth);
      }
      const arm = mesh(extrude(roundRect(p.arm, 24, 10), 10, 1.5), WOOD());
      arm.rotation.x = -Math.PI / 2; arm.position.set(R + p.arm / 2 + 2, 2, 0); g.add(arm);
      return g;
    }
  },
  'key-turner': {
    color: '#3b6fe0',
    params: { width: { label: 'Paddle width', min: 40, max: 80, value: 60 } },
    build(p, c) {
      const g = new THREE.Group(), W = p.width, H = W * 0.75;
      const s = roundRect(W, H, W * 0.3), hole = new THREE.Path(); hole.absarc(0, H * 0.18, W * 0.12, 0, Math.PI * 2, true); s.holes.push(hole);
      const paddle = mesh(extrude(s, 7, 1.5), mat(c)); paddle.position.set(0, 15 + H / 2, -3.5); g.add(paddle);
      const neck = mesh(extrude(roundRect(18, 30, 4), 12, 1), mat(c)); neck.position.set(0, 2, -6); g.add(neck);
      const slot = mesh(new THREE.BoxGeometry(2.6, 22, 14.2), DARK()); slot.position.set(0, -2, 0); g.add(slot);
      return g;
    }
  },
  'pen-grip': {
    color: '#8e7cf0',
    params: { diam: { label: 'Grip diameter', min: 14, max: 28, value: 20 }, length: { label: 'Length', min: 30, max: 60, value: 45 } },
    build(p, c) {
      const pts = [], R = p.diam / 2, L = p.length, ridges = Math.round(L / 6);
      for (let i = 0; i <= 120; i++) { const y = (i / 120) * L, taper = Math.sin((i / 120) * Math.PI); pts.push(new THREE.Vector2(4.6 + (R - 4.6) * (0.65 + 0.35 * taper) + 0.9 * Math.abs(Math.sin((y / L) * Math.PI * ridges)), y)); }
      for (let i = 120; i >= 0; i--) pts.push(new THREE.Vector2(4.4, (i / 120) * L));
      const g = new THREE.Group(); g.add(mesh(new THREE.LatheGeometry(pts, 64), mat(c, { roughness: 0.8 })));
      const pen = mesh(new THREE.CylinderGeometry(4.2, 4.2, L + 70, 24), mat(0xf2f2ee)); pen.position.y = L / 2 + 12; g.add(pen);
      const tip = mesh(new THREE.ConeGeometry(4.2, 12, 24), DARK()); tip.rotation.x = Math.PI; tip.position.y = L / 2 + 12 - (L + 70) / 2 - 6; g.add(tip);
      return g;
    }
  },
  'button-hook': {
    color: '#d24c3f',
    params: { handle: { label: 'Handle length', min: 60, max: 120, value: 90 } },
    build(p, c) {
      const g = new THREE.Group(), H = p.handle;
      const handle = mesh(new THREE.CapsuleGeometry(10, H - 20, 8, 32), mat(c)); handle.position.y = H / 2; g.add(handle);
      const ferrule = mesh(new THREE.CylinderGeometry(5, 7, 10, 32), METAL()); ferrule.position.y = H + 4; g.add(ferrule);
      const pts = [[0, 0], [0, 25], [-9, 48], [-7, 62], [0, 66], [7, 62], [9, 48], [1.5, 26]].map(([x, y]) => new THREE.Vector3(x, H + 8 + y, 0));
      const loop = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 1.3, 12), METAL()); g.add(loop);
      return g;
    }
  },
  'utensil-cuff': {
    color: '#2bb3a3',
    params: { hand: { label: 'Palm width', min: 60, max: 100, value: 80 } },
    build(p, c) {
      const g = new THREE.Group(), R = p.hand / 2;
      const s = new THREE.Shape(); s.absarc(0, 0, R + 3, 0.5, Math.PI * 2 - 0.5, false); s.absarc(0, 0, R, Math.PI * 2 - 0.5, 0.5, true);
      const band = mesh(extrude(s, 32, 1), mat(c, { roughness: 0.85 })); band.position.z = -16; g.add(band);
      const pocket = mesh(new THREE.CylinderGeometry(6.5, 6.5, 34, 32, 1, true), mat(c)); pocket.position.set(0, -R - 9, 0); pocket.rotation.x = Math.PI / 2; g.add(pocket);
      const fork = mesh(new THREE.CylinderGeometry(3, 3, 120, 16), METAL()); fork.position.set(0, -R - 9, 30); fork.rotation.x = Math.PI / 2; g.add(fork);
      for (let i = -1; i <= 1; i++) { const tine = mesh(new THREE.BoxGeometry(1.4, 1.4, 22), METAL()); tine.position.set(i * 3.5, -R - 9, 98); g.add(tine); }
      return g;
    }
  },
  'lever-extender': {
    color: '#f08a3c',
    params: { knob: { label: 'Doorknob diameter', min: 45, max: 70, value: 55 }, lever: { label: 'Lever length', min: 60, max: 140, value: 100 } },
    build(p, c) {
      const g = new THREE.Group(), R = p.knob / 2;
      g.add(mesh(annulus(R + 5, R, 30), mat(c)));
      const cap = mesh(new THREE.CylinderGeometry(R + 5, R + 5, 4, 64), mat(c)); cap.position.y = 32; g.add(cap);
      const lever = mesh(extrude(roundRect(p.lever + R, 22, 9), 10, 1.5), mat(c)); lever.rotation.x = -Math.PI / 2; lever.position.set((p.lever + R) / 2, 20, 0); g.add(lever);
      const knob = mesh(new THREE.SphereGeometry(R - 1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), METAL()); knob.position.y = -1; g.add(knob);
      return g;
    }
  },
  'phone-stand': {
    color: '#d9b07a',
    params: { angle: { label: 'Viewing angle (°)', min: 50, max: 80, value: 65 }, width: { label: 'Width', min: 60, max: 100, value: 80 } },
    build(p, c) {
      const g = new THREE.Group(), a = (p.angle * Math.PI) / 180, W = p.width, m = mat(c, { roughness: 0.75 });
      const base = mesh(new THREE.BoxGeometry(110, 6, W), m); base.position.set(0, 3, 0); g.add(base);
      const lip = mesh(new THREE.BoxGeometry(6, 16, W), m); lip.position.set(-40, 11, 0); g.add(lip);
      const back = new THREE.Group(), plate = mesh(new THREE.BoxGeometry(6, 110, W), m); plate.position.y = 55; back.add(plate);
      back.position.set(-22, 6, 0); back.rotation.z = -(Math.PI / 2 - a); g.add(back);
      const brace = mesh(new THREE.BoxGeometry(6, 70, W * 0.5), m); brace.position.set(25, 30, 0); brace.rotation.z = 0.75; g.add(brace);
      const phone = new THREE.Group(), body = mesh(new THREE.BoxGeometry(8, 150, 72), DARK()); body.position.set(-7, 75, 0); phone.add(body);
      const screen = mesh(new THREE.BoxGeometry(0.5, 140, 64), mat(0x3b4a6b, { roughness: 0.2 })); screen.position.set(-11.3, 75, 0); phone.add(screen);
      phone.position.set(-34, 6, 0); phone.rotation.z = -(Math.PI / 2 - a); g.add(phone);
      return g;
    }
  },
  'zipper-pull': {
    color: '#ff5f7e',
    params: { loop: { label: 'Loop diameter', min: 25, max: 50, value: 35 } },
    build(p, c) {
      const g = new THREE.Group(), R = p.loop / 2;
      const ring = mesh(new THREE.TorusGeometry(R, 3.4, 24, 96), mat(c)); ring.position.y = R + 12; g.add(ring);
      const clip = mesh(extrude(roundRect(10, 14, 3), 5, 1), METAL()); clip.position.set(0, 5, -2.5); g.add(clip);
      const link = mesh(new THREE.TorusGeometry(4, 1.2, 12, 32), METAL()); link.position.y = 13; link.rotation.y = Math.PI / 2; g.add(link);
      const tab = mesh(extrude(roundRect(7, 20, 2), 1.5, 0.3), METAL()); tab.position.set(0, -10, -0.75); g.add(tab);
      return g;
    }
  },
  'cutting-board': {
    color: '#c8935a',
    params: { blade: { label: 'Blade width', min: 90, max: 180, value: 130 } },
    build(p) {
      const g = new THREE.Group(), W = p.blade;
      const s = new THREE.Shape(); s.moveTo(-W / 2, 30); s.lineTo(W / 2, 30); s.quadraticCurveTo(W / 2, -18, 0, -22); s.quadraticCurveTo(-W / 2, -18, -W / 2, 30);
      const blade = mesh(extrude(s, 1.6, 0.3), METAL()); blade.position.z = -0.8; g.add(blade);
      const handle = mesh(new THREE.CapsuleGeometry(11, W * 0.7, 8, 32), WOOD()); handle.rotation.z = Math.PI / 2; handle.position.y = 62; g.add(handle);
      [-1, 1].forEach(k => { const post = mesh(new THREE.CylinderGeometry(4, 4, 24, 16), METAL()); post.position.set(k * W * 0.3, 42, 0); g.add(post); });
      return g;
    }
  },
  'pill-opener': {
    color: '#22a06b',
    params: { length: { label: 'Handle length', min: 100, max: 200, value: 150 } },
    build(p, c) {
      const g = new THREE.Group();
      const pts = [[13, 0], [32, 0], [32, 8], [26, 8], [26, 16], [20, 16], [20, 24], [13, 24], [13, 0]].map(([x, y]) => new THREE.Vector2(x, y));
      g.add(mesh(new THREE.LatheGeometry(pts, 72), mat(c)));
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, rib = mesh(new THREE.BoxGeometry(1.2, 22, 2), mat(c)); rib.position.set(Math.cos(a) * 13.6, 12, Math.sin(a) * 13.6); rib.rotation.y = -a; g.add(rib); }
      const handle = mesh(extrude(roundRect(p.length, 26, 12), 14, 2), mat(c, { roughness: 0.8 })); handle.rotation.x = -Math.PI / 2; handle.position.set(30 + p.length / 2, 2, 0); g.add(handle);
      return g;
    }
  },
  'long-reach-clamp': {
    color: '#2f55d4',
    params: { length: { label: 'Handle length', unit: ' in', min: 16, max: 30, value: 24 }, open: { label: 'Jaw opening', min: 10, max: 60, value: 30 } },
    build(p, c) {
      const g = new THREE.Group(), L = p.length * 25.4, gap = p.open / 2;
      const PVC = mat(0xf4f4f0, { roughness: 0.45 }), TAPE = mat(0x1d1f24, { roughness: 0.85 });
      [-1, 1].forEach(k => {
        // PVC handle, angled slightly so the far ends sit wider apart
        const y0 = k * (gap + 22), y1 = k * (gap + 40), len = Math.hypot(L, y1 - y0), ang = Math.atan2(y1 - y0, L);
        const arm = new THREE.Group(); arm.position.set(0, y0, 0); arm.rotation.z = ang; g.add(arm);
        const pipe = mesh(new THREE.CylinderGeometry(13, 13, len, 28), PVC); pipe.rotation.z = Math.PI / 2; pipe.position.x = len / 2; arm.add(pipe);
        [[len - 70, 140], [25, 70]].forEach(([x, w]) => { const t = mesh(new THREE.CylinderGeometry(14.2, 14.2, w, 28), TAPE); t.rotation.z = Math.PI / 2; t.position.x = x; arm.add(t); });
        // clamp handle stub (plastic) running into the pipe
        const stub = mesh(extrude(roundRect(80, 20, 6), 14, 2), mat(c)); stub.position.set(-25, y0, -7); g.add(stub);
        // jaw: arm forward, then a C-shaped tip
        const jaw = mesh(extrude(roundRect(70, 14, 5), 16, 2), mat(c)); jaw.position.set(-95, k * (gap + 22), -8); g.add(jaw);
        const tip = mesh(extrude(roundRect(14, 30, 5), 16, 2), mat(c)); tip.position.set(-128, k * (gap + 9), -8); g.add(tip);
        const pad = mesh(new THREE.CylinderGeometry(10, 10, 8, 24), TAPE); pad.position.set(-128, k * (gap - 2), 0); g.add(pad);
        const bolt = mesh(new THREE.CylinderGeometry(4, 4, 34, 16), METAL()); bolt.rotation.x = Math.PI / 2; bolt.position.set(10, y0, 0); g.add(bolt);
      });
      const pivot = mesh(new THREE.CylinderGeometry(9, 9, 30, 24), DARK()); pivot.rotation.x = Math.PI / 2; pivot.position.set(-60, 0, 0); g.add(pivot);
      const spring = mesh(new THREE.TorusGeometry(gap + 14, 2, 8, 32, Math.PI), METAL()); spring.rotation.z = -Math.PI / 2; spring.position.set(-40, 0, 0); g.add(spring);
      return g;
    }
  },
  'claw-clip': {
    color: '#f5a524',
    params: { length: { label: 'Reach length', min: 400, max: 900, value: 650 } },
    build(p, c) {
      const g = new THREE.Group(), L = p.length;
      const shaft = mesh(new THREE.CylinderGeometry(6, 6, L, 24), METAL()); shaft.rotation.z = Math.PI / 2; shaft.position.x = L / 2; g.add(shaft);
      const grip = new THREE.Shape(); grip.moveTo(0, 0); grip.lineTo(50, 0); grip.quadraticCurveTo(62, 0, 58, -14); grip.lineTo(40, -95); grip.quadraticCurveTo(36, -108, 24, -104); grip.lineTo(16, -100); grip.lineTo(8, -20); grip.quadraticCurveTo(0, -12, 0, 0);
      const handle = mesh(extrude(grip, 22, 3), DARK()); handle.position.set(-20, 12, -11); g.add(handle);
      const trig = mesh(extrude(roundRect(10, 40, 4), 12, 1), mat(c)); trig.position.set(52, -30, -6); trig.rotation.z = -0.25; g.add(trig);
      [-1, 1].forEach(k => {
        const jaw = mesh(extrude(roundRect(60, 10, 4), 14, 1), mat(c)); jaw.position.set(L + 26, k * 12, -7); jaw.rotation.z = -k * 0.25; g.add(jaw);
        const pad = mesh(new THREE.CylinderGeometry(9, 9, 6, 24), mat(0x2b2f3a, { roughness: 0.9 })); pad.position.set(L + 52, k * 9, 0); g.add(pad);
      });
      return g;
    }
  }
};

export function params(id, over) {
  const m = MODELS[id], out = {};
  Object.entries(m.params).forEach(([k, d]) => { out[k] = over && over[k] != null ? +over[k] : d.value; });
  return out;
}
export function build(id, p, color) {
  const m = MODELS[id];
  const g = m.build(p, new THREE.Color(color || m.color));
  const box = new THREE.Box3().setFromObject(g), ctr = box.getCenter(new THREE.Vector3());
  g.position.sub(ctr);
  const wrap = new THREE.Group(); wrap.add(g); return wrap;
}

function scene(transparent) {
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x8a8aa0, 1.6));
  const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(1, 2, 1.5); sc.add(d);
  const d2 = new THREE.DirectionalLight(0xffffff, 0.8); d2.position.set(-2, 0.5, -1); sc.add(d2);
  return sc;
}
function frame(camera, controls, obj) {
  const size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()).length();
  const dist = size / (2 * Math.tan((camera.fov * Math.PI) / 360)) * 1.05;
  camera.position.set(dist * 0.55, dist * 0.45, dist * 0.75);
  camera.near = size / 100; camera.far = size * 20; camera.updateProjectionMatrix();
  if (controls) { controls.target.set(0, 0, 0); controls.update(); }
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const readJSON = s => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
const title = id => ((window.DESIGNS || []).find(d => d.id === id) || {}).title || id;

export function downloadSTL(obj, name) {
  obj.updateMatrixWorld(true);
  const data = new STLExporter().parse(obj, { binary: true });
  const url = URL.createObjectURL(new Blob([data], { type: 'model/stl' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: (name || 'model') + '.stl' });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ---------- Viewer ---------- */
function mount(el) {
  if (el._viewer) return;
  const id = el.dataset.model; if (!MODELS[id]) return;
  const m = MODELS[id], mode = el.dataset.controls || '', color = el.dataset.color || m.color;
  let p = params(id, readJSON(el.dataset.params));
  el.classList.add('model-view');
  el.innerHTML = `<div class="mv-stage"><canvas role="img" aria-label="3D model of ${title(id)}. Drag to rotate, scroll to zoom."></canvas><span class="mv-hint" aria-hidden="true">Drag to rotate</span></div>`;
  const canvas = el.querySelector('canvas'), stage = el.querySelector('.mv-stage');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sc = scene(), camera = new THREE.PerspectiveCamera(35, 1, 1, 5000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.4;
  controls.addEventListener('start', () => { controls.autoRotate = false; });
  let obj = build(id, p, color); sc.add(obj); frame(camera, controls, obj);
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(sc, camera); });

  if (mode) {
    const ui = document.createElement('div'); ui.className = 'mv-ui';
    const sliders = mode === 'full' ? Object.entries(m.params).map(([k, d]) =>
      `<label class="mv-slider"><span>${d.label} <b data-out="${k}">${p[k]}${unit(d)}</b></span><input type="range" min="${d.min}" max="${d.max}" value="${p[k]}" data-p="${k}"></label>`).join('') : '';
    ui.innerHTML = sliders + `<div class="mv-btns"><button class="btn btn-sm" type="button" data-dl>Download STL</button><button class="btn btn-sm btn-ghost" type="button" data-reset>Reset view</button></div>`;
    el.appendChild(ui);
    ui.addEventListener('input', e => {
      const k = e.target.dataset.p; if (!k) return;
      p[k] = +e.target.value; ui.querySelector(`[data-out="${k}"]`).textContent = p[k] + unit(m.params[k]);
      sc.remove(obj); dispose(obj); obj = build(id, p, color); sc.add(obj);
    });
    ui.querySelector('[data-dl]').addEventListener('click', () => downloadSTL(obj, el.dataset.name || id));
    ui.querySelector('[data-reset]').addEventListener('click', () => frame(camera, controls, obj));
  }
  el._viewer = { destroy() { renderer.setAnimationLoop(null); ro.disconnect(); controls.dispose(); dispose(obj); renderer.dispose(); renderer.forceContextLoss(); el._viewer = null; } };
}
function dispose(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) n.material.dispose(); }); }

/* ---------- Thumbnails (one shared renderer) ---------- */
let thumbR = null; const thumbCache = new Map();
function thumb(img) {
  const id = img.dataset.modelThumb; if (!MODELS[id]) return;
  const key = id + '|' + (img.dataset.params || '') + '|' + (img.dataset.color || '');
  if (!thumbCache.has(key)) {
    if (!thumbR) { thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(320, 320, false); }
    const sc = scene(), cam = new THREE.PerspectiveCamera(35, 1, 1, 5000), obj = build(id, params(id, readJSON(img.dataset.params)), img.dataset.color);
    sc.add(obj); frame(cam, null, obj); cam.lookAt(0, 0, 0);
    thumbR.render(sc, cam); thumbCache.set(key, thumbR.domElement.toDataURL('image/png')); dispose(obj);
  }
  img.src = thumbCache.get(key);
  if (!img.alt && img.getAttribute('alt') !== '') img.alt = '3D model of ' + title(id);
}

/* ---------- Dialog ---------- */
let dlg;
function openDialog(btn) {
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'model-dialog'; dlg.setAttribute('aria-labelledby', 'mdTitle');
    dlg.innerHTML = '<div class="md-head"><h2 id="mdTitle"></h2><button type="button" class="md-close" aria-label="Close">&times;</button></div><div class="md-body"></div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.md-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { const v = dlg.querySelector('[data-model]'); if (v && v._viewer) v._viewer.destroy(); dlg.querySelector('.md-body').innerHTML = ''; if (dlg._from) dlg._from.focus(); });
  }
  const id = btn.dataset.modelOpen;
  dlg.querySelector('#mdTitle').textContent = btn.dataset.title || title(id);
  const v = document.createElement('div');
  v.dataset.model = id; v.dataset.controls = btn.dataset.controls || 'basic';
  ['params', 'color', 'name'].forEach(k => { if (btn.dataset[k]) v.dataset[k] = btn.dataset[k]; });
  dlg.querySelector('.md-body').appendChild(v); dlg._from = btn;
  dlg.showModal(); mount(v);
}

/* ---------- Wire up ---------- */
function scan(root) {
  root.querySelectorAll('[data-model]').forEach(el => { if (!el.closest('dialog')) mount(el); });
  root.querySelectorAll('img[data-model-thumb]').forEach(thumb);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-model-open]'); if (b) { e.preventDefault(); openDialog(b); } });
new MutationObserver(muts => {
  muts.forEach(mu => {
    mu.removedNodes.forEach(n => { if (n.nodeType === 1) [n, ...n.querySelectorAll('[data-model]')].forEach(x => x._viewer && x._viewer.destroy()); });
    mu.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches('[data-model], img[data-model-thumb]')) scan(n.parentNode); else scan(n); } });
  });
}).observe(document.body, { childList: true, subtree: true });
window.Symbio3D = { MODELS, downloadSTL, build, params };
scan(document);
