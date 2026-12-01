/** Camera and lighting helpers shared by the anatomy simulators. */
import type * as T from 'three';
import { prefersReducedMotion } from '../shared/controller';
import type { ThreeScene } from '../shared/three';

/** A light that follows the camera, so every side of the body is well lit. */
export function addHeadlight(view: ThreeScene, intensity = 1.5) {
  const { THREE, scene, camera } = view;
  const light = new THREE.DirectionalLight(0xffffff, intensity);
  light.position.set(-0.6, 0.8, 1);
  light.target.position.set(0, 0, -1);
  camera.add(light, light.target);
  scene.add(camera);
  camera.near = 0.01;
  camera.far = 30;
  camera.updateProjectionMatrix();
}

/** Moves the camera to frame a box, looking along the given direction. */
export function createFocus(view: ThreeScene) {
  const { THREE, camera, controls } = view;
  let run = 0;
  const stop = () => run++;
  controls.addEventListener('start', stop);

  function focus(box: T.Box3, from: T.Vector3, fill = 1.15) {
    if (box.isEmpty()) return;
    const centre = box.getCenter(new THREE.Vector3());
    const dir = from.clone().normalize();
    // Distance at which every corner of the box fits in the view
    const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    const up = dir.clone().cross(right);
    const tv = Math.tan((camera.fov * Math.PI) / 360);
    const th = tv * camera.aspect;
    let d = 0;
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(centre);
      d = Math.max(d, c.dot(dir) + (Math.abs(c.dot(right)) * fill) / th, c.dot(dir) + (Math.abs(c.dot(up)) * fill) / tv);
    }
    d = Math.min(controls.maxDistance, Math.max(controls.minDistance, d));
    const p1 = centre.clone().addScaledVector(dir, d);
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    const id = ++run;
    const begin = performance.now();
    const time = prefersReducedMotion() ? 0 : 550;
    const frame = (now: number) => {
      if (id !== run) return;
      const k = time ? Math.min(1, Math.max(0, (now - begin) / time)) : 1;
      const e = k * k * (3 - 2 * k);
      controls.target.lerpVectors(t0, centre, e);
      // Turn around the target instead of cutting through the body
      const a = p0.clone().sub(t0);
      const b = p1.clone().sub(centre);
      const sa = new THREE.Spherical().setFromVector3(a);
      const sb = new THREE.Spherical().setFromVector3(b);
      let turn = sb.theta - sa.theta;
      turn -= Math.PI * 2 * Math.round(turn / (Math.PI * 2));
      const s = new THREE.Spherical(sa.radius + (sb.radius - sa.radius) * e, sa.phi + (sb.phi - sa.phi) * e, sa.theta + turn * e);
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
      view.requestRender();
      if (k < 1) requestAnimationFrame(frame);
    };
    if (time) requestAnimationFrame(frame);
    else frame(begin);
  }
  return { focus, stop };
}
