// The "mates" pop-up: a Christmas braai on the beach, in place of the nativity.
import * as THREE from 'three';
import { Kit, V, Puff, canvasTex, clamp, lerp, flat2 } from './kit.js';
import { makeMe, makePlane } from './people.js';
import { gold } from './foil.js';
const PI = Math.PI, RED = '#d42f3a';
const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

function santa() { // standing, shades on, tongs in hand; about 1.8 tall, faces +z
  const k = new Kit(), au = new Kit(), S = '#f0b795';
  for (const s of [1, -1]) { k.loft([{ y: .06, rx: .07, rz: .07 }, { y: .3, rx: .09, rz: .09 }, { y: .46, rx: .1, rz: .1 }], 8, S, { p: [.17 * s, 0, 0] }).loft([{ y: .42, rx: .17, rz: .17 }, { y: .74, rx: .2, rz: .2 }], 8, (j, i) => i % 3 ? '#1f8f8a' : '#ffd24d', { p: [.16 * s, 0, 0] }).box(.15, .05, .32, '#6d432b', .18 * s, .03, .05).tube([.12 * s, .1, .12], [.24 * s, .1, .06], .016, '#6d432b'); }
  k.loft([{ y: .66, rx: .33, rz: .28 }, { y: .92, rx: .42, rz: .4, z: .05 }, { y: 1.18, rx: .35, rz: .31, z: .02 }, { y: 1.36, rx: .17, rz: .15 }], 12, (j, i) => (i === 11 || i === 0) && j ? '#fff' : RED).loft([{ y: .68, rx: .35, rz: .3 }, { y: .75, rx: .38, rz: .335, z: .01 }], 12, '#241c22'); au.box(.15, .11, .05, '#fff', 0, .72, .35);
  // apron
  k.quad([-.2, .5, .37], [.2, .5, .37], [.23, .9, .475], [-.23, .9, .475], '#fff6e2').quad([-.23, .9, .475], [.23, .9, .475], [.14, 1.2, .375], [-.14, 1.2, .375], '#fff6e2'); au.add(new THREE.CylinderGeometry(.06, .06, .012, 14), '#fff', { p: [0, .96, .47], r: [PI / 2 - .2, 0, 0] });
  k.tube([-.33, 1.24, .02], [-.52, .98, .2], .085, RED, 7).tube([-.52, .98, .2], [-.5, 1.02, .5], .06, S, 7).ball(.075, S, -.5, 1.03, .53, 1).tube([.33, 1.24, .02], [.6, 1.38, .06], .085, RED, 7).tube([.6, 1.38, .06], [.62, 1.68, .1], .06, S, 7).ball(.075, S, .62, 1.74, .1, 1);
  for (const s of [1, -1]) au.tube([-.5, 1.03, .56], [-.5 + .035 * s, .98, .92], .012, '#fff', 5); au.cyl(.055, .05, .17, 9, '#fff', .62, 1.83, .15);
  k.ball(.21, S, 0, 1.5, .03, 1).loft([{ y: 1.14, rx: .07, rz: .05, z: .3 }, { y: 1.32, rx: .21, rz: .13, z: .2 }, { y: 1.47, rx: .22, rz: .15, z: .1 }], 9, '#fff').ball(.045, '#ee9079', 0, 1.5, .25, 1); for (const s of [1, -1]) { k.ball(.055, '#fff', .065 * s, 1.445, .245, 0, [1.4, .6, .6]).box(.13, .075, .03, '#17171b', .078 * s, 1.565, .215, [0, .2 * s, 0]); au.tube([.14 * s, 1.59, .2], [.21 * s, 1.58, .03], .01, '#fff', 4); } au.tube([-.14, 1.604, .222], [.14, 1.604, .222], .009, '#fff', 4);
  k.loft([{ y: 1.63, rx: .225, rz: .225, z: .02 }, { y: 1.71, rx: .22, rz: .22, z: .02 }], 10, '#fff').loft([{ y: 1.7, rx: .2, rz: .2, z: .02 }, { y: 1.86, rx: .13, rz: .13, x: .04 }, { y: 1.95, rx: .06, rz: .06, x: .15 }, { y: 1.9, rx: .03, rz: .03, x: .27 }], 8, RED).ball(.065, '#fff', .3, 1.88, 0, 1);
  return group(k.mesh(flat2), au.mesh(gold));
}
function lifter() { // gold barbell overhead
  const me = makeMe({ hat: true }), au = new Kit(), k = new Kit(), Y = 2.03, Z = .06; me.pose({ hip: V(0, .95, 0), lean: -.03, feet: { R: V(-.2, .03, .02), L: V(.2, .03, .02) }, hands: { R: V(-.46, Y - .07, Z), L: V(.46, Y - .07, Z) }, elbow: { R: V(-1, -.2, -.2), L: V(1, -.2, -.2) }, smile: 1, level: .85 });
  au.tube([-1.02, Y, Z], [1.02, Y, Z], .024, '#fff', 8); for (const s of [1, -1]) { [.27, .27, .2].forEach((r, i) => (i === 1 ? k : au).cyl(r, r, .06, 20, i === 1 ? '#e03038' : '#fff', (.72 + i * .075) * s, Y, Z, [0, 0, PI / 2])); }
  return group(me.group, au.mesh(gold), k.mesh(flat2));
}
function braai() { // half-drum on legs
  const k = new Kit(), au = new Kit(), n = 9; for (let i = 0; i < n; i++) { const a = PI + i / n * PI, b = PI + (i + 1) / n * PI, r = .2, P = (q, z) => [Math.cos(q) * r * 1.0, .52 + Math.sin(q) * r, z]; k.quad(P(a, -.32), P(b, -.32), P(b, .32), P(a, .32), '#2b2b33'); for (const z of [-.32, .32]) k.tri(P(a, z), P(b, z), [0, .52, z], '#34343d'); }
  for (const x of [-.13, .13]) for (const z of [-.26, .26]) k.tube([x, .42, z], [x * 1.7, 0, z], .014, '#1c1c22'); for (const z of [-.32, .32]) au.tube([-.2, .525, z], [.2, .525, z], .011, '#fff'); for (const x of [-.2, .2]) au.tube([x, .525, -.32], [x, .525, .32], .011, '#fff');
  for (let i = 0; i < 11; i++) au.tube([-.2, .53, -.29 + i * .058], [.2, .53, -.29 + i * .058], .005, '#fff', 4);
  const S = '#9c4a2c'; let p = null; for (let i = 0; i <= 44; i++) { const a = i / 44 * 5.4 * PI, r = .025 + i / 44 * .105, q = [Math.cos(a) * r, .555, -.14 + Math.sin(a) * r]; if (p) k.tube(p, q, .0165, i % 3 ? S : '#87391f', 5); p = q; } // boerewors
  for (const [x, z, r] of [[-.08, .09, .3], [.08, .13, -.5], [-.03, .23, .9]]) k.add(new THREE.IcosahedronGeometry(.06, 0), '#8a4526', { p: [x, .552, z], s: [1.15, .3, .8], r: [0, r, 0] }).tube([x + .04, .556, z], [x + .11 * Math.cos(r), .56, z - .11 * Math.sin(r)], .009, '#fff3e0', 4);
  const c = new Kit(); for (let i = 0; i < 26; i++) c.ball(.036, i % 3 ? '#ff7a2a' : '#ffc04a', -.13 + (i * 37 % 26) / 26 * .26, .46, -.27 + i / 25 * .54, 0); const coals = new THREE.Mesh(c.geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); return group(k.mesh(flat2), au.mesh(gold), coals);
}
function chair(name) { // camping chair with the guest's name on it
  const k = new Kit(), au = new Kit(), C = '#1f7f7a'; for (const s of [1, -1]) { au.tube([.2 * s, 0, .2], [.2 * s, .3, -.16], .011, '#fff').tube([.2 * s, 0, -.2], [.2 * s, .36, .2], .011, '#fff').tube([.2 * s, .26, -.14], [.2 * s, .72, -.25], .011, '#fff'); k.box(.05, .02, .36, '#17504f', .2 * s, .37, .02); }
  k.quad([-.2, .24, .2], [.2, .24, .2], [.2, .22, -.14], [-.2, .22, -.14], C).quad([-.2, .3, -.145], [.2, .3, -.145], [.2, .72, -.24], [-.2, .72, -.24], C);
  const t = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#fff6e2'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 26); c.fill(); c.strokeStyle = '#d9a441'; c.lineWidth = 9; c.stroke(); c.textAlign = 'center'; c.fillStyle = '#0e4a50'; c.font = '700 54px "Playpen Sans", sans-serif'; c.fillText('Reserved for', w / 2, 104); let s = 120; do { c.font = `${s}px Caprasimo, serif`; s -= 4; } while (c.measureText(name).width > w - 80 && s > 30); c.fillText(name, w / 2, 220); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.38, .223), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); m.position.set(0, .53, -.175); m.rotation.x = -.21; return group(k.mesh(flat2), au.mesh(gold), m);
}
function cooler() { const k = new Kit(), au = new Kit(); k.box(.36, .2, .22, '#d8343e', 0, .12, 0).box(.37, .03, .23, '#fff', 0, .225, 0); for (let i = 0; i < 12; i++) k.ball(.033, i % 2 ? '#dff4ff' : '#fff', -.14 + (i % 6) * .056, .245, i < 6 ? -.05 : .05); for (const [x, z, r] of [[-.1, -.02, .2], [.0, .04, -.1], [.1, -.03, -.25]]) { k.cyl(.03, .03, .12, 8, '#2f8a5c', x, .29, z, [0, 0, r]).cyl(.012, .026, .07, 8, '#2f8a5c', x - Math.sin(r) * .095, .385, z, [0, 0, r]); au.cyl(.016, .016, .018, 8, '#fff', x - Math.sin(r) * .135, .425, z, [0, 0, r]); } au.tube([-.19, .16, 0], [-.19, .3, 0], .009, '#fff').tube([.19, .16, 0], [.19, .3, 0], .009, '#fff'); return group(k.mesh(flat2), au.mesh(gold)); }
function tree() { const k = new Kit(), au = new Kit(); k.cyl(.035, .045, .14, 6, '#7a5236', 0, .07, 0); [[.33, .36, .28], [.26, .34, .48], [.18, .3, .68], [.1, .24, .86]].forEach(([r, h, y], i) => k.cyl(0, r, h, 9, i % 2 ? '#2f7d4f' : '#276d47', 0, y, 0, [0, i * .4, 0])); for (let i = 0; i < 26; i++) { const f = i / 26, a = i * 1.25, R = lerp(.3, .07, f); (i % 2 ? au : k).ball(.024, i % 2 ? '#fff' : i % 4 ? '#e0405a' : '#58b8ff', Math.cos(a) * R, lerp(.17, .86, f), Math.sin(a) * R, 0); } for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + PI / 2, b = a + PI / 5, c = a - PI / 5; for (const z of [.03, -.03]) au.tri([0, 1.04, z], [Math.cos(a) * .1, 1.04 + Math.sin(a) * .1, 0], [Math.cos(b) * .042, 1.04 + Math.sin(b) * .042, 0], '#fff').tri([0, 1.04, z], [Math.cos(c) * .042, 1.04 + Math.sin(c) * .042, 0], [Math.cos(a) * .1, 1.04 + Math.sin(a) * .1, 0], '#fff'); }
  const p = (x, z, s, c) => { k.box(s, s, s, c, x, s / 2, z); au.box(s * 1.04, s * 1.04, s * .2, '#fff', x, s / 2, z).box(s * .2, s * 1.04, s * 1.04, '#fff', x, s / 2, z); }; p(-.22, .24, .15, '#d8343e'); p(.2, .27, .12, '#2f6fc4'); p(.0, .33, .1, '#1f8f8a'); return group(k.mesh(flat2), au.mesh(gold)); }
function umbrella() { const k = new Kit(), au = new Kit(), n = 10; au.tube([0, 0, 0], [0, 1.12, 0], .014, '#fff').ball(.03, '#fff', 0, 1.14, 0, 1); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, P = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r], c = i % 2 ? '#fff6e2' : '#d8343e'; k.tri([0, 1.12, 0], P(b, .3, 1.02), P(a, .3, 1.02), c).quad(P(a, .3, 1.02), P(b, .3, 1.02), P(b, .5, .86), P(a, .5, .86), c); au.tube(P(a, .5, .86), P(b, .5, .86), .007, '#fff', 4); } return group(k.mesh(flat2), au.mesh(gold)); }
function board() { const k = new Kit(), au = new Kit(), O = [], n = 22; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; O.push([Math.sin(a) * .15 * (1 - .25 * Math.max(0, Math.cos(a))), .56 - Math.cos(a) * -.6]); } for (const z of [.018, -.018]) O.forEach((p, i) => { const q = O[(i + 1) % n]; k.tri([0, .56, z * 1.6], [...p, z], [...q, z], z > 0 ? '#2aa8a0' : '#fff6e2'); }); O.forEach((p, i) => au.tube([...p, 0], [...O[(i + 1) % n], 0], .012, '#fff', 4)); au.box(.02, 1.1, .02, '#fff', 0, .56, .024); return group(k.mesh(flat2), au.mesh(gold)); }

export function addBraai({ cfg, put, card, beast }) {
  put(umbrella(), -1.02, -.36, .35, { note: 2, s: 1.08, ry: .2 }); put(board(), 1.34, -.42, .45, { note: 6, ry: -.3 });
  put(tree(), .98, -.5, .5, { note: 5, s: 1.0 });
  put(lifter(), .1, -.55, .7, { note: 7, s: .43 });
  put(santa(), -.62, -.06, .85, { note: 4, s: .47, ry: .62 });
  const g = braai(), b = put(g, -.24, .3, .95, { note: 1, ry: 1.25, s: 1.02 });
  put(chair(cfg.name), .72, .24, 1.05, { note: 9, ry: -.22, s: 1.15 }); put(cooler(), 1.26, .5, 1.12, { note: 8, ry: -.35, s: 1.05 });
  const deer = beast({ body: '#b9804f', belly: '#e9cfa8', head: '#8a5a37', legs: '#6d432b', L: .36, h: .36, ears: .05, horns: 1 }); { const k = new Kit(); k.ball(.034, '#ff3b3b', .415, .405, 0, 1); for (const s of [1, -1]) k.box(.07, .045, .012, '#17171b', .275, .452, .045 * s, [0, .25 * s, 0]); const au = new Kit(); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; au.ball(.017, '#fff', .2 + Math.cos(a) * .05, .4, Math.sin(a) * .07, 0); } deer.add(k.mesh(flat2), au.mesh(gold)); } put(deer, -1.24, .6, 1.15, { note: 3, ry: -.25, s: 1.05 });
  // the Cessna, on a victory lap over the mountain
  const pl = makePlane(), wrap = group(pl.group); pl.group.rotation.set(.05, 2.15, .16, 'YXZ'); const fly = put(wrap, .1, -.86, 1.5, { note: 12, s: .098 }); fly.lift = 1.36;
  const smoke = new Puff(26, ['#fff', '#f1ecf4', '#ddd6e2'], .055, (t, s, o) => { const q = (t * (.16 + s[3] * .08) + s[0]) % 1; o.x = -.24 + (s[1] - .5) * .2 + Math.sin(q * 5 + s[2] * 6) * .06 * q + q * .1; o.y = .62 + q * .62; o.z = .3 + (s[2] - .5) * .22 - q * .12; o.s = Math.sin(q * PI) * (.35 + s[1] * .6) * smoke.k; }); smoke.k = 0; smoke.mesh.material.transparent = true; smoke.mesh.material.opacity = .5; smoke.mesh.material.depthWrite = false; card.add(smoke.mesh);
  return (o, now) => { pl.update(now, .9, .3); smoke.k = clamp((o - 6) / 1.5); smoke.update(now); wrap.rotation.z = Math.sin(now * 1.1) * .04; b.g.children[2].material.color.setScalar(.85 + .15 * Math.sin(now * 6)); };
}
