import * as THREE from 'three';
import { V, clamp, lerp, ss, sss } from './kit.js';
import { loadWorld, buildWorld, buildSky } from './world.js';
import { makeGym, makePlane, makeSanta } from './people.js';
import { makeCard } from './card.js';
import { makeAudio } from './audio.js';

const cfg = window.CARD, base = cfg.assets, qs = new URLSearchParams(location.search), $ = s => document.querySelector(s);
const T_CARD = 30.9, T_LIVE = T_CARD + 7.4;
const CAPS = [[.6, 6.6, cfg.captions[0]], [10.2, 14.6, cfg.captions[1]], [16.4, 21, cfg.captions[2]], [25.4, 29.6, cfg.captions[3]]];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function boot() {
  const fonts = ['400 80px Caprasimo', '500 40px "Playpen Sans"', '700 40px "Playpen Sans"'].map(f => document.fonts.load(f, cfg.name + 'Aé')); await Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 4000))]);
  const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false;
  let dpr = Math.min(devicePixelRatio || 1, 2);
  const data = await loadWorld(base, cfg.style === 'mates' ? 'mates' : 'world'), M = data.meta;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 40000), sky = buildSky(), skyS = new THREE.Scene(); skyS.add(sky); scene.fog = new THREE.Fog('#fff', 1, 2);
  const world = buildWorld(data), gym = makeGym(), plane = makePlane(), santa = makeSanta(), card = makeCard(cfg, renderer), audio = makeAudio();
  const HOME = V(...(M.focus || M.home)), GYM = V(...M.gym); gym.group.position.copy(GYM).add(V(0, .35, 0)); plane.group.scale.setScalar(1.7); santa.group.scale.setScalar(2.2); scene.add(world.group, gym.group, plane.group, santa.group);
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(); sun.position.set(...M.sun).multiplyScalar(100); scene.add(hemi, sun);
  const spot = new THREE.SpotLight('#fff1dc', 0, 30, .62, .55, 0); spot.position.copy(GYM).add(V(-2.6, 7.6, 6.2)); spot.target.position.copy(GYM).add(V(0, .7, 0)); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 2; spot.shadow.camera.far = 20; spot.shadow.bias = -.0008; spot.shadow.normalBias = .02; scene.add(spot, spot.target);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1d3a2a', transparent: true, opacity: .0, depthWrite: false })); 

  const C = c => new THREE.Color(c);
  const SKY = { day: [C('#2f86cf'), C('#8ccbe8'), C('#ffe2b8')], dusk: [C('#243a86'), C('#8d68b0'), C('#ffa873')], night: [C('#0d1638'), C('#1d2656'), C('#3a3a78')], card: [C('#0d1638'), C('#16204a'), C('#2b2c5e')] };
  const mix3 = (a, b, k, o) => o.copy(a).lerp(b, k); const tc = C('#fff');
  function mood(t) {
    const dusk = ss(18, 24.5, t), night = ss(24, 29, t), k = ss(T_CARD - .5, T_CARD + 1.5, t); [['top', 0], ['mid', 1], ['low', 2]].forEach(([n, i]) => { const c = sky.U[n].value; mix3(SKY.day[i], SKY.dusk[i], dusk, c); c.lerp(SKY.night[i], night); c.lerp(SKY.card[i], k); });
    sky.U.sunA.value = (1 - night) * (1 - k); sky.U.stars.value = Math.max(ss(22, 27, t)); const inG = 1 - ss(7.4, 10.4, t);
    hemi.color.copy(C('#e2f0ff')).lerp(C('#b0a0ee'), dusk).lerp(C('#7f92e0'), night); hemi.groundColor.copy(C('#b9a68a')).lerp(C('#7a5a70'), dusk).lerp(C('#3d3a68'), night); hemi.intensity = lerp(lerp(1.75, 1.6, dusk), 1.7, night) * lerp(1, .62, inG);
    sun.color.copy(C('#ffe0ae')).lerp(C('#ff9d66'), dusk).lerp(C('#c9d0ff'), night); sun.intensity = lerp(lerp(2.7, 2.5, dusk), 1.9, night) * lerp(1, .12, inG); spot.intensity = 3.1 * inG; spot.shadow.autoUpdate = inG > 0; if (inG > 0) spot.shadow.needsUpdate = true;
    const f = scene.fog; f.color.copy(sky.U.low.value).lerp(sky.U.mid.value, .35); f.near = 1500; f.far = 14000; world.U.fogC.value.copy(f.color); world.U.fogN.value = 2500; world.U.fogF.value = 15000; world.U.night.value = Math.max(dusk * .45, night);
  }
  const planeP = (t, o) => { const u = t - 13.2; return o.set(HOME.x - 18 + Math.sin(u * .5) * 3, HOME.y + 62 + ss(13.5, 17, t) * 45 + Math.sin(u * 1.1) * 1.5 + ss(20.5, 26, t) * 40, HOME.z - u * 38); };
  const santaP = (t, o) => { const u = t - 26; return o.set(HOME.x - 26 + u * 2, 292 + Math.sin(u * .9) * 3 + u * 3, HOME.z - 575 - u * 27); };
  const p = V(), sP = V(), a = V(), b = V(), c1 = V(), c2 = V(), tg = V(), t2 = V(), off = V();
  const path = (keys, t, o) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [t0, ...A] = keys[i], [t1, ...B] = keys[i + 1], P = keys[i - 1] || keys[i], N = keys[i + 2] || keys[i + 1], k = clamp((t - t0) / (t1 - t0)), k2 = k * k, k3 = k2 * k; return o.set(...[0, 1, 2].map(j => { const m0 = (B[j] - P[j + 1]) / (t1 - P[0] || 1) * (t1 - t0), m1 = (N[j + 1] - A[j]) / (N[0] - t0 || 1) * (t1 - t0); return (2 * k3 - 3 * k2 + 1) * A[j] + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * B[j] + (k3 - k2) * m1; })); };
  function camera(t, asp) {
    // gym -> neighbourhood: exponential pull-out
    const R1 = 185, s = sss(7.0, 12.4, t), orbit = lerp(-.5, .22, ss(-1, 7.5, t)), near = lerp(3.9, 4.7, ss(0, 6, t)); const d = near * Math.pow(R1 / near, s), k = clamp((d - near) / (R1 - near));
    a.set(Math.sin(orbit), .07 + .1 * ss(0, 7, t), Math.cos(orbit)).normalize(); b.set(-.42, .80, .46).normalize(); a.lerp(b, ss(0, .5, s)).normalize();
    tg.copy(GYM).add(V(0, lerp(.95, 1.3, ss(1.5, 4, t)), 0)).lerp(t2.copy(HOME).add(V(0, 10, 0)), Math.pow(k, 1.6)); c1.copy(tg).addScaledVector(a, d); if (t > 12) { c1.x += (t - 12) * 2.5; c1.z -= (t - 12) * 3; }
    // chase
    planeP(t, p); const kc = sss(14.0, 16.6, t); if (kc > 0) { path([[14, -16, 9, 12], [16.4, -9.5, 2.2, -8.5], [18.0, -4.6, .75, -4.6], [19.5, -4.5, .7, -4.3], [20.4, -8.4, .3, -1.6], [21.3, -8.6, -.2, 7], [22.6, -5, -2.2, 17], [25, -8, 10, 12]], t, off); c2.copy(p).addScaledVector(off, 1.7 * .92); c1.lerp(c2, kc); t2.copy(p).add(V(-.75, lerp(.6, .95, ss(16.4, 18, t)), lerp(-.6, .25, ss(16.4, 18, t)))); tg.lerp(t2, sss(13.4, 15.8, t)); }
    santaP(t, sP); const ks = sss(22.4, 26, t); if (t > 20.5) { t2.copy(sP).add(V(0, 3, 0)); tg.lerp(t2, .10 * ss(20.6, 21.8, t)); }
    if (ks > 0) { path([[22, -14, -3, 14], [25.4, -7.5, 2.0, 3.0], [27.2, -5.4, 1.9, -3.2], [28.9, -7.4, 2.2, -10.4], [31, -2, 7, -20], [33, 0, 16, -24]], t, off); c2.copy(sP).addScaledVector(off, 2.2); c1.lerp(c2, ks); path([[22, 0, 1.3, 0], [26, 0, 1.45, -.1], [27.4, .2, 1.5, -1.6], [28.9, 0, 1.6, -7.4], [30.2, 0, 14, -26], [31.4, 0, 60, -30], [33, 0, 120, -30]], t, off); t2.copy(sP).addScaledVector(off, 2.2); tg.lerp(t2, sss(22.4, 24.6, t)); }
    cam.position.copy(c1); cam.up.set(0, 1, 0); cam.lookAt(tg); const hf = lerp(lerp(38, 40, s), 46, ks) * Math.PI / 180, vf = 2 * Math.atan(Math.tan(hf / 2) / asp) * 180 / Math.PI; cam.fov = clamp(vf, 38, 74); cam.near = clamp(cam.position.distanceTo(tg) * .06, .12, 3); cam.updateProjectionMatrix();
  }
  // ------------------------------------------------ card view + interaction
  const cc = new THREE.PerspectiveCamera(36, 1, .1, 60), view = { yaw: 0, pitch: 0, vy: 0, vp: 0, zoom: 1, z: 1, focus: 0, f: 0 };
  function cardCam(o, asp, now) {
    const vt = Math.tan(18 * Math.PI / 180), top = 66, bot = 66, av = (H - top - bot) / H, dist = Math.max(3.66 / 2 / (vt * asp), 6.6 / 2 / (vt * av)); const op = sss(1.7, 4.2, o), arrive = 1 - Math.pow(1 - clamp(o / 2), 3); const live = ss(7, 8, o);
    view.f += (view.focus - view.f) * .08; view.z += (view.zoom - view.z) * .18; const closedD = Math.max(3.9 / 2 / (vt * asp), 3.6 / 2 / vt);
    const D = lerp(closedD, dist, op) / lerp(view.z, 1.32, view.f); cc.position.set(0, 0, D + (1 - arrive) * 34); cc.lookAt(0, 0, 0); cc.fov = 36; cc.updateProjectionMatrix();
    cc.setViewOffset(W, H, 0, (bot - top) / 2 * op, W, H); const R = card.root; R.rotation.set(lerp(1.32, .40, op) + (1 - arrive) * -2.4 + view.pitch + Math.sin(now * .7) * .012, (1 - arrive) * 5 + view.yaw + Math.sin(now * .5) * .05 * live * (1 - view.f), (1 - arrive) * .8); const py = lerp(0, .02, op); R.position.set(0, lerp(py, 1.75, view.f) + Math.sin(now * 1.1) * .025, 0); card.card.position.y = lerp(0, 0, op);
  }
  let W = 1, H = 1; function size() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); for (const q of [cam, cc]) { q.aspect = W / H; q.updateProjectionMatrix(); } } size(); addEventListener('resize', size);

  let t = 0, now = 0, playing = false, last = 0, flags = {}; const cap = $('#cap'), body = document.body;
  function draw() {
    mood(t); sky.U.uT.value = now; renderer.clear(); const isCard = t >= T_CARD;
    if (!isCard) {
      gym.group.visible = t < 17; if (gym.group.visible) gym.update(playing || shot ? t : Math.min(t, 0) + 0, now); spot.visible = true;
      const pv = t > 9 && t < 27; plane.group.visible = pv; if (pv) { const wv = ss(16.3, 17, t) * (1 - ss(20.4, 21.2, t)); plane.update(t, wv, wv * .85); planeP(t, plane.group.position); plane.group.rotation.set(.03 + ss(20.5, 23, t) * .1, 0, Math.sin(t * 1.3) * .035 + .10 * ss(16, 17, t) * (1 - ss(20.2, 21.5, t)) + Math.sin((t - 20.6) * 7) * .22 * ss(20.6, 21, t) * (1 - ss(22, 22.6, t))); }
      santa.group.visible = t > 19; if (t > 19) { santa.update(t); santaP(t, santa.group.position); santa.group.rotation.set(.05, -.12, Math.sin(t) * .04); }
      world.update(t); camera(t, W / H); renderer.render(skyS, cam); renderer.render(scene, cam);
    } else { const o = t - T_CARD; card.update(o, now); cardCam(o, W / H, now); if (o < 1) { camera(t, W / H); } else cam.quaternion.identity(); renderer.render(skyS, o < 1.2 ? camSky(o) : cc); renderer.clearDepth(); renderer.render(card.scene, cc); }
  }
  const skyCam = new THREE.PerspectiveCamera(60, 1, .1, 10); function camSky() { camera(Math.min(t, 33), W / H); return cam; }
  const once = (k, at, fn) => { if (!flags[k] && t >= at) { flags[k] = 1; if (t < at + .6) fn(); } };
  function cues() {
    once('j', 0, () => audio.play('jingle')); once('l1', 4.15, () => audio.ding(0)); once('l2', 4.28, () => audio.ding(1)); once('l3', 4.41, () => audio.ding(2)); once('cl', 5.7, () => audio.clang()); once('w', 7.4, () => audio.whoosh()); once('w2', 29.8, () => audio.whoosh()); once('s', T_CARD + .3, () => audio.play('silent')); once('p', T_CARD + 2.1, () => audio.paper()); once('p2', T_CARD + 3.2, () => audio.paper());
    audio.engine(ss(12, 16, t) * (1 - ss(21, 24.5, t)));
    const q = CAPS.find(q => t > q[0] && t < q[1]); if (q && cap.textContent !== q[2]) cap.textContent = q[2]; cap.classList.toggle('on', !!q);
    body.classList.toggle('live', t > T_LIVE); body.classList.toggle('film', playing && t < T_CARD); if (t > T_LIVE + 9 || flags.touched) body.classList.add('hinted');
  }
  // interaction
  const ptr = new Map(), ray = new THREE.Raycaster(); let moved = 0, pinch = 0, downAt = 0; const cv = $('#c');
  cv.addEventListener('pointerdown', e => { if (t < T_LIVE) return; cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) { moved = 0; downAt = performance.now(); } pinch = 0; });
  cv.addEventListener('pointermove', e => { const q = ptr.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (ptr.size === 1) { view.vy = dx * .0075; view.vp = dy * .005; view.yaw += view.vy; view.pitch += view.vp; if (moved > 12) flags.touched = 1; } else { const [m, n] = [...ptr.values()], d = Math.hypot(m[0] - n[0], m[1] - n[1]); if (pinch) view.zoom = clamp(view.zoom * d / pinch, .7, 2.6); pinch = d; moved = 99; flags.touched = 1; } });
  const up = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved < 10 && performance.now() - downAt < 450 && !ptr.size) { ray.setFromCamera(new THREE.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cc); const h = card.tap(ray, now); if (h) { audio.note(h.note); flags.touched = 1; } else { const m = ray.intersectObject(card.card, true)[0]; view.focus = !view.focus && m && card.card.worldToLocal(m.point.clone()).y < -.05 ? 1 : 0; if (view.focus) { view.vy = view.vp = 0; } } } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { if (t > T_LIVE) { e.preventDefault(); view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * .001), .7, 2.6); } }, { passive: false });
  addEventListener('keydown', e => { if (t < T_LIVE) return; const k = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (k) { view.vy += k[0]; view.vp += k[1]; } });
  // tilting the phone moves the light over the foil (only where no permission prompt is needed)
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (e.gamma == null) return; card.tilt.y += (e.gamma * .03 - card.tilt.y) * .15; card.tilt.x += ((e.beta - 45) * .015 - card.tilt.x) * .15; });
  function physics(dt) { if (!ptr.size) { view.yaw += view.vy * dt * 60; view.pitch += view.vp * dt * 60; const q = Math.exp(-3 * dt); view.vy *= q; view.vp *= q; const s = view.focus ? 5 : .0; view.yaw *= Math.exp(-s * dt); view.pitch *= Math.exp(-s * dt); } const lim = 1.0; view.yaw = clamp(view.yaw, -lim, lim); view.pitch = clamp(view.pitch, -.38, .75); }

  const shot = qs.get('shot'), at = qs.get('t');
  if (at !== null) { t = +at; now = t; playing = true; for (const k of ['yaw', 'pitch']) view[k] = +(qs.get(k) || 0); view.focus = view.f = +(qs.get('focus') || 0); cues(); body.classList.add('playing'); if (shot) body.classList.add('shot', shot); draw(); draw(); window.__view = view; window.__seek = x => { t = x; now = x; cues(); draw(); draw(); }; window.__stats = () => renderer.info.render; body.dataset.ready = 1; return; }

  // warm up: compile every material now, so nothing hitches mid-film
  t = 24; draw(); t = 13; draw(); t = T_CARD + 7; now = 7; draw(); t = 0; now = 0; draw(); body.classList.add('ready'); body.dataset.ready = 1;
  let slow = 0, fast = 0;
  const loop = ms => { requestAnimationFrame(loop); const raw = (ms - last) / 1000; last = ms; if (raw > 1) return; const dt = Math.min(raw, 1 / 15); now += dt; if (playing) { t += dt; cues(); } physics(dt); draw();
    if (raw > 1 / 34) slow++; else slow = Math.max(0, slow - .5); if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } };
  requestAnimationFrame(loop);
  const begin = skip => { audio.start(); t = skip ? T_CARD : 0; flags = {}; playing = true; Object.assign(view, { yaw: 0, pitch: 0, vy: 0, vp: 0, zoom: 1, focus: 0 }); body.classList.remove('live', 'hinted'); body.classList.add('playing'); };
  $('#go').addEventListener('click', () => begin(calm)); $('#skip').addEventListener('click', () => { t = T_CARD; }); $('#again').addEventListener('click', () => begin(false));
  const mb = $('#mute'); let mu = false; mb.addEventListener('click', () => { mu = !mu; audio.mute(mu); mb.setAttribute('aria-pressed', mu); mb.setAttribute('aria-label', mu ? 'Turn sound on' : 'Turn sound off'); });
  document.addEventListener('visibilitychange', () => audio.hide(document.hidden)); window.__state = () => ({ t, view, dpr });
}
boot().catch(e => { console.error(e.stack || e); document.body.classList.add('plain'); });
