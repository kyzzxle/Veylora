/**
 * The 3D muscles, placed over the movable skeleton from ../anatomy/rig.ts.
 *
 * Moving muscles: each point of a muscle follows the bones that the muscle
 * joins, and follows the nearest one most closely. The point is turned about
 * each joint by its share of that joint's angle, which keeps its distance from
 * the joint, so the muscle bends smoothly. The muscles of the chosen movement
 * also get a little thicker or thinner. This shows how muscles act. It does
 * not simulate their real forces or exact shapes.
 */
import type * as T from 'three';
import { loadModel, toGeometry, type ModelPart } from '../anatomy/model';
import { buildRig } from '../anatomy/rig';
import { EXTRAS, SPANS, type BoneGroup } from './data';

export type Mesh = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;

const URLS = ['/models/skeleton.bin?v=1', '/models/muscles.bin?v=1', '/models/muscles-zanatomy.bin?v=1'];
const TENDON = '#efe8d6';

/** The joint that moves each bone group, outwards from the trunk. */
const CHAIN: Record<BoneGroup, [joint: string, share: number][]> = {
  trunk: [],
  clavicle: [['clavicle', 1]],
  scapula: [['clavicle', 1], ['scapula', 1]],
  humerus: [['clavicle', 1], ['scapula', 1], ['humerus', 1]],
  forearm: [['clavicle', 1], ['scapula', 1], ['humerus', 1], ['ulna', 1]],
  femur: [['femur', 1]],
  // The kneecap turns less than the shin does (see rig.ts)
  patella: [['femur', 1], ['shank', 0.65]],
  shank: [['femur', 1], ['shank', 1]],
  foot: [['femur', 1], ['shank', 1], ['foot', 1]],
};
const JOINTS = ['clavicle', 'scapula', 'humerus', 'ulna', 'femur', 'shank', 'foot'];

function groupOf(id: string, s: string | undefined): BoneGroup | null {
  if (id === 'clavicle' || id === 'scapula' || id === 'humerus' || id === 'femur' || id === 'patella') return s === 'R' ? id : null;
  if (id === 'ulna' || id === 'radius') return s === 'R' ? 'forearm' : null;
  if (id === 'tibia' || id === 'fibula') return s === 'R' ? 'shank' : null;
  if (/^(talus|calcaneus|navicular|cuboid|.*cuneiform|metatarsal-\d|toe-.*)$/.test(id)) return s === 'R' ? 'foot' : null;
  if (/^(rib-|cartilage-|sternum|sacrum|coccyx|hip|occipital|[CTL]\d)/.test(id)) return s === 'L' ? null : 'trunk';
  return null;
}

/** How a moving muscle follows the joints. */
interface Skin {
  rest: Float32Array;
  restNormal: Float32Array;
  /** For each joint used, outermost first, the share of its turn that each point makes. */
  joints: { name: string; share: Float32Array }[];
  /** Direction away from the muscle's long axis, scaled so it fades out at both ends. */
  swell: Float32Array;
}

export async function loadBody(THREE: typeof T, onProgress: (percent: number) => void) {
  const files = URLS.map(() => [0, 0]);
  const progress = (i: number) => (got: number, total: number) => {
    files[i] = [got, total];
    // Wait until the size of every file is known, so the percentage never goes backwards
    if (!files.every((f) => f[1])) return;
    const sum = (k: number) => files.reduce((s, f) => s + f[k], 0);
    onProgress(Math.min(100, Math.floor((sum(0) / sum(1)) * 100)));
  };
  const [skeleton, ...muscleModels] = await Promise.all(URLS.map((url, i) => loadModel(url, progress(i))));
  const rig = buildRig(
    THREE,
    skeleton,
    (p) => new THREE.MeshStandardMaterial({ roughness: 0.62, side: /^(sacrum|coccyx)$/.test(p.meta.id) ? THREE.DoubleSide : THREE.FrontSide }),
  );
  const muscles: Mesh[] = [];
  for (const part of muscleModels.flatMap((m) => m.parts)) {
    const geometry = toGeometry(THREE, part);
    if (part.ten) geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(part.pos.length), 3));
    // Some muscles are thin open sheets, so show both sides of their surfaces
    const mesh: Mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide, vertexColors: !!part.ten }));
    const { id, s } = part.meta;
    mesh.userData = { id, s: s ?? '', extra: !!EXTRAS[id], part };
    rig.root.add(mesh);
    muscles.push(mesh);
  }

  /* ---------- Colours ---------- */
  const white = new THREE.Color(1, 1, 1);
  const tendon = new THREE.Color(TENDON);
  const mixed = new THREE.Color();
  /** Colour a muscle, keeping its tendon-like parts pale (less so when it is highlighted). */
  function paint(mesh: Mesh, colour: T.Color, lit = false) {
    const { ten } = mesh.userData.part as ModelPart;
    if (!ten) {
      mesh.material.color.copy(colour);
      return;
    }
    const key = `${colour.getHex()}${lit}`;
    if (mesh.userData.painted === key) return;
    mesh.userData.painted = key;
    mesh.material.color.copy(white);
    const attr = mesh.geometry.getAttribute('color') as T.BufferAttribute;
    for (let i = 0; i < ten.length; i++) {
      mixed.copy(colour).lerp(tendon, ten[i] * (lit ? 0.35 : 1));
      attr.setXYZ(i, mixed.r, mixed.g, mixed.b);
    }
    attr.needsUpdate = true;
  }

  /* ---------- Following the bones ---------- */
  const samples = new Map<BoneGroup, number[]>();
  /** Points about every 8 mm over the bones in a group (12 mm over the large trunk). */
  function samplesOf(group: BoneGroup) {
    const known = samples.get(group);
    if (known) return known;
    const out: number[] = [];
    const gap = group === 'trunk' ? 0.012 : 0.008;
    for (const { meta, pos, idx } of skeleton.parts) {
      if (groupOf(meta.id, meta.s) !== group) continue;
      for (let i = 0; i < idx.length; i += 3) {
        const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
        const side = (p: number, q: number) => Math.hypot(pos[p] - pos[q], pos[p + 1] - pos[q + 1], pos[p + 2] - pos[q + 2]);
        const longest = Math.max(side(a, b), side(b, c), side(c, a));
        // Small triangles are close together, so not all of them are needed
        if (longest < gap / 2 && i % 12) continue;
        const n = Math.max(1, Math.min(12, Math.ceil(longest / gap)));
        for (let u = 0; u < n; u++) {
          for (let v = 0; v < n - u; v++) {
            const p = (u + 1 / 3) / n;
            const q = (v + 1 / 3) / n;
            for (let k = 0; k < 3; k++) out.push(pos[a + k] + (pos[b + k] - pos[a + k]) * p + (pos[c + k] - pos[a + k]) * q);
          }
        }
      }
    }
    samples.set(group, out);
    return out;
  }

  function makeSkin(mesh: Mesh): Skin {
    const { pos, nor } = mesh.userData.part as ModelPart;
    const n = pos.length / 3;
    const groups = SPANS[mesh.userData.id];
    // Only the bone points near the muscle matter
    const lo3 = [9, 9, 9];
    const hi3 = [-9, -9, -9];
    for (let i = 0; i < pos.length; i++) {
      lo3[i % 3] = Math.min(lo3[i % 3], pos[i] - 0.04);
      hi3[i % 3] = Math.max(hi3[i % 3], pos[i] + 0.04);
    }
    const clouds = groups.map((g) => {
      const all = samplesOf(g);
      const out: number[] = [];
      for (let k = 0; k < all.length; k += 3) {
        if ([0, 1, 2].every((a) => all[k + a] > lo3[a] && all[k + a] < hi3[a])) out.push(all[k], all[k + 1], all[k + 2]);
      }
      return Float32Array.from(out);
    });
    const used = JOINTS.filter((j) => groups.some((g) => CHAIN[g].some(([name]) => name === j))).reverse();
    const joints = used.map((name) => ({ name, share: new Float32Array(n) }));
    const shares = groups.map((g) => used.map((j) => CHAIN[g].find(([name]) => name === j)?.[1] ?? 0));
    const weight = new Float32Array(groups.length);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
      let total = 0;
      clouds.forEach((cloud, g) => {
        let best = 1;
        for (let k = 0; k < cloud.length; k += 3) {
          const d = (cloud[k] - x) ** 2 + (cloud[k + 1] - y) ** 2 + (cloud[k + 2] - z) ** 2;
          if (d < best) best = d;
        }
        weight[g] = 1 / (best + 2e-5) ** 1.5;
        total += weight[g];
      });
      joints.forEach((j, k) => {
        let sum = 0;
        for (let g = 0; g < groups.length; g++) sum += weight[g] * shares[g][k];
        j.share[i] = sum / total;
      });
    }
    smooth(mesh, joints.map((j) => j.share));

    // The long axis of the muscle, from its lowest to its highest end
    const lo = new THREE.Vector3(0, 9, 0);
    const hi = new THREE.Vector3(0, -9, 0);
    for (let i = 0; i < n; i++) {
      if (pos[i * 3 + 1] < lo.y) lo.fromArray(pos, i * 3);
      if (pos[i * 3 + 1] > hi.y) hi.fromArray(pos, i * 3);
    }
    const bins = 12;
    const mid = Array.from({ length: bins + 1 }, () => [0, 0, 0, 0]);
    const level = (i: number) => ((pos[i * 3 + 1] - lo.y) / (hi.y - lo.y || 1)) * bins;
    for (let i = 0; i < n; i++) {
      const b = mid[Math.round(level(i))];
      for (let k = 0; k < 3; k++) b[k] += pos[i * 3 + k];
      b[3]++;
    }
    const swell = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = level(i);
      const b = mid[Math.round(u)];
      const fade = Math.sin((Math.PI * u) / bins) ** 2 * (1 - ((mesh.userData.part as ModelPart).ten?.[i] ?? 0));
      swell[i * 3] = (pos[i * 3] - b[0] / b[3]) * fade;
      swell[i * 3 + 2] = (pos[i * 3 + 2] - b[2] / b[3]) * fade;
    }
    smooth(mesh, [0, 2].map((k) => swell.subarray(k)), 3);
    return { rest: pos.slice(), restNormal: nor.slice(), joints, swell };
  }

  /** Average each value with its neighbours along the mesh edges, a few times. */
  function smooth(mesh: Mesh, lists: Float32Array[], stride = 1) {
    const { idx, pos } = mesh.userData.part as ModelPart;
    const n = pos.length / 3;
    for (const list of lists) {
      for (let pass = 0; pass < 6; pass++) {
        const sum = new Float32Array(n);
        const count = new Uint16Array(n);
        for (let i = 0; i < idx.length; i += 3) {
          for (let e = 0; e < 3; e++) {
            const a = idx[i + e];
            const b = idx[i + ((e + 1) % 3)];
            sum[a] += list[b * stride];
            sum[b] += list[a * stride];
            count[a]++;
            count[b]++;
          }
        }
        for (let i = 0; i < n; i++) if (count[i]) list[i * stride] = (list[i * stride] + sum[i] / count[i]) / 2;
      }
    }
  }

  const skins = new Map<Mesh, Skin>();
  function skinOf(mesh: Mesh) {
    let skin = skins.get(mesh);
    if (!skin) skins.set(mesh, (skin = makeSkin(mesh)));
    return skin;
  }
  /** Prepare the moving muscles one at a time, so the page never freezes. */
  function prepare() {
    const list = muscles.filter((m) => m.userData.s === 'R' && SPANS[m.userData.id]);
    const next = () => {
      const mesh = list.pop();
      if (!mesh) return;
      skinOf(mesh);
      setTimeout(next, 30);
    };
    setTimeout(next, 600);
  }
  const p = new THREE.Vector3();
  const normal = new THREE.Vector3();
  /** Move a muscle to match the rig's pose. `bulge`: 0 = normal, 0.2 = 20% thicker in the middle. */
  function follow(mesh: Mesh, bulge = 0) {
    if (!SPANS[mesh.userData.id]) return;
    const { rest, restNormal, joints, swell } = skinOf(mesh);
    const position = mesh.geometry.getAttribute('position') as T.BufferAttribute;
    const normals = mesh.geometry.getAttribute('normal') as T.BufferAttribute;
    const turns = joints
      .map(({ name, share }) => ({ share, pivot: rig.pivots.get(name)!, ...rig.spins.get(name)! }))
      .filter((t) => t.axis && Math.abs(t.angle) > 1e-4);
    for (let i = 0; i < position.count; i++) {
      p.set(rest[i * 3] + swell[i * 3] * bulge, rest[i * 3 + 1], rest[i * 3 + 2] + swell[i * 3 + 2] * bulge);
      normal.fromArray(restNormal, i * 3);
      for (const t of turns) {
        const a = t.angle * t.share[i];
        p.sub(t.pivot).applyAxisAngle(t.axis, a).add(t.pivot);
        normal.applyAxisAngle(t.axis, a);
      }
      position.setXYZ(i, p.x, p.y, p.z);
      normals.setXYZ(i, normal.x, normal.y, normal.z);
    }
    position.needsUpdate = true;
    normals.needsUpdate = true;
    mesh.geometry.computeBoundingSphere();
    mesh.geometry.computeBoundingBox();
  }
  /** Put every muscle that has moved back in the starting position. */
  function restAll() {
    for (const [mesh, skin] of skins) {
      mesh.geometry.getAttribute('position').array.set(skin.rest);
      mesh.geometry.getAttribute('normal').array.set(skin.restNormal);
      mesh.geometry.attributes.position.needsUpdate = true;
      mesh.geometry.attributes.normal.needsUpdate = true;
      mesh.geometry.computeBoundingSphere();
      mesh.geometry.computeBoundingBox();
    }
  }

  return { rig, muscles, bones: rig.meshes as Mesh[], paint, follow, restAll, prepare };
}

export type Body = Awaited<ReturnType<typeof loadBody>>;
