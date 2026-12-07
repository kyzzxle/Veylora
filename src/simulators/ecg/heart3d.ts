/**
 * The 3D heart for the ECG simulator, made from BodyParts3D (see
 * tools/anatomy/build-heart.mjs).
 *
 * Every point of the heart muscle carries its activation time for a normal
 * beat, an ectopic beat and an escape beat, its depth in the wall and a phase
 * for atrial flutter. Each frame, the time since the wave reached each point
 * gives its state: resting, the depolarisation wavefront, depolarised, or
 * repolarising. The same state makes the muscle contract a little.
 */
import type * as T from 'three';
import { loadModel, toGeometry, type ModelPart, type V3 } from '../anatomy/model';
import { addHeadlight, createFocus } from '../anatomy/view';
import { createThreeScene, type ThreeScene } from '../shared/three';
import { PARTS } from './data';
import type { Engine, MapId, VEvent } from './rhythm';

const MODEL_URL = '/models/heart.bin?v=1';

/** A point on a conduction pathway: x, y, z (m) and time (ms). */
type PathPt = [number, number, number, number];
export interface HeartExtra {
  marks: Record<string, V3 | number>;
  paths: { his: PathPt[]; lbb: PathPt[]; lbbA: PathPt[]; lbbP: PathPt[]; rbb: PathPt[]; mb: PathPt[]; bb: PathPt[]; purk: PathPt[][] };
  times: { qrs: number; qrsE: number; qrsX: number; p: number; pRetro: number };
}

export interface ViewOptions {
  seeThrough: boolean;
  conduction: boolean;
  labels: boolean;
  vessels: boolean;
}

const COL = {
  muscle: '#a5403f',
  atrium: '#b25049',
  depol: '#ffa245',
  front: '#fff3b0',
  valve: '#eadfca',
  oxy: '#c9413d',
  deoxy: '#4d64b8',
  artery: '#d2453c',
  vein: '#5a6fc0',
  path: '#d9b23c',
  pathLit: '#fff6c8',
};

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);

/** State of a muscle point a time tau (s) after it was activated. */
function cellState(tau: number, apd: number, out: { g: number; f: number; c: number }) {
  out.g = 0;
  out.f = 0;
  out.c = 0;
  if (tau < 0) return;
  if (tau < 0.016) out.f = 1 - tau / 0.016;
  if (tau < apd) out.g = 1 - 0.35 * (tau / apd);
  else if (tau < apd + 0.06) out.g = 0.65 * (1 - (tau - apd) / 0.06);
  // Contraction lags activation a little and relaxes after repolarisation
  const c0 = 0.025;
  const c1 = apd + 0.09;
  if (tau > c0 && tau < c1) {
    const s = Math.sin((Math.PI * (tau - c0)) / (c1 - c0));
    out.c = s * s;
  }
}

/** Small, fast pseudo-random numbers for the fibrillation wavelets. */
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface Myo {
  mesh: T.Mesh;
  part: ModelPart;
  ventricle: boolean;
  st: Float32Array;
  attr: T.BufferAttribute;
  n: number;
}

export async function createHeartView(
  container: HTMLElement,
  labelLayer: HTMLElement,
  hooks: { onPick: (title: string, text: string, at: { x: number; y: number }) => void; onMiss: () => void; onProgress: (pct: number) => void },
) {
  // Replaced once the labels exist; the view can render while the model is still loading
  let placeLabels = () => {};
  const view: ThreeScene = await createThreeScene(container, {
    label: 'A 3D model of the heart. Its muscle lights up as the wave of electrical activation spreads through it, in time with the ECG below.',
    camera: { fov: 32, position: [-0.045, 1.278, 0.52], target: [0.02, 1.225, 0.125] },
    minDistance: 0.12,
    maxDistance: 0.9,
    onRender: () => placeLabels(),
  });
  const { THREE, scene, camera } = view;
  addHeadlight(view, 1.35);
  const model = await loadModel(MODEL_URL, (got, total) => total && hooks.onProgress(Math.round((got / total) * 100)));
  const extra = model.head as unknown as HeartExtra;
  const M = extra.marks as Record<string, V3>;
  const base = M.base;
  const apex = M.apex;
  const axisLen = len(sub(apex, base));
  const axis: V3 = [(apex[0] - base[0]) / axisLen, (apex[1] - base[1]) / axisLen, (apex[2] - base[2]) / axisLen];
  const hOf = (p: V3) => dot(sub(p, base), axis) / axisLen;

  /* ---------- Materials ---------- */
  const uniforms = { uC: { value: 0 } };
  const depol = new THREE.Color(COL.depol);
  const front = new THREE.Color(COL.front);
  function muscleMaterial(color: string) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0, transparent: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uDep = { value: depol };
      sh.uniforms.uFront = { value: front };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 st;\nattribute vec3 cdir;\nvarying vec3 vSt;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += cdir * st.z;\nvSt = st;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uDep;\nuniform vec3 uFront;\nvarying vec3 vSt;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uDep, clamp(vSt.x, 0.0, 1.0) * 0.62);')
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uDep * clamp(vSt.x, 0.0, 1.0) * 0.32 + uFront * clamp(vSt.y, 0.0, 1.0) * 1.1;',
        );
    };
    return m;
  }
  function passiveMaterial(color: string, opts: Partial<T.MeshStandardMaterialParameters> = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...opts });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uC = uniforms.uC;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 cdir;\nuniform float uC;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += cdir * uC;');
    };
    return m;
  }

  /* ---------- Meshes ---------- */
  const group = new THREE.Group();
  scene.add(group);
  const myo: Myo[] = [];
  const muscleMats: T.MeshStandardMaterial[] = [];
  const vesselMeshes: T.Mesh[] = [];
  const pickable: T.Object3D[] = [];
  const ventMat = muscleMaterial(COL.muscle);
  const atrMat = muscleMaterial(COL.atrium);
  muscleMats.push(ventMat, atrMat);

  for (const part of model.parts) {
    const g = toGeometry(THREE, part);
    const n = part.meta.v;
    const cdir = new Float32Array(n * 3);
    const kind = part.meta.k;
    const isVent = kind === 'myo' && part.meta.id !== 'ra' && part.meta.id !== 'la';
    for (let i = 0; i < n; i++) {
      const p: V3 = [part.pos[i * 3], part.pos[i * 3 + 1], part.pos[i * 3 + 2]];
      const h = hOf(p);
      let d: V3 = [0, 0, 0];
      if (isVent) {
        // Walls move in towards the long axis and the base moves down towards the apex
        const along = dot(sub(p, base), axis);
        const radial: V3 = [p[0] - base[0] - axis[0] * along, p[1] - base[1] - axis[1] * along, p[2] - base[2] - axis[2] * along];
        const k = Math.max(0, Math.min(1, 1 - h)) * 0.0045;
        d = [-radial[0] * 0.075 + axis[0] * k, -radial[1] * 0.075 + axis[1] * k, -radial[2] * 0.075 + axis[2] * k];
      } else if (kind === 'myo') {
        const c = part.meta.id === 'ra' ? M.rac : M.lac;
        d = [(c[0] - p[0]) * 0.06, (c[1] - p[1]) * 0.06, (c[2] - p[2]) * 0.06];
      } else {
        // Valves move with the base; the roots of the great vessels follow it a little
        const w = kind === 'valve' ? 1 : Math.exp(-len(sub(p, base)) / 0.018);
        const k = 0.0045 * Math.max(0, Math.min(1.2, 1 - h)) * w;
        d = [axis[0] * k, axis[1] * k, axis[2] * k];
      }
      cdir.set(d, i * 3);
    }
    g.setAttribute('cdir', new THREE.BufferAttribute(cdir, 3));
    let mesh: T.Mesh;
    if (kind === 'myo') {
      const st = new Float32Array(n * 3);
      const attr = new THREE.BufferAttribute(st, 3);
      attr.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('st', attr);
      mesh = new THREE.Mesh(g, isVent ? ventMat : atrMat);
      myo.push({ mesh, part, ventricle: isVent, st, attr, n });
    } else {
      const color =
        kind === 'valve'
          ? COL.valve
          : kind === 'artery'
            ? COL.artery
            : kind === 'vein'
              ? COL.vein
              : part.meta.id === 'aorta' || part.meta.id === 'pulmonary-veins'
                ? COL.oxy
                : COL.deoxy;
      mesh = new THREE.Mesh(g, passiveMaterial(color));
      if (kind === 'artery' || kind === 'vein') vesselMeshes.push(mesh);
    }
    mesh.userData.id = part.meta.id;
    mesh.renderOrder = kind === 'myo' ? 2 : 1;
    group.add(mesh);
    pickable.push(mesh);
  }

  /* ---------- Conduction system ---------- */
  const pathGroup = new THREE.Group();
  group.add(pathGroup);
  type Kind = 'atrial' | 'ventricular';
  const pathMats: { mat: T.ShaderMaterial; kind: Kind }[] = [];
  function pathMaterial(kind: Kind) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: -1 }, uBase: { value: new THREE.Color(COL.path) }, uLit: { value: new THREE.Color(COL.pathLit) } },
      vertexShader: `attribute float ptime; varying float vT; varying vec3 vN;
        void main(){ vT = ptime; vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform float uT; uniform vec3 uBase; uniform vec3 uLit; varying float vT; varying vec3 vN;
        void main(){
          float d = uT - vT;
          float lit = d >= 0.0 ? exp(-d / 22.0) : exp(-(d * d) / 18.0);
          float shade = 0.55 + 0.45 * abs(normalize(vN).z);
          gl_FragColor = vec4(mix(uBase * shade, uLit, clamp(lit, 0.0, 1.0)), 1.0);
        }`,
    });
    pathMats.push({ mat, kind });
    return mat;
  }
  const atrialMat = pathMaterial('atrial');
  const ventMatPath = pathMaterial('ventricular');
  function tube(points: PathPt[], radius: number, mat: T.Material, id: string) {
    if (points.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const segs = Math.max(4, Math.round(curve.getLength() / 0.0015));
    const radial = 6;
    const g = new THREE.TubeGeometry(curve, segs, radius, radial, false);
    // Time along the tube, by distance along the path
    const cum = [0];
    for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + len(sub(points[i] as unknown as V3, points[i - 1] as unknown as V3)));
    const total = cum[cum.length - 1] || 1;
    const timeAt = (u: number) => {
      const d = u * total;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return points[i - 1][3] + (points[i][3] - points[i - 1][3]) * Math.max(0, Math.min(1, f));
    };
    const pt = new Float32Array((segs + 1) * (radial + 1));
    for (let i = 0; i <= segs; i++) for (let j = 0; j <= radial; j++) pt[i * (radial + 1) + j] = timeAt(i / segs);
    g.setAttribute('ptime', new THREE.BufferAttribute(pt, 1));
    const m = new THREE.Mesh(g, mat);
    m.userData.id = id;
    m.renderOrder = 3;
    pathGroup.add(m);
    pickable.push(m);
  }
  const P = extra.paths;
  tube(P.his, 0.0011, ventMatPath, 'his');
  tube(P.lbb, 0.0011, ventMatPath, 'lbb');
  tube(P.lbbA, 0.0008, ventMatPath, 'lbb');
  tube(P.lbbP, 0.0008, ventMatPath, 'lbb');
  tube(P.rbb, 0.0009, ventMatPath, 'rbb');
  tube(P.mb, 0.0009, ventMatPath, 'rbb');
  for (const fibre of P.purk) tube(fibre, 0.00035, ventMatPath, 'purk');
  tube(P.bb, 0.0011, atrialMat, 'bb');
  // The SA and AV nodes
  const nodeMat = (c: string) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(COL.pathLit), emissiveIntensity: 0, roughness: 0.4 });
  const saMat = nodeMat(COL.path);
  const avMat = nodeMat(COL.path);
  const sa = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 20, 14), saMat);
  sa.position.set(...M.sa);
  sa.scale.set(1.3, 0.8, 1);
  sa.userData.id = 'sa';
  const av = new THREE.Mesh(new THREE.SphereGeometry(0.0026, 20, 14), avMat);
  av.position.set(...M.av);
  av.userData.id = 'av';
  pathGroup.add(sa, av);
  pickable.push(sa, av);
  sa.renderOrder = av.renderOrder = 3;

  /* ---------- Camera ---------- */
  const box = new THREE.Box3();
  for (const m of myo) box.expandByObject(m.mesh);
  const focus = createFocus(view);
  const from = new THREE.Vector3(-0.15, 0.12, 1);
  focus.focus(box, from, 1.06);
  const home = () => focus.focus(box, from, 1.06);

  /* ---------- Labels ---------- */
  const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
  const mid = (pts: PathPt[]) => pts[Math.floor(pts.length / 2)];
  const labels: { el: HTMLSpanElement; at: T.Vector3; kind: 'chamber' | 'path'; lw?: number; lh?: number }[] = [];
  const addLabel = (text: string, at: T.Vector3, kind: 'chamber' | 'path') => {
    const el = document.createElement('span');
    el.textContent = text;
    el.className = kind === 'path' ? 'is-path' : '';
    labelLayer.appendChild(el);
    labels.push({ el, at, kind });
  };
  addLabel('Right atrium', v3(M.rac).add(new THREE.Vector3(-0.012, 0.004, 0.012)), 'chamber');
  addLabel('Left atrium', v3(M.lac).add(new THREE.Vector3(0.012, 0.012, 0)), 'chamber');
  addLabel('Right ventricle', v3(M.rvc).add(new THREE.Vector3(-0.004, -0.008, 0.02)), 'chamber');
  addLabel('Left ventricle', v3(M.lvc).add(new THREE.Vector3(0.022, -0.012, 0.006)), 'chamber');
  addLabel('SA node', v3(M.sa), 'path');
  addLabel('AV node', v3(M.av), 'path');
  const hisMid = mid(P.his);
  addLabel('Bundle of His', new THREE.Vector3(hisMid[0], hisMid[1], hisMid[2]), 'path');
  const lb = P.lbb[Math.floor(P.lbb.length * 0.45)];
  addLabel('Left bundle branch', new THREE.Vector3(lb[0], lb[1], lb[2]), 'path');
  const rb = P.rbb[Math.floor(P.rbb.length * 0.8)];
  addLabel('Right bundle branch', new THREE.Vector3(rb[0], rb[1], rb[2]), 'path');
  const longest = P.purk.reduce((a, b) => (b.length > a.length ? b : a), P.purk[0]);
  const pk = longest[Math.floor(longest.length * 0.8)];
  addLabel('Purkinje fibres', new THREE.Vector3(pk[0], pk[1], pk[2]), 'path');
  const tmp = new THREE.Vector3();
  // Labels are placed in order; one that would overlap an earlier label is nudged
  // up or down to the nearest free spot (path labels first, so they stay closest
  // to the structure they name).
  labels.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'path' ? -1 : 1));
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  placeLabels = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    placed.length = 0;
    for (const l of labels) {
      if (l.el.hidden) continue;
      tmp.copy(l.at).project(camera);
      const behind = tmp.z > 1;
      l.el.style.visibility = behind ? 'hidden' : '';
      if (behind) continue;
      const x = ((tmp.x + 1) / 2) * w;
      const y0 = ((1 - tmp.y) / 2) * h;
      if (!l.lw) {
        l.lw = l.el.offsetWidth + 4;
        l.lh = l.el.offsetHeight + 3;
      }
      const lw = l.lw;
      const lh = l.lh!;
      let y = y0;
      for (let k = 0; k < 14; k++) {
        const dy = k === 0 ? 0 : Math.ceil(k / 2) * (lh / 2) * (k % 2 ? 1 : -1);
        const cy = y0 + dy;
        const hit = placed.some((r) => x - lw / 2 < r.x1 && x + lw / 2 > r.x0 && cy - lh / 2 < r.y1 && cy + lh / 2 > r.y0);
        if (!hit) {
          y = cy;
          break;
        }
      }
      placed.push({ x0: x - lw / 2, x1: x + lw / 2, y0: y - lh / 2, y1: y + lh / 2 });
      l.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  };

  /* ---------- Options ---------- */
  const opts: ViewOptions = { seeThrough: true, conduction: true, labels: true, vessels: true };
  function apply(o: Partial<ViewOptions>) {
    Object.assign(opts, o);
    for (const m of muscleMats) {
      m.opacity = opts.seeThrough ? 0.42 : 1;
      m.depthWrite = !opts.seeThrough;
      m.needsUpdate = true;
    }
    pathGroup.visible = opts.conduction;
    for (const m of vesselMeshes) m.visible = opts.vessels;
    for (const l of labels) {
      l.el.hidden = !opts.labels || (l.kind === 'path' && !opts.conduction);
      l.lw = 0;
    }
    view.requestRender();
  }
  apply({});

  /* ---------- Picking ---------- */
  view.onPick(
    () => pickable.filter((o) => o.visible && (o.parent?.visible ?? true)),
    (hit, at) => {
      if (!hit) return hooks.onMiss();
      const id = hit.object.userData.id as string;
      const info = PARTS[id];
      if (info) hooks.onPick(info[0], info[1], at);
    },
  );

  /* ---------- Each frame ---------- */
  const s = { g: 0, f: 0, c: 0 };
  // Repolarisation: action potentials are a little shorter in the outer wall, so it recovers first
  const apdScale = (depth: number) => 1 - 0.12 * (depth / 255);
  const apdCache = new Map<string, number>();
  /** Base action potential duration that makes the last cell recover exactly at the end of the T wave. */
  function apdBase(ev: VEvent) {
    const key = `${ev.map}|${ev.qt.toFixed(3)}`;
    const hit = apdCache.get(key);
    if (hit !== undefined) return hit;
    let lo = 0.05;
    let hi = ev.qt;
    for (let it = 0; it < 18; it++) {
      const A = (lo + hi) / 2;
      let end = 0;
      for (const m of myo) {
        if (!m.ventricle) continue;
        const act = m.part.ch![ev.map];
        const d = m.part.ch!.d;
        for (let i = 0; i < m.n; i += 3) end = Math.max(end, act[i] / 1000 + A * (ev.kind === 'n' ? apdScale(d[i]) : 1));
      }
      if (end > ev.qt) hi = A;
      else lo = A;
    }
    apdCache.set(key, lo);
    return lo;
  }

  let lastUC = 0;
  function update(engine: Engine, Tnow: number) {
    const mode = engine.modeAt(Tnow);
    // Recent ventricular events, newest first
    const vEvents: VEvent[] = [];
    for (let i = engine.V.length - 1; i >= 0; i--) {
      const v = engine.V[i];
      if (v.t > Tnow) continue;
      vEvents.push(v);
      if (Tnow - v.t > 0.9 || vEvents.length > 3) break;
    }
    const aEvents = [];
    for (let i = engine.A.length - 1; i >= 0; i--) {
      const a = engine.A[i];
      if (a.t > Tnow) continue;
      aEvents.push(a);
      if (Tnow - a.t > 0.5 || aEvents.length > 3) break;
    }
    const apds = vEvents.map((v) => apdBase(v));
    let cSum = 0;
    let cN = 0;
    for (const m of myo) {
      const ch = m.part.ch!;
      const st = m.st;
      if (m.ventricle) {
        const d = ch.d;
        if (mode === 'vf') {
          for (let i = 0; i < m.n; i++) fibrillate(m, i, Tnow, 0.45, 0.07, 70, 0.022, 0.2);
        } else {
          for (let i = 0; i < m.n; i++) {
            let best = Infinity;
            let k = -1;
            for (let e = 0; e < vEvents.length; e++) {
              const tau = Tnow - vEvents[e].t - ch[vEvents[e].map as MapId][i] / 1000;
              if (tau >= 0 && tau < best) {
                best = tau;
                k = e;
              }
            }
            if (k < 0) {
              st[i * 3] = st[i * 3 + 1] = st[i * 3 + 2] = 0;
              continue;
            }
            const ev = vEvents[k];
            cellState(best, apds[k] * (ev.kind === 'n' ? apdScale(d[i]) : 1), s);
            st[i * 3] = s.g;
            st[i * 3 + 1] = s.f;
            st[i * 3 + 2] = s.c;
            if ((i & 15) === 0) {
              cSum += s.c;
              cN++;
            }
          }
        }
      } else if (mode === 'af') {
        for (let i = 0; i < m.n; i++) fibrillate(m, i, Tnow, 0.45, 0.05, 42, 0.017, 0.17);
      } else if (mode === 'flutter') {
        const x = ch.x;
        const cl = 0.2;
        const t0 = engine.segStart(Tnow);
        for (let i = 0; i < m.n; i++) {
          const tau = ((((Tnow - t0) / cl - x[i] / 255) % 1) + 1) % 1;
          cellState(tau * cl, 0.11, s);
          st[i * 3] = s.g;
          st[i * 3 + 1] = s.f;
          st[i * 3 + 2] = s.c * 0.25;
        }
      } else {
        for (let i = 0; i < m.n; i++) {
          let best = Infinity;
          for (const a of aEvents) {
            const tau = Tnow - a.t - (a.map === 'a' ? ch.a[i] : ch.e[i]) / 1000;
            if (tau >= 0 && tau < best) best = tau;
          }
          if (best === Infinity) {
            st[i * 3] = st[i * 3 + 1] = st[i * 3 + 2] = 0;
            continue;
          }
          cellState(best, 0.15, s);
          st[i * 3] = s.g;
          st[i * 3 + 1] = s.f;
          st[i * 3 + 2] = s.c;
        }
      }
      m.attr.needsUpdate = true;
    }
    const uc = cN ? cSum / cN : 0;
    lastUC += (uc - lastUC) * 0.5;
    uniforms.uC.value = lastUC;

    // Conduction pathways and nodes
    const lastA = aEvents.find((a) => a.map === 'a');
    atrialMat.uniforms.uT.value = lastA && mode !== 'af' && mode !== 'flutter' ? (Tnow - lastA.t) * 1000 : -1e4;
    // The most recent beat that came down the His–Purkinje system, including one about to start
    let his: VEvent | undefined;
    for (let i = engine.V.length - 1; i >= 0; i--) {
      const v = engine.V[i];
      if (v.his && v.t - 0.05 <= Tnow) {
        his = v;
        break;
      }
    }
    ventMatPath.uniforms.uT.value = his ? (Tnow - his.t) * 1000 : -1e4;
    saMat.emissiveIntensity = lastA && mode !== 'af' && mode !== 'flutter' ? Math.max(0, 1 - (Tnow - lastA.t) / 0.05) * 1.6 : 0;
    // AV node: glows while it holds the impulse back
    let avGlow = 0;
    const avAt = (extra.marks.avAt as number) / 1000;
    if (mode === 'svt') avGlow = 0.6 + 0.4 * Math.sin(Tnow * 2 * Math.PI * 3);
    else {
      for (const a of aEvents) {
        if (a.map !== 'a') continue;
        const arrive = a.t + avAt;
        const leave = a.conducted ? a.t + (findPr(engine, a) ?? 0.16) - 0.042 : arrive + 0.06;
        if (Tnow >= arrive && Tnow < leave) avGlow = Math.max(avGlow, a.conducted ? 1 : 0.5 * (1 - (Tnow - arrive) / 0.06));
      }
      if (mode === 'af' || mode === 'flutter') avGlow = his && Tnow < his.t && Tnow > his.t - 0.09 ? 1 : 0.15;
    }
    avMat.emissiveIntensity = avGlow * 1.4;
    view.requestRender();
  }
  function findPr(engine: Engine, a: { t: number }) {
    for (const v of engine.V) if (v.from === a) return v.pr;
    return undefined;
  }
  /** Fibrillation: many short-lived wavelets starting at random points. */
  function fibrillate(m: Myo, i: number, Tnow: number, speed: number, apd: number, perSec: number, reach: number, life: number) {
    const p = m.part.pos;
    const x = p[i * 3];
    const y = p[i * 3 + 1];
    const z = p[i * 3 + 2];
    let best = Infinity;
    const first = Math.floor((Tnow - life) * perSec);
    const last = Math.floor(Tnow * perSec);
    for (let k = first; k <= last; k++) {
      const t0 = k / perSec;
      const seed = k * 7.31 + (m.ventricle ? 0 : 99);
      const j = Math.floor(hash(seed) * m.n);
      const dx = x - p[j * 3];
      const dy = y - p[j * 3 + 1];
      const dz = z - p[j * 3 + 2];
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (r > reach) continue;
      const tau = Tnow - t0 - r / speed;
      if (tau >= 0 && tau < best) best = tau;
    }
    const st = m.st;
    if (best === Infinity) {
      st[i * 3] = st[i * 3 + 1] = st[i * 3 + 2] = 0;
      return;
    }
    cellState(best, apd, s);
    st[i * 3] = s.g * 0.85;
    st[i * 3 + 1] = s.f;
    st[i * 3 + 2] = s.c * 0.12;
  }

  return { view, update, apply, home, times: extra.times, avAt: extra.marks.avAt as number };
}

export type HeartView = Awaited<ReturnType<typeof createHeartView>>;
