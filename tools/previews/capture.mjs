/**
 * Takes a preview picture of every live simulator, for the topic cards.
 *
 *   npm run build && npx astro preview --port 4330   (in another terminal)
 *   node tools/previews/capture.mjs [branch/topic ...]
 *
 * It opens each topic page in a hidden Chrome window, lets the simulator run
 * for a few seconds (pressing Start if needed), and saves the simulator area
 * as public/previews/<branch>/<topic>-light.webp and -dark.webp.
 * It also saves a short looping preview, LOOP_FRAMES pictures side by side
 * (<topic>-light-loop.webp), unless the simulator does not move.
 * Add --loops to remake only the looping previews.
 * Uses the Chrome DevTools protocol directly, so nothing extra is installed.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { liveTopics } from '../../src/data/branches.ts';
import { LOOP_FRAMES } from '../../src/data/previews.ts';

const SITE = 'http://localhost:4330';
const WIDTH = 640; // saved width in pixels; cards show them at about half this size, so they stay sharp
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = new URL('../../public/previews/', import.meta.url);
const loopsOnly = process.argv.includes('--loops');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const LOOP_WIDTH = 400;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'veylora-previews-'));
const chrome = spawn(CHROME, [
  '--headless=new',
  '--remote-debugging-port=9333',
  `--user-data-dir=${profile}`,
  '--hide-scrollbars',
  '--mute-audio',
  '--enable-unsafe-swiftshader',
  '--window-size=1280,1000',
  'about:blank',
]);

let ws;
let id = 0;
const waiting = new Map();
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    waiting.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const v = await (await fetch('http://127.0.0.1:9333/json/version')).json();
      ws = new WebSocket(v.webSocketDebuggerUrl);
      await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        const w = waiting.get(m.id);
        if (!w) return;
        waiting.delete(m.id);
        m.error ? w.reject(new Error(m.error.message)) : w.resolve(m.result);
      };
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error('Chrome did not start');
}

const CLEAN = `
  .sim-3d-tools, [data-hint], [data-tooltip], .sim-3d-activate, .sim-badge { display: none !important; }
`;

async function capture(s, url, theme, file, loopFile) {
  // The site follows the system theme when none is saved, and the profile is fresh
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'prefers-color-scheme', value: theme }] }, s);
  await send('Page.navigate', { url: SITE + url }, s);
  // Wait for the page and any 3D models to load
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    const { result } = await send('Runtime.evaluate', { expression: `(() => { const l = document.querySelector('[data-loading]'); return document.readyState === 'complete' && (!l || l.hidden); })()`, returnByValue: true }, s);
    if (result.value) break;
  }
  await send('Runtime.evaluate', {
    expression: `(() => {
      const st = document.createElement('style'); st.textContent = ${JSON.stringify(CLEAN)}; document.head.append(st);
      const play = document.querySelector('[data-play]');
      // In 3D views Start only spins the model, so leave those facing the front
      const is3d = !!document.querySelector('[data-stage] [data-three] canvas') && getComputedStyle(document.querySelector('[data-three]')).display !== 'none';
      if (play && !play.hidden && !is3d && play.getAttribute('aria-pressed') !== 'true') play.click();
      document.querySelector('[data-stage]').scrollIntoView({ block: 'center', behavior: 'instant' });
    })()`,
  }, s);
  await sleep(3500);
  const { result } = await send('Runtime.evaluate', {
    expression: `(() => { const r = document.querySelector('[data-stage]').getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height]; })()`,
    returnByValue: true,
  }, s);
  const [x, y, w, h] = result.value;
  let kb = 0;
  if (!loopsOnly) {
    const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 72, clip: { x, y, width: w, height: h, scale: WIDTH / w } }, s);
    writeFileSync(file, Buffer.from(shot.data, 'base64'));
    kb += Buffer.byteLength(shot.data, 'base64');
  }
  // Looping preview: 3D models spin for it; everything else keeps running
  await send('Runtime.evaluate', {
    expression: `(() => { const p = document.querySelector('[data-play]'); if (p && !p.hidden && p.getAttribute('aria-pressed') !== 'true') p.click(); })()`,
  }, s);
  await sleep(600);
  const frames = [];
  for (let i = 0; i < LOOP_FRAMES; i++) {
    const f = await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width: w, height: h, scale: LOOP_WIDTH / w } }, s);
    frames.push(f.data);
    await sleep(320);
  }
  if (new Set(frames).size < 3) return { kb: Math.round(kb / 1024), loop: 'none (it does not move)' };
  // Join the frames side by side in the page itself, then save as one picture
  const { result: strip } = await send('Runtime.evaluate', {
    expression: `(async () => {
      const urls = ${JSON.stringify(frames.map((f) => 'data:image/png;base64,' + f))};
      const imgs = await Promise.all(urls.map((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; })));
      const c = document.createElement('canvas');
      c.width = imgs[0].width * imgs.length; c.height = imgs[0].height;
      const g = c.getContext('2d');
      imgs.forEach((im, k) => g.drawImage(im, k * im.width, 0));
      return c.toDataURL('image/webp', 0.6);
    })()`,
    awaitPromise: true,
    returnByValue: true,
  }, s);
  const data = Buffer.from(strip.value.split(',')[1], 'base64');
  writeFileSync(loopFile, data);
  return { kb: Math.round((kb + data.length) / 1024), loop: 'yes' };
}

try {
  await connect();
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, s);
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false }, s);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }, s);
  let total = 0;
  for (const { branch, topic, url } of liveTopics) {
    const key = `${branch.slug}/${topic.slug}`;
    if (only.length && !only.includes(key)) continue;
    mkdirSync(new URL(`${branch.slug}/`, out), { recursive: true });
    const results = [];
    for (const theme of ['light', 'dark']) {
      const file = new URL(`${branch.slug}/${topic.slug}-${theme}.webp`, out);
      const loopFile = new URL(`${branch.slug}/${topic.slug}-${theme}-loop.webp`, out);
      results.push(await capture(s, url, theme, file, loopFile));
    }
    total += results[0].kb + results[1].kb;
    console.log(`${key}: ${results.map((r) => r.kb).join(' KB, ')} KB; looping preview: ${results[0].loop}`);
  }
  console.log(`Total: ${(total / 1024).toFixed(1)} MB`);
} finally {
  ws?.close();
  chrome.kill();
  // Chrome may still be closing, so try a few times to remove its temporary profile
  for (let i = 0; i < 10; i++) {
    await sleep(500);
    try {
      rmSync(profile, { recursive: true, force: true });
      break;
    } catch {}
  }
}
