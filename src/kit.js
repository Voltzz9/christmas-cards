import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sss = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const pop = (a, b, t) => { t = clamp((t - a) / (b - a)); if (t <= 0) return 0; if (t >= 1) return 1; return 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - .75) * (2 * Math.PI / 3)); };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const flat2 = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true });

// Collects coloured primitives into one flat-shaded mesh (one draw call).
export class Kit {
  constructor() { this.p = []; this.c = []; }
  add(g, color, o = {}) {
    if (g.index) g = g.toNonIndexed();
    const m = new THREE.Matrix4().compose(V(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), typeof o.s === 'number' ? V(o.s, o.s, o.s) : V(...(o.s || [1, 1, 1])));
    const a = g.attributes.position, v = V(), n = a.count, flip = m.determinant() < 0, c = new THREE.Color();
    for (let i = 0; i < n; i += 3) {
      if (typeof color === 'function') c.set(color(i / 3)); else c.set(color);
      for (const k of flip ? [0, 2, 1] : [0, 1, 2]) { v.fromBufferAttribute(a, i + k).applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); }
    }
    return this;
  }
  box(w, h, d, c, x = 0, y = 0, z = 0, r) { return this.add(new THREE.BoxGeometry(w, h, d), c, { p: [x, y, z], r }); }
  cyl(r1, r2, h, n, c, x = 0, y = 0, z = 0, r) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), c, { p: [x, y, z], r }); }
  ball(r, c, x = 0, y = 0, z = 0, d = 0, s) { return this.add(new THREE.IcosahedronGeometry(r, d), c, { p: [x, y, z], s }); }
  tube(a, b, r, c, n = 5) { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); return this.add(g, c, { p: A.add(B).multiplyScalar(.5).toArray() }); }
  tri(a, b, c, col) { const k = new THREE.Color(col); for (const v of [a, b, c]) { this.p.push(...v); this.c.push(k.r, k.g, k.b); } return this; }
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  // rings: [{y, rx, rz, x, z, pts}]  col(ring, seg)
  loft(rings, seg, col, o) {
    const P = rings.map(r => Array.from({ length: seg }, (_, i) => { const a = (i + .5) / seg * Math.PI * 2; const sx = Math.sin(a), cz = Math.cos(a), q = r.q || 1; return [(r.x || 0) + Math.sign(sx) * Math.pow(Math.abs(sx), q) * r.rx, r.y, (r.z || 0) + Math.sign(cz) * Math.pow(Math.abs(cz), q) * (cz < 0 && r.rb ? r.rb : r.rz)]; }));
    const k = new Kit(), f = typeof col === 'function' ? col : () => col;
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < seg; i++) { const n = (i + 1) % seg; k.quad(P[j][i], P[j][n], P[j + 1][n], P[j + 1][i], f(j, i)); }
    const cap = (R, j, up) => { const c = [rings[j].x || 0, rings[j].y, rings[j].z || 0]; for (let i = 0; i < seg; i++) { const n = (i + 1) % seg; up ? k.tri(R[i], R[n], c, f(j, i)) : k.tri(R[n], R[i], c, f(j, i)); } };
    cap(P[0], 0, false); cap(P[P.length - 1], P.length - 1, true);
    return this.kit(k, o);
  }
  kit(k, o = {}) { // merge another kit with a transform
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(k.p, 3));
    const m = new THREE.Matrix4().compose(V(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), typeof o.s === 'number' ? V(o.s, o.s, o.s) : V(...(o.s || [1, 1, 1])));
    g.applyMatrix4(m); const a = g.attributes.position.array, fl = m.determinant() < 0;
    for (let i = 0; i < a.length; i += 9) for (const q of fl ? [0, 2, 1] : [0, 1, 2]) { this.p.push(a[i + q * 3], a[i + q * 3 + 1], a[i + q * 3 + 2]); this.c.push(k.c[i + q * 3], k.c[i + q * 3 + 1], k.c[i + q * 3 + 2]); }
    return this;
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
  mesh(mat = flat) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = true; m.receiveShadow = true; return m; }
}
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function ik(a, b, l1, l2, pole) {
  const dir = b.clone().sub(a); const D = dir.length(); dir.multiplyScalar(1 / (D || 1)); const d = Math.min(D, l1 + l2 - 1e-4);
  const al = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const p = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  return { mid: a.clone().addScaledVector(dir, al).addScaledVector(p, h), end: a.clone().addScaledVector(dir, d) };
}
const Y = V(0, 1, 0);
export function between(m, a, b, len) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1 / (L || 1))); m.scale.set(1, L / len, 1); }
// deterministic burst of chunky particles
export class Puff {
  constructor(n, color, size, fn, basic) { this.n = n; this.fn = fn; this.size = size; this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), basic ? new THREE.MeshBasicMaterial({ color: '#fff' }) : new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }), n); this.mesh.frustumCulled = false; const r = rng(n + 7); this.seed = Array.from({ length: n }, () => [r(), r(), r(), r()]); const cs = [].concat(color); for (let i = 0; i < n; i++) this.mesh.setColorAt(i, new THREE.Color(cs[i % cs.length])); this.m = new THREE.Matrix4(); this.o = { x: 0, y: 0, z: 0, s: 0 }; }
  update(t) { const o = this.o; for (let i = 0; i < this.n; i++) { o.x = o.y = o.z = o.s = 0; this.fn(t, this.seed[i], o, i); const s = Math.max(0, o.s) * this.size; this.m.makeRotationY(i); this.m.scale(V(s, s, s)); this.m.setPosition(o.x, o.y, o.z); this.mesh.setMatrixAt(i, this.m); } this.mesh.instanceMatrix.needsUpdate = true; }
}
