/**
 * 3D human skeleton made from BodyParts3D anatomical models (see
 * tools/anatomy/): 200 separate bones plus cartilage, discs and teeth.
 *   explore – click, isolate, hide and colour single bones
 *   joints  – markers for the main joints and their types
 *   move    – bend the joints around centres measured from the bones
 *   find    – a game: click the named bone
 */
import type * as T from 'three';
import { loadModel, type V3 } from '../anatomy/model';
import { buildRig, type Rig, type SkeletonPose } from '../anatomy/rig';
import { addHeadlight, createFocus } from '../anatomy/view';
import { createSimController, prefersReducedMotion } from '../shared/controller';
import { controls } from '../shared/controls';
import { createThreeScene, WebGLUnavailableError } from '../shared/three';
import { BONES, BONE_TYPE, DIVISION, division, EXTRAS, JOINTS, JOINT_TYPE, TOTAL_BONES, type Region } from './data';

type Mode = 'explore' | 'joints' | 'move' | 'find';
type Colour = 'plain' | 'type' | 'division';
type Mesh = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;

const MODEL_URL = '/models/skeleton.bin?v=1';
const BONE = '#e8dcc0';
const SOFT: Record<string, string> = { cartilage: '#a9c9d6', disc: '#8fb7cc', tooth: '#fbf8ee', extra: BONE };
const START = 'Rotate the skeleton and click any bone, or choose one from the list.';

/** Which bones each “zoom to” button frames, and from which direction. */
const FOCUS: Record<string, { regions: Region[] | null; from: V3; right?: boolean }> = {
  all: { regions: null, from: [-0.25, 0.05, 1] },
  back: { regions: null, from: [0.25, 0.05, -1] },
  skull: { regions: ['skull'], from: [-0.6, 0.1, 1] },
  spine: { regions: ['spine'], from: [-1, 0.05, -0.35] },
  chest: { regions: ['chest'], from: [-0.35, 0.1, 1] },
  arm: { regions: ['arm', 'hand'], from: [-0.4, 0.1, 1], right: true },
  hand: { regions: ['hand'], from: [-0.1, 0, 1], right: true },
  pelvis: { regions: ['pelvis'], from: [-0.2, 0.25, 1] },
  leg: { regions: ['leg'], from: [-0.5, 0.05, 1], right: true },
  foot: { regions: ['foot'], from: [-0.9, 0.7, 0.7], right: true },
};

export async function initSkeleton(root: HTMLElement) {
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const container = $('[data-three]');
  const pick = $<HTMLSelectElement>('[data-pick]');
  const jointPick = $<HTMLSelectElement>('[data-joint-pick]');
  const infoTitle = $('[data-info-title]');
  const infoText = $('[data-info-text]');
  const quest = $('[data-quest]');
  const questMsg = $('[data-quest-msg]');
  const isolateBtn = $('[data-isolate]');
  const ui = controls(root);

  const st = {
    mode: 'explore' as Mode,
    colour: 'plain' as Colour,
    soft: true,
    teeth: true,
    isolate: false,
    /** Selected bone and side ('' = both sides), or the key of another part. */
    id: '',
    side: '',
    joint: '',
    explored: new Set<string>(),
    target: '',
    solved: false,
    revealed: false,
    score: 0,
    asked: 0,
    tries: 0,
  };
  const pose: Required<SkeletonPose> = { head: 0, jaw: 0, raise: 0, elbow: 0, pronate: 0, fist: 0, hip: 0, knee: 0, ankle: 0 };

  let view: Awaited<ReturnType<typeof createThreeScene>> | null = null;
  let rig: Rig | null = null;
  let recolour = () => {};
  let focusOn: (key: string) => void = () => {};
  let frameMeshes: (list: Mesh[]) => void = () => {};
  const hidden = new Set<string>();
  const keyOf = (m: T.Object3D) => `${m.userData.id}|${m.userData.s ?? ''}`;

  /* ---------- Text ---------- */
  const sideWord = (s: string) => (s === 'L' ? 'Left ' : s === 'R' ? 'Right ' : '');
  const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
  function boneTitle(id: string, side: string) {
    const name = BONES[id].name;
    if (side && BONES[id].count === 2) return `${sideWord(side)}${/^C\d|^T\d|^L\d/.test(id) ? name : lowerFirst(name)}`;
    return BONES[id].count === 2 ? `${name}: left and right` : name;
  }
  function describe() {
    const bone = BONES[st.id];
    const extra = EXTRAS[st.id];
    const joint = JOINTS[st.joint];
    if (st.mode === 'joints') {
      infoTitle.textContent = joint ? joint.name : 'Click a joint';
      infoText.textContent = joint ? `${JOINT_TYPE[joint.type].name} joint. ${joint.about}` : 'Click a coloured marker, or choose a joint from the list. For paired joints, the marker is on the person’s right side.';
    } else if (bone) {
      infoTitle.textContent = boneTitle(st.id, st.side);
      infoText.textContent = `${bone.about}${bone.hidden ? ' It is too small to be in this 3D model.' : ''}`;
    } else if (extra) {
      infoTitle.textContent = extra.name;
      infoText.textContent = extra.about;
    } else {
      infoTitle.textContent = 'Click a bone';
      infoText.textContent = START;
    }
    if (st.mode === 'joints' && joint) {
      ui.readout('selected', joint.name);
      ui.readout('type', `${JOINT_TYPE[joint.type].name} joint`);
      ui.readout('part', '—');
      ui.readout('count', '—');
    } else if (st.mode !== 'joints' && st.mode !== 'find' && bone) {
      ui.readout('selected', boneTitle(st.id, st.side));
      ui.readout('type', BONE_TYPE[bone.type].name);
      ui.readout('part', division(bone) === 'axial' ? 'Axial' : 'Appendicular');
      ui.readout('count', bone.count === 2 ? '2 (one on each side)' : '1');
    } else {
      ui.readout('selected', extra && st.mode === 'explore' ? extra.name : '—');
      ui.readout('type', extra && st.mode === 'explore' ? 'Not counted in the 206 bones' : '—');
      ui.readout('part', '—');
      ui.readout('count', '—');
    }
    const seen = [...st.explored].reduce((n, id) => n + BONES[id].count, 0);
    ui.readout('explored', `${seen} of ${TOTAL_BONES} bones`);
    ui.readout('score', st.asked ? `${st.score} of ${st.asked}` : 'Not started');
  }

  /* ---------- Selection ---------- */
  function select(id: string, side = '') {
    st.id = id;
    st.side = side;
    pick.value = BONES[id] ? id : '';
    if (BONES[id]) st.explored.add(id);
    if (!id) setIsolate(false);
    describe();
    recolour();
  }
  function selectJoint(id: string) {
    st.joint = id;
    jointPick.value = id;
    describe();
    recolour();
  }
  function setIsolate(on: boolean) {
    st.isolate = on;
    isolateBtn.setAttribute('aria-pressed', String(on));
  }
  const isSelected = (m: T.Object3D) => {
    if (!st.id) return false;
    if (EXTRAS[st.id]) return m.userData.k === st.id;
    return !m.userData.k && m.userData.id === st.id && (!st.side || (m.userData.s ?? '') === st.side);
  };

  /* ---------- “Find it” game ---------- */
  // Leave out bones that are tucked inside the nose, where they cannot be clicked
  const INSIDE = new Set(['ethmoid', 'vomer', 'palatine', 'inferior-nasal-concha']);
  const pool = Object.keys(BONES).filter((id) => !BONES[id].hidden && !INSIDE.has(id));
  function nextQuestion() {
    let id = st.target;
    while (id === st.target) id = pool[Math.floor(Math.random() * pool.length)];
    Object.assign(st, { target: id, solved: false, revealed: false, tries: 0 });
    quest.textContent = `Find: ${BONES[id].name}`;
    questMsg.textContent = BONES[id].count === 2 ? 'Click it on either side of the body. You get a point for finding it on the first try.' : 'Click it on the skeleton. You get a point for finding it on the first try.';
    sim.hideTooltip();
    describe();
    recolour();
  }
  function guess(id: string) {
    if (!st.target || st.solved) return;
    // A question counts once it is answered or revealed, so skipping is free
    if (!st.tries && !st.revealed) st.asked++;
    if (id === st.target) {
      st.solved = true;
      if (!st.tries && !st.revealed) st.score++;
      questMsg.textContent = `Correct! ${BONES[id].about}`;
    } else {
      st.tries++;
      const name = BONES[id]?.name;
      questMsg.textContent = name ? `Not quite. That is the ${lowerName(name)}. Try again, or choose “Show me”.` : 'That part is not counted as one of the 206 bones. Try again.';
    }
    describe();
    recolour();
  }
  const lowerName = (n: string) => (/^[CTL]\d/.test(n) ? n : lowerFirst(n));

  /* ---------- Controls ---------- */
  const groups = [...root.querySelectorAll<HTMLElement>('[data-mode]')];
  function setMode(m: Mode) {
    st.mode = m;
    groups.forEach((g) => (g.hidden = !g.dataset.mode!.split(' ').includes(m)));
    sim.hideTooltip();
    if (m !== 'explore') setIsolate(false);
    if (m === 'find' && !st.target) nextQuestion();
    describe();
    recolour();
  }

  const sim = createSimController(root, {
    render: () => view?.requestRender(),
    reset() {
      Object.assign(st, { colour: 'plain', soft: true, teeth: true, joint: '', target: '', solved: false, revealed: false, score: 0, asked: 0, tries: 0 });
      st.explored.clear();
      hidden.clear();
      colourCtl.set('plain');
      softCtl.set(true, false);
      teethCtl.set(true, false);
      spinCtl.set(false);
      jointPick.value = '';
      resetPose();
      if (rig) rig.root.rotation.y = 0;
      modeCtl.set('explore', false);
      setMode('explore');
      select('');
      focusOn('all');
    },
  });

  const modeCtl = ui.choice<Mode>('sk-mode', setMode);
  pick.addEventListener('change', () => {
    select(pick.value);
    if (rig && st.id && !BONES[st.id].hidden) {
      const list = (rig.meshes as Mesh[]).filter(isSelected);
      list.forEach((m) => hidden.delete(keyOf(m)));
      recolour();
      // Paired bones: zoom to the right one
      frameMeshes(BONES[st.id].count === 2 ? list.filter((m) => m.userData.s === 'R') : list);
    }
  });
  jointPick.addEventListener('change', () => selectJoint(jointPick.value));
  isolateBtn.addEventListener('click', () => {
    const ok = !!st.id && !BONES[st.id]?.hidden;
    if (!ok) infoText.textContent = 'Choose a bone that is in the 3D model first, then press Isolate.';
    setIsolate(ok && !st.isolate);
    recolour();
  });
  $('[data-hide]').addEventListener('click', () => {
    if (!rig || !st.id || BONES[st.id]?.hidden) {
      infoText.textContent = 'Choose a bone that is in the 3D model first, then press Hide.';
      return;
    }
    (rig.meshes as Mesh[]).filter(isSelected).forEach((m) => hidden.add(keyOf(m)));
    sim.hideTooltip();
    select('');
  });
  $('[data-showall]').addEventListener('click', () => {
    hidden.clear();
    setIsolate(false);
    recolour();
  });
  $('[data-next]').addEventListener('click', nextQuestion);
  $('[data-show]').addEventListener('click', () => {
    if (!st.target || st.solved) return;
    if (!st.tries && !st.revealed) st.asked++;
    st.revealed = true;
    describe();
    questMsg.textContent = `It is highlighted now. ${BONES[st.target].about}`;
    recolour();
    if (rig) {
      const list = (rig.meshes as Mesh[]).filter((m) => !m.userData.k && m.userData.id === st.target);
      frameMeshes(list.length > 1 && BONES[st.target].count === 2 ? list.filter((m) => m.userData.s === 'R') : list);
    }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-focus]').forEach((b) => b.addEventListener('click', () => focusOn(b.dataset.focus!)));

  const colourCtl = ui.choice<Colour>('sk-colour', (v) => {
    st.colour = v;
    ui.showWhen('[data-key="type"]', v === 'type');
    ui.showWhen('[data-key="division"]', v === 'division');
    recolour();
  });
  const softCtl = ui.toggle('sk-soft', (v) => ((st.soft = v), recolour()));
  const teethCtl = ui.toggle('sk-teeth', (v) => ((st.teeth = v), recolour()));
  const spinCtl = ui.toggle('sk-spin', (v) => view?.setAnimating(v && !prefersReducedMotion()));

  const applyPose = () => {
    rig?.setPose(pose);
    view?.requestRender();
  };
  const deg = (v: number) => `${v}°`;
  const slider = (name: string, key: keyof SkeletonPose, fmt = deg, scale = 1) =>
    ui.range(name, fmt, (v) => {
      pose[key] = v * scale;
      applyPose();
    });
  const sliders = [
    slider('sk-head', 'head', (v) => (v === 0 ? 'Forward' : `${Math.abs(v)}° ${v > 0 ? 'left' : 'right'}`)),
    slider('sk-jaw', 'jaw'),
    slider('sk-raise', 'raise'),
    slider('sk-elbow', 'elbow'),
    slider('sk-pronate', 'pronate', (v) => (v === 0 ? 'Palm forward (supinated)' : v >= 150 ? 'Palm back (pronated)' : deg(v))),
    slider('sk-fist', 'fist', (v) => (v === 0 ? 'Straight' : v === 100 ? 'Curled' : `${v}%`), 0.01),
    slider('sk-hip', 'hip'),
    slider('sk-knee', 'knee'),
    slider('sk-ankle', 'ankle', (v) => (v === 0 ? 'Flat' : v > 0 ? `${v}° toes down` : `${-v}° toes up`)),
  ];
  function resetPose() {
    sliders.forEach((s) => s.set(0, false));
    for (const k of Object.keys(pose) as (keyof SkeletonPose)[]) pose[k] = 0;
    applyPose();
  }
  $('[data-stand]').addEventListener('click', resetPose);
  describe();

  /* ---------- 3D ---------- */
  try {
    view = await createThreeScene(container, {
      label: 'A detailed 3D human skeleton. Click a bone or joint to learn about it.',
      camera: { fov: 32, position: [-0.85, 0.95, 3.4], target: [0, 0.78, 0.06] },
      minDistance: 0.12,
      maxDistance: 7,
      onFrame: (dt) => rig && (rig.root.rotation.y += dt * 0.3),
      onTheme: () => recolour(),
    });
  } catch (err) {
    sim.fail(
      err instanceof WebGLUnavailableError
        ? 'Your browser or device does not support 3D graphics (WebGL). The bone list, descriptions, study guide and quiz still work.'
        : undefined,
    );
    return;
  }
  const scene3d = view;
  const { THREE, scene } = scene3d;
  addHeadlight(scene3d);

  try {
    const model = await loadModel(MODEL_URL);
    rig = buildRig(
      THREE,
      model,
      // The sacrum and coccyx were cut apart, so show both sides of their surfaces
      (p) => new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0, side: /^(sacrum|coccyx)$/.test(p.meta.id) ? THREE.DoubleSide : THREE.FrontSide }),
    );
  } catch (err) {
    console.error(err);
    sim.fail('The 3D skeleton could not be loaded. Check your connection and reload the page, or update your browser. The bone list, study guide and quiz still work.');
    return;
  }
  const body = rig;
  const meshes = body.meshes as Mesh[];
  scene.add(body.root);

  /* ---------- Joint markers ---------- */
  const markers: Mesh[] = [];
  const marker = (id: string, at: T.Vector3, node: string, r: number) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(r, 20, 14),
      new THREE.MeshStandardMaterial({ color: JOINT_TYPE[JOINTS[id].type].colour, transparent: true, opacity: 0.9, depthTest: false }),
    );
    m.position.copy(at).sub(body.pivots.get(node)!);
    m.renderOrder = 2;
    m.userData.joint = id;
    body.nodes.get(node)!.add(m);
    markers.push(m);
  };
  marker('suture', body.at('suture'), 'skull', 0.007);
  marker('tmj', body.line('jaw')[0], 'skull', 0.007);
  marker('ao', body.at('ao'), 'C1', 0.006);
  marker('dens', body.at('dens'), 'C2', 0.006);
  marker('disc', body.at('disc'), 'root', 0.011);
  marker('sc', body.at('sc'), 'root', 0.01);
  marker('ac', body.at('ac'), 'clavicle', 0.009);
  marker('shoulder', body.at('shoulder'), 'humerus', 0.015);
  marker('elbow', body.at('elbowC'), 'humerus', 0.012);
  marker('radioulnar', body.line('pron')[0], 'ulna', 0.008);
  marker('wrist', body.at('wrist'), 'radius', 0.007);
  marker('midcarpal', body.at('midcarpal'), 'radius', 0.0045);
  marker('cmc1', body.at('cmc1'), 'radius', 0.006);
  marker('mcp', body.at('finger-2-proximalR'), 'radius', 0.006);
  marker('pip', body.at('finger-3-middleR'), 'finger-3-proximal', 0.005);
  marker('pubis', body.at('pubis'), 'root', 0.011);
  marker('hip', body.at('hip'), 'femur', 0.016);
  marker('knee', body.at('knee1'), 'femur', 0.016);
  marker('ankle', body.at('ankle1'), 'shank', 0.011);
  marker('subtalar', body.at('subtalar'), 'foot', 0.009);

  /* ---------- Colours and visibility ---------- */
  const black = new THREE.Color(0);
  recolour = () => {
    const accent = scene3d.cssColor('accent');
    const joints = st.mode === 'joints';
    const finding = st.mode === 'find';
    for (const m of meshes) {
      const { id, k } = m.userData as { id: string; k?: string };
      const mat = m.material;
      const bone = k ? null : BONES[id];
      mat.color.set(!bone ? SOFT[k!] : st.colour === 'type' && !joints ? BONE_TYPE[bone.type].colour : st.colour === 'division' && !joints ? DIVISION[division(bone)].colour : BONE);
      const answer = finding && (st.solved || st.revealed) && !k && id === st.target;
      const on = finding ? answer : !joints && isSelected(m);
      if (on) mat.color.lerp(accent, 0.65);
      mat.emissive.copy(on ? accent : black);
      mat.emissiveIntensity = on ? 0.35 : 0;
      const ghost = (st.isolate && !isSelected(m)) || joints;
      const opacity = joints ? 0.55 : 0.07;
      if (mat.transparent !== ghost) {
        mat.transparent = ghost;
        mat.needsUpdate = true;
      }
      mat.opacity = ghost ? opacity : 1;
      mat.depthWrite = !ghost || joints;
      m.userData.ghost = ghost && !joints;
      const off = ((k === 'cartilage' || k === 'disc') && !st.soft) || (k === 'tooth' && !st.teeth);
      m.visible = !off && !hidden.has(keyOf(m));
    }
    for (const m of markers) {
      m.visible = joints;
      const on = m.userData.joint === st.joint;
      m.material.emissive.copy(on ? accent : black);
      m.material.emissiveIntensity = on ? 0.9 : 0;
      m.scale.setScalar(on ? 1.35 : 1);
    }
    scene3d.requestRender();
  };

  /* ---------- Camera ---------- */
  const cam = createFocus(scene3d);
  const boxOf = (list: T.Object3D[]) => {
    body.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const m of list) box.expandByObject(m);
    return box;
  };
  const turned = (from: V3) => new THREE.Vector3(...from).applyAxisAngle(new THREE.Vector3(0, 1, 0), body.root.rotation.y);
  focusOn = (key) => {
    const f = FOCUS[key];
    if (!f) return;
    sim.hideTooltip();
    const list = meshes.filter((m) => {
      if (!f.regions) return true;
      const b = m.userData.k ? null : BONES[m.userData.id];
      return b && f.regions.includes(b.region) && (!f.right || m.userData.s === 'R');
    });
    cam.focus(boxOf(list), turned(f.from), 1.08);
  };
  frameMeshes = (list) => {
    if (!list.length) return;
    sim.hideTooltip();
    const box = boxOf(list);
    // Leave room around small bones so it is clear where they are
    const size = box.getSize(new THREE.Vector3()).length();
    const region = BONES[list[0].userData.id]?.region;
    const from = (Object.values(FOCUS).find((f) => f.regions?.includes(region as Region)) ?? FOCUS.all).from;
    cam.focus(box.expandByScalar(Math.max(0.03, size * 0.25)), turned(from), 1.1);
  };

  /* ---------- Picking ---------- */
  scene3d.onPick(
    () => [body.root],
    (hit, at) => {
      const o = hit?.object;
      if (!o) return sim.hideTooltip();
      if (o.userData.joint) {
        const j = JOINTS[o.userData.joint as string];
        selectJoint(o.userData.joint as string);
        return sim.showTooltip(at.x, at.y, j.name, `${JOINT_TYPE[j.type].name} joint`);
      }
      if (st.mode === 'joints') return;
      const { id, s = '', k } = o.userData as { id: string; s?: string; k?: string };
      if (st.mode === 'find') return guess(k ? '' : id);
      const key = k ?? id;
      if (key === st.id && s === st.side) {
        sim.hideTooltip();
        return select('');
      }
      select(key, k ? '' : s);
      sim.showTooltip(at.x, at.y, k ? EXTRAS[k].name : boneTitle(id, s), k ? 'Not counted in the 206 bones' : BONE_TYPE[BONES[id].type].name);
    },
    (hit) => hit.object.visible && !hit.object.userData.ghost && (st.mode !== 'joints' || !!hit.object.userData.joint),
  );

  applyPose();
  recolour();
  focusOn('all');
  scene3d.setAnimating(spinCtl.value && !prefersReducedMotion());
  sim.setLoading(null);
}
