import * as THREE from 'three';
import { Kit, V, clamp, lerp, ss, rng, ik, between, flat, flat2, glow, canvasTex, Puff, pop } from './kit.js';
import { star3 } from './world.js';

const SKIN = '#f0b592', HAIR = ['#8f4f2a', '#a35c30', '#7a4122', '#b46a38'];
const HL = .44, SL = .44, UA = .31, FA = .30;            // limb lengths

export function makeMe({ outfit = 'lifter', hat = false } = {}) {
  const g = new THREE.Group(), lifter = outfit === 'lifter';
  const skinM = new THREE.MeshLambertMaterial({ color: SKIN, flatShading: true }), skinA = new THREE.Color(SKIN), skinB = new THREE.Color('#ee7f68');
  const body = new THREE.Group(); g.add(body);
  // torso, hip joint at origin
  const RD = '#d9343f', BK = '#25252b', CH = '#34343d', shirt = '#fbfbf7';
  const tk = new Kit();
  const tc = (j, i) => { if (!lifter) return j === 0 ? '#c9b48c' : shirt; const side = i === 2 || i === 3 || i === 8 || i === 9; if (j >= 4) return BK; if (side && j < 3) return RD; return (i + j) % 3 ? BK : CH; };
  tk.loft([{ y: -.1, rx: .165, rz: .13 }, { y: .04, rx: .185, rz: .135 }, { y: .17, rx: .17, rz: .125 }, { y: .33, rx: .225, rz: .15, q: .8 }, { y: .46, rx: .25, rz: .145, q: .8 }, { y: .55, rx: .17, rz: .1 }, { y: .585, rx: .085, rz: .08 }], 12, tc);
  if (lifter) {
    tk.loft([{ y: .055, rx: .2, rz: .15 }, { y: .165, rx: .195, rz: .147 }], 12, '#17171b'); tk.box(.13, .062, .03, '#c9ccd2', .0, .11, .155).box(.05, .04, .035, '#eceef2', .04, .11, .16);
    for (const s of [1, -1]) { tk.tube([.155 * s, .545, .075], [.1 * s, .43, .148], .013, RD).tube([.1 * s, .43, .148], [0, .385, .162], .013, RD).tube([.225 * s, .5, .07], [.2 * s, .36, .125], .013, RD).tube([.17 * s, .56, 0], [.155 * s, .545, .075], .013, RD); }
    tk.box(.07, .022, .012, RD, 0, .335, .152); // chest mark
  } else {
    for (const s of [1, -1]) { tk.box(.085, .018, .12, '#1d2030', .165 * s, .552, 0, [0, 0, -.42 * s]); tk.box(.012, .02, .122, '#e8bd55', .17 * s, .553, 0, [0, 0, -.42 * s]); tk.box(.012, .02, .122, '#e8bd55', .195 * s, .543, 0, [0, 0, -.42 * s]); }
    tk.box(.045, .22, .014, '#1d2a4a', 0, .41, .15, [-.05, 0, 0]).box(.09, .025, .02, '#e8bd55', .11, .44, .142);
  }
  body.add(tk.mesh());
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.068, .078, .13, 8).translate(0, .62, 0), skinM); neck.castShadow = true; body.add(neck);
  // head
  const head = new THREE.Group(); head.position.set(0, .66, .01); body.add(head);
  const hs = 1.22; head.scale.setScalar(hs);
  { const k = new Kit(); k.loft([{ y: 0, rx: .05, rz: .05, z: .035 }, { y: .035, rx: .082, rz: .085, z: .025 }, { y: .09, rx: .1, rz: .1, z: .01 }, { y: .16, rx: .105, rz: .108 }, { y: .22, rx: .098, rz: .1 }, { y: .26, rx: .06, rz: .07 }], 10, '#fff');
    k.add(new THREE.ConeGeometry(.02, .055, 4), '#fff', { p: [0, .105, .118], r: [-.25, Math.PI / 4, 0] }); for (const s of [1, -1]) k.ball(.024, '#fff', .106 * s, .115, 0, 0, [.5, 1.1, .9]);
    const m = new THREE.Mesh(k.geo(), skinM); m.castShadow = true; head.add(m); }
  const eyes = [], lids = [], brows = []; const dark = new THREE.MeshBasicMaterial({ color: '#2b2230' }), white = new THREE.MeshLambertMaterial({ color: '#fff' });
  for (const s of [1, -1]) {
    const e = new THREE.Group(); e.position.set(.042 * s, .128, .102); e.rotation.y = .3 * s; const w = new THREE.Mesh(new THREE.CircleGeometry(.019, 10), white), p = new THREE.Mesh(new THREE.CircleGeometry(.0125, 10), dark); p.position.z = .002; const hi = new THREE.Mesh(new THREE.CircleGeometry(.004, 6), new THREE.MeshBasicMaterial({ color: '#fff' })); hi.position.set(.004, .005, .004); e.add(w, p, hi); head.add(e); eyes.push(e);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.034, .006, .006), dark); l.position.set(.042 * s, .124, .106); l.rotation.y = .3 * s; head.add(l); lids.push(l);
    const b = new THREE.Mesh(new THREE.BoxGeometry(.04, .011, .014), new THREE.MeshLambertMaterial({ color: '#7a4122' })); b.position.set(.042 * s, .162, .104); b.rotation.y = .3 * s; head.add(b); brows.push(b);
  }
  const mouthO = new THREE.Mesh(new THREE.CircleGeometry(.032, 12, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: '#8c2f33' })); mouthO.position.set(0, .068, .1125); mouthO.rotation.x = .08; head.add(mouthO);
  const teeth = new THREE.Mesh(new THREE.PlaneGeometry(.05, .0095), new THREE.MeshBasicMaterial({ color: '#fff' })); teeth.position.set(0, .063, .114); teeth.rotation.x = .08; head.add(teeth);
  const grit = new THREE.Mesh(new THREE.BoxGeometry(.05, .006, .006), dark); grit.position.set(0, .055, .113); head.add(grit);
  // curls: short sides, volume on top
  { const k = new Kit(), r = rng(12); const c = () => HAIR[Math.floor(r() * 4)];
    for (let i = 0; i < 64; i++) { const a = r() * 6.283, e = Math.pow(r(), .7) * 1.35; const y = .2 + Math.sin(e) * .085, R = Math.cos(e) * .098; const z = Math.cos(a) * R; if (z > .075 && y < .222) continue; k.ball(.026 + r() * .014, c(), Math.sin(a) * R, y + (z > 0 ? .014 : 0), z + .002, 0); }
    for (let i = 0; i < 16; i++) k.ball(.026 + r() * .012, c(), lerp(-.075, .075, i / 15), .238 + r() * .03, .076 + r() * .022, 0);
    for (let i = 0; i < 22; i++) { const a = lerp(1.5, 4.78, i / 21); k.ball(.024, c(), Math.sin(a) * .1, .165 + r() * .045, Math.cos(a) * .1, 0); }
    if (!hat) head.add(k.mesh()); else { const m = k.mesh(); m.scale.y = .93; m.position.y = .006; head.add(m); } }
  if (hat) { const k = new Kit(); k.loft([{ y: .235, rx: .125, rz: .125 }, { y: .285, rx: .122, rz: .122 }], 10, '#fff'); k.loft([{ y: .28, rx: .108, rz: .108 }, { y: .37, rx: .08, rz: .08, x: .0, z: -.02 }, { y: .43, rx: .045, rz: .045, x: .03, z: -.07 }, { y: .43, rx: .02, rz: .02, x: .06, z: -.14 }], 8, '#dd2f36'); k.ball(.036, '#fff', .07, .42, -.165, 1); head.add(k.mesh()); }
  if (!lifter) { const k = new Kit(); for (const s of [1, -1]) { k.cyl(.043, .043, .04, 8, '#2f7a4a', .118 * s, .115, 0, [0, 0, Math.PI / 2]); k.cyl(.034, .034, .05, 8, '#222', .12 * s, .115, 0, [0, 0, Math.PI / 2]); } k.tube([.12, .09, .02], [.075, .045, .13], .006, '#222'); k.ball(.014, '#222', .05, .045, .135); head.add(k.mesh()); }
  // limbs as segments between joints
  const seg = (rings, col, len, mat = flat) => { const k = new Kit(); k.loft(rings.map(q => ({ y: q[0] * len, rx: q[1], rz: q[1] })), 8, col); const m = k.mesh(mat); g.add(m); m.userData.len = len; return m; };
  const chalk = (a, b) => (j, i) => (i * 7 + j * 3) % 5 === 0 ? b : a;
  const L = {};
  for (const s of ['R', 'L']) {
    const pants = '#c9b48c';
    L['th' + s] = lifter ? seg([[-.06, .085], [.1, .115], [.55, .108], [.56, .1], [.8, .085], [1, .068]], (j, i) => j < 2 ? (i % 4 === 0 && j === 1 ? '#5a5a64' : BK) : j === 2 ? RD : (i % 5 === 1 ? '#f7dccd' : SKIN), HL) : seg([[-.05, .095], [.4, .1], [1, .075]], pants, HL);
    L['sh' + s] = lifter ? seg([[0, .068], [.12, .066], [.13, .076], [.35, .083], [.8, .055], [1, .05]], (j, i) => j < 1 ? SKIN : (i % 4 === 1 ? '#c3c5cd' : '#a7a9b3'), SL) : seg([[0, .075], [1, .062]], pants, SL);
    L['ua' + s] = seg([[-.08, .05], [.08, .078], [.5, .078], [.62, .08], [.63, .06], [1, .05]], (j, i) => j < 3 ? (lifter ? (i === 2 && j === 2 ? '#3f59c9' : BK) : shirt) : SKIN, UA);
    L['fa' + s] = seg([[0, .05], [.25, .056], [.78, .038], [.8, .044], [.9, .044], [.92, .034], [1, .034]], (j) => lifter && s === 'R' && j >= 2 && j <= 4 ? '#39d06b' : !lifter && s === 'L' && j >= 2 && j <= 4 ? '#30343c' : SKIN, FA);
    const h = new Kit(); h.ball(.05, SKIN, 0, .03, 0, 0, [.95, 1.1, .75]); if (!lifter) { for (let i = 0; i < 4; i++) h.box(.017, .07, .02, SKIN, -.033 + i * .022, .095, 0, [0, 0, (1.5 - i) * .12]); h.box(.018, .05, .02, SKIN, .055, .045, 0, [0, 0, -.8]); } else h.box(.075, .055, .06, SKIN, 0, .045, .01);
    L['hd' + s] = h.mesh(); g.add(L['hd' + s]);
    const f = new Kit(); if (lifter) { f.box(.1, .035, .27, '#f1f1ee', 0, .018, .05); f.loft([{ y: .03, rx: .055, rz: .135, z: .045 }, { y: .075, rx: .05, rz: .11, z: .03 }, { y: .12, rx: .045, rz: .06, z: -.02 }], 8, (j, i) => i % 3 ? '#80838c' : '#9ea1aa'); f.box(.05, .012, .06, '#e9ff62', 0, .1, -.075); } else f.box(.095, .08, .26, '#3b2c26', 0, .04, .05);
    L['ft' + s] = f.mesh(); g.add(L['ft' + s]);
  }
  const rig = {};
  // p: {hip, lean, twist, roll, hands:{R,L}, feet:{R,L}, pole..., look, tilt, red, smile, effort, blink}
  rig.pose = p => {
    body.position.copy(p.hip); body.rotation.set(p.lean || 0, p.twist || 0, p.roll || 0, 'YXZ'); g.updateMatrixWorld;
    body.updateMatrix(); head.rotation.set((p.nod || 0) - (p.lean || 0) * (p.level ?? .75), p.look || 0, p.tilt || 0);
    for (const [s, k] of [['R', -1], ['L', 1]]) {
      const sh = V(.245 * k, .475, 0).applyMatrix4(body.matrix), hp = V(.095 * k, -.02, 0).applyMatrix4(body.matrix);
      const ft = p.feet[s], an = ft.clone().add(V(0, .1, 0)); const kn = ik(hp, an, HL, SL, p.knee || V(.35 * k, 0, 1));
      between(L['th' + s], hp, kn.mid, HL); between(L['sh' + s], kn.mid, kn.end, SL); L['ft' + s].position.copy(ft); L['ft' + s].rotation.set(p.footPitch || 0, .3 * k * (p.toe ?? 1), 0);
      const hn = p.hands[s], el = ik(sh, hn, UA, FA, (p.elbow && p.elbow[s]) || V(.6 * k, -.4, -.8)); between(L['ua' + s], sh, el.mid, UA); between(L['fa' + s], el.mid, el.end, FA);
      const h = L['hd' + s]; h.position.copy(el.end); h.quaternion.copy(L['fa' + s].quaternion); if (p.handRot && p.handRot[s]) h.quaternion.multiply(p.handRot[s]);
    }
    skinM.color.copy(skinA).lerp(skinB, p.red || 0);
    const op = p.blink ? 0 : 1 - (p.effort || 0); for (let i = 0; i < 2; i++) { eyes[i].visible = op > .15; eyes[i].scale.y = Math.max(.2, op); lids[i].visible = op <= .15; brows[i].position.y = .162 - .012 * (p.effort || 0) + .002 * (p.smile || 0); brows[i].rotation.z = (i ? -1 : 1) * (.45 * (p.effort || 0) - .1); }
    const sm = p.smile || 0; mouthO.visible = teeth.visible = sm > .25; mouthO.scale.set(.6 + .65 * sm, sm * .72, 1); teeth.scale.x = 1.15; grit.visible = sm <= .25;
  };
  rig.group = g; rig.head = head; return rig;
}

// ------------------------------------------------------------------ GYM
export function makeGym() {
  const g = new THREE.Group(), k = new Kit(), gl = new Kit();
  // shell
  k.box(12, .3, 10, '#4a4650', 0, -.16, -.5).box(4.6, .06, 3.4, '#6d6670', 0, .0, 0).box(2.0, .07, 3.4, '#b98a5c', 0, .003, 0);
  k.box(12, 5, .25, '#3a3644', 0, 2.5, -5.4).box(.25, 5, 10, '#443f50', -6, 2.5, -.5).box(.25, 5, 10, '#443f50', 6, 2.5, -.5);
  for (let i = 0; i < 9; i++) k.box(.42, 4.9, .16, i % 2 ? '#2c2935' : '#332f3e', -5.6 + i * .43, 2.5, -5.2); // dark drapes
  k.box(12.5, .18, .5, '#fff5e2', 0, 5.05, -5.4).box(.5, .18, 10.4, '#fff5e2', -6, 5.05, -.5).box(.5, .18, 10.4, '#fff5e2', 6, 5.05, -.5);
  // plate storage
  const PL = { red: '#e03038', blue: '#2f63d6', yellow: '#f6c22f', green: '#2faa58', white: '#f2f2ee' };
  const plate = (K, c, r, x, y, z, th = .05, ry = 0) => { const q = new Kit(); q.add(new THREE.CylinderGeometry(r, r, th, 20), c, { r: [0, 0, Math.PI / 2] }); q.add(new THREE.CylinderGeometry(r * .8, r * .8, th + .012, 20), new THREE.Color(c).multiplyScalar(.86), { r: [0, 0, Math.PI / 2] }); q.add(new THREE.CylinderGeometry(r * .24, r * .24, th + .024, 12), '#c9ccd2', { r: [0, 0, Math.PI / 2] }); K.kit(q, { p: [x, y, z], r: [0, ry, 0] }); };
  k.box(2.1, .06, .7, '#9da0a8', -3.6, .72, -2.6); for (const x of [-4.5, -2.7]) for (const z of [-2.9, -2.3]) k.box(.06, .72, .06, '#9da0a8', x, .36, z);
  ['white', 'green', 'yellow', 'red', 'red', 'blue'].forEach((c, i) => plate(k, PL[c], [.18, .24, .3, .34, .34, .34][i], -4.4 + i * .32, .75 + [.18, .24, .3, .34, .34, .34][i], -2.6, .07, .7));
  // white plastic chair
  { const q = new Kit(), w = '#f4f3ee'; q.box(.5, .05, .48, w, 0, .45, 0); for (const [x, z] of [[.2, .2], [-.2, .2], [.2, -.2], [-.2, -.2]]) q.box(.05, .45, .05, w, x * 1.1, .22, z * 1.1); for (const x of [-.2, 0, .2]) q.box(.1, .45, .04, w, x, .7, -.24, [-.15, 0, 0]); q.box(.5, .1, .05, w, 0, .93, -.27, [-.15, 0, 0]); k.kit(q, { p: [-2.5, 0, -1.5], r: [0, .6, 0] }); }
  // banner with green shield
  k.box(3.8, 3.4, .06, '#f6f5f1', 3.3, 2.15, -5.1); for (let i = 0; i < 12; i++) k.box(.34, .4, .03, '#e6e7e4', 1.8 + (i % 4), 1.0 + Math.floor(i / 4) * 1.15, -5.05);
  { const sh = new THREE.Shape([[-.62, .7], [.62, .7], [.6, 0], [.35, -.5], [0, -.8], [-.35, -.5], [-.6, 0]].map(p => new THREE.Vector2(...p))); k.add(new THREE.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false }), '#1f9d4d', { p: [3.3, 2.3, -5.02] }); const wh = '#fff'; k.box(.9, .06, .04, wh, 3.3, 2.45, -4.94).box(.09, .42, .04, wh, 2.92, 2.45, -4.94).box(.09, .42, .04, wh, 3.68, 2.45, -4.94).box(.12, .5, .04, wh, 3.3, 2.2, -4.94).ball(.1, wh, 3.3, 2.62, -4.92, 1); k.box(1.7, .22, .05, '#27b45b', 3.3, 1.35, -4.98).box(1.5, .2, .05, '#27b45b', 3.3, 3.12, -4.98); }
  // Christmas tree built with plate stand
  { k.cyl(.07, .07, .5, 6, '#7a5236', -4.5, .25, -4); [[.75, .9, .8], [.6, .8, 1.25], [.42, .75, 1.7]].forEach(([r, h, y], i) => k.cyl(0, r, h, 8, i % 2 ? '#2f7d4f' : '#276d47', -4.5, y, -4, [0, i * .4, 0])); gl.add(star3(.2, .09, .06), '#ffe27a', { p: [-4.5, 2.18, -4] }); }
  // rack at right
  for (const x of [3.9, 5]) k.box(.09, 2.3, .09, '#c23a3a', x, 1.15, -3); k.box(1.2, .09, .09, '#c23a3a', 4.45, 2.3, -3).box(2, .04, .04, '#c9ccd2', 4.45, 1.45, -2.9); for (const s of [3.6, 3.68, 5.22, 5.3]) plate(k, PL.blue, .22, s, 1.45, -2.9);
  // light box
  k.box(1.5, .56, .16, '#1b1a22', 0, 3.75, -5.1);
  const judge = [-.45, 0, .45].map(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .06, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#33313c' })); m.position.set(x, 3.75, -5); g.add(m); return m; });
  const shell = k.mesh(); shell.castShadow = false; g.add(shell, gl.mesh(glow));
  // garland bulbs
  const cols = ['#ff5a4d', '#ffd24d', '#5be07a', '#58b8ff', '#ff8ad0'].map(c => new THREE.Color(c)); const pts = [];
  for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) { const u = i / 9; pts.push([-6 + s * 3 + u * 3, 4.75 - Math.sin(u * Math.PI) * .45, -4.95]); }
  for (let i = 0; i < 24; i++) { const f = i / 24, a = i * 1.3; pts.push([-4.5 + Math.cos(a) * lerp(.7, .12, f), lerp(.45, 1.95, f), -4 + Math.sin(a) * lerp(.7, .12, f)]); }
  const bm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055, 0), new THREE.MeshBasicMaterial(), pts.length), M = new THREE.Matrix4(); pts.forEach((p, i) => { M.makeTranslation(...p); bm.setMatrixAt(i, M); bm.setColorAt(i, cols[i % 5]); }); g.add(bm);
  // barbell (flexes with load)
  const bar = new THREE.Group(); g.add(bar);
  const bk = new Kit(); const N = 14; for (let i = 0; i < N; i++) bk.tube([-.66 + i / N * 1.32, 0, 0], [-.66 + (i + 1) / N * 1.32, 0, 0], .016, '#d4d7dd', 6); const barM = bk.mesh(); const rest = barM.geometry.attributes.position.array.slice(); bar.add(barM);
  const ends = [1, -1].map(s => { const e = new THREE.Group(), q = new Kit(); q.cyl(.028, .028, .5, 8, '#bfc3cb', .27, 0, 0, [0, 0, Math.PI / 2]); q.cyl(.045, .045, .03, 10, '#8f939c', .015, 0, 0, [0, 0, Math.PI / 2]); [PL.red, PL.red, PL.red, PL.red, PL.blue].forEach((c, i) => plate(q, c, .225, .06 + i * .058, 0, 0, .05)); q.cyl(.05, .05, .05, 8, '#e8bd55', .36, 0, 0, [0, 0, Math.PI / 2]); e.add(q.mesh()); e.position.x = .655 * s; if (s < 0) e.rotation.y = Math.PI; bar.add(e); return e; });
  const setBar = (y, flex, z = 0) => { bar.position.set(0, y, z); const a = barM.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = rest[i * 3]; a.array[i * 3 + 1] = rest[i * 3 + 1] - flex * Math.pow(Math.abs(x) / .66, 2); } a.needsUpdate = true; ends.forEach((e, i) => { e.position.y = -flex * 1.25; e.rotation.z = -flex * 2.2; }); };
  const me = makeMe(); g.add(me.group);
  const dust = new Puff(34, ['#fff', '#eee6df', '#d9d2cc'], .09, (t, s, o) => { for (const T of [5.72]) { const q = (t - T) / (1 + s[3]); if (q > 0 && q < 1) { const side = s[0] > .5 ? 1 : -1, a = s[1] * 6.28; o.x = side * .85 + Math.cos(a) * q * .9; o.z = Math.sin(a) * q * .8; o.y = .05 + s[2] * q * .55; o.s = Math.sin(Math.sqrt(q) * Math.PI) * (.5 + s[2]); } } }); g.add(dust.mesh);
  const conf = new Puff(70, ['#ff5a4d', '#ffd24d', '#5be07a', '#58b8ff', '#fff'], .035, (t, s, o) => { const q = (t - 4.45 - s[3] * .25) / 3.2; if (q > 0 && q < 1) { const side = s[0] > .5 ? 1 : -1; const T = q * 3.2; o.x = side * (2.2 - s[1] * 2.8 * Math.min(1, T * 1.1)); o.y = Math.max(.03, .4 + (4.5 + s[2] * 2.5) * T * .75 - 2.6 * T * T * .75); o.z = -1.2 + (s[2] - .5) * 2.4 * Math.min(T, 1.5); o.s = 1.2 * Math.min(1, (1 - q) * 5); } }); g.add(conf.mesh);

  const up = t => { // 0 = floor, 1 = lockout
    let u = ss(1.5, 3.7, t); u = u < .5 ? u * .92 : lerp(.46, 1, (u - .5) * 2); return u * (1 - ss(4.95, 5.7, t)); };
  const update = t => {
    const u = up(t), cel = ss(6.1, 6.7, t), breathe = Math.sin(t * 2.4) * .006 * (1 - ss(1, 1.5, t)), strain = ss(1.1, 1.7, t) * (1 - ss(4.1, 4.5, t)); const sh = strain * (u > .02 && u < .985 ? 1 : .3), j = Math.sin(t * 47) * .004 * sh, j2 = Math.sin(t * 39 + 1) * .004 * sh;
    const lift = ss(1.3, 1.6, t), flex = (.03 * lift * (1 - ss(5.55, 5.7, t))) + (t > 5.7 ? .012 * Math.exp(-(t - 5.7) * 7) * Math.cos((t - 5.7) * 40) : 0);
    const by = .235 + flex + u * .55 + j + (t > 5.7 ? Math.abs(Math.sin((t - 5.7) * 16)) * .035 * Math.exp(-(t - 5.7) * 7) : 0); setBar(by, flex, .115 - .02 * u);
    // body from setup -> lockout -> celebrate
    const a = Math.max(u, ss(5.6, 6.3, t)); const lean = lerp(.98, -.07, ss(.05, 1, a)), hip = V(j2, lerp(.565 + breathe, .955, Math.pow(a, .85)), lerp(-.33, -.015, ss(0, 1, a)));
    hip.y += Math.abs(Math.sin(Math.max(0, t - 6.5) * 6.2)) * .07 * cel * (1 - ss(12, 13, t));
    const hopY = Math.max(0, hip.y - .95) * .9;
    const feet = { R: V(-.17, .03 + hopY, .02), L: V(.17, .03 + hopY, .02) };
    const bh = s => V(.3 * s, by + .02, .115 - .02 * u); const relax = ss(5.6, 6.2, t), pump = Math.sin(Math.max(0, t - 6.5) * 12.4) * .05 * cel;
    const hands = {}; for (const [s, k] of [['R', -1], ['L', 1]]) { const c = V(.5 * k, 2.02 + pump, .04); const mid = V(.52 * k, 1.1, .35); hands[s] = relax > 0 ? bh(k).lerp(mid, relax).lerp(c, cel) : bh(k); }
    me.pose({ hip, lean, roll: j * .6, feet, hands, knee: null, elbow: { R: V(-1, -.2 * (1 - cel), -.2), L: V(1, -.2 * (1 - cel), -.2) }, red: strain * .6 + .1, effort: strain * 1.0, smile: ss(4.2, 4.6, t), nod: strain * .12 - .1 * cel, level: .85, tilt: j * 3, blink: t > 7.2 && t < 7.32 });
    judge.forEach((m, i) => m.material.color.set(t > 4.15 + i * .13 ? '#ffffff' : '#33313c')); dust.update(t); conf.update(t);
  };
  return { group: g, update, me };
}

// ------------------------------------------------------------------ CESSNA 172 (nose towards -z)
export function makePlane() {
  const g = new THREE.Group(), k = new Kit(), W = '#fdfcf8', N = '#23407a', R = '#dc3a3a', GR = '#dfe1e4';
  const fus = (rings, col) => { const S = 10; const P = rings.map(r => Array.from({ length: S }, (_, i) => { const a = (i + .5) / S * 6.28318, sx = Math.sin(a), cy = Math.cos(a), q = .62; return [Math.sign(sx) * Math.pow(Math.abs(sx), q) * r[1], (r[2] + r[3]) / 2 + Math.sign(cy) * Math.pow(Math.abs(cy), q) * (r[3] - r[2]) / 2, r[0]]; })); for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < S; i++) { const n = (i + 1) % S; k.quad(P[j][i], P[j + 1][i], P[j + 1][n], P[j][n], col(j, i)); } for (const [Q, r, f] of [[P[0], rings[0], 0], [P[P.length - 1], rings[rings.length - 1], 1]]) for (let i = 0; i < S; i++) { const n = (i + 1) % S, c = [0, (r[2] + r[3]) / 2, r[0]]; f ? k.tri(Q[i], c, Q[n], W) : k.tri(Q[i], Q[n], c, W); } };
  const stripe = (j, i) => (i === 2 || i === 7) ? N : (i === 3 || i === 6) ? R : (i === 4 || i === 5) ? GR : W;
  fus([[-2.95, .36, -.34, .2], [-2.75, .47, -.46, .28], [-1.55, .57, -.58, .36], [-1.3, .6, -.6, .4]], stripe);
  fus([[1.25, .6, -.6, .4], [2.7, .44, -.36, .42], [5.1, .1, .1, .42]], stripe);
  k.box(1.19, .96, .06, GR, 0, -.1, -1.31);
  // cabin tub (open top so the pilot shows)
  for (const s of [1, -1]) { const a = [.6 * s, -.45, -1.3], b = [.6 * s, .22, -1.3], c = [.6 * s, .22, 1.25], d = [.6 * s, -.45, 1.25]; const st = (y0, y1, col) => k.quad([.605 * s, y0, -1.3], [.605 * s, y1, -1.3], [.605 * s, y1, 1.25], [.605 * s, y0, 1.25], col); st(-.02, .27, W); st(-.2, -.02, N); st(-.32, -.2, R); st(-.6, -.32, GR);
    k.box(.035, .85, .07, W, .585 * s, .66, .33).box(.035, .85, .05, W, .585 * s, .66, 1.22); k.tube([.55 * s, .36, -1.32], [.55 * s, 1.08, -.72], .03, W); k.box(.02, .4, .02, GR, .62 * s, -.02, .34).box(.03, .03, .12, '#888', .63 * s, .1, .22); }
  k.box(1.2, .06, 2.6, '#6d6a70', 0, -.56, 0).box(1.1, .3, .12, '#33333a', 0, .32, -1.22, [-.3, 0, 0]).box(.48, .62, .12, '#7b6656', -.29, .02, .52).box(.48, .62, .12, '#7b6656', .29, .02, .52).box(.48, .12, .5, '#7b6656', -.29, -.32, .25).box(.48, .12, .5, '#7b6656', .29, -.32, .25);
  k.quad([-.6, .39, 1.25], [.6, .39, 1.25], [.3, .4, 2.9], [-.3, .4, 2.9], W).box(1.16, .06, .3, W, 0, 1.08, 1.05); k.tri([-.58, 1.08, 1.2], [.58, 1.08, 1.2], [.0, .5, 2.9], W); k.tri([.58, 1.08, 1.2], [-.58, 1.08, 1.2], [0, .5, 2.9], W);
  // wing with airfoil + dihedral
  for (const s of [1, -1]) { const sec = (x, c, y) => [[x, y + .02, -.45 - .35 * c], [x, y + .15, -.45 - .1 * c], [x, y + .13, -.45 + .3 * c], [x, y + .04, -.45 + .65 * c * 1.05], [x, y - .02, -.45 + .3 * c]]; const A = sec(0, 1.62, 1.07), B = sec(2.7 * s, 1.62, 1.13), C = sec(5.4 * s, 1.15, 1.2), D = sec(5.62 * s, .8, 1.24); [[A, B], [B, C], [C, D]].forEach(([p, q], z) => { for (let i = 0; i < 5; i++) { const n = (i + 1) % 5, c = z === 2 ? R : z === 1 && i === 2 ? GR : W; s > 0 ? k.quad(p[i], p[n], q[n], q[i], c) : k.quad(p[i], q[i], q[n], p[n], c); } }); for (let i = 1; i < 4; i++) s > 0 ? k.tri(D[0], D[i], D[i + 1], R) : k.tri(D[0], D[i + 1], D[i], R);
    k.tube([.58 * s, -.46, -.3], [2.65 * s, 1.1, -.35], .045, W, 6); k.tube([.4 * s, -.5, .55], [1.25 * s, -1.05, .5], .04, GR); k.ball(.2, '#26262b', 1.28 * s, -1.12, .5, 1, [.45, 1, 1]); k.add(new THREE.IcosahedronGeometry(.24, 1), W, { p: [1.28 * s, -1.03, .53], s: [.55, .55, 1.5] });
    const hq = [[0, .3, 4.1], [1.75 * s, .32, 4.45], [1.75 * s, .32, 5.0], [0, .3, 5.25]]; const h2 = hq.map(p => [p[0], p[1] - .07, p[2]]); if (s > 0) { k.quad(hq[0], hq[3], hq[2], hq[1], W).quad(h2[0], h2[1], h2[2], h2[3], GR).quad(hq[1], hq[2], h2[2], h2[1], R).quad(hq[0], hq[1], h2[1], h2[0], W); } else { k.quad(hq[0], hq[1], hq[2], hq[3], W).quad(h2[0], h2[3], h2[2], h2[1], GR).quad(hq[1], h2[1], h2[2], hq[2], R).quad(hq[0], h2[0], h2[1], hq[1], W); } }
  { const f = [[0, .4, 3.3], [0, .55, 4.0], [0, 1.75, 4.85], [0, 1.78, 5.3], [0, .3, 5.2]], o = (p, x) => [x, p[1], p[2]]; for (const s of [1, -1]) for (const [a, b, c, col] of [[0, 1, 4, W], [1, 2, 4, N], [2, 3, 4, R]]) { const q = [f[a], f[b], f[c]].map(p => o(p, .045 * s)); s > 0 ? k.tri(q[0], q[1], q[2], col) : k.tri(q[0], q[2], q[1], col); } for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4]]) k.quad(o(f[a], -.045), o(f[b], -.045), o(f[b], .045), o(f[a], .045), W); }
  k.tube([0, -.4, -2.2], [0, -1.05, -2.35], .04, GR); k.ball(.17, '#26262b', 0, -1.15, -2.38, 1, [.45, 1, 1]); k.add(new THREE.IcosahedronGeometry(.22, 1), W, { p: [0, -1.06, -2.33], s: [.5, .55, 1.5] });
  k.loft([{ y: 0, rx: .19, rz: .19 }, { y: .18, rx: .15, rz: .15 }, { y: .34, rx: .03, rz: .03 }], 8, R, { p: [0, -.07, -2.95], r: [-Math.PI / 2, 0, 0] });
  // wreath on the cowling
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; k.ball(.085, i % 2 ? '#2f7d4f' : '#3c935c', Math.cos(a) * .3, -.07 + Math.sin(a) * .28, -2.97, 0); if (i % 3 === 0) k.ball(.04, '#ff5a4d', Math.cos(a) * .3, -.07 + Math.sin(a) * .28, -3.06, 0); } k.box(.22, .13, .06, R, -.1, -.4, -3.04, [0, 0, .4]).box(.22, .13, .06, R, .1, -.4, -3.04, [0, 0, -.4]);
  k.ball(.055, '#ff4040', -5.62, 1.27, -.5).ball(.055, '#4cff70', 5.62, 1.27, -.5);
  const m = k.mesh(flat2); g.add(m);
  // glass
  const gk = new Kit(); gk.quad([-.55, .38, -1.32], [.55, .38, -1.32], [.55, 1.07, -.72], [-.55, 1.07, -.72], '#fff'); gk.quad([.595, .28, -1.2], [.595, .28, 1.2], [.595, 1.05, 1.2], [.595, 1.05, -.7], '#fff'); const gm = new THREE.Mesh(gk.geo(), new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); g.add(gm);
  // registration
  const reg = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#23407a'; c.font = '700 104px "Playpen Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ZS-XMS', w / 2, h / 2 + 6); });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.25, .31), new THREE.MeshLambertMaterial({ map: reg, transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })); p.position.set(.525 * s, .285, 2.0); p.rotation.y = Math.PI / 2 * s - .11 * s * -1; g.add(p); }
  // prop
  const prop = new THREE.Group(); prop.position.set(0, -.07, -3.12); { const q = new Kit(); q.box(.13, 1.75, .03, '#2b2b30', 0, 0, 0, [0, .3, 0]); prop.add(q.mesh()); } const disc = new THREE.Mesh(new THREE.CircleGeometry(.92, 24), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); disc.position.set(0, -.07, -3.12); g.add(prop, disc);
  // garland on the wing's leading edge
  const cols = ['#ff5a4d', '#ffd24d', '#5be07a', '#58b8ff', '#ff8ad0'].map(c => new THREE.Color(c)); const bn = 34, bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055, 0), new THREE.MeshBasicMaterial(), bn), M = new THREE.Matrix4(); for (let i = 0; i < bn; i++) { const x = lerp(-5.3, 5.3, i / (bn - 1)); const c = Math.abs(x) < 2.7 ? 1.62 : lerp(1.62, 1.15, (Math.abs(x) - 2.7) / 2.7); M.makeTranslation(x, 1.03 + Math.abs(x) * .024 - .06 * Math.abs(Math.sin(i * 1.1)), -.5 - .35 * c); bulbs.setMatrixAt(i, M); bulbs.setColorAt(i, cols[i % 5]); } g.add(bulbs);
  const me = makeMe({ outfit: 'pilot', hat: true }); me.group.rotation.y = Math.PI; me.group.position.set(-.3, -.26, .3); me.group.scale.setScalar(.98); g.add(me.group);
  const col = new THREE.Color();
  return { group: g, me, update(t, wave, look = 0) {
    prop.rotation.z = t * 31; for (let i = 0; i < bn; i++) { col.copy(cols[i % 5]).multiplyScalar(.6 + .5 * (Math.sin(t * 6 + i * 2.2) > -.1)); bulbs.setColorAt(i, col); } bulbs.instanceColor.needsUpdate = true;
    // local figure space: +z forward, +x = pilot's left (camera side)
    const w = Math.sin(t * 9) * wave; const rest = V(.17, .24, .5), out = V(.6 + w * .13, .83 - Math.abs(w) * .03, .22);
    me.pose({ hip: V(0, .1, 0), lean: -.05, twist: wave * .22, roll: -.05 * wave, feet: { R: V(-.12, -.2, .62), L: V(.12, -.2, .62) }, toe: 0, footPitch: -.3, knee: V(0, 1, .3), hands: { R: V(-.17, .24, .5), L: rest.lerp(out, wave) }, elbow: { L: V(.5, -1, -.1), R: V(-.6, -.8, 0) }, handRot: { L: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, wave * 2.2, -w * .3)) }, look: look, tilt: -.1 * wave + w * .03, nod: -.03, level: 0, smile: .35 + .65 * Math.max(wave, look), blink: (t % 3.1) < .1, red: .08 });
  } };
}

// ------------------------------------------------------------------ SANTA (heads towards -z)
function reindeer(red) {
  const g = new THREE.Group(), k = new Kit(), B = '#a9744a', D = '#8a5b38', L = '#e9d2b0';
  k.loft([{ y: -.62, rx: .16, rz: .17 }, { y: -.35, rx: .24, rz: .26 }, { y: .2, rx: .2, rz: .22 }, { y: .55, rx: .22, rz: .27 }, { y: .72, rx: .12, rz: .16 }], 8, (j, i) => i === 3 || i === 4 ? L : (i + j) % 2 ? B : '#b37e53', { r: [-Math.PI / 2, 0, 0], p: [0, 1.05, 0] });
  k.tube([0, 1.15, -.55], [0, 1.72, -.88], .12, B, 7); k.loft([{ y: 0, rx: .12, rz: .13 }, { y: .2, rx: .13, rz: .13 }, { y: .42, rx: .07, rz: .075 }], 7, B, { p: [0, 1.76, -.8], r: [-Math.PI / 2 - .25, 0, 0] }); k.ball(red ? .1 : .065, red ? '#ff3b30' : '#2b2024', 0, 1.67, -1.26, 1);
  for (const s of [1, -1]) { k.tube([.07 * s, 1.88, -.82], [.26 * s, 2.35, -.7], .022, L, 4).tube([.26 * s, 2.35, -.7], [.2 * s, 2.62, -.86], .018, L, 4).tube([.18 * s, 2.15, -.75], [.36 * s, 2.28, -.95], .018, L, 4).tube([.24 * s, 2.32, -.7], [.45 * s, 2.5, -.6], .018, L, 4); k.ball(.07, D, .17 * s, 1.88, -.78, 0, [1.3, .6, .5]); k.ball(.022, '#1d1518', .115 * s, 1.83, -.98); }
  k.cyl(.17, .15, .1, 8, '#dd2f36', 0, 1.35, -.66, [-.55, 0, 0]); for (let i = 0; i < 4; i++) k.ball(.035, '#ffd24d', Math.cos(i * 1.57 + .8) * .18, 1.33 + Math.sin(i * 1.57 + .8) * .1, -.68); k.ball(.08, L, 0, 1.2, .68);
  g.add(k.mesh()); const legs = [];
  for (const z of [-.5, .5]) for (const s of [1, -1]) { const u = new THREE.Group(); u.position.set(.13 * s, .95, z); const a = new Kit(); a.loft([{ y: -.45, rx: .05, rz: .05 }, { y: .05, rx: .09, rz: .1 }], 6, B); u.add(a.mesh()); const lo = new THREE.Group(); lo.position.y = -.43; const b = new Kit(); b.loft([{ y: -.45, rx: .035, rz: .035 }, { y: 0, rx: .05, rz: .05 }], 6, D); b.box(.09, .08, .1, '#2b2024', 0, -.47, -.01); lo.add(b.mesh()); u.add(lo); g.add(u); legs.push([u, lo, z < 0 ? 0 : 2.2, s]); }
  g.userData.gallop = t => { for (const [u, lo, ph, s] of legs) { const a = t * 9 + ph + s * .35; u.rotation.x = Math.sin(a) * .75; lo.rotation.x = -.5 + Math.cos(a) * .55; } }; return g;
}
export function makeSanta() {
  const g = new THREE.Group(), k = new Kit(), R = '#d42f3a', GO = '#f1c04f';
  const side = [[-1.45, .55], [-1.55, 1.25], [-1.05, .95], [0, .88], [.9, 1.0], [1.35, 1.75], [1.75, 1.85], [1.55, .9], [1.1, .4], [-.9, .4]];
  const sh = new THREE.Shape(side.map(p => new THREE.Vector2(...p))); for (const x of [-.72, .64]) k.add(new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: false }), R, { p: [x, 0, 0], r: [0, -Math.PI / 2, 0], s: [1, 1, 1] });
  k.box(1.36, .08, 2.4, '#8e1f2a', 0, .44, .1).box(1.36, .1, .1, GO, 0, 1.2, -1.5).box(1.36, 1.3, .1, '#b32733', 0, 1.1, 1.45, [.28, 0, 0]).box(1.36, .8, .1, '#b32733', 0, .8, -1.42);
  for (const s of [1, -1]) { for (let i = 0; i < side.length - 4; i++) k.tube([.72 * s, side[i][1], side[i][0]], [.72 * s, side[i + 1][1], side[i + 1][0]], .045, GO, 5); k.tube([.62 * s, 0, 1.7], [.62 * s, 0, -1.6], .05, GO, 5).tube([.62 * s, 0, -1.6], [.62 * s, .3, -2.05], .05, GO, 5).tube([.62 * s, .3, -2.05], [.62 * s, .65, -1.95], .05, GO, 5).tube([.62 * s, 0, -.9], [.62 * s, .42, -.7], .035, GO).tube([.62 * s, 0, .9], [.62 * s, .42, .8], .035, GO); }
  // sack + presents
  k.loft([{ y: 0, rx: .5, rz: .42 }, { y: .5, rx: .62, rz: .5 }, { y: 1, rx: .42, rz: .36 }, { y: 1.2, rx: .16, rz: .15 }, { y: 1.42, rx: .26, rz: .24 }], 9, (j, i) => (i + j) % 2 ? '#a9713f' : '#9b6537', { p: [0, .6, .95] });
  const gift = (x, y, z, s, a, b, r) => { const q = new Kit(); q.box(s, s, s, a).box(s * 1.03, s * 1.03, s * .2, b).box(s * .2, s * 1.03, s * 1.03, b); k.kit(q, { p: [x, y, z], r: [0, r, .1] }); }; gift(-.45, 1.75, .85, .4, '#2f9e63', '#fff', .4); gift(.4, 1.85, 1.0, .36, '#3a7be0', '#ffd24d', .8); gift(.02, 2.12, .8, .3, '#ffd24d', '#dd2f36', .2);
  // Santa, seated
  k.loft([{ y: .55, rx: .4, rz: .36 }, { y: .9, rx: .44, rz: .42, z: -.03 }, { y: 1.3, rx: .36, rz: .32 }, { y: 1.52, rx: .16, rz: .16 }], 10, (j, i) => j === 1 && (i === 4 || i === 5) ? '#fff' : R, { p: [0, .1, -.1] }); k.loft([{ y: .92, rx: .455, rz: .43, z: -.03 }, { y: 1.02, rx: .45, rz: .425, z: -.03 }], 10, '#241c22', { p: [0, .1, -.1] }); k.box(.17, .15, .06, GO, 0, 1.07, -.55);
  const hd = new THREE.Group(); hd.position.set(0, 1.62, -.12); { const h = new Kit(); h.ball(.23, '#f3bf9f', 0, .13, 0, 1); h.loft([{ y: -.28, rx: .07, rz: .06, z: -.16 }, { y: -.08, rx: .22, rz: .15, z: -.12 }, { y: .1, rx: .23, rz: .16, z: -.07 }], 9, '#fff'); h.ball(.05, '#ee9079', 0, .14, -.25, 1).ball(.06, '#fff', .07, .07, -.24, 0, [1.4, .6, .6]).ball(.06, '#fff', -.07, .07, -.24, 0, [1.4, .6, .6]); for (const s of [1, -1]) h.ball(.024, '#241c22', .08 * s, .2, -.205).box(.09, .025, .03, '#fff', .085 * s, .255, -.205); h.loft([{ y: .27, rx: .25, rz: .25 }, { y: .36, rx: .245, rz: .245 }], 10, '#fff').loft([{ y: .35, rx: .22, rz: .22 }, { y: .52, rx: .15, rz: .15, z: .05 }, { y: .62, rx: .07, rz: .07, z: .18 }, { y: .58, rx: .03, rz: .03, z: .32 }], 8, R).ball(.075, '#fff', 0, .56, .36, 1); hd.add(h.mesh()); }
  g.add(hd);
  const arms = [1, -1].map(s => { const u = new Kit(); u.loft([{ y: 0, rx: .13, rz: .13 }, { y: .5, rx: .11, rz: .11 }], 7, R).loft([{ y: .47, rx: .135, rz: .135 }, { y: .57, rx: .13, rz: .13 }], 7, '#fff').ball(.1, '#2b2430', 0, .66, 0, 0); const m = u.mesh(); m.position.set(.33 * s, 1.45, -.12); g.add(m); return m; });
  const deer = []; [[0, -9.4, 1], [-.62, -6.9], [.62, -6.9], [-.62, -4.4], [.62, -4.4]].forEach(([x, z, r]) => { const d = reindeer(r); d.position.set(x, .1, z); g.add(d); deer.push(d); }); for (const s of [1, -1]) { k.tube([.3 * s, 1.35, -.75], [.3 * s, 1.32, -9.6], .018, '#5c3320', 4); }
  g.add(k.mesh(flat2));
  const trail = new Puff(130, ['#ffe9a0', '#fff', '#ffd24d', '#ffc3e0'], .1, (t, s, o) => { const q = (t * (.35 + s[3] * .2) + s[0]) % 1; o.x = (s[1] - .5) * 1.4 + Math.sin(q * 5 + s[2] * 6) * q * 1.4; o.y = .1 - q * 1.8 + (s[2] - .5) * .8; o.z = 1 + q * 17; o.s = (1 - q) * (.4 + s[2]) * (.6 + .4 * Math.sin(t * 13 + s[0] * 50)); }, true); g.add(trail.mesh);
  return { group: g, update(t) { deer.forEach((d, i) => { d.userData.gallop(t + i * .13); d.position.y = .1 + Math.sin(t * 9 + i) * .07; }); trail.update(t); arms[0].rotation.set(-1.5, 0, 0); arms[1].rotation.set(-.15, 0, .95 + Math.sin(t * 8) * .35); hd.rotation.y = .55; hd.rotation.z = Math.sin(t * 4) * .06; } };
}
