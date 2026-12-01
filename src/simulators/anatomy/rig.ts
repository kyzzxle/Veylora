/**
 * A movable skeleton. Every bone hangs from a joint node placed at a centre
 * measured from the bones themselves (see tools/anatomy/build-skeleton.mjs):
 * a sphere fitted to the ball of the hip and shoulder, the line through the
 * epicondyles for the elbow and knee, and so on.
 *
 * Positions are metres, Y up, facing +Z, so the person's right side is −X.
 * The body starts in the anatomical position (palms forward). Only the right
 * limbs move. All angles are in degrees from that starting position.
 */
import type * as T from 'three';
import { toGeometry, type Model, type ModelPart, type V3 } from './model';

export interface SkeletonPose {
  /** Turn the head (+ = towards the person's left). */
  head?: number;
  jaw?: number;
  /** Raise the arm out to the side. */
  raise?: number;
  elbow?: number;
  /** 0 = palm forward (supinated), 150 = palm back (pronated). */
  pronate?: number;
  /** 0–1: curl the fingers into a fist. */
  fist?: number;
  hip?: number;
  knee?: number;
  /** + = toes down (plantar flexion), − = toes up (dorsiflexion). */
  ankle?: number;
}

const SKULL = new Set(['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'nasal', 'lacrimal', 'zygomatic', 'maxilla', 'palatine', 'inferior-nasal-concha', 'vomer']);
const HAND = /^(scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal-\d)$/;
const FOOT = /^(talus|calcaneus|navicular|cuboid|(medial|intermediate|lateral)-cuneiform|metatarsal-\d|toe-.*|sesamoids)$/;

/** Name of the joint node that carries a part. */
export function nodeFor(id: string, side?: string, up?: number): string {
  if (SKULL.has(id)) return 'skull';
  if (id === 'mandible') return 'jaw';
  if (id === 'teeth') return up ? 'skull' : 'jaw';
  if (id === 'hyoid') return 'C3';
  const neck = /^(?:disc-)?(C[1-6])$/.exec(id);
  if (neck) return neck[1];
  if (side !== 'R') return 'root';
  if (id === 'clavicle' || id === 'scapula' || id === 'humerus' || id === 'ulna' || id === 'radius' || id === 'femur' || id === 'patella') return id;
  if (id === 'tibia' || id === 'fibula') return 'shank';
  if (id === 'metacarpal-1') return 'thumb';
  if (HAND.test(id)) return 'radius';
  if (id.startsWith('finger-')) return id;
  if (FOOT.test(id)) return 'foot';
  return 'root';
}

export function buildRig(THREE: typeof T, model: Model, makeMaterial: (part: ModelPart) => T.Material) {
  const J = model.joints;
  const vec = (v: V3) => new THREE.Vector3(...v);
  const at = (name: string) => vec(J[name] as V3);
  const line = (name: string) => (J[name] as [V3, V3]).map(vec);
  const midOf = (name: string) => {
    const [a, b] = line(name);
    return a.add(b).multiplyScalar(0.5);
  };

  const root = new THREE.Group();
  const nodes = new Map<string, T.Group>([['root', root]]);
  const pivots = new Map<string, T.Vector3>([['root', new THREE.Vector3()]]);
  const node = (name: string, parent: string, pivot: T.Vector3) => {
    const g = new THREE.Group();
    g.position.copy(pivot).sub(pivots.get(parent)!);
    nodes.get(parent)!.add(g);
    nodes.set(name, g);
    pivots.set(name, pivot);
  };

  const neck = ['C6', 'C5', 'C4', 'C3', 'C2'];
  neck.forEach((c, i) => node(c, i ? neck[i - 1] : 'root', at(`${c}-C${+c[1] + 1}`)));
  node('C1', 'C2', at('dens'));
  node('skull', 'C1', at('ao'));
  node('jaw', 'skull', midOf('jaw'));

  node('clavicle', 'root', at('sc'));
  node('scapula', 'clavicle', at('ac'));
  node('humerus', 'scapula', at('shoulder'));
  node('ulna', 'humerus', at('elbowC'));
  node('radius', 'ulna', line('pron')[0]);
  node('thumb', 'radius', at('cmc1'));
  const fingerNodes: { name: string; axis: T.Vector3; max: number }[] = [];
  const across = at('finger-2-proximalR').sub(at('finger-5-proximalR'));
  const palm = across.clone().cross(at('finger-3-proximalR').sub(at('wrist'))).normalize();
  for (let d = 1; d <= 5; d++) {
    const bones = d === 1 ? ['proximal', 'distal'] : ['proximal', 'middle', 'distal'];
    let parent = d === 1 ? 'thumb' : 'radius';
    const pts = bones.map((b) => at(`finger-${d}-${b}R`));
    // Fingers bend towards the palm; the thumb bends across it
    const dir = pts[1].clone().sub(pts[0]).normalize();
    const towards = d === 1 ? at('finger-5-proximalR').sub(pts[0]) : palm.clone();
    const axis = dir.clone().cross(towards).normalize();
    bones.forEach((b, i) => {
      const name = `finger-${d}-${b}`;
      node(name, parent, pts[i]);
      fingerNodes.push({ name, axis, max: d === 1 ? [20, 25][i] : [85, 100, 60][i] });
      parent = name;
    });
  }

  node('femur', 'root', at('hip'));
  node('patella', 'femur', midOf('knee'));
  node('shank', 'femur', midOf('knee'));
  node('foot', 'shank', midOf('ankle'));

  const axisOf = (name: string, flip = false) => {
    const [a, b] = line(name);
    return (flip ? a.sub(b) : b.sub(a)).normalize();
  };
  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);
  const AXES = {
    // The arm rises in the plane of the shoulder blade, about 30° in front of straight sideways
    raise: new THREE.Vector3(-0.5, 0, -0.866),
    elbow: axisOf('elbow', true),
    pronate: axisOf('pron', true),
    hip: X.clone().negate(),
    knee: axisOf('knee'),
    ankle: axisOf('ankle'),
  };

  const meshes: T.Mesh[] = [];
  for (const part of model.parts) {
    const { id, s, up } = part.meta;
    const name = nodeFor(id, s, up);
    const mesh = new THREE.Mesh(toGeometry(THREE, part), makeMaterial(part));
    mesh.position.copy(pivots.get(name)!).negate();
    mesh.userData = { ...part.meta };
    nodes.get(name)!.add(mesh);
    meshes.push(mesh);
  }

  const rad = (d: number) => (d * Math.PI) / 180;
  /** The current turn of each joint, in radians about its axis (used to move the muscles). */
  const spins = new Map<string, { axis: T.Vector3; angle: number }>();
  const turn = (name: string, axis: T.Vector3, deg: number) => {
    spins.set(name, { axis, angle: rad(deg) });
    nodes.get(name)!.quaternion.setFromAxisAngle(axis, rad(deg));
  };
  const jawRest = nodes.get('jaw')!.position.clone();

  function setPose(p: SkeletonPose) {
    // Just over half of head rotation happens between the atlas and the axis;
    // the joints below share the rest
    const head = p.head ?? 0;
    turn('C1', Y, head * 0.56);
    for (const c of neck) turn(c, Y, (head * 0.44) / neck.length);

    // The jaw hinges, then its condyles also slide forwards and down
    const jaw = p.jaw ?? 0;
    const slide = Math.max(0, jaw - 10) / 20;
    turn('jaw', X, jaw);
    nodes.get('jaw')!.position.set(jawRest.x, jawRest.y - 0.004 * slide, jawRest.z + 0.009 * slide);

    // Scapulohumeral rhythm: after the first 30°, the shoulder blade turns
    // about 1° for every 2° at the shoulder joint, helped by the collarbone
    const raise = p.raise ?? 0;
    const blade = Math.max(0, raise - 30) / 3;
    turn('clavicle', AXES.raise, blade * 0.45);
    turn('scapula', AXES.raise, blade * 0.55);
    turn('humerus', AXES.raise, raise - blade);

    turn('ulna', AXES.elbow, p.elbow ?? 0);
    turn('radius', AXES.pronate, p.pronate ?? 0);
    for (const f of fingerNodes) turn(f.name, f.axis, f.max * (p.fist ?? 0));

    turn('femur', AXES.hip, p.hip ?? 0);
    const knee = p.knee ?? 0;
    turn('shank', AXES.knee, knee);
    // The kneecap is tied to the shin but glides over the femur more slowly
    turn('patella', AXES.knee, knee * 0.65);
    turn('foot', AXES.ankle, p.ankle ?? 0);
  }

  return { root, nodes, pivots, spins, meshes, AXES, setPose, at, midOf, line };
}

export type Rig = ReturnType<typeof buildRig>;
