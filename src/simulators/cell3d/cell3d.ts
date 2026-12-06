/**
 * 3D cell explorer built on the shared Three.js scene.
 * A quarter of the cell is removed with two clipping planes (x > 0 and z > 0),
 * so the same cut works for the round animal cell and the box-shaped plant cell.
 */
import type * as T from 'three';
import { createSimController, prefersReducedMotion } from '../shared/controller';
import { controls } from '../shared/controls';
import { createThreeScene, WebGLUnavailableError } from '../shared/three';
import { CELL_SIZE, ORGANELLES, ORGANELLE_LIST, type CellKind } from './data';

/** Deterministic pseudo-random numbers so the cell looks the same every visit. */
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export async function initCell3D(root: HTMLElement, kind: CellKind) {
  const container = root.querySelector<HTMLElement>('[data-three]')!;
  const pick = root.querySelector<HTMLSelectElement>('[data-pick]')!;
  const infoTitle = root.querySelector<HTMLElement>('[data-info-title]')!;
  const infoText = root.querySelector<HTMLElement>('[data-info-text]')!;
  const ui = controls(root);
  const st = { selected: '', cut: true, labels: false, explored: new Set<string>(), mode: 'explore' as 'explore' | 'find', target: '', tries: 0, score: 0, asked: 0 };
  const quest = root.querySelector<HTMLElement>('[data-quest]');
  const questMsg = root.querySelector<HTMLElement>('[data-quest-msg]');

  let view: Awaited<ReturnType<typeof createThreeScene>> | null = null;
  let applyCut = () => {};
  let highlight = (_id: string) => {};
  let positionLabels = () => {};

  const sim = createSimController(root, {
    render: () => view?.requestRender(),
    reset() {
      select('');
      cutCtl.set(true);
      spinCtl.set(false);
      view?.resetView();
    },
  });

  function select(id: string) {
    st.selected = id;
    pick.value = id;
    if (id) {
      const o = ORGANELLES[id];
      st.explored.add(id);
      infoTitle.textContent = o.name;
      infoText.textContent = `${o.job} ${o.detail}`;
      ui.readout('selected', o.name);
      ui.readout('found', o.foundIn, o.foundIn === 'Plant cells only' ? 'ok' : null);
    } else {
      infoTitle.textContent = 'Click an organelle';
      infoText.textContent = 'Rotate the cell and click any structure, or choose one from the list above.';
      ui.readout('selected', '—');
      ui.readout('found', '—');
    }
    ui.readout('count', `${st.explored.size} of ${ORGANELLE_LIST[kind].length}`);
    ui.readout('size', st.asked ? `Find it: ${st.score} of ${st.asked}` : CELL_SIZE[kind]);
    highlight(id);
    positionLabels();
  }
  pick.addEventListener('change', () => select(pick.value));

  /* ---------- "Find it" game: click the named organelle ---------- */
  const findable = () => ORGANELLE_LIST[kind].filter((id) => groups[id]);
  function nextQuestion() {
    let id = st.target;
    const pool = findable();
    while (id === st.target) id = pool[Math.floor(Math.random() * pool.length)];
    Object.assign(st, { target: id, tries: 0 });
    if (quest) quest.textContent = `Find: ${ORGANELLES[id].name}`;
    if (questMsg) questMsg.textContent = `Clue: ${ORGANELLES[id].job} Click it on the cell. You get a point for finding it on the first try.`;
    sim.hideTooltip();
    highlight('');
  }
  function guess(id: string) {
    if (!st.target) return;
    if (!st.tries) st.asked++;
    if (id === st.target) {
      if (!st.tries) st.score++;
      if (questMsg) questMsg.textContent = `Correct! ${ORGANELLES[id].detail}`;
      highlight(id);
      st.target = '';
    } else {
      st.tries++;
      if (questMsg) questMsg.textContent = `Not quite. That is the ${ORGANELLES[id].name.toLowerCase()}. Try again.`;
    }
    ui.readout('size', `Find it: ${st.score} of ${st.asked}`);
  }
  root.querySelector('[data-next]')?.addEventListener('click', nextQuestion);
  ui.choice<'explore' | 'find'>(`${kind}-mode`, (v) => {
    st.mode = v;
    ui.showWhen('[data-only="explore"]', v === 'explore');
    ui.showWhen('[data-only="find"]', v === 'find');
    st.labels = false;
    select('');
    if (v === 'find') nextQuestion();
  });
  const cutCtl = ui.toggle(`${kind}-cut`, (v) => ((st.cut = v), applyCut()));
  const spinCtl = ui.toggle(`${kind}-spin`, (v) => view?.setAnimating(v && !prefersReducedMotion()));
  ui.toggle(`${kind}-labels`, (v) => ((st.labels = v), positionLabels()));
  select('');

  try {
    view = await createThreeScene(container, {
      label: `A 3D ${kind} cell. Click an organelle to learn about it.`,
      camera: { position: [3.5, 2.15, 3.8] },
      minDistance: 2.5,
      maxDistance: 12,
      onFrame: (dt) => (cell.rotation.y += dt * 0.15),
    });
  } catch (err) {
    sim.fail(
      err instanceof WebGLUnavailableError
        ? 'Your browser or device does not support 3D graphics (WebGL). The organelle list, descriptions and quiz still work.'
        : undefined,
    );
    return;
  }
  const { THREE, scene, renderer } = view;
  renderer.localClippingEnabled = true;
  const cell = new THREE.Group();
  scene.add(cell);
  const rand = rng(kind === 'animal' ? 7 : 11);

  // Clip away the quarter where x > 0 and z > 0 (in the cell's own frame)
  const planes = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const clipMats: T.Material[] = [];
  const groups: Record<string, T.Object3D[]> = {};
  const add = (id: string, obj: T.Object3D) => {
    obj.traverse((o) => (o.userData.organelle = id));
    (groups[id] ??= []).push(obj);
    cell.add(obj);
  };
  const mat = (colour: string, opts: Partial<T.MeshStandardMaterialParameters> = {}, clip = false) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(colour), roughness: 0.55, metalness: 0.02, ...opts });
    if (clip) {
      m.clippingPlanes = planes;
      m.clipIntersection = true;
      clipMats.push(m);
    }
    return m;
  };

  // Keep planes in the cell's frame while it spins
  const updatePlanes = () => {
    const q = cell.quaternion;
    planes[0].normal.set(-1, 0, 0).applyQuaternion(q);
    planes[1].normal.set(0, 0, -1).applyQuaternion(q);
  };

  /* ---------- Build the cell ---------- */
  const isPlant = kind === 'plant';
  const nucleusPos = isPlant ? new THREE.Vector3(-0.85, 0.25, -0.45) : new THREE.Vector3(-0.2, 0.15, -0.25);
  const placeInside = (r: number, avoid: { p: T.Vector3; r: number }[], box?: [number, number, number]) => {
    for (let i = 0; i < 200; i++) {
      const v = box
        ? new THREE.Vector3((rand() * 2 - 1) * box[0], (rand() * 2 - 1) * box[1], (rand() * 2 - 1) * box[2])
        : new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).multiplyScalar(1.55);
      if (!box && v.length() > 1.6 - r) continue;
      if (avoid.every((a) => v.distanceTo(a.p) > a.r + r)) return v;
    }
    return new THREE.Vector3(0, -1, 0);
  };

  if (isPlant) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 2.4), mat(ORGANELLES.wall.colour, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }, true));
    add('wall', wall);
    const membrane = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 2.2), mat(ORGANELLES.membrane.colour, { transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }, true));
    add('membrane', membrane);
    const vac = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat(ORGANELLES.vacuole.colour, { transparent: true, opacity: 0.45, depthWrite: false }, true));
    vac.scale.set(1.15, 0.78, 0.78);
    vac.position.set(0.35, -0.05, 0.1);
    add('vacuole', vac);
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat(ORGANELLES.chloroplasts.colour));
      c.scale.set(0.22, 0.09, 0.14);
      const side = i % 4;
      c.position.set(-1.35 + rand() * 2.7, side < 2 ? (side ? 0.95 : -0.95) : -0.8 + rand() * 1.6, side >= 2 ? (side === 2 ? 0.95 : -0.95) : -0.8 + rand() * 1.6);
      c.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      add('chloroplasts', c);
    }
  } else {
    const membrane = new THREE.Mesh(new THREE.SphereGeometry(1.85, 64, 48), mat(ORGANELLES.membrane.colour, { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }, true));
    add('membrane', membrane);
  }

  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(isPlant ? 0.42 : 0.62, 40, 28), mat(ORGANELLES.nucleus.colour, { transparent: true, opacity: 0.75 }, true));
  nucleus.position.copy(nucleusPos);
  add('nucleus', nucleus);
  const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(isPlant ? 0.15 : 0.22, 24, 16), mat(ORGANELLES.nucleolus.colour));
  nucleolus.position.copy(nucleusPos).add(new THREE.Vector3(0.08, 0.05, 0.08));
  add('nucleolus', nucleolus);

  // Rough ER: curved sheets around the nucleus, studded with ribosomes
  const rerMat = mat(ORGANELLES.rer.colour);
  const ribMat = mat(ORGANELLES.ribosomes.colour);
  const nR = isPlant ? 0.42 : 0.62;
  for (let i = 0; i < (isPlant ? 3 : 5); i++) {
    const r = nR + 0.18 + i * 0.12;
    const sheet = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 48, Math.PI * 0.9), rerMat);
    sheet.position.copy(nucleusPos);
    sheet.rotation.set(Math.PI / 2 + i * 0.25, 0.3, -0.4 + i * 0.2);
    add('rer', sheet);
  }
  // Ribosomes (free in cytoplasm)
  const ribCount = isPlant ? 70 : 120;
  const ribGeo = new THREE.SphereGeometry(0.025, 6, 4);
  const ribs = new THREE.InstancedMesh(ribGeo, ribMat, ribCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribCount; i++) {
    dummy.position.copy(isPlant ? placeInside(0.03, [{ p: new THREE.Vector3(0.35, -0.05, 0.1), r: 0.95 }], [1.5, 1.0, 1.0]) : placeInside(0.03, [{ p: nucleusPos, r: nR + 0.1 }]));
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  add('ribosomes', ribs);

  // Smooth ER: tubes (plant cells have it too)
  for (let i = 0; i < 3; i++) {
    const pts = isPlant
      ? Array.from({ length: 5 }, (_, k) => new THREE.Vector3(-1.4 + k * 0.12, 0.55 - i * 0.18 + Math.sin(k + i) * 0.06, -0.85 + i * 0.12))
      : Array.from({ length: 5 }, (_, k) => new THREE.Vector3(-0.2 + k * 0.18 - i * 0.2, -0.9 + Math.sin(k + i) * 0.15, 0.4 + i * 0.25));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, isPlant ? 0.03 : 0.04, 8), mat(ORGANELLES.ser.colour));
    add('ser', tube);
  }

  // Golgi apparatus: stacked curved sacs
  const golgiPos = isPlant ? new THREE.Vector3(-0.9, -0.55, 0.55) : new THREE.Vector3(0.75, -0.45, -0.75);
  for (let i = 0; i < 5; i++) {
    const sac = new THREE.Mesh(new THREE.TorusGeometry(0.32 - i * 0.03, 0.04, 8, 32, Math.PI * 0.8), mat(ORGANELLES.golgi.colour));
    sac.position.copy(golgiPos).add(new THREE.Vector3(0, i * 0.09, 0));
    sac.rotation.set(Math.PI / 2, 0, 0.6);
    sac.scale.set(1, 1, 0.5);
    add('golgi', sac);
  }

  // Mitochondria
  const occupied = [{ p: nucleusPos, r: nR + 0.2 }, { p: golgiPos, r: 0.45 }];
  for (let i = 0; i < (isPlant ? 4 : 7); i++) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.3, 6, 12), mat(ORGANELLES.mitochondria.colour));
    const pos = isPlant ? placeInside(0.2, [...occupied, { p: new THREE.Vector3(0.35, -0.05, 0.1), r: 0.95 }], [1.4, 0.9, 0.9]) : placeInside(0.25, occupied);
    m.position.copy(pos);
    m.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    occupied.push({ p: pos, r: 0.25 });
    add('mitochondria', m);
  }

  if (!isPlant) {
    for (let i = 0; i < 4; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat(ORGANELLES.lysosomes.colour));
      const pos = placeInside(0.12, occupied);
      l.position.copy(pos);
      occupied.push({ p: pos, r: 0.12 });
      add('lysosomes', l);
    }
    const cen = new THREE.Group();
    const cyl = () => new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 12), mat(ORGANELLES.centrioles.colour));
    const c1 = cyl();
    const c2 = cyl();
    c2.rotation.z = Math.PI / 2;
    c2.position.x = 0.12;
    cen.add(c1, c2);
    cen.position.copy(nucleusPos).add(new THREE.Vector3(0.75, 0.55, 0.1));
    add('centrioles', cen);
  }

  // Peroxisomes and vesicles
  const vacuoleAvoid = isPlant ? [{ p: new THREE.Vector3(0.35, -0.05, 0.1), r: 0.95 }] : [];
  for (let i = 0; i < 4; i++) {
    const px = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), mat(ORGANELLES.peroxisomes.colour));
    const pos = isPlant ? placeInside(0.1, [...occupied, ...vacuoleAvoid], [1.4, 0.9, 0.9]) : placeInside(0.1, occupied);
    px.position.copy(pos);
    occupied.push({ p: pos, r: 0.1 });
    add('peroxisomes', px);
  }
  for (let i = 0; i < 7; i++) {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(ORGANELLES.vesicles.colour));
    // Most vesicles sit near the Golgi apparatus, the rest on their way to the membrane
    const pos = i < 4 ? golgiPos.clone().add(new THREE.Vector3((rand() - 0.5) * 0.7, 0.2 + rand() * 0.35, (rand() - 0.5) * 0.5)) : isPlant ? placeInside(0.06, [...occupied, ...vacuoleAvoid], [1.45, 0.95, 0.95]) : placeInside(0.06, occupied);
    v.position.copy(pos);
    add('vesicles', v);
  }

  // Cytoskeleton: thin fibres running through the cytoplasm
  const fibreMat = mat(ORGANELLES.cytoskeleton.colour, { transparent: true, opacity: 0.85 });
  const hub = isPlant ? nucleusPos.clone() : nucleusPos.clone().add(new THREE.Vector3(0.75, 0.55, 0.1));
  // Fibres start beside the nucleus and must not pass through it
  const start = hub.clone().add(hub.clone().sub(nucleusPos).setLength(isPlant ? nR + 0.08 : 0.05));
  let made = 0;
  for (let tries = 0; made < 9 && tries < 200; tries++) {
    const a = rand() * Math.PI * 2;
    const b = (rand() - 0.5) * 1.6;
    const dir = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
    const end = isPlant ? new THREE.Vector3(dir.x * 1.5, dir.y * 1.0, dir.z * 1.0) : dir.clone().multiplyScalar(1.7);
    const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3((rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3));
    const curve = new THREE.CatmullRomCurve3([start.clone(), mid, end]);
    const clear = curve.getPoints(24).every((pt) => pt.distanceTo(nucleusPos) > nR + 0.06);
    if (!clear) continue;
    add('cytoskeleton', new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.012, 5), fibreMat));
    made++;
  }

  // Plasmodesmata: channels through the cell wall
  if (isPlant) {
    const pdMat = mat(ORGANELLES.plasmodesmata.colour);
    const spots: [number, number, number, 'x' | 'y' | 'z'][] = [
      [-1.65, 0.4, -0.5, 'x'],
      [-1.65, -0.5, -0.7, 'x'],
      [-0.6, 1.15, -0.6, 'y'],
      [0.2, 1.15, -0.8, 'y'],
      [-1.0, -1.15, -0.3, 'y'],
      [-0.4, 0.3, -1.15, 'z'],
    ];
    for (const [x, y, z, axis] of spots) {
      const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), pdMat);
      pd.position.set(x, y, z);
      if (axis === 'x') pd.rotation.z = Math.PI / 2;
      if (axis === 'z') pd.rotation.x = Math.PI / 2;
      add('plasmodesmata', pd);
    }
  }

  /* ---------- Selection highlight ---------- */
  // The cytoplasm has no shape of its own, so it is shown as a shaded fill only while it is selected
  const cytoplasm = new THREE.Mesh(
    isPlant ? new THREE.BoxGeometry(3.15, 2.15, 2.15) : new THREE.SphereGeometry(1.82, 48, 32),
    mat('#7fb3d5', { transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }, true),
  );
  cytoplasm.visible = false;
  cytoplasm.raycast = () => {};
  cell.add(cytoplasm);

  /* ---------- Selection highlight ----------
   * The chosen part keeps its own colour and glows; every other part fades to
   * a faint ghost. Small pieces (such as each peroxisome) also get a soft halo,
   * so they are easy to find without changing their real size. */
  interface Look {
    opacity: number;
    transparent: boolean;
    depthWrite: boolean;
    side: T.Side;
  }
  const looks = new Map<T.MeshStandardMaterial, Look>();
  const halos: T.Mesh[] = [];
  // Drawn from the inside (back faces), so the halo shows as a glow around the part, never on top of it
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xffc933, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.BackSide });
  const sizeOf = new THREE.Box3();
  const centre = new THREE.Vector3();
  const dims = new THREE.Vector3();
  highlight = (id: string) => {
    for (const h of halos) h.removeFromParent();
    halos.length = 0;
    const cytoChosen = id === 'cytoplasm';
    cytoplasm.visible = cytoChosen;
    for (const [gid, objs] of Object.entries(groups)) {
      const chosen = gid === id;
      for (const o of objs) {
        o.traverse((m) => {
          const mm = (m as T.Mesh).material as T.MeshStandardMaterial | undefined;
          if (!mm || !('emissive' in mm)) return;
          if (!looks.has(mm)) looks.set(mm, { opacity: mm.opacity, transparent: mm.transparent, depthWrite: mm.depthWrite, side: mm.side });
          const base = looks.get(mm)!;
          const ghost = !!id && !chosen;
          mm.emissive.copy(chosen ? mm.color : new THREE.Color(0));
          mm.emissiveIntensity = chosen ? 0.55 : 0;
          // When the cytoplasm is chosen, the organelles inside it stay visible but faded
          const fade = cytoChosen ? 0.35 : 0.1;
          mm.transparent = ghost || base.transparent;
          mm.opacity = ghost ? Math.min(base.opacity, fade) : chosen && base.transparent ? Math.max(base.opacity, 0.6) : base.opacity;
          mm.depthWrite = ghost ? false : base.depthWrite;
          // A chosen part that is cut open shows its inside surface too, so the cut is easy to see
          mm.side = chosen && mm.clippingPlanes?.length ? THREE.DoubleSide : base.side;
          mm.needsUpdate = true;
        });
        // A halo around each small piece of the chosen part
        if (chosen && !(o as T.InstancedMesh).isInstancedMesh) {
          sizeOf.setFromObject(o);
          sizeOf.getSize(dims);
          const r = dims.length() / 2;
          if (r > 0 && r < 0.2) {
            sizeOf.getCenter(centre);
            const halo = new THREE.Mesh(new THREE.SphereGeometry(Math.max(r * 1.9, 0.12), 16, 12), haloMat);
            halo.position.copy(cell.worldToLocal(centre.clone()));
            halo.raycast = () => {};
            cell.add(halo);
            halos.push(halo);
          }
        }
      }
    }
    view?.requestRender();
  };

  /* ---------- Labels ---------- */
  const labelLayer = document.createElement('div');
  labelLayer.className = 'earth-labels';
  labelLayer.setAttribute('aria-hidden', 'true');
  container.parentElement!.appendChild(labelLayer);
  const labels = ORGANELLE_LIST[kind]
    .filter((id) => groups[id])
    .map((id) => {
      const el = document.createElement('span');
      el.textContent = ORGANELLES[id].name;
      labelLayer.appendChild(el);
      return { id, el };
    });
  const tmp = new THREE.Vector3();
  positionLabels = () => {
    if (!view) return;
    labelLayer.hidden = false;
    const w = container.clientWidth;
    const h = container.clientHeight;
    for (const l of labels) {
      const obj = groups[l.id][0];
      obj.getWorldPosition(tmp);
      if (l.id === 'membrane' || l.id === 'wall') tmp.set(isPlant ? -1.7 : -1.3, l.id === 'wall' ? 1.25 : 1.35, isPlant ? -1.25 : -0.8).applyQuaternion(cell.quaternion);
      if (l.id === 'vacuole') tmp.set(0.9, 0.1, 0.4).applyQuaternion(cell.quaternion);
      if (l.id === 'ribosomes') tmp.set(0.6, 0.9, 0.2).applyQuaternion(cell.quaternion);
      tmp.project(view.camera);
      // All labels when the toggle is on; otherwise only the selected organelle
      l.el.style.display = tmp.z < 1 && (st.labels || l.id === st.selected) ? '' : 'none';
      l.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -50%)`;
      l.el.style.outline = l.id === st.selected ? '2px solid var(--accent)' : '';
    }
  };
  view.controls.addEventListener('change', positionLabels);

  applyCut = () => {
    for (const m of clipMats) {
      (m as T.MeshStandardMaterial).clippingPlanes = st.cut ? planes : [];
      m.needsUpdate = true;
    }
    view?.requestRender();
  };

  view.onPick(
    () => cell.children,
    (hit, at) => {
      const id = hit?.object.userData.organelle as string | undefined;
      if (!id) return;
      if (st.mode === 'find') return guess(id);
      select(id);
      sim.showTooltip(at.x, at.y, ORGANELLES[id].name, ORGANELLES[id].job);
      positionLabels();
    },
    // Ignore hits inside the cut-away quarter (x > 0 and z > 0 in the cell's frame)
    (hit) => {
      const material = (hit.object as T.Mesh).material as T.Material;
      if (!st.cut || !material.clippingPlanes?.length) return true; // only clipped surfaces can be hidden
      const local = cell.worldToLocal(hit.point.clone());
      return !(local.x > 0.001 && local.z > 0.001);
    },
  );

  // Keep clipping planes and labels in step with any rotation
  const tick = () => {
    updatePlanes();
    if (view?.animating) positionLabels();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  sim.setLoading(null);
  positionLabels();
  view.requestRender();
}
