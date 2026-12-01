/**
 * The 3D views of the muscular system simulator:
 *   atlas – click, isolate, hide and peel away the muscles
 *   move  – the muscles that move one joint, following the bones
 *   find  – a game: click the named muscle
 */
import type * as T from 'three';
import type { V3 } from '../anatomy/model';
import { addHeadlight, createFocus } from '../anatomy/view';
import { clamp } from '../shared';
import type { controls } from '../shared/controls';
import type { createSimController } from '../shared/controller';
import { createThreeScene, WebGLUnavailableError, type ThreeScene } from '../shared/three';
import { loadBody, type Body, type Mesh } from './body';
import { EXTRAS, MOVES, MUSCLES, MUSCLE_COUNT, OPPOSING, REGIONS, REGION_COLOUR, WORKING, type MoveId, type Region } from './data';

export type View3d = 'atlas' | 'move' | 'find';
export const is3d = (v: string): v is View3d => v === 'atlas' || v === 'move' || v === 'find';
type Colour = 'plain' | 'region';
export type ReadoutFn = (name: string, label: string, text: string, tone?: 'ok' | 'warn' | 'bad' | null) => void;

const MUSCLE = '#b4493f';
const BONE = '#e8dcc0';
const SOFT: Record<string, string> = { cartilage: '#a9c9d6', disc: '#8fb7cc', tooth: '#fbf8ee', extra: BONE };
const LAYERS = ['', 'Surface', 'Middle', 'Deep'];
const G = 9.81;

const FOCUS: Record<string, { regions: Region[] | null; from: V3; right?: boolean; skip?: string[] }> = {
  all: { regions: null, from: [-0.25, 0.05, 1] },
  back: { regions: null, from: [0.25, 0.05, -1] },
  head: { regions: ['face', 'jaw'], from: [-0.75, 0.05, 1] },
  neck: { regions: ['neck'], from: [-0.8, 0.05, 1], skip: ['platysma'] },
  trunk: { regions: ['chest', 'abdomen'], from: [-0.3, 0.05, 1], skip: ['levator-ani', 'coccygeus'] },
  shoulder: { regions: ['shoulder'], from: [-0.6, 0.2, -1], right: true },
  arm: { regions: ['arm'], from: [-0.8, 0.05, 1], right: true },
  forearm: { regions: ['forearm', 'hand'], from: [-0.2, 0.05, 1], right: true },
  hip: { regions: ['hip'], from: [-0.7, 0.1, -1], right: true, skip: ['psoas-major'] },
  thigh: { regions: ['thigh'], from: [-0.5, 0.05, 1], right: true },
  leg: { regions: ['leg'], from: [-1, 0.05, -0.6], right: true },
  foot: { regions: ['foot'], from: [-0.9, 0.7, 0.7], right: true },
};
/** How the camera frames each joint: the joint, half the height shown (m), and the direction to look from. */
const MOVE_VIEW: Record<MoveId, { at: string; half: number; shift: V3; from: V3 }> = {
  elbow: { at: 'elbowC', half: 0.34, shift: [0, 0.05, 0.12], from: [-1, 0.05, 0.45] },
  shoulder: { at: 'shoulder', half: 0.42, shift: [-0.05, -0.08, 0], from: [-0.45, 0.1, -1] },
  hip: { at: 'hip', half: 0.44, shift: [0, 0, 0.14], from: [-1, 0.05, 0.25] },
  knee: { at: 'knee', half: 0.48, shift: [0, 0.06, -0.08], from: [-1, 0.05, 0.3] },
  ankle: { at: 'ankle', half: 0.33, shift: [0, 0.16, 0.02], from: [-1, 0.1, 0.35] },
};
const RIGHT_ARM = /^(humerus|ulna|radius|metacarpal-\d|finger-.*|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate)$/;

/**
 * The elbow as a lever, with the upper arm hanging down. One muscle stands in
 * for all the elbow flexors. It starts 30 cm above the joint and pulls on the
 * forearm 4 cm from it. The 1.5 kg forearm and hand act 15 cm from the joint,
 * and the weight in the hand acts 33 cm from it.
 */
export function elbowLever(angle: number, load: number) {
  const a = (angle * Math.PI) / 180;
  const moment = (load * 0.33 + 1.5 * 0.15) * G * Math.sin(a);
  // Forwards and up, in metres from the joint
  const ins = [0.04 * Math.sin(a) + 0.008 * Math.cos(a), -0.04 * Math.cos(a) + 0.008 * Math.sin(a)];
  const dx = 0.02 - ins[0];
  const dy = 0.3 - ins[1];
  const arm = Math.abs(ins[0] * dy - ins[1] * dx) / Math.hypot(dx, dy);
  return { force: moment / arm, arm };
}

export function create3dViews(
  root: HTMLElement,
  ui: ReturnType<typeof controls>,
  getSim: () => ReturnType<typeof createSimController>,
) {
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const container = $('[data-three]');
  const pick = $<HTMLSelectElement>('[data-pick]');
  const info = $('[data-info]');
  const isolateBtn = $('[data-isolate]');
  const quest = $('[data-quest]');
  const questMsg = $('[data-quest-msg]');
  const movePick = $<HTMLSelectElement>('[data-move]');
  const moveInfo = $('[data-move-info]');

  const st = {
    view: 'atlas' as View3d,
    id: '',
    side: '',
    isolate: false,
    layer: 1,
    colour: 'plain' as Colour,
    bones: true,
    explored: new Set<string>(),
    target: '',
    solved: false,
    revealed: false,
    score: 0,
    asked: 0,
    tries: 0,
    move: 'elbow' as MoveId,
    angle: 0,
    dir: 1,
    load: 5,
    forces: true,
  };
  const hidden = new Set<string>();
  const keyOf = (m: T.Object3D) => `${m.userData.id}|${m.userData.s}`;
  let anim = 0;
  let three: ThreeScene | null = null;
  let body: Body | null = null;
  let problem = '';
  let refresh = () => {};
  let applyMove = () => {};
  let focusOn: (key: string) => void = () => {};
  let focusMove = () => {};
  let frameMeshes: (list: Mesh[]) => void = () => {};

  /* ---------- Text ---------- */
  const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
  const title = (id: string, side: string) => {
    const name = MUSCLES[id]?.name ?? EXTRAS[id].name;
    return side === 'L' ? `Left ${lowerFirst(name)}` : side === 'R' ? `Right ${lowerFirst(name)}` : name;
  };
  function describe(message = '') {
    const m = MUSCLES[st.id];
    info.replaceChildren();
    const add = (tag: string, text: string, to: HTMLElement = info) => {
      const el = document.createElement(tag);
      el.textContent = text;
      to.append(el);
      return el;
    };
    if (message) add('p', message);
    else if (m) {
      add('strong', title(st.id, st.side));
      const dl = add('dl', '');
      for (const [k, v] of [['Origin', m.origin], ['Insertion', m.insertion], ['Action', m.action], ['Nerve', m.nerve]]) {
        add('dt', k, dl);
        add('dd', v, dl);
      }
    } else if (EXTRAS[st.id]) {
      add('strong', EXTRAS[st.id].name);
      add('p', EXTRAS[st.id].about);
    } else {
      add('strong', 'Click a muscle');
      add('p', 'Rotate the body and click any muscle, or choose one from the list. You’ll see where it attaches, what it does and which nerve controls it.');
    }
  }
  const names = (ids: string[]) => ids.map((id) => MUSCLES[id].name.replace(/ \((quadriceps|hamstring|calf|rotator cuff)\)$/, '')).join(', ');
  function readouts(r: ReadoutFn) {
    const sim = getSim();
    if (st.view === 'move') {
      const mv = MOVES[st.move];
      const [on, off] = st.dir > 0 ? [mv.up, mv.down] : [mv.down, mv.up];
      const angle = Math.round(st.angle);
      r('r1', 'Movement', `${mv.label}: ${lowerFirst(on.name)}`);
      r('r2', 'Joint angle', st.move === 'ankle' ? `${Math.abs(angle)}° ${angle < 0 ? 'toes up' : angle > 0 ? 'toes down' : '(starting position)'}` : `${angle}°`);
      r('r3', 'Working muscles (red)', names(on.muscles));
      r('r4', 'Opposing muscles (blue)', names(off.muscles));
      if (st.move === 'elbow') {
        const { force } = elbowLever(st.angle, st.load);
        const weight = st.load * G;
        r('r5', 'Flexor pull needed to hold still', st.angle < 5 ? 'Almost none (arm hanging)' : `${Math.round(force)} N${st.load ? ` (${(force / weight).toFixed(1)} × the weight)` : ''}`);
      } else r('r5', 'Key idea', 'Muscles pull but never push');
      sim.setBadge(mv.label);
      return;
    }
    const m = st.view === 'atlas' ? MUSCLES[st.id] : undefined;
    const extra = st.view === 'atlas' ? EXTRAS[st.id] : undefined;
    r('r1', 'Selected', m || extra ? title(st.id, m ? st.side : '') : '—');
    r('r2', 'Body region', m ? REGIONS[m.region] : extra ? 'Not a muscle' : '—');
    r('r3', 'Layer', m ? LAYERS[m.depth] : '—');
    r('r4', 'Explored', `${st.explored.size} of ${MUSCLE_COUNT}`);
    r('r5', '“Find it” score', st.asked ? `${st.score} of ${st.asked}` : 'Not started');
    sim.setBadge('3D muscles');
  }
  const note = () =>
    st.view === 'atlas'
      ? 'Click a muscle to learn about it. Use Layers to remove the surface muscles and see what is underneath. Start slowly rotates the body.'
      : st.view === 'find'
        ? 'Click the named muscle on either side of the body. Drag to rotate, or use the zoom buttons.'
        : 'Press Start or move the slider. Red muscles power the movement against resistance. Blue muscles produce the opposite movement.';

  /* ---------- Selection ---------- */
  const isSelected = (m: T.Object3D) => !!st.id && m.userData.id === st.id && (!st.side || m.userData.s === st.side);
  function setIsolate(on: boolean) {
    st.isolate = on;
    isolateBtn.setAttribute('aria-pressed', String(on));
  }
  /** Stop the slow rotation, so that the part being looked at stays in view. */
  function holdStill() {
    if (st.view !== 'move' && getSim().running) getSim().pause();
  }
  function select(id: string, side = '') {
    if (id) holdStill();
    st.id = id;
    st.side = side;
    pick.value = MUSCLES[id] ? id : '';
    if (MUSCLES[id]) st.explored.add(id);
    if (!id) setIsolate(false);
    describe();
    refresh();
    getSim().requestRender();
  }
  pick.addEventListener('change', () => {
    const id = pick.value;
    select(id);
    if (!id || !body) return;
    const list = body.muscles.filter(isSelected);
    list.forEach((m) => hidden.delete(keyOf(m)));
    if (MUSCLES[id].depth < st.layer) layerCtl.set('1');
    // Deeper muscles are covered by others, so show them on their own
    setIsolate(MUSCLES[id].depth > 1);
    refresh();
    frameMeshes(MUSCLES[id].single ? list : list.filter((m) => m.userData.s === 'R'));
  });
  isolateBtn.addEventListener('click', () => {
    if (!st.id) describe('Choose a muscle first, then press Isolate.');
    setIsolate(!!st.id && !st.isolate);
    refresh();
  });
  $('[data-hide]').addEventListener('click', () => {
    if (!body || !st.id) return describe('Choose a muscle first, then press Hide.');
    body.muscles.filter(isSelected).forEach((m) => hidden.add(keyOf(m)));
    getSim().hideTooltip();
    select('');
  });
  $('[data-showall]').addEventListener('click', () => {
    hidden.clear();
    setIsolate(false);
    layerCtl.set('1');
    refresh();
  });
  root.querySelectorAll<HTMLButtonElement>('[data-focus]').forEach((b) => 
    b.addEventListener('click', () => {
      holdStill();
      focusOn(b.dataset.focus!);
    }),
  );

  const layerCtl = ui.choice<'1' | '2' | '3'>('mu-layer', (v) => {
    st.layer = Number(v);
    getSim().hideTooltip();
    refresh();
  });
  const colourCtl = ui.choice<Colour>('mu-colour', (v) => {
    st.colour = v;
    ui.showWhen('[data-key="region"]', v === 'region');
    refresh();
  });
  const bonesCtl = ui.toggle('mu-bones', (v) => {
    st.bones = v;
    refresh();
  });

  /* ---------- “Find it” game ---------- */
  const pool = Object.keys(MUSCLES).filter((id) => MUSCLES[id].depth === 1);
  function nextQuestion() {
    let id = st.target;
    while (id === st.target) id = pool[Math.floor(Math.random() * pool.length)];
    Object.assign(st, { target: id, solved: false, revealed: false, tries: 0 });
    quest.textContent = `Find: ${MUSCLES[id].name}`;
    questMsg.textContent = `Clue: ${MUSCLES[id].action} You get a point for finding it on the first try.`;
    getSim().hideTooltip();
    getSim().requestRender();
    refresh();
  }
  function guess(id: string) {
    if (!st.target || st.solved) return;
    // A question counts once it is answered or revealed, so skipping is free
    if (!st.tries && !st.revealed) st.asked++;
    if (id === st.target) {
      st.solved = true;
      if (!st.tries && !st.revealed) st.score++;
      questMsg.textContent = `Correct! It runs from: ${lowerFirst(MUSCLES[id].origin)}. It attaches to: ${lowerFirst(MUSCLES[id].insertion)}.`;
    } else {
      st.tries++;
      questMsg.textContent = `Not quite. That is the ${lowerFirst(MUSCLES[id]?.name ?? EXTRAS[id].name)}. Try again, or choose “Show me”.`;
    }
    getSim().requestRender();
    refresh();
  }
  $('[data-next]').addEventListener('click', nextQuestion);
  $('[data-show]').addEventListener('click', () => {
    if (!st.target || st.solved) return;
    if (!st.tries && !st.revealed) st.asked++;
    st.revealed = true;
    holdStill();
    questMsg.textContent = `It is highlighted now. ${MUSCLES[st.target].action}`;
    getSim().requestRender();
    refresh();
    if (body) frameMeshes(body.muscles.filter((m) => m.userData.id === st.target && m.userData.s !== 'L'));
  });

  /* ---------- Movements ---------- */
  const angleInput = $<HTMLInputElement>('[data-ctrl="mu-angle"]');
  function setMove(id: MoveId) {
    const mv = MOVES[id];
    Object.assign(st, { move: id, angle: 0, dir: 1 });
    anim = 0;
    movePick.value = id;
    angleInput.min = String(mv.min);
    angleInput.max = String(mv.max);
    angleCtl.set(0, false);
    moveInfo.textContent = mv.about;
    ui.showWhen('[data-elbow]', id === 'elbow');
    getSim().hideTooltip();
    applyMove();
    focusMove();
    getSim().requestRender();
  }
  const angleCtl = ui.range('mu-angle', (v) => (st.move === 'ankle' && v ? `${Math.abs(v)}° ${v < 0 ? 'toes up' : 'toes down'}` : `${v}°`), (v) => {
    if (v !== st.angle) st.dir = Math.sign(v - st.angle);
    st.angle = v;
    if (getSim().running) getSim().pause();
    applyMove();
    getSim().requestRender();
  });
  const loadCtl = ui.range('mu-load', (v) => `${v} kg`, (v) => {
    st.load = v;
    applyMove();
    getSim().requestRender();
  });
  const forcesCtl = ui.toggle('mu-forces', (v) => {
    st.forces = v;
    applyMove();
  });
  movePick.addEventListener('change', () => setMove(movePick.value as MoveId));

  function step(dt: number) {
    if (!body || !three) return;
    if (st.view === 'move') {
      anim += dt;
      const { min, max } = MOVES[st.move];
      // Starts at the starting position, then swings through the whole range
      const start = Math.acos(clamp(1 - (2 * -min) / (max - min), -1, 1));
      const next = min + (max - min) * (0.5 - 0.5 * Math.cos(start + anim * 1.2));
      if (Math.abs(next - st.angle) > 1e-3) st.dir = Math.sign(next - st.angle);
      st.angle = next;
      angleCtl.set(Math.round(next), false);
      applyMove();
    } else {
      body.rig.root.rotation.y += dt * 0.35;
      three.requestRender();
    }
  }
  /** Continue the animation from the angle that the slider is set to. */
  function onPlay() {
    const { min, max } = MOVES[st.move];
    const share = clamp((st.angle - min) / (max - min), 0, 1);
    const at = Math.acos(1 - 2 * share);
    const start = Math.acos(clamp(1 - (2 * -min) / (max - min), -1, 1));
    anim = ((st.dir < 0 ? 2 * Math.PI - at : at) - start) / 1.2;
  }

  function setView(v: View3d) {
    const before = st.view;
    st.view = v;
    if (v !== 'atlas') setIsolate(false);
    if (body) {
      if (v === 'move') body.rig.root.rotation.y = 0;
      else if (before === 'move') {
        body.rig.setPose({});
        body.restAll();
      }
    }
    if (v === 'find' && !st.target) nextQuestion();
    refresh();
    if (v === 'move') {
      applyMove();
      if (before !== 'move') focusMove();
    } else if (before === 'move') focusOn('all');
  }

  function reset() {
    Object.assign(st, { colour: 'plain', layer: 1, bones: true, target: '', solved: false, revealed: false, score: 0, asked: 0, tries: 0, load: 5, forces: true });
    st.explored.clear();
    hidden.clear();
    layerCtl.set('1');
    colourCtl.set('plain');
    bonesCtl.set(true, false);
    loadCtl.set(5, false);
    forcesCtl.set(true, false);
    setMove('elbow');
    setView('atlas');
    if (body) {
      body.rig.setPose({});
      body.restAll();
      body.rig.root.rotation.y = 0;
    }
    select('');
    focusOn('all');
  }

  /* ---------- 3D ---------- */
  async function load(onProgress: (percent: number) => void) {
    try {
      three = await createThreeScene(container, {
        label: 'A detailed 3D human body showing the skeletal muscles and bones. Click a muscle to learn about it.',
        camera: { fov: 32, position: [-0.85, 0.95, 3.4], target: [0, 0.78, 0.06] },
        minDistance: 0.12,
        maxDistance: 7,
        onTheme: () => refresh(),
      });
    } catch (err) {
      console.error(err);
      problem = err instanceof WebGLUnavailableError ? 'Your browser or device does not support 3D graphics (WebGL).' : 'The 3D view could not be started. Try reloading the page.';
      return;
    }
    const scene3d = three;
    const { THREE, scene } = scene3d;
    addHeadlight(scene3d);
    try {
      body = await loadBody(THREE, onProgress);
    } catch (err) {
      console.error(err);
      problem = 'The 3D muscles could not be loaded. Check your connection, or update your browser.';
      return;
    }
    const { rig, muscles, bones, paint, follow } = body;
    scene.add(rig.root);

    /* Colours. Neighbouring muscles differ slightly so that they can be told apart */
    const shade = new Map<string, T.Color>();
    Object.keys(MUSCLES).forEach((id, i) => {
      const c = new THREE.Color(MUSCLE);
      shade.set(id, c.offsetHSL((((i * 7) % 5) - 2) * 0.004, 0, (((i * 3) % 7) - 3) * 0.011));
    });
    const black = new THREE.Color(0);
    const colour = new THREE.Color();
    const glow = (m: Mesh, on: boolean, accent: T.Color) => {
      m.material.emissive.copy(on ? accent : black);
      m.material.emissiveIntensity = on ? 0.35 : 0;
    };
    refresh = () => {
      const accent = scene3d.cssColor('accent');
      const mv = MOVES[st.move];
      const [on, off] = st.dir > 0 ? [mv.up, mv.down] : [mv.down, mv.up];
      for (const m of muscles) {
        const { id, s, extra } = m.userData as { id: string; s: string; extra: boolean };
        if (st.view === 'move') {
          const working = on.muscles.includes(id);
          const opposing = off.muscles.includes(id);
          const tendon = (id === 'achilles-tendon' && (st.move === 'ankle' || st.move === 'knee')) || (id === 'iliotibial-tract' && st.move === 'hip');
          m.visible = s === 'R' && (working || opposing || tendon);
          paint(m, colour.set(tendon ? EXTRAS[id].colour : working ? WORKING : OPPOSING));
          glow(m, false, black);
          continue;
        }
        const found = st.view === 'find' && (st.solved || st.revealed) && id === st.target;
        const chosen = st.view === 'atlas' && isSelected(m);
        if (extra) colour.set(EXTRAS[id].colour);
        else if (st.view === 'atlas' && st.colour === 'region') colour.set(REGION_COLOUR[MUSCLES[id].region]);
        else colour.copy(shade.get(id)!);
        // An isolated muscle already stands out, so it keeps its own colour
        const lit = found || (chosen && !st.isolate);
        if (lit) colour.lerp(accent, 0.8);
        paint(m, colour, lit);
        glow(m, lit, accent);
        const depth = extra ? EXTRAS[id].depth : MUSCLES[id].depth;
        m.visible = st.view === 'find' || chosen || (!st.isolate && !hidden.has(keyOf(m)) && depth >= st.layer);
      }
      for (const b of bones) {
        b.material.color.set(b.userData.k ? SOFT[b.userData.k as string] : BONE);
        const inTheWay = st.view === 'move' && (st.move === 'hip' || st.move === 'knee') && b.userData.s === 'R' && RIGHT_ARM.test(b.userData.id as string);
        b.visible = !inTheWay && (st.view !== 'atlas' || st.bones || st.isolate);
      }
      loadArrow.visible = effortArrow.visible = st.view === 'move' && st.move === 'elbow' && st.forces && st.angle > 5;
      if (!st.load) loadArrow.visible = false;
      scene3d.requestRender();
      getSim().requestRender();
    };

    /* Force arrows for the elbow */
    const HEAD = 0.034;
    const up = new THREE.Vector3(0, 1, 0);
    const arrow = (c: string) => {
      const a = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1, 12), mat);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.013, HEAD, 16), mat);
      for (const part of [shaft, head]) {
        part.renderOrder = 3;
        part.userData.arrow = true;
      }
      a.add(shaft, head);
      a.visible = false;
      rig.root.add(a);
      return Object.assign(a, {
        point(from: T.Vector3, dir: T.Vector3, length: number) {
          a.position.copy(from);
          a.quaternion.setFromUnitVectors(up, dir);
          shaft.scale.y = length - HEAD;
          shaft.position.y = (length - HEAD) / 2;
          head.position.y = length - HEAD / 2;
        },
      });
    };
    const loadArrow = arrow('#e39b1f');
    const effortArrow = arrow('#1fa46a');
    const elbow = rig.at('elbowC');
    const insertion = rig.at('wrist').sub(elbow).setLength(0.04).add(elbow);
    const palm = rig.at('finger-3-proximalR');
    const origin = rig.at('shoulder').add(new THREE.Vector3(0.01, 0, 0.02));
    const along = new THREE.Vector3();
    /** Where a point on the resting forearm is now, in the root's coordinates. */
    const onForearm = (point: T.Vector3) => {
      rig.root.updateMatrixWorld(true);
      return rig.root.worldToLocal(rig.nodes.get('radius')!.localToWorld(point.clone().sub(rig.pivots.get('radius')!)));
    };

    applyMove = () => {
      if (st.view !== 'move') return;
      const mv = MOVES[st.move];
      rig.setPose({ [mv.pose]: st.angle });
      refresh();
      // How far through the movement the joint is, from 0 (opposite end) to 1 (fully flexed or raised)
      const u = (st.angle - mv.min) / (mv.max - mv.min);
      for (const m of muscles) {
        if (!m.visible) continue;
        const id = m.userData.id as string;
        follow(m, mv.up.muscles.includes(id) ? 0.22 * u : mv.down.muscles.includes(id) ? -0.1 * u : 0);
      }
      if (loadArrow.visible) {
        loadArrow.point(onForearm(palm), along.set(0, -1, 0), 0.06 + st.load * 0.009);
      }
      if (effortArrow.visible) {
        const from = onForearm(insertion);
        along.copy(origin).sub(from).normalize();
        effortArrow.point(from, along, clamp(0.06 + elbowLever(st.angle, st.load).force / 5500, 0.06, 0.26));
      }
      scene3d.requestRender();
    };

    /* Camera */
    const cam = createFocus(scene3d);
    const turned = (from: V3) => new THREE.Vector3(...from).applyAxisAngle(new THREE.Vector3(0, 1, 0), rig.root.rotation.y);
    const boxOf = (list: T.Object3D[]) => {
      rig.root.updateMatrixWorld(true);
      const box = new THREE.Box3();
      for (const m of list) box.expandByObject(m);
      return box;
    };
    focusOn = (key) => {
      const f = FOCUS[key];
      if (!f || st.view === 'move') return;
      getSim().hideTooltip();
      const list = muscles.filter((m) => {
        if (!f.regions) return true;
        const found = MUSCLES[m.userData.id];
        return found && f.regions.includes(found.region) && !f.skip?.includes(m.userData.id) && (!f.right || m.userData.s === 'R');
      });
      cam.focus(boxOf(list), turned(f.from), 1.08);
    };
    frameMeshes = (list) => {
      if (!list.length) return;
      getSim().hideTooltip();
      const box = boxOf(list);
      const size = box.getSize(new THREE.Vector3()).length();
      const m = MUSCLES[list[0].userData.id];
      // Look from behind at the muscles of the back and the back of the limbs
      const c = rig.root.worldToLocal(box.getCenter(new THREE.Vector3()));
      const behind = m.region === 'back' || (/shoulder|arm|hip|thigh|leg/.test(m.region) && c.z < backLine(m.region));
      const from: V3 = m.region === 'foot' ? [-0.9, m.depth === 1 || /plant|flexor|lumb|adductor/.test(list[0].userData.id) ? -0.7 : 0.7, 0.7] : behind ? [-0.5, 0.1, -1] : [-0.6, 0.1, 1];
      cam.focus(box.expandByScalar(Math.max(0.03, size * 0.2)), turned(from), 1.1);
    };
    /** Depth (z) of the middle of the limb: muscles behind it are best seen from the back. */
    const backLine = (region: Region) =>
      ({ shoulder: rig.at('shoulder').z, arm: rig.at('elbowC').z, forearm: rig.at('wrist').z - 0.01, hip: rig.at('hip').z, thigh: rig.midOf('knee').z, leg: rig.midOf('ankle').z + 0.005 })[region as 'arm'] ?? -9;
    focusMove = () => {
      const f = MOVE_VIEW[st.move];
      const c = f.at === 'knee' || f.at === 'ankle' ? rig.midOf(f.at) : rig.at(f.at);
      c.add(new THREE.Vector3(...f.shift));
      const size = new THREE.Vector3(f.half * 0.8, f.half * 2, f.half * 0.8);
      cam.focus(new THREE.Box3().setFromCenterAndSize(c, size), new THREE.Vector3(...f.from), 1.02);
    };

    /* Picking */
    scene3d.onPick(
      () => [rig.root],
      (hit, at) => {
        const sim = getSim();
        const o = hit?.object;
        if (!o || !('extra' in o.userData)) return sim.hideTooltip();
        const { id, s, extra } = o.userData as { id: string; s: string; extra: boolean };
        if (st.view === 'find') return guess(id);
        if (st.view === 'move') {
          return sim.showTooltip(at.x, at.y, title(id, extra ? '' : s), extra ? EXTRAS[id].about : MUSCLES[id].action);
        }
        const side = extra ? '' : s;
        if (id === st.id && side === st.side) {
          sim.hideTooltip();
          select('');
        } else {
          select(id, side);
          sim.showTooltip(at.x, at.y, title(id, side), extra ? 'Not a muscle' : MUSCLES[id].action);
        }
        sim.requestRender();
      },
      (hit) => hit.object.visible && hit.object.type === 'Mesh' && !hit.object.userData.arrow,
    );

    if (st.view === 'move') {
      applyMove();
      focusMove();
    } else {
      rig.setPose({});
      refresh();
      focusOn('all');
    }
    body.prepare();
  }

  describe();
  moveInfo.textContent = MOVES.elbow.about;

  return {
    load,
    step,
    onPlay,
    setView,
    reset,
    readouts,
    note,
    get ready() {
      return !!body;
    },
    get problem() {
      return problem;
    },
  };
}
