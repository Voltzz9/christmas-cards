import * as THREE from 'three';
import { Kit, V, clamp, lerp, rng, flat, flat2, glow } from './kit.js';

export async function loadWorld(base, name = 'world') {
  const [meta, bin, map, coast] = await Promise.all([
    fetch(base + name + '.json').then(r => r.json()), fetch(base + name + '.bin').then(r => r.arrayBuffer()),
    new THREE.TextureLoader().loadAsync(base + 'town.webp'), new THREE.TextureLoader().loadAsync(base + 'coast.png')]);
  const S = {}; for (const [n, o, l, t] of meta.secs) S[n] = t === 'i16' ? new Int16Array(bin, o, l) : new Uint8Array(bin, o, l);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return { meta, S, map, coast };
}
const mk = (p, c, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); if (c) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.computeVertexNormals(); return g; };

export function buildWorld(data) {
  const { meta, S, map, coast } = data, G = new THREE.Group(), r = rng(3);
  const col = new THREE.Color();
  // ---- terrain
  const [cx, cz, IS, IN] = meta.inner, [ox, oz, OS, ON] = meta.outer;
  const grid = (H, X, Z, W, N, skip, cb) => { const s = W / N, P = [], C = [], U = []; let f = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = X - W / 2 + i * s, z = Z - W / 2 + j * s, q = (a, b) => [x + a * s, H[(j + b) * (N + 1) + i + a] / 10, z + b * s];
      for (const T of [[[0, 0], [0, 1], [1, 0]], [[1, 1], [1, 0], [0, 1]]]) { const v = T.map(a => q(...a)); const F = f++;
        if (skip && skip(x + s / 2, z + s / 2)) continue; if (v[0][1] < -2 && v[1][1] < -2 && v[2][1] < -2 && Math.min(v[0][1], v[1][1], v[2][1]) < -12) continue;
        for (const w of v) { P.push(...w); cb(F, C, U, w); } } }
    return mk(P, C.length ? C : null, U.length ? U : null); };
  const inner = new THREE.Mesh(grid(S.hi, cx, cz, IS, IN, null, (f, C, U, w) => U.push((w[0] - cx) / IS + .5, .5 - (w[2] - cz) / IS)), new THREE.MeshLambertMaterial({ map, flatShading: true }));
  const outer = new THREE.Mesh(grid(S.ho, ox, oz, OS, ON, (x, z) => Math.abs(x - cx) < IS / 2 && Math.abs(z - cz) < IS / 2, (f, C) => { col.setRGB(S.fc[f * 3] / 255, S.fc[f * 3 + 1] / 255, S.fc[f * 3 + 2] / 255, THREE.SRGBColorSpace); C.push(col.r, col.g, col.b); }), flat);
  G.add(inner, outer);
  // ---- buildings
  { const P = [], C = [], walls = ['#fffaf0', '#f7efe2', '#f1e6d6', '#ffffff', '#ece4da', '#f6dcc4', '#e9eef0'], tiles = ['#d9805f', '#c96f55', '#8f8f98', '#b9785e', '#a7a3a0'], flats = ['#f3ece2', '#e2dcd4', '#d5d2cf', '#efe3d0'];
    const pick = a => col.set(a[Math.floor(r() * a.length)]).clone(); const tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(k.r, k.g, k.b); };
    let o = 0; S.bn.forEach((n, b) => { const v = []; for (let i = 0; i < n; i++, o += 2) v.push([S.bv[o] / 10, S.bv[o + 1] / 10]); const y0 = S.bh[b * 2] / 10, y1 = S.bh[b * 2 + 1] / 10, w = pick(walls), dark = w.clone().multiplyScalar(.45).lerp(new THREE.Color('#5a7f96'), .6);
      const ring = v.map(p => new THREE.Vector2(p[0], p[1])); const cw = THREE.ShapeUtils.area(ring) > 0; const L = cw ? v : v.slice().reverse();
      for (let i = 0; i < n; i++) { const a = L[i], c = L[(i + 1) % n]; tri([a[0], y0, a[1]], [a[0], y1, a[1]], [c[0], y0, c[1]], w); tri([c[0], y0, c[1]], [a[0], y1, a[1]], [c[0], y1, c[1]], w);
        const dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz); if (l > 5.5) { const nx = dz / l * .12, nz = -dx / l * .12; for (let yy = y1 - 1; yy > y0 + 3.4; yy -= 3.3) { const q = (k, y) => [a[0] + dx * k + nx, y, a[1] + dz * k + nz]; const A = q(.12, yy - 1.5), B = q(.12, yy), D = q(.88, yy - 1.5), E = q(.88, yy); tri(A, B, D, dark); tri(D, B, E, dark); } } }
      if (S.bk[b]) { const t = pick(tiles), e = 1.06, mx = v.reduce((s, p) => s + p[0], 0) / n, mz = v.reduce((s, p) => s + p[1], 0) / n, E = L.map(p => [mx + (p[0] - mx) * e, y1, mz + (p[1] - mz) * e]); const d = (i) => Math.hypot(E[i][0] - E[(i + 1) % 4][0], E[i][2] - E[(i + 1) % 4][2]); const s = d(0) > d(1) ? 0 : 1; const mid = (i) => { const a = E[i], b = E[(i + 1) % 4]; return [(a[0] + b[0]) / 2, y1 + 2.4, (a[2] + b[2]) / 2]; }; const m1 = mid(s + 1), m2 = mid((s + 3) % 4), k = .3; const R1 = m1.map((q, i) => i === 1 ? q : lerp(q, m2[i], k)), R2 = m2.map((q, i) => i === 1 ? q : lerp(q, m1[i], k)); const a = E[s], b2 = E[s + 1], c = E[(s + 2) % 4], f = E[(s + 3) % 4]; tri(a, R2, R1, t); tri(a, R1, b2, t); tri(b2, R1, c, t); tri(c, R1, R2, t); tri(c, R2, f, t); tri(f, R2, a, t); }
      else { const t = pick(flats); for (const [a, b2, c] of THREE.ShapeUtils.triangulateShape(L.map(p => new THREE.Vector2(...p)), [])) tri([L[a][0], y1, L[a][1]], [L[c][0], y1, L[c][1]], [L[b2][0], y1, L[b2][1]], t); }
    }); G.add(new THREE.Mesh(mk(P, C), flat2)); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  // ---- far town
  { const n = S.fb.length / 7, g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), n); const cs = ['#fffaf0', '#f1e6d6', '#e6ddd2', '#dca58c', '#cfd3d6']; for (let i = 0; i < n; i++) { const a = S.fb.subarray(i * 7, i * 7 + 7); M.compose(V(a[0] / 4, a[1] / 10 - 4, a[2] / 4), Q.setFromEuler(E.set(0, -a[6] / 1000, 0)), V(a[3] / 10, a[5] / 10 + 4, a[4] / 10)); m.setMatrixAt(i, M); m.setColorAt(i, col.set(cs[Math.floor(r() * 5)])); } m.frustumCulled = false; G.add(m); }
  // ---- trees
  { const n = S.tr.length / 4, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), n), cs = ['#5f9150', '#78a656', '#4b7f50', '#8bb35c', '#5c8a62']; for (let i = 0; i < n; i++) { const a = S.tr.subarray(i * 4, i * 4 + 4), s = a[3] / 10; M.compose(V(a[0] / 10, a[1] / 10 + s * .75, a[2] / 10), Q.setFromEuler(E.set(r(), r() * 6, r())), V(s * .85, s * (.9 + r() * .4), s * .85)); m.setMatrixAt(i, M); m.setColorAt(i, col.set(cs[Math.floor(r() * 5)])); } m.frustumCulled = false; G.add(m); }
  { const k = new Kit(); k.cyl(.22, .42, 9, 5, '#a98a6b', 0, 4.5, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, c = Math.cos(a), s = Math.sin(a), h = i % 2 ? '#5f9d58' : '#4c8a50'; const A = [0, 9.2, 0], w = .7, q1 = [c * 2 - s * w, 9.7, s * 2 + c * w], q2 = [c * 2 + s * w, 9.7, s * 2 - c * w], T = [c * 4, 7.9, s * 4]; k.tri(A, q1, q2, h).tri(q1, T, q2, h); }
    const n = S.pm.length / 3, m = new THREE.InstancedMesh(k.geo(), flat2, n); for (let i = 0; i < n; i++) { M.compose(V(S.pm[i * 3] / 10, S.pm[i * 3 + 1] / 10 - .3, S.pm[i * 3 + 2] / 10), Q.setFromEuler(E.set(0, r() * 6, 0)), V(1.15, 1 + r() * .4, 1.15)); m.setMatrixAt(i, M); } m.frustumCulled = false; G.add(m); }
  // ---- sea
  const U = { uT: { value: 0 }, coast: { value: coast }, uB: { value: new THREE.Vector3(ox, oz, OS) }, fogC: { value: new THREE.Color() }, fogN: { value: 1 }, fogF: { value: 2 }, night: { value: 0 }, sun: { value: V(...meta.sun) }, sunC: { value: new THREE.Color('#ffd9a0') } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 w;uniform float uT,fogN,fogF,night;uniform sampler2D coast;uniform vec3 uB,fogC,sun,sunC;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec3 facet(vec2 p){vec2 i=floor(p),f=fract(p);float s=step(1.,f.x+f.y);float a=h(i+s*vec2(17.,31.));return vec3(a,h(i*1.7+s*5.+3.),h(i+s*9.+40.));}
    void main(){vec2 u=(w.xz-uB.xy)/uB.z+.5;float d=(texture2D(coast,vec2(u.x,1.-u.y)).r*255.-128.)*4.;if(u.x<0.||u.y>1.||u.y<0.)d=508.;
    float D=length(cameraPosition-w);
    vec3 c=mix(vec3(.45,.86,.82),vec3(.10,.60,.70),smoothstep(15.,150.,d));c=mix(c,vec3(.04,.36,.55),smoothstep(120.,480.,d));
    float far=smoothstep(3500.,900.,D);vec3 f=facet(w.xz/26.);float wv=sin(uT*1.1+f.x*6.283)*.5+.5;c*=1.+(wv-.5)*.16*far;
    float foam=smoothstep(.55,.95,sin(d*.11-uT*.9+f.y*1.4))*smoothstep(70.,14.,d);c=mix(c,vec3(1.),clamp(foam,0.,1.)*.75);
    vec3 V=normalize(cameraPosition-w);vec3 n=normalize(vec3((f.x-.5)*.22+sin(uT+f.y*6.)*.05,1.,(f.z-.5)*.22));float sp=pow(max(dot(reflect(-sun,n),V),0.),26.);c+=sunC*sp*.75*(1.-night);
    c=mix(c,c*vec3(.22,.28,.5),night);c=pow(c,vec3(2.2));
    c=mix(c,fogC,smoothstep(fogN,fogF,D));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); sea.position.y = 0; G.add(sea);
  // ---- home (family cards), or just the big tree and some umbrellas on the beach
  const own = !!meta.home, home = new THREE.Group(); home.position.set(...(meta.home || meta.focus)); home.rotation.y = -.25; home.scale.setScalar(1.1); G.add(home);
  const bulbs = [];
  { const k = new Kit(), g = new Kit(), W = '#fffdf6', gl = '#ffcf7a';
    if (own) { k.box(17, .6, 22, '#eadfc9', 0, .1, 0).box(12, 3.6, 11, W, 1, 2.1, -1).box(13, .5, 12, '#d9d2c6', 1, 4.1, -1).box(9, 3.2, 8, W, 2.2, 5.9, -1.5).box(10.4, .45, 9.4, '#c97b5a', 2.0, 7.7, -1.5);
    g.box(.2, 2.4, 9, gl, -5.05, 2.1, -1).box(.2, 2, 6.4, gl, -2.35, 6, -1.5).box(8, 2, .2, gl, 2, 5.9, 2.55).box(10, 2.2, .2, gl, 1, 2.1, 4.55);
    for (const z of [-4, -1, 2]) k.box(.35, 2.6, .25, W, -5.1, 2.1, z); k.box(.35, 2.2, .25, W, -2.4, 6, -1.5);
    k.box(4.4, .3, 7, '#f7efe0', -6.4, .5, 5.2); g.box(3.4, .12, 6, '#4fd2e6', -6.4, .66, 5.2);
    const edge = (a, b, n) => { for (let i = 0; i < n; i++) bulbs.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) - .25 * Math.sin(i / n * Math.PI * 4) ** 2, lerp(a[2], b[2], i / n)]); };
    edge([-5.6, 4.4, -7], [-5.6, 4.4, 5], 12); edge([-5.6, 4.4, 5], [7.6, 4.4, 5], 13); edge([7.6, 4.4, 5], [7.6, 4.4, -7], 12); edge([-3.3, 8, -6.2], [-3.3, 8, 3.2], 9); edge([-3.3, 8, 3.2], [7.3, 8, 3.2], 10); edge([7.3, 8, 3.2], [7.3, 8, -6.2], 9);
    } else { const r2 = rng(6), cs = ['#e8403a', '#ffd24d', '#2f9ed8', '#ff8a5c', '#3fae7a']; for (let i = 0; i < 17; i++) { const x = -14 + r2() * 24, z = -72 + i * 5.2 - (i > 9 ? -26 : 0), c = cs[i % 5]; if (Math.hypot(x + 4, z - 24) < 17 || Math.hypot(x - 5.5, z - 8.6) < 9) continue; for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, b = (j + 1) / 8 * 6.283; k.tri([x, 3.9, z], [x + Math.cos(b) * 2.7, 2.9, z + Math.sin(b) * 2.7], [x + Math.cos(a) * 2.7, 2.9, z + Math.sin(a) * 2.7], j % 2 ? '#fffaf0' : c); } k.cyl(.08, .08, 5, 5, '#fff', x, 1.4, z).box(1.5, .14, 3, cs[(i + 2) % 5], x + 2.6, .15, z + .6, [0, .3, 0]); } }
    // the big tree
    const tx = 5.5, tz = 8.6; k.cyl(.5, .6, 2, 6, '#7a5236', tx, 1, tz); [[4.6, 5, 3.6], [3.7, 4.6, 6.6], [2.7, 4.2, 9.4], [1.7, 3.6, 12]].forEach(([a, h, y], i) => k.cyl(0, a, h, 8, i % 2 ? '#2f7d4f' : '#276d47', tx, y, tz, [0, i, 0]));
    for (let i = 0; i < 46; i++) { const f = i / 46, a = i * 1.1; const R = lerp(4.5, .7, f); bulbs.push([tx + Math.cos(a) * R, lerp(1.9, 12.6, f), tz + Math.sin(a) * R]); }
    g.add(star3(1.5, .6, .5), '#ffe27a', { p: [tx, 14.6, tz] }); home.add(k.mesh(), g.mesh(glow)); }
  const bm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.33, 0), new THREE.MeshBasicMaterial(), bulbs.length); bulbs.forEach((b, i) => { M.makeTranslation(...b); bm.setMatrixAt(i, M); }); bm.frustumCulled = false; home.add(bm);
  const pin = new THREE.Group(); { const k = new Kit(); k.loft([{ y: 0, rx: .05, rz: .05 }, { y: 6, rx: 3.6, rz: 3.6 }, { y: 9, rx: 5, rz: 5 }, { y: 12, rx: 4.6, rz: 4.6 }, { y: 14.2, rx: 2.4, rz: 2.4 }], 8, '#e8403a'); const h = new Kit(); for (const s of [1, -1]) { h.cyl(3, 3, .5, 12, '#fff', 0, 9.6, 4.7 * s, [Math.PI / 2, 0, 0]); h.box(2.2, 1.7, .4, '#e8403a', 0, 9, 5 * s); h.cyl(0, 2, 1.5, 4, '#e8403a', 0, 10.5, 5 * s, [0, Math.PI / 4, 0]); } pin.add(k.mesh(), h.mesh()); } pin.position.y = 22; if (own) home.add(pin);
  const BC = ['#ff5a4d', '#ffd24d', '#5be07a', '#58b8ff', '#ff8ad0'].map(c => new THREE.Color(c));
  return { group: G, U, home, pin, update(t) { U.uT.value = t; pin.position.y = 21 + Math.sin(t * 2.4) * 1.6; pin.rotation.set(-.62, -.48 + Math.sin(t * 1.3) * .3, 0, 'YXZ'); for (let i = 0; i < bulbs.length; i++) { col.copy(BC[i % 5]).multiplyScalar(.55 + .6 * (Math.sin(t * 5 + i * 2.1) > -.2)); bm.setColorAt(i, col); } bm.instanceColor.needsUpdate = true; } };
}
export function star3(R, r, d, n = 5) { const P = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.28318 + Math.PI / 2, q = i % 2 ? r : R, b = (i + 1) / (n * 2) * 6.28318 + Math.PI / 2, q2 = i % 2 ? R : r; const A = [Math.cos(a) * q, Math.sin(a) * q, 0], B = [Math.cos(b) * q2, Math.sin(b) * q2, 0]; P.push(...A, ...B, 0, 0, d, ...B, ...A, 0, 0, -d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g; }

export function buildSky() {
  const U = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: V(-1, .2, .4).normalize() }, sunA: { value: 1 }, stars: { value: 0 }, uT: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,sun;uniform float sunA,stars,uT;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
    void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(low,mid,smoothstep(0.,.28,y));c=mix(c,top,smoothstep(.2,.85,y));float s=max(dot(n,sun),0.);c+=vec3(1.,.72,.38)*(pow(s,8.)*.35+pow(s,900.)*2.)*sunA;
    if(stars>0.){vec3 g=n*46.,i=floor(g);float k=h(i);if(k>.93){vec3 o=vec3(h(i+1.),h(i+2.),h(i+3.))*.6+.2;float q=length(g-i-o);float tw=.65+.35*sin(uT*2.+k*900.);c+=vec3(1.,.95,.82)*smoothstep(.13*(.4+(k-.93)*9.),0.,q)*tw*stars*smoothstep(-.1,.25,y+stars*.6-.3);}}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = -10; m.U = U; return m;
}
