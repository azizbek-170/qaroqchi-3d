// ───────────── MODELLAR: kema, orol, kraken, jangchi, paluba ─────────────
// Hammasi oddiy shakllardan yig'iladi; bir jism = bitta geometriya, shuning uchun tez chiziladi.
import * as THREE from 'three';

export const RANG = ['#ffce54', '#ff7a5c'];               // 1- va 2-o'yinchi belgisi
const rangli = new THREE.MeshLambertMaterial({ vertexColors: true });
const SHAKL = { quti: new THREE.BoxGeometry(1, 1, 1), ustun: new THREE.CylinderGeometry(.5, .5, 1, 8), konus: new THREE.CylinderGeometry(.3, .5, 1, 7), uchli: new THREE.ConeGeometry(.5, 1, 7), shar: new THREE.IcosahedronGeometry(.5, 1), tosh: new THREE.IcosahedronGeometry(.5, 0) };
for (const k in SHAKL) if (SHAKL[k].index) SHAKL[k] = SHAKL[k].toNonIndexed();
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), r3 = new THREE.Color();

export class Yigma {
  constructor() { this.p = []; this.c = []; }
  qosh(shakl, rang, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    m4.compose(v2.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz)), v1.set(w, h, d)); r3.set(rang);
    const a = SHAKL[shakl].attributes.position;
    for (let i = 0; i < a.count; i++) { v1.fromBufferAttribute(a, i).applyMatrix4(m4); this.p.push(v1.x, v1.y, v1.z); this.c.push(r3.r, r3.g, r3.b); }
    return this;
  }
  quti(rang, ...a) { return this.qosh('quti', rang, ...a); }
  uch(rang, ...n) { r3.set(rang); for (const [x, y, z] of n) { this.p.push(x, y, z); this.c.push(r3.r, r3.g, r3.b); } return this; }
  tort(rang, a, b, c, d) { return this.uch(rang, a, b, c).uch(rang, a, c, d); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
  mesh(soya = true) { const o = new THREE.Mesh(this.geo(), rangli); o.castShadow = soya; o.receiveShadow = true; return o; }
}

// ── Yelkan rasmlari: belgisi va yirtiq darajasi (0..2) ──
const YELKAN = { oyinchi0: ['#26232b', '#efe6cf', 'chanoq'], oyinchi1: ['#8c2230', '#f3e4c4', 'chanoq'], savdo: ['#e9dcbb', '#c9b586', ''], ovchi: ['#dfe3e2', '#2f5f8f', 'yol'], harbiy: ['#f1ead8', '#b3282d', 'xoch'] };
const yelkanMat = {};
function yelkanRang(tur, yirtiq) {
  return yelkanMat[tur + yirtiq] ??= (() => {
    const [fon, belgi, nima] = YELKAN[tur], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 96;
    g.fillStyle = fon; g.fillRect(0, 0, 96, 96); g.fillStyle = '#00000018'; for (let i = 0; i < 96; i += 16) g.fillRect(i, 0, 2, 96); for (let i = 24; i < 96; i += 24) g.fillRect(0, i, 96, 1);
    g.fillStyle = belgi;
    if (nima === 'chanoq') { g.beginPath(); g.arc(48, 40, 17, 0, 7); g.fill(); g.fillRect(38, 50, 20, 13); g.lineWidth = 6; g.strokeStyle = belgi; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, 66); g.lineTo(72, 82); g.moveTo(72, 66); g.lineTo(24, 82); g.stroke(); g.fillStyle = fon; g.beginPath(); g.arc(41, 41, 5, 0, 7); g.arc(55, 41, 5, 0, 7); g.fill(); g.fillRect(46, 49, 4, 5); for (const x of [43, 48, 53]) g.fillRect(x - 1, 57, 2, 6); }
    if (nima === 'yol') for (const x of [12, 40, 68]) g.fillRect(x, 0, 16, 96);
    if (nima === 'xoch') { g.fillRect(41, 14, 14, 68); g.fillRect(16, 38, 64, 14); }
    if (yirtiq) { g.globalCompositeOperation = 'destination-out'; const n = [[20, 70, 13], [74, 30, 10], [60, 86, 14], [30, 22, 12], [80, 66, 15], [10, 44, 9], [50, 60, 12]]; for (const [x, y, r] of n.slice(0, yirtiq === 1 ? 3 : 7)) { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * .7, q = r * (i % 2 ? .55 : 1.1); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
    return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: .5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .22 });
  })();
}
const yelkanGeo = (() => { const g = new THREE.PlaneGeometry(1, 1, 6, 5).translate(0, -.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.cos(x * Math.PI) * Math.sin(-y * Math.PI * .85 + .25) * .24); p.setX(i, x * (1 - .1 * Math.cos(y * Math.PI))); } g.computeVertexNormals(); return g; })();

const BOYOQ = { oyinchi: ['#5a3522', '#c08a2e', '#3b2217'], savdo: ['#8a5a34', '#d9b36a', '#5c3a22'], ovchi: ['#4c4034', '#3d74a8', '#2f2820'], harbiy: ['#6b2d24', '#e2c15a', '#3a1c18'] };
/** Dengizdagi kema. Tumshug'i +z tomonda. */
export function kema(k) {
  const y = new Yigma(), L = k.uzun, W = k.eni, s = W / 4.6, D = 1.45 * s, [asos, belbog, tag] = BOYOQ[k.tur], o = new THREE.Group();
  const N = 10, en = t => t < .62 ? .8 + .2 * Math.sin(t / .62 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - ((t - .62) / .38) ** 2)), bal = t => D + s * (1.3 * (t - .45) ** 2 * 2);      // eni va bortning egriligi
  const kes = t => { const z = (t - .5) * L, e = en(t) * W / 2, b = bal(t); return [[e * .35, -1.6 * s, z * .9], [e * .86, -.2 * s, z * .97], [e, b * .62, z], [e, b * .8, z], [e * .97, b + .55 * s, z * 1.01]]; };
  for (let i = 0; i < N; i++) { const a = kes(i / N), b = kes((i + 1) / N); for (let j = 0; j < 4; j++) { const r = [tag, asos, belbog, asos][j]; for (const q of [1, -1]) { const f = p => [p[0] * q, p[1], p[2]], n = [f(a[j]), f(b[j]), f(b[j + 1]), f(a[j + 1])]; if (q > 0) n.reverse(); y.tort(r, ...n); const ich = n.map(p => [p[0] * .95, p[1], p[2]]).reverse(); if (j === 3) y.tort('#7a5230', ...ich); } }
    const u = a[3], w = b[3], c = i % 2 ? '#b98a55' : '#ad7f4c'; y.tort(c, [-u[0], D, u[2]], [-w[0], D, w[2]], [w[0], D, w[2]], [u[0], D, u[2]]); }
  const orqa = kes(0); for (let j = 0; j < 4; j++) { const a = orqa[j], b = orqa[j + 1]; y.tort([tag, asos, belbog, asos][j], [a[0], a[1], a[2]], [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], [b[0], b[1], b[2]]); }
  const zo = -L / 2, uy = L * .2;                                                                  // orqa xona, derazalar, fonar, rul
  y.quti(asos, W * .74, 1.3 * s, uy, 0, D + .65 * s, zo + uy / 2 + .1).quti('#b98a55', W * .8, .16 * s, uy + .3, 0, D + 1.35 * s, zo + uy / 2 + .1).quti(belbog, W * .8, .14 * s, .14, 0, D + 1.95 * s, zo + .1);
  for (const x of [-1, 1]) { y.quti(belbog, .14, .14 * s, uy, x * W * .39, D + 1.95 * s, zo + uy / 2 + .1); for (let i = 0; i < 4; i++) y.quti(asos, .1, .6 * s, .1, x * W * .39, D + 1.6 * s, zo + .2 + i * uy / 3.2); }
  for (const x of [-.24, 0, .24]) y.quti('#ffd98a', W * .14, .55 * s, .1, x * W, D + .7 * s, zo + .02);
  y.qosh('shar', '#ffe08a', .6 * s, .8 * s, .6 * s, 0, D + 2.5 * s, zo).qosh('ustun', '#3a2a1c', 1 * s, .12, 1 * s, 0, D + 2 * s, zo + uy * .75, Math.PI / 2);
  y.qosh('konus', '#6b4527', .34 * s, L * .34, .34 * s, 0, D + 1.25 * s, L / 2 + L * .1, 1.25).quti('#caa24a', .5 * s, .8 * s, .8 * s, 0, D + .3 * s, L / 2 + .1, .5);
  for (const t of [0, 1]) for (let i = 0; i < k.toplar; i++) { const q = t ? -1 : 1, z = ((i + .5) / k.toplar - .5) * L * .62, e = en(z / L + .5) * W / 2; y.quti('#2a1a12', .1, .5 * s, .56 * s, q * (e + .01), D * .72, z).qosh('ustun', '#26262b', .3 * s, 1 * s, .3 * s, q * (e + .25), D * .74, z, 0, 0, Math.PI / 2); }
  for (const [x, z] of [[.24, .12], [-.26, -.05], [.1, .27]]) y.qosh('ustun', '#8a5a30', .6 * s, .8 * s, .6 * s, x * W, D + .4 * s, z * L);
  const odam = ['#d9a066', '#c98a55']; for (let i = 0; i < 5; i++) { const x = (i % 2 ? .3 : -.3) * W, z = (-.2 + i * .12) * L; y.quti(['#b3282d', '#3d6a8f', '#e6ddc4', '#4a7a4a', '#7a4a8a'][i], .42, .75, .32, x, D + .55, z).quti(odam[i % 2], .3, .3, .3, x, D + 1.08, z); }
  const yel = [], turi = k.tur === 'oyinchi' ? 'oyinchi' + k.oyinchi : k.tur;
  for (let i = 0; i < k.masht; i++) {
    const z = k.masht === 2 ? [-.14, .24][i] * L : [-.24, .04, .3][i] * L, H = L * (k.masht === 3 ? [.62, .74, .6][i] : [.76, .68][i]);
    y.qosh('konus', '#6b4527', .42 * s, H, .42 * s, 0, D + H / 2, z).qosh('ustun', '#7a5230', 1.1 * s, .5 * s, 1.1 * s, 0, D + H * .84, z);
    for (const [b, e, h] of [[.93, .95, .32], [.56, 1.5, .42]]) { const w = W * e * (k.masht === 3 ? .95 : 1); y.qosh('ustun', '#5a3a22', .16 * s, w * 1.06, .16 * s, 0, D + H * b, z + .3 * s, 0, 0, Math.PI / 2); const m = new THREE.Mesh(yelkanGeo, yelkanRang(turi, 0)); m.position.set(0, D + H * b, z + .34 * s); m.scale.set(w, H * h, H * h); m.userData.h = H * h; m.castShadow = true; yel.push(m); }
    for (const x of [-1, 1]) y.quti('#3a2a1c', .05, H * .72, .05, x * W * .23, D + H * .34, z - .2, 0, 0, x * .33 * W / H * 2);
    if (i === k.masht - 1 || k.masht === 2) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.7 * s, .8 * s, 4, 1).translate(.85 * s, 0, 0), new THREE.MeshBasicMaterial({ color: k.tur === 'oyinchi' ? RANG[k.oyinchi] : { savdo: '#e8e0c8', ovchi: '#4d8fd0', harbiy: '#d8343a' }[k.tur], side: THREE.DoubleSide })); b.position.set(0, D + H + .3, z); b.userData.bayroq = true; o.add(b); }
  }
  const tana = y.mesh(); o.add(tana, ...yel);
  o.userData = { yel, turi, bayroqlar: o.children.filter(c => c.userData.bayroq), balandlik: D + L * .75 };
  return o;
}
export function yelkanSozla(o, ochiq, sog) { const y = sog > 65 ? 0 : sog > 35 ? 1 : 2; for (const m of o.userData.yel) { m.scale.y = m.userData.h * (.14 + .86 * ochiq); m.scale.z = m.userData.h * (.15 + .85 * ochiq); m.material = yelkanRang(o.userData.turi, y); } }

// ── Orollar ──
export function orol(o, urug) {
  const g = new THREE.Group(), y = new Yigma(), R = 9, S = 30, xazina = o.tur === 'xazina', baland = o.tur === 'port' ? .26 : xazina ? .34 : .42, sh = (a, b) => Math.sin(a * 3 + urug * 7) * .5 + Math.sin(a * 5 + b * 4 + urug * 3) * .3 + Math.sin(a * 2 - b * 7 + urug) * .3;
  const H = (r, a) => { const t = r / o.r; return t > .8 ? (1 - t) * 9 - .3 : 1.5 + (1 - (t / .8) ** 2) * o.r * baland * (.75 + .35 * sh(a, t * 2)); };
  const n = (i, j) => { const a = j / S * Math.PI * 2, r = i / R * o.r * 1.12 * (i === R ? 1 : 1 + .06 * sh(a, i)); return [Math.sin(a) * r, i === R ? -4 : H(Math.min(r, o.r * 1.05), a), Math.cos(a) * r]; };
  const rang = (h, i, j) => i >= R - 2 ? ['#ecd9a0', '#e4cf92'][j % 2] : h > o.r * .3 ? ['#8d8a86', '#7c7975'][j % 2] : xazina ? ['#5d6b4a', '#6b6a55', '#55604a'][(i + j) % 3] : ['#5f9e45', '#6bab4c', '#549040'][(i * 2 + j) % 3];
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = n(i, j), b = n(i + 1, j), c = n(i + 1, j + 1), d = n(i, j + 1), h = (a[1] + c[1]) / 2; y.uch(rang(h, i, j), a, b, c); if (i) y.uch(rang(h, i, j + 1), a, c, d); }
  const yer = (r, a) => [Math.sin(a) * r, H(r, a), Math.cos(a) * r], T = k => { const v = Math.sin(urug * 99 + k * 57.3) * 4375.5; return v - Math.floor(v); }, ichki = Math.atan2(-o.x, -o.z || -1);
  for (let i = 0; i < 16; i++) {                                                                       // palmalar va toshlar
    const a = T(i) * 6.28, r = o.r * (.62 + .26 * T(i + 40)); if (o.tur === 'port' && Math.abs(Math.atan2(Math.sin(a - ichki), Math.cos(a - ichki))) < .7) continue;
    const [x, h, z] = yer(r, a); if (i % 4 === 3) { y.qosh('tosh', '#87827b', 3 + T(i) * 3, 2.6 + T(i + 9) * 3, 3, x, h, z, T(i), T(i + 5) * 3); continue; }
    const b = 5 + T(i + 20) * 3, ex = Math.sin(a) * 1.6, ez = Math.cos(a) * 1.6; for (let k = 0; k < 4; k++) y.qosh('konus', k % 2 ? '#8a6238' : '#9a7044', .8 - k * .1, b / 4 + .2, .8 - k * .1, x + ex * (k / 4) ** 2, h + b * (k + .5) / 4, z + ez * (k / 4) ** 2);
    const tx = x + ex, tz = z + ez, ty = h + b; for (let k = 0; k < 7; k++) { const q = k / 7 * 6.28; for (const [d, p, yy] of [[1.1, .15, .2], [2.6, .75, -.35]]) y.quti(k % 2 ? '#3f8a3a' : '#4b9c42', .85, .12, 1.8, tx + Math.sin(q) * d, ty + yy, tz + Math.cos(q) * d, p, q, 0); }
    y.qosh('shar', '#6b4527', .6, .6, .6, tx + .4, ty - .3, tz).qosh('shar', '#6b4527', .6, .6, .6, tx - .3, ty - .3, tz + .3);
  }
  if (o.tur === 'port') {
    const P = new Yigma();                                                                             // +z — dengiz tomoni
    P.quti('#9a7044', 5, .5, 22, 0, 2, o.r + 3); for (let i = 0; i < 6; i++) for (const x of [-2.2, 2.2]) P.qosh('ustun', '#5a3a22', .7, 7, .7, x, .2, o.r - 6 + i * 3.8);
    const uylar = [[-9, .55, 0], [9, .55, 1], [-15, .3, 2], [15, .32, 3], [0, .3, 4], [-4, .72, 5], [6, .78, 6]], dv = ['#f0dfbd', '#e8b98a', '#d8e0d8', '#f2cf9a', '#e9e2cf'];
    for (const [x, t, i] of uylar) { const z = t * o.r, h = H(Math.hypot(x, z), Math.atan2(x, z) + ichki), w = 5 + i % 3, b = 3.6 + i % 2 * 1.8; P.quti(dv[i % 5], w, b + 3, 4.6, x, h + b / 2 - 1.5, z).qosh('quti', '#a8432f', w + .8, .5, 3.4, x, h + b + .9, z + 1.4, .6).qosh('quti', '#97392a', w + .8, .5, 3.4, x, h + b + .9, z - 1.4, -.6).quti('#5a3a22', 1.1, 2, .2, x, h + 1, z + 2.35); for (const q of [-1, 1]) P.quti('#ffdf90', .9, .9, .2, x + q * w * .3, h + b * .6, z + 2.35); }
    const mx = o.r * .55, mz = o.r * .1, mh = H(Math.hypot(mx, mz), Math.atan2(mx, mz) + ichki);          // mayoq
    for (let i = 0; i < 5; i++) P.qosh('konus', i % 2 ? '#c33b32' : '#f4efe2', 5.4 - i * .5, 3.2, 5.4 - i * .5, mx, mh + 1 + i * 3, mz); P.qosh('ustun', '#ffe38a', 2.4, 1.8, 2.4, mx, mh + 16, mz).qosh('uchli', '#8a2b25', 4, 2.4, 4, mx, mh + 18, mz);
    for (const [x, z] of [[1.6, 9], [-1.5, 6], [1.4, 3]]) P.quti('#a87a45', 1.4, 1.2, 1.4, x, 2.8, o.r + z);
    const m = P.mesh(); m.rotation.y = ichki; g.add(m);
  }
  if (xazina) { const h = H(0, 0) - 2, s = '#d9d2bf', q = '#1b1820'; const C = new Yigma(); C.qosh('shar', s, 22, 20, 21, 0, h + 9, 0).quti(s, 13, 7, 10, 0, h + 1, 6).qosh('shar', q, 6, 6.4, 4, -4.6, h + 9, 8.4).qosh('shar', q, 6, 6.4, 4, 4.6, h + 9, 8.4).qosh('uchli', q, 3, 3.6, 2, 0, h + 5, 10.4); for (let i = -2; i <= 2; i++) C.quti(q, .5, 3, .5, i * 2.3, h - .4, 11); const m = C.mesh(); m.rotation.y = ichki; g.add(m); }
  g.add(y.mesh()); g.position.set(o.x, 0, o.z); return g;
}
export const bochka = () => new Yigma().qosh('ustun', '#9a6a35', 1.5, 2, 1.5, 0, 0, 0, Math.PI / 2).qosh('ustun', '#d9b04a', 1.6, .25, 1.6, 0, 0, .6, Math.PI / 2).qosh('ustun', '#d9b04a', 1.6, .25, 1.6, 0, 0, -.6, Math.PI / 2).mesh();

// ── Kraken ──
export function paypas() {
  const g = new THREE.Group(), b = []; let ota = g;
  for (let i = 0; i < 9; i++) { const r = 3.3 * (1 - i / 9.6), y = new Yigma().qosh('konus', i % 2 ? '#7c3a78' : '#8a4386', r * 1.05, 2.5, r * 1.05, 0, 1.05, 0); for (const x of [-.22, .22]) y.qosh('shar', '#f0a8b8', r * .32, r * .34, r * .22, x * r, 1.2, r * .4); const m = y.mesh(), p = new THREE.Group(); p.add(m); p.position.y = i ? 2 : 0; ota.add(p); b.push(p); ota = p; }
  g.userData.bogin = b; return g;
}
export function krakenBosh() {
  const y = new Yigma().qosh('shar', '#7c3a78', 14, 12, 14, 0, 3, 0).qosh('shar', '#8a4386', 12, 17, 12, 0, 9, -3.5, -.45).qosh('shar', '#6b2f68', 9, 4, 5, 0, 5.6, 4.2);
  for (const x of [-1, 1]) y.qosh('shar', '#ffe25a', 3.6, 3.8, 2.4, x * 3.4, 4, 5.4).quti('#1b1020', .8, 2.8, .6, x * 3.4, 4, 6.6).qosh('shar', '#6b2f68', 4.2, 1.6, 2.6, x * 3.4, 6.2, 5.5, .3, 0, x * -.35);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; y.qosh('konus', '#7c3a78', 2.6, 9, 2.6, Math.sin(a) * 7, -.5, Math.cos(a) * 7, Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1); }
  for (const [x, h, z] of [[4, 12, -2], [-3, 14, -1], [2, 16, -4], [-5, 9, -3]]) y.qosh('shar', '#a85aa0', 2, 2, 2, x, h, z);
  return y.mesh();
}

// ── Jangchi ──
const KIYIM = { oyinchi0: ['#2f3a5c', '#e8c35a', '#20222c'], oyinchi1: ['#8c2230', '#f0d9a0', '#2a1a1c'], ittifoq: ['#3f7a52', '#e8e0cc', '#4a3626'], dengizchi: ['#d8d2c2', '#b3282d', '#3d4a63'], Savdogar: ['#a8743a', '#f0e0b0', '#4a3626'], 'Ovchi kapitan': ['#2f5f8f', '#e8e8e8', '#1f2a38'], Admiral: ['#b3282d', '#ffd75a', '#f0ead8'] };
export function jangchi(f) {
  const turi = f.tur === 'oyinchi' ? 'oyinchi' + f.oyinchi : f.tur === 'kapitan' ? f.nom : f.tur, [ust0, bezak, shim] = KIYIM[turi] ?? KIYIM.dengizchi, sherik = f.tur === 'ittifoq', xil = f.id % 5, ust = sherik ? ['#3f7a52', '#c98a3a', '#7a4a8a', '#4a7f9a', '#a8503a'][xil] : ust0, kap = f.tur === 'kapitan' || f.tur === 'oyinchi', teri = sherik ? ['#e0a878', '#a8703f', '#c98a55', '#7a4c2e', '#e8b48a'][xil] : '#e0a878';
  const g = new THREE.Group(), tana = new THREE.Group(); g.add(tana);
  const t = new Yigma().quti(ust, .62, .72, .36, 0, 1.13, 0).quti(bezak, .64, .1, .38, 0, .84, 0).quti(teri, .4, .4, .38, 0, 1.72, 0).quti('#20181a', .07, .08, .02, -.1, 1.76, .2).quti('#20181a', .07, .08, .02, .1, 1.76, .2);
  if (kap) { t.quti(bezak, .08, .66, .02, -.12, 1.15, .19).quti(bezak, .08, .66, .02, .12, 1.15, .19).quti(ust, .66, .4, .4, 0, .66, -.03).quti(bezak, .2, .08, .4, -.36, 1.5, 0).quti(bezak, .2, .08, .4, .36, 1.5, 0); const s = turi === 'Admiral' ? '#20243a' : '#241c1c'; t.quti(s, .5, .24, .46, 0, 2.02, 0).quti(s, .86, .1, .3, 0, 1.94, .2, .5).quti(s, .86, .1, .3, 0, 1.94, -.2, -.5).quti(bezak, .88, .05, .05, 0, 2.05, .3).quti(turi === 'oyinchi0' ? '#d8343a' : '#f0f0f0', .08, .4, .22, .24, 2.25, -.1, -.5); if (f.tur === 'oyinchi') t.quti('#241c1c', .15, .12, .03, .1, 1.76, .205).quti('#3a2418', .36, .16, .06, 0, 1.58, .2); else t.quti('#5a4030', .4, .2, .1, 0, 1.56, .19); }
  else { t.quti(f.tur === 'ittifoq' ? '#3f7a52' : '#b3282d', .44, .16, .42, 0, 1.92, 0).quti(f.tur === 'ittifoq' ? '#3f7a52' : '#b3282d', .12, .12, .2, .1, 1.86, -.28); if (sherik) { t.quti('#e8e0cc', .2, .5, .02, 0, 1.2, .185); if (xil % 2) t.quti('#3a2418', .36, .22, .08, 0, 1.58, .2); if (xil === 2) t.quti('#20181a', .16, .12, .03, .1, 1.76, .205); } if (f.tur === 'dengizchi') for (let i = 0; i < 3; i++) t.quti('#3d6a9f', .63, .08, .37, 0, .98 + i * .19, 0); }
  tana.add(t.mesh());
  const bogim = (y, x, h) => { const p = new THREE.Group(); p.position.set(x, h, 0); p.add(y.mesh()); tana.add(p); return p; };
  const oy = r => new Yigma().quti(r, .24, .5, .26, 0, -.25, 0).quti('#2a1c14', .26, .3, .36, 0, -.62, .04);
  const qol = r => new Yigma().quti(r, .2, .46, .22, 0, -.2, 0).quti(teri, .18, .18, .18, 0, -.5, 0);
  const chapO = bogim(oy(shim), .16, .78), ongO = bogim(oy(shim), -.16, .78), chapQ = bogim(qol(ust), .42, 1.42), ongQ = bogim(qol(ust), -.42, 1.42);
  const qilich = new Yigma().quti('#e8eef2', .05, .12, .85, 0, .02, .55).quti('#ffffff', .052, .04, .8, 0, .09, .55).quti('#d9b04a', .26, .2, .06, 0, 0, .12).quti('#3a2418', .07, .08, .24, 0, 0, -.02).mesh(); qilich.position.y = -.5; ongQ.add(qilich);
  const tp = new Yigma().quti('#3a2418', .09, .22, .12, 0, -.56, .02).quti('#3b3b42', .08, .42, .09, 0, -.78, -.04).mesh(); tp.visible = false; chapQ.add(tp);
  for (const q of [chapQ, ongQ]) q.traverse(o => { o.castShadow = false; });          // qo'llar soyasi deyarli ko'rinmaydi, lekin qimmat
  g.userData = { tana, chapO, ongO, chapQ, ongQ, qilich, tp }; if (f.tur === 'kapitan') g.scale.setScalar(1.14); return g;
}
/** Jangchining holatiga qarab qo'l-oyog'ini joylashtiradi */
export function qiyofa(g, f, vaqt) {
  const u = g.userData, q = Math.min(1, f.yur ? 1 : 0) * Math.sin(f.yur * 2.6) * .7; let oq = -.95, oqz = 0, sx = .1, sy = 0, tx = 0, ty = 0, tz = 0, cq = q * .8, o1 = -q, o2 = q, h = 0;
  u.tp.visible = false;
  if (f.holat === 'zarba') { const t = Math.min(1, f.t / .2), e = 1 - (1 - t) ** 3; sx = 1.25; if (f.ogir || f.kombo === 2) { oq = -3 + 2.7 * e; tx = .35 * e; } else { oq = -1.5; ty = (f.kombo ? -1 : 1) * (1.1 - 2.1 * e); } o1 = -.5; o2 = .5; }
  else if (f.holat === 'shayla') { const t = Math.min(1, f.t / .18); oq = -1 - 1.9 * t; sx = .5; ty = -.45 * t; tx = -.16 * t; cq = -.6; if (f.ogir) h = Math.sin(vaqt * 50) * .02; }
  else if (f.holat === 'tosiq') { oq = -1.55; oqz = .5; sy = 1.35; sx = -.5; ty = -.25; cq = -1; }
  else if (f.holat === 'dumala') { tx = Math.min(1, f.t / .34) * Math.PI * 2; h = -.35; o1 = -1.6; o2 = -1.6; cq = -1.6; }
  else if (f.holat === 'otish') { cq = -1.57; u.tp.visible = true; ty = -.2; }
  else if (f.holat === 'titra') { tx = -.3; oq = -.3; }
  else if (f.holat === 'karaxt') { tz = Math.sin(vaqt * 9) * .2; tx = .25; oq = -.1; cq = .1; }
  else if (f.holat === 'oldi') { const t = Math.min(1, f.t / .4); tx = -Math.PI / 2 * t * t; h = .2 * t; oq = -2.4 * t; cq = -1.5 * t; }
  else if (f.holat === 'uchish') { oq = -3; cq = -3; o1 = -.8; o2 = .5; tx = -.3; sx = 1.6; }
  else tx = q ? .1 : Math.sin(vaqt * 2.5 + f.id) * .025;
  u.tana.rotation.set(tx, ty, tz); u.tana.position.set(0, h, 0); if (f.holat === 'dumala') { u.tana.position.y = .75 - .75 * Math.cos(tx) + h * .3; u.tana.position.z = -.75 * Math.sin(tx); }
  u.ongQ.rotation.set(oq, 0, oqz); u.qilich.rotation.set(sx, sy, 0); u.chapQ.rotation.x = cq; u.chapO.rotation.x = o1; u.ongO.rotation.x = o2;
}

// ── Abordaj palubasi ──
export function paluba(tur, eniga = 4.3) {
  const [asos, belbog, tag] = BOYOQ[tur], y = new Yigma(), X = 12.5, W = eniga;
  for (let i = 0; i < 14; i++) y.quti(['#b98a55', '#ad7f4c', '#b58350'][i % 3], X * 2, .3, W * 2 / 14 - .03, 0, -.15, -W + (i + .5) * W * 2 / 14);
  y.quti('#5a3a22', X * 2, .28, W * 2, 0, -.32, 0);
  for (const q of [-1, 1]) { y.quti(asos, X * 2, 1.4, .3, 0, -.9, q * W).quti(belbog, X * 2, .35, .36, 0, -1.7, q * W).quti(tag, X * 2, 3, .3, 0, -3.2, q * (W - .1)).quti(belbog, X * 2, .14, .3, 0, .85, q * W); for (let i = 0; i <= 20; i++) y.quti('#6b4527', .14, .85, .14, -X + i * X / 10, .42, q * W); }
  for (let i = 0; i < 5; i++) { const x = -8 + i * 4; y.qosh('ustun', '#26262b', .5, 1.5, .5, x, .5, -W + .2, Math.PI / 2).quti('#5a3a22', .7, .4, .9, x, .2, -W + .6); }
  y.quti(asos, 2.6, 3, W * 2, -X - .8, .9, 0).quti('#b98a55', 2.8, .2, W * 2 + .3, -X - .8, 2.45, 0).quti('#ffd98a', .1, .8, 1, -X + .55, 1.4, 1.9).quti('#ffd98a', .1, .8, 1, -X + .55, 1.4, -1.9).quti('#4a2c1a', .1, 1.9, 1.1, -X + .55, .95, 0);
  for (let i = 0; i < 5; i++) y.quti(asos, 1.1, 2.6, (W * 2) * (1 - (i + 1) / 6), X + .5 + i, -.9 + i * .12, 0); y.qosh('konus', '#6b4527', .6, 9, .6, X + 7, 1.8, 0, 0, 0, -1.25);
  y.quti('#3a2418', 2.2, .06, 1.8, 0, .02, 0); for (let i = 0; i < 4; i++) y.quti('#8a6238', 2.2, .06, .12, 0, .05, -.7 + i * .47);
  for (const x of [-4.8, 4.8]) { y.qosh('ustun', '#6b4527', .8, 16, .8, x, 8, 0).qosh('ustun', '#d9b04a', .95, .2, .95, x, 1.2, 0).qosh('ustun', '#5a3a22', .35, 11, .35, x, 9.2, 0, Math.PI / 2); y.quti('#2e2218', .06, 9.6, .06, x + .8, 4.4, -W * .55, .48); }
  for (const [x, z] of [[9.4, -3.2], [10.4, -2.8], [-10.6, 3], [-9.8, 3.3]]) y.qosh('ustun', '#8a5a30', 1, 1.2, 1, x, .6, z).qosh('ustun', '#3a2a1c', 1.05, .12, 1.05, x, .85, z);
  y.quti('#8a5a30', 1.2, .8, .8, 10.6, .4, 3.1).quti('#d9b04a', 1.24, .12, .84, 10.6, .55, 3.1);
  return y.mesh();
}
