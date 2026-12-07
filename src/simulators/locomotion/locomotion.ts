/**
 * Animal locomotion: the forces behind flying, swimming and walking.
 *
 * Flying (a bird gliding or flapping at steady speed):
 *   lift  L = ½ ρ v² S C_L,  C_L = 0.1 per degree of angle of attack, up to a
 *         stall at about 15° where lift collapses
 *   drag  D = ½ ρ v² S (0.03 + 0.05 C_L²)   (shape drag + drag caused by lift)
 *   weight W = m g. If L > W the bird climbs; if L < W it sinks.
 *   To keep its speed the bird must flap to make thrust equal to the drag.
 * Swimming (a fish):
 *   speed ≈ efficiency × body length × tail beats per second
 *          (fish swim roughly 0.6–0.8 body lengths per tail beat)
 *   drag D = ½ ρ_water v² C_d A; at steady speed thrust = drag.
 *   Without a swim bladder a fish is denser than water and sinks unless it swims.
 * Walking and running (legs):
 *   Froude number Fr = v² / (g × leg length). Animals of all sizes change
 *   from walking to running at about Fr ≈ 0.5, and gallop above about 2.5.
 *   stride length ≈ 2.3 × leg length × Fr^0.3 (Alexander, 1984)
 */
import { clamp, fitCanvas, readPalette } from '../shared';
import { createSimController } from '../shared/controller';
import { controls } from '../shared/controls';
import { arrow, font } from '../shared/draw';

const COLORS = ['sim-bg', 'sim-text', 'text-faint', 'bg-elev', 'accent', 'warning', 'danger', 'success'] as const;
type Mode = 'fly' | 'swim' | 'walk';
const RHO_AIR = 1.225;
const RHO_WATER = 1000;
const G = 9.81;

export function initLocomotion(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-canvas]')!;
  const { ctx, size } = fitCanvas(canvas, () => sim.requestRender());
  let pal = readPalette(COLORS);
  window.addEventListener('themechange', () => (pal = readPalette(COLORS)));
  const noteEl = root.querySelector<HTMLElement>('[data-note]')!;

  const st = {
    mode: 'fly' as Mode,
    // flying
    mass: 0.4,
    wing: 0.07,
    speed: 12,
    aoa: 6,
    // swimming
    length: 0.4,
    beats: 3,
    shape: 'streamlined' as 'streamlined' | 'average' | 'boxy',
    bladder: true,
    // walking
    leg: 0.9,
    walkSpeed: 1.4,
  };
  let t = 0;
  let scroll = 0;
  let altitude = 0; // bird height change (scene px)

  const SHAPES = { streamlined: { cd: 0.05, eff: 0.75, label: 'Streamlined (like a tuna)' }, average: { cd: 0.15, eff: 0.6, label: 'Average' }, boxy: { cd: 0.5, eff: 0.4, label: 'Boxy (like a boxfish)' } };

  function flight() {
    const stall = st.aoa > 15;
    const cl = stall ? 0.6 : 0.1 * st.aoa;
    const q = 0.5 * RHO_AIR * st.speed ** 2;
    const lift = q * st.wing * cl;
    const drag = q * st.wing * (0.03 + 0.05 * cl * cl) * (stall ? 2.5 : 1);
    const weight = st.mass * G;
    return { lift, drag, weight, thrust: drag, power: drag * st.speed, stall, ratio: lift / weight };
  }
  function swim() {
    const s = SHAPES[st.shape];
    const v = s.eff * st.length * st.beats;
    const mass = 12 * st.length ** 3; // kg, a fish-shaped body
    const area = 0.012 * st.length ** 2 / 0.16; // frontal area scales with length²
    const drag = 0.5 * RHO_WATER * v * v * s.cd * area;
    const sink = st.bladder ? 0 : mass * G * (1 - 1000 / 1070);
    return { v, drag, thrust: drag, power: drag * v, sink, mass };
  }
  function walk() {
    const fr = st.walkSpeed ** 2 / (G * st.leg);
    const gait = fr < 0.5 ? 'Walking' : fr < 2.5 ? 'Running / trotting' : 'Galloping';
    const stride = 2.3 * st.leg * fr ** 0.3;
    const freq = st.walkSpeed / Math.max(stride, 0.01);
    const maxWalk = Math.sqrt(0.5 * G * st.leg);
    return { fr, gait, stride, freq, maxWalk };
  }

  function step(dt: number) {
    t += dt;
    if (st.mode === 'fly') {
      const f = flight();
      scroll += st.speed * 14 * dt;
      // net vertical force moves the bird up or down on screen
      const climb = clamp((f.lift - f.weight) / f.weight, -1, 1);
      altitude = clamp(altitude - climb * 60 * dt, -150, 150);
      if (Math.abs(climb) < 0.03) altitude *= 1 - dt * 0.5;
    } else if (st.mode === 'swim') {
      const s = swim();
      scroll += s.v * 120 * dt;
      altitude = clamp(altitude + (s.sink > 0 ? 20 : -altitude * 0.8) * dt, -100, 140);
    } else {
      scroll += st.walkSpeed * 90 * dt;
    }
  }

  /* ---------- Drawing (design box 1000 × 520) ---------- */
  const tf = () => {
    const k = Math.min(size.w / 1000, size.h / 520);
    return { k, ox: (size.w - 1000 * k) / 2, oy: (size.h - 520 * k) / 2 };
  };

  function forceArrow(x: number, y: number, dx: number, dy: number, colour: string, label: string, value: number, fs: (n: number, w?: number) => string) {
    if (Math.hypot(dx, dy) < 3) return;
    arrow(ctx, x, y, x + dx, y + dy, colour, 5, 16);
    ctx.font = fs(12, 750);
    ctx.fillStyle = colour;
    ctx.textAlign = dx > 5 ? 'left' : dx < -5 ? 'right' : 'center';
    ctx.fillText(`${label} ${value < 10 ? value.toFixed(2) : value.toFixed(0)} N`, x + dx + (dx > 5 ? 8 : dx < -5 ? -8 : 0), y + dy + (dy > 5 ? 18 : dy < -5 ? -10 : 4));
  }

  function render() {
    const { w, h } = size;
    ctx.fillStyle = pal['sim-bg'];
    ctx.fillRect(0, 0, w, h);
    const { k, ox, oy } = tf();
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.roundRect(0, 0, 1000, 520, 14);
    ctx.clip();
    const fs = (px: number, wt = 650) => font(px / k, wt);

    if (st.mode === 'fly') {
      const f = flight();
      ctx.fillStyle = '#8fc4ec';
      ctx.fillRect(0, 0, 1000, 520);
      // drifting clouds show the airspeed
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 6; i++) {
        const x = 1100 - ((scroll * (0.6 + (i % 3) * 0.2) + i * 230) % 1300);
        const y = 60 + ((i * 97) % 380);
        ctx.beginPath();
        ctx.arc(x, y, 26, 0, Math.PI * 2);
        ctx.arc(x + 30, y - 10, 32, 0, Math.PI * 2);
        ctx.arc(x + 62, y, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      const bx = 480;
      const by = 260 + altitude;
      // the bird (side view), pitched up by the angle of attack, flapping
      const scale = 1.4 * (0.6 + Math.sqrt(st.wing / 0.07) * 0.4);
      const span = Math.sqrt(st.wing / 0.07);
      const flap = Math.sin(t * 9);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate((-st.aoa * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.lineJoin = 'round';
      // far wing (behind the body), darker
      const wing = (dir: number, colour: string) => {
        const tipY = -dir * 62 * span * (0.35 + 0.65 * flap);
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.quadraticCurveTo(-20, tipY * 0.55 - 6, -42, tipY);
        ctx.quadraticCurveTo(-10, tipY * 0.7, 18, -4);
        ctx.closePath();
        ctx.fill();
        // flight feathers along the trailing edge
        ctx.strokeStyle = 'rgba(30,40,50,0.35)';
        ctx.lineWidth = 1.5;
        for (let i = 1; i < 4; i++) {
          const u = i / 4;
          ctx.beginPath();
          ctx.moveTo(-14 + u * -28, -6 + u * (tipY + 6));
          ctx.lineTo(-24 + u * -26, -2 + u * (tipY + 2));
          ctx.stroke();
        }
      };
      wing(1, '#4c5a68');
      // tail fan
      ctx.fillStyle = '#4c5a68';
      ctx.beginPath();
      ctx.moveTo(-36, -4);
      ctx.lineTo(-68, -12);
      ctx.lineTo(-70, 6);
      ctx.lineTo(-36, 6);
      ctx.closePath();
      ctx.fill();
      // body: a streamlined teardrop
      const bodyG = ctx.createLinearGradient(0, -16, 0, 16);
      bodyG.addColorStop(0, '#6f8193');
      bodyG.addColorStop(1, '#c9d3dc');
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.moveTo(-40, 0);
      ctx.bezierCurveTo(-30, -16, 20, -18, 40, -10);
      ctx.bezierCurveTo(50, -4, 46, 10, 30, 12);
      ctx.bezierCurveTo(10, 16, -26, 12, -40, 0);
      ctx.closePath();
      ctx.fill();
      // head
      ctx.fillStyle = '#5f7184';
      ctx.beginPath();
      ctx.arc(44, -10, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2a541';
      ctx.beginPath();
      ctx.moveTo(54, -13);
      ctx.lineTo(70, -8);
      ctx.lineTo(54, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(48, -13, 2.4, 0, Math.PI * 2);
      ctx.fill();
      // tucked feet
      ctx.strokeStyle = '#d08a3a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.lineTo(-20, 16);
      ctx.stroke();
      // near wing (in front of the body), lighter
      wing(1, '#8a9cae');
      ctx.restore();
      const sc = 120 / Math.max(f.weight, f.lift, 0.5);
      forceArrow(bx, by - 40, 0, -f.lift * sc, '#2e9d5b', 'Lift', f.lift, fs);
      forceArrow(bx, by + 35, 0, f.weight * sc, '#c0392b', 'Weight', f.weight, fs);
      forceArrow(bx + 110, by, f.thrust * sc * 3, 0, '#2a6fdb', 'Thrust', f.thrust, fs);
      forceArrow(bx - 110, by, -f.drag * sc * 3, 0, '#8e6bd8', 'Drag', f.drag, fs);
      if (f.stall) {
        ctx.font = fs(22, 800);
        ctx.fillStyle = pal.danger;
        ctx.textAlign = 'center';
        ctx.fillText('STALL! Air no longer flows smoothly over the wing', 500, 40);
      }
    } else if (st.mode === 'swim') {
      const s = swim();
      const water = ctx.createLinearGradient(0, 0, 0, 520);
      water.addColorStop(0, '#2f78c4');
      water.addColorStop(1, '#0f3a6b');
      ctx.fillStyle = water;
      ctx.fillRect(0, 0, 1000, 520);
      // bubbles stream past
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 30; i++) {
        const x = 1000 - ((scroll * 0.8 + i * 71) % 1050);
        const y = (i * 53) % 520;
        ctx.beginPath();
        ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#c9a66b';
      ctx.fillRect(0, 490, 1000, 30);
      const fx = 480;
      const fy = 240 + altitude;
      const L = 120 + st.length * 120;
      const bodyH = st.shape === 'streamlined' ? L * 0.22 : st.shape === 'average' ? L * 0.32 : L * 0.5;
      const wag = Math.sin(t * st.beats * Math.PI * 2);
      const tailX = fx - L / 2 + (st.shape === 'boxy' ? 0 : 6);
      // The tail sweeps from side to side. From the side we see the tail fin
      // edge-on in the middle of each sweep (thin) and face-on at each end (wide).
      const finW = 46 * (0.25 + 0.75 * Math.abs(wag));
      ctx.fillStyle = '#d98a2b';
      ctx.beginPath();
      ctx.moveTo(tailX, fy - 4);
      ctx.quadraticCurveTo(tailX - finW * 0.6, fy - 10, tailX - finW, fy - 36);
      ctx.quadraticCurveTo(tailX - finW * 0.7, fy, tailX - finW, fy + 36);
      ctx.quadraticCurveTo(tailX - finW * 0.6, fy + 10, tailX, fy + 4);
      ctx.closePath();
      ctx.fill();
      // dorsal and pectoral fins
      ctx.beginPath();
      ctx.moveTo(fx - L * 0.12, fy - bodyH / 2 + 3);
      ctx.quadraticCurveTo(fx - L * 0.02, fy - bodyH / 2 - 26, fx + L * 0.1, fy - bodyH / 2 + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2a541';
      if (st.shape === 'boxy') ctx.roundRect(fx - L / 2, fy - bodyH / 2, L * 0.85, bodyH, 18);
      else {
        ctx.beginPath();
        ctx.moveTo(fx + L / 2, fy);
        ctx.bezierCurveTo(fx + L / 2, fy - bodyH * 0.55, fx - L * 0.2, fy - bodyH * 0.6, fx - L / 2, fy);
        ctx.bezierCurveTo(fx - L * 0.2, fy + bodyH * 0.6, fx + L / 2, fy + bodyH * 0.55, fx + L / 2, fy);
      }
      ctx.fill();
      // gill cover line and pectoral fin
      ctx.strokeStyle = 'rgba(120,60,10,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx + L / 2 - 46, fy, bodyH * 0.32, -1.1, 1.1);
      ctx.stroke();
      ctx.fillStyle = '#d98a2b';
      ctx.beginPath();
      ctx.ellipse(fx + L / 2 - 70, fy + bodyH * 0.12, 16, 6, 0.5 + Math.sin(t * 5) * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(fx + L / 2 - 22, fy - bodyH * 0.12, 5, 0, Math.PI * 2);
      ctx.fill();
      // inset: the same fish seen from above, its body bending side to side
      {
        const ix = 110, iy = 70, il = 110;
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.roundRect(ix - 85, iy - 52, 190, 110, 10);
        ctx.fill();
        ctx.fillStyle = '#f2a541';
        ctx.strokeStyle = '#f2a541';
        const ph = t * st.beats * Math.PI * 2;
        const pts: [number, number][] = [];
        for (let i = 0; i <= 12; i++) {
          const u = i / 12; // 0 head → 1 tail
          const amp = 3 + 14 * u * u;
          pts.push([ix + il / 2 - u * il, iy + Math.sin(ph - u * 4) * amp]);
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const u = i / 12;
          ctx.lineWidth = 16 * Math.sin(Math.PI * Math.min(0.95, u * 0.9 + 0.12)) + 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
          ctx.stroke();
        }
        const [tx, ty] = pts[12];
        const [px2, py2] = pts[11];
        const ang = Math.atan2(ty - py2, tx - px2);
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(ang);
        ctx.fillStyle = '#d98a2b';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(16, -9);
        ctx.lineTo(16, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.font = fs(10.5, 700);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('Seen from above: the tail', ix + 10, iy + 40);
        ctx.fillText('sweeps from side to side', ix + 10, iy + 53);
      }
      if (st.bladder) {
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(fx, fy - bodyH * 0.05, L * 0.18, bodyH * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const sc = 140 / Math.max(s.drag, s.sink, 0.5);
      // lighter colours show up better against the blue water
      forceArrow(fx + L / 2 + 10, fy, s.thrust * sc, 0, '#9fd0ff', 'Thrust', s.thrust, fs);
      forceArrow(fx - L / 2 - 50, fy, -s.drag * sc, 0, '#e2c8ff', 'Drag', s.drag, fs);
      if (s.sink > 0) forceArrow(fx, fy + bodyH / 2 + 10, 0, Math.max(30, s.sink * sc), '#ff9a8a', 'Sinking force', s.sink, fs);
    } else {
      const g = walk();
      ctx.fillStyle = '#bfe0f2';
      ctx.fillRect(0, 0, 1000, 520);
      ctx.fillStyle = '#7aa35a';
      ctx.fillRect(0, 420, 1000, 100);
      // ground markers
      ctx.fillStyle = '#5f8a44';
      for (let i = 0; i < 12; i++) ctx.fillRect(1000 - ((scroll + i * 100) % 1100), 430, 40, 6);
      // a four-legged animal with legs swinging like pendulums
      const legPx = 60 + st.leg * 110;
      const bodyY = 420 - legPx;
      const bx = 480;
      const phase = t * g.freq * Math.PI * 2;
      const swing = clamp(0.25 + g.fr * 0.12, 0.25, 0.7);
      const bounce = g.fr > 0.5 ? Math.abs(Math.sin(phase)) * 10 : 0;
      const hipY = bodyY - bounce;
      // [hip position, phase]: rear legs at x −60/−40, front legs at +60/+80
      const legs: [number, number][] = g.fr < 2.5 ? [[-60, 0], [-40, Math.PI], [60, Math.PI], [80, 0]] : [[-60, 0], [-40, 0.4], [60, Math.PI], [80, Math.PI + 0.4]];
      // each leg: upper segment swings from the hip; the lower segment bends at the knee
      const drawLeg = (lx: number, ph: number, front: boolean, colour: string) => {
        const a = Math.sin(phase + ph) * swing;
        const lift = Math.max(0, Math.sin(phase + ph + Math.PI / 2)) * 0.5; // knee bends as the foot swings forward
        const up = legPx * 0.5;
        const kx = bx + lx + Math.sin(a) * up;
        const ky = hipY + Math.cos(a) * up;
        const b = a + (front ? -1 : 1) * lift;
        ctx.strokeStyle = colour;
        ctx.lineWidth = front ? 11 : 13;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(bx + lx, hipY);
        ctx.lineTo(kx, ky);
        ctx.lineTo(kx + Math.sin(b) * up, ky + Math.cos(b) * up);
        ctx.stroke();
        ctx.fillStyle = '#3b2a1a';
        ctx.beginPath();
        ctx.ellipse(kx + Math.sin(b) * up + 3, ky + Math.cos(b) * up, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      // far-side legs first (darker), then the body, then near-side legs
      drawLeg(legs[1][0], legs[1][1], false, '#5a3d24');
      drawLeg(legs[2][0], legs[2][1], true, '#5a3d24');
      // tail
      ctx.strokeStyle = '#7a5634';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(bx - 85, hipY - 30);
      ctx.quadraticCurveTo(bx - 125, hipY - 20 + Math.sin(phase) * 6, bx - 130, hipY + 15);
      ctx.stroke();
      // body with a lighter belly
      const bodyG = ctx.createLinearGradient(0, hipY - 60, 0, hipY + 10);
      bodyG.addColorStop(0, '#8a6440');
      bodyG.addColorStop(1, '#c49a6c');
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.moveTo(bx - 95, hipY - 20);
      ctx.bezierCurveTo(bx - 100, hipY - 62, bx + 60, hipY - 66, bx + 95, hipY - 38);
      ctx.bezierCurveTo(bx + 110, hipY - 20, bx + 90, hipY + 8, bx + 60, hipY + 6);
      ctx.bezierCurveTo(bx + 10, hipY + 12, bx - 60, hipY + 10, bx - 95, hipY - 20);
      ctx.closePath();
      ctx.fill();
      // neck and head
      ctx.fillStyle = '#8a6440';
      ctx.beginPath();
      ctx.moveTo(bx + 70, hipY - 50);
      ctx.lineTo(bx + 118, hipY - 92);
      ctx.lineTo(bx + 136, hipY - 72);
      ctx.lineTo(bx + 96, hipY - 22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + 138, hipY - 84, 30, 17, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx + 118, hipY - 98);
      ctx.lineTo(bx + 122, hipY - 122);
      ctx.lineTo(bx + 132, hipY - 100);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(bx + 140, hipY - 90, 3.2, 0, Math.PI * 2);
      ctx.arc(bx + 164, hipY - 74, 2.6, 0, Math.PI * 2);
      ctx.fill();
      drawLeg(legs[0][0], legs[0][1], false, '#6b4a2e');
      drawLeg(legs[3][0], legs[3][1], true, '#6b4a2e');
      // leg length marker
      ctx.strokeStyle = pal['text-faint'];
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(bx - 120, bodyY);
      ctx.lineTo(bx - 120, 420);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = fs(11, 700);
      ctx.fillStyle = '#1d2a1d';
      ctx.textAlign = 'right';
      ctx.fillText(`leg ${st.leg} m`, bx - 126, (bodyY + 420) / 2);
      // gait banner
      ctx.font = fs(22, 800);
      ctx.textAlign = 'center';
      ctx.fillStyle = g.fr < 0.5 ? '#2e7d32' : g.fr < 2.5 ? '#c77d0a' : '#c0392b';
      ctx.fillText(g.gait.toUpperCase(), 500, 50);
      // Froude meter
      const fx = 300;
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(fx, 470, 400, 14);
      const pos = (fr: number) => fx + clamp(Math.log10(fr * 100 + 1) / Math.log10(501), 0, 1) * 400;
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(fx, 470, pos(0.5) - fx, 14);
      ctx.fillStyle = '#e0a43a';
      ctx.fillRect(pos(0.5), 470, pos(2.5) - pos(0.5), 14);
      ctx.fillStyle = '#e0605a';
      ctx.fillRect(pos(2.5), 470, fx + 400 - pos(2.5), 14);
      ctx.fillStyle = '#111';
      ctx.fillRect(pos(g.fr) - 2, 464, 4, 26);
      ctx.font = fs(11, 700);
      ctx.fillStyle = '#1d2a1d';
      ctx.textAlign = 'left';
      ctx.fillText('Froude number: walk | run | gallop', fx, 504);
    }
    ctx.restore();
    updateReadouts();
  }

  function updateReadouts() {
    const r = (name: string, label: string, text: string, tone: 'ok' | 'warn' | 'bad' | null = null) => {
      ui.readout(name, text, tone);
      const dt = root.querySelector(`[data-readout="${name}"]`)?.closest('div')?.querySelector('dt');
      if (dt && dt.textContent !== label) dt.textContent = label;
    };
    if (st.mode === 'fly') {
      const f = flight();
      r('r1', 'Lift compared with weight', `${(f.ratio * 100).toFixed(0)} %${f.ratio > 1.03 ? ' (climbing)' : f.ratio < 0.97 ? ' (sinking)' : ' (level flight)'}`, f.stall ? 'bad' : Math.abs(f.ratio - 1) < 0.05 ? 'ok' : 'warn');
      r('r2', 'Lift / weight', `${f.lift.toFixed(2)} N / ${f.weight.toFixed(2)} N`);
      r('r3', 'Drag (thrust needed)', `${f.drag.toFixed(2)} N`);
      r('r4', 'Power needed', `${f.power.toFixed(1)} W`);
      r('r5', 'Lift-to-drag ratio', (f.lift / f.drag).toFixed(1));
      sim.setBadge(f.stall ? 'Stall' : 'Flying');
      noteEl.textContent = f.stall
        ? 'The wing is tilted too steeply: the airflow breaks away from the top surface and lift collapses.'
        : 'Air flowing over the curved, tilted wing is pushed downwards, so the air pushes the wing up (lift). Faster flight or a bigger wing gives more lift.';
    } else if (st.mode === 'swim') {
      const s = swim();
      r('r1', 'Swimming speed', `${s.v.toFixed(2)} m/s (${(s.v / st.length).toFixed(1)} body lengths per second)`);
      r('r2', 'Drag = thrust at steady speed', `${s.drag.toFixed(2)} N`);
      r('r3', 'Power needed', `${s.power.toFixed(1)} W`);
      r('r4', 'Fish mass', `${s.mass.toFixed(2)} kg`);
      r('r5', 'Buoyancy', st.bladder ? 'Neutral: the swim bladder balances its weight' : `Sinks with a force of ${s.sink.toFixed(2)} N unless it keeps swimming`, st.bladder ? 'ok' : 'warn');
      sim.setBadge('Swimming');
      noteEl.textContent = 'The tail pushes water backwards, so the water pushes the fish forwards (Newton’s third law). Water is about 800 times denser than air, so a streamlined shape matters enormously.';
    } else {
      const g = walk();
      r('r1', 'Gait', g.gait, g.fr < 0.5 ? 'ok' : null);
      r('r2', 'Froude number (v² ÷ g × leg length)', g.fr.toFixed(2));
      r('r3', 'Stride length', `${g.stride.toFixed(2)} m`);
      r('r4', 'Strides per second', g.freq.toFixed(2));
      r('r5', 'Fastest comfortable walk for this leg length', `${g.maxWalk.toFixed(1)} m/s`);
      sim.setBadge(g.gait);
      noteEl.textContent =
        'In walking, the body vaults over a stiff leg like an upside-down pendulum. Above a Froude number of about 0.5, gravity can no longer hold the body on that arc, so animals switch to running, using springy tendons instead.';
    }
  }

  /* ---------- Controls ---------- */
  const ui = controls(root);
  const modeCtl = ui.choice<Mode>('lc-mode', (v) => {
    st.mode = v;
    altitude = 0;
    for (const m of ['fly', 'swim', 'walk'] as const) ui.showWhen(`[data-mode="${m}"]`, m === v);
    sim.requestRender();
  });
  const set = <K extends keyof typeof st>(key: K) => (v: (typeof st)[K]) => {
    st[key] = v;
    sim.requestRender();
  };
  const ctls = {
    mass: ui.range('lc-mass', (v) => `${v} kg`, set('mass')),
    wing: ui.range('lc-wing', (v) => `${v} m²`, set('wing')),
    speed: ui.range('lc-speed', (v) => `${v} m/s`, set('speed')),
    aoa: ui.range('lc-aoa', (v) => `${v}°`, set('aoa')),
    length: ui.range('lc-length', (v) => `${v} m`, set('length')),
    beats: ui.range('lc-beats', (v) => `${v} per second`, set('beats')),
    leg: ui.range('lc-leg', (v) => `${v} m`, set('leg')),
    walkSpeed: ui.range('lc-walkspeed', (v) => `${v} m/s`, set('walkSpeed')),
  };
  const shapeCtl = ui.choice<'streamlined' | 'average' | 'boxy'>('lc-shape', set('shape'));
  const bladderCtl = ui.toggle('lc-bladder', set('bladder'));
  root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) =>
    b.addEventListener('click', () => {
      const vals = JSON.parse(b.dataset.preset!) as Record<string, number>;
      for (const [k, v] of Object.entries(vals)) ctls[k as keyof typeof ctls].set(v);
    }),
  );
  for (const m of ['fly', 'swim', 'walk'] as const) ui.showWhen(`[data-mode="${m}"]`, m === 'fly');

  const sim = createSimController(root, {
    step,
    render,
    reset() {
      Object.assign(st, { mode: 'fly', mass: 0.4, wing: 0.07, speed: 12, aoa: 6, length: 0.4, beats: 3, shape: 'streamlined', bladder: true, leg: 0.9, walkSpeed: 1.4 });
      modeCtl.set('fly');
      for (const [k, v] of Object.entries({ mass: 0.4, wing: 0.07, speed: 12, aoa: 6, length: 0.4, beats: 3, leg: 0.9, walkSpeed: 1.4 })) ctls[k as keyof typeof ctls].set(v, false);
      shapeCtl.set('streamlined', false);
      bladderCtl.set(true, false);
      altitude = 0;
    },
  });
}
