/**
 * Loads the anatomical models made by tools/anatomy/ (public/models/*.bin).
 * Each file is a gzip stream holding: a 4-byte header length, a JSON header,
 * 16-bit positions and triangle indices (delta-coded, low bytes then high
 * bytes), octahedral normals (one byte per axis), for some muscles a tendon
 * value for each point, and for some parts named one-byte channels (the
 * heart's activation times, for example).
 */
import type * as T from 'three';

export type V3 = [number, number, number];

export interface PartMeta {
  id: string;
  /** Side of the body: the person's left or right. */
  s?: 'L' | 'R';
  /** Kind of tissue; bones have none. */
  k?: string;
  /** 1 = upper tooth, 0 = lower tooth. */
  up?: number;
  /** 1 = the part has tendon values. */
  t?: number;
  /** Names of the one-byte channels stored for each point. */
  c?: string[];
  /** Number of vertices and of triangle indices. */
  v: number;
  i: number;
}
export interface ModelPart {
  meta: PartMeta;
  pos: Float32Array;
  nor: Float32Array;
  idx: Uint16Array;
  /** How tendon-like each point is, 0–1. */
  ten?: Float32Array;
  /** Named one-byte values for each point (0–255). */
  ch?: Record<string, Uint8Array>;
}
export interface Model {
  joints: Record<string, V3 | [V3, V3]>;
  parts: ModelPart[];
  /** The whole file header, for extra data some models carry. */
  head: Record<string, unknown>;
}

/** Reports how much of a file has arrived. `total` is 0 if the server does not say. */
export type OnBytes = (got: number, total: number) => void;

export async function loadModel(url: string, onBytes?: OnBytes): Promise<Model> {
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open the 3D model.');
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Could not download ${url} (${res.status})`);
  const total = Number(res.headers.get('content-length')) || 0;
  let got = 0;
  const counter = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(chunk, out) {
      got += chunk.byteLength;
      onBytes?.(got, total);
      out.enqueue(chunk);
    },
  });
  const buf = await new Response(res.body.pipeThrough(counter).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();

  const headLen = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, headLen))) as {
    min: V3;
    step: number;
    joints?: Model['joints'];
    parts: PartMeta[];
  };
  const data = new Uint8Array(buf, 4 + headLen);
  let words = 0;
  let verts = 0;
  for (const p of head.parts) {
    words += p.v * 3 + p.i;
    verts += p.v;
  }
  let w = 0;
  const next = () => {
    const v = data[w] | (data[words + w] << 8);
    w++;
    return v;
  };
  let n = words * 2;

  const parts = head.parts.map((meta) => {
    const pos = new Float32Array(meta.v * 3);
    for (let a = 0; a < 3; a++) {
      let q = 0;
      for (let i = 0; i < meta.v; i++) {
        const z = next();
        q = (q + (z & 1 ? -(z + 1) / 2 : z / 2) + 65536) & 65535;
        pos[i * 3 + a] = head.min[a] + q * head.step;
      }
    }
    const idx = new Uint16Array(meta.i);
    let high = 0;
    for (let i = 0; i < meta.i; i++) {
      const v = high - next();
      idx[i] = v;
      if (v === high) high++;
    }
    const nor = new Float32Array(meta.v * 3);
    for (let i = 0; i < meta.v; i++, n++) {
      let x = data[n] / 127.5 - 1;
      let y = data[n + verts] / 127.5 - 1;
      const z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
      const len = Math.hypot(x, y, z) || 1;
      nor.set([x / len, y / len, z / len], i * 3);
    }
    return { meta, pos, nor, idx } as ModelPart;
  });
  n += verts;
  for (const p of parts) {
    if (!p.meta.t) continue;
    p.ten = Float32Array.from(data.subarray(n, n + p.meta.v), (b) => b / 255);
    n += p.meta.v;
  }
  for (const p of parts) {
    if (!p.meta.c) continue;
    p.ch = {};
    for (const name of p.meta.c) {
      p.ch[name] = data.slice(n, n + p.meta.v);
      n += p.meta.v;
    }
  }
  return { joints: head.joints ?? {}, parts, head: head as unknown as Record<string, unknown> };
}

export function toGeometry(THREE: typeof T, part: ModelPart) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(part.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(part.nor, 3));
  g.setIndex(new THREE.BufferAttribute(part.idx, 1));
  return g;
}
