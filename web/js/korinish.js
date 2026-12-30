// ───────────── KO'RINISH: mantiq.js dagi holatni 3D da chizadi ─────────────
import * as THREE from 'three';
import { SOZLAMA, OROLLAR } from './sozlama.js';
import { balandlik, GLSL } from './tolqin.js';
import { yondagi, uzoqligi, farq, masofa, otishda } from './mantiq.js';
import { UCHISH_VAQTI, kutishJoyi } from './qilich.js';
import * as M from './modellar.js';

const rnd = (a, b) => a + Math.random() * (b - a), qis = (v, a, b) => Math.max(a, Math.min(b, v));
export const render = new THREE.WebGLRenderer({ canvas: document.getElementById('sahna'), antialias: true });
render.shadowMap.enabled = true; render.autoClear = false;
const RANGLAR = { tepa: ['#3f8fd0', '#39424f'], ufq: ['#ffd9a8', '#6d7880'], chuqur: ['#0d5a78', '#1d3540'], sayoz: ['#1f9aa6', '#33565e'] }, HOZIR = Object.fromEntries(Object.keys(RANGLAR).map(k => [k, new THREE.Color(RANGLAR[k][0])]));
const JUFT = Object.fromEntries(Object.entries(RANGLAR).map(([k, r]) => [k, r.map(c => new THREE.Color(c))]));

// ── Osmon va suv (ikkala sahnada bir xil) ──
const quyosh = new THREE.Vector3(-.55, .42, .5).normalize();
// Shovqin va qirg'oqqacha masofa oldindan rasmga yoziladi: har pikselda hisoblash eski videokartada juda sekin
function rasm(n, takror, fn) { const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) d.fill(fn(i % n, Math.floor(i / n)), i * 4, i * 4 + 4); const t = new THREE.DataTexture(d, n, n); t.magFilter = THREE.LinearFilter; t.minFilter = takror ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = takror; if (takror) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
const DUNYO = 840, QK = 28, shovqinRasm = rasm(128, true, () => Math.random() * 255), qirgoqRasm = rasm(384, false, (i, j) => { const x = ((i + .5) / 384 - .5) * DUNYO, z = ((j + .5) / 384 - .5) * DUNYO; return qis(Math.min(...OROLLAR.map(o => Math.hypot(o.x - x, o.z - z) - o.r)) / QK, 0, 1) * 255; });
const suvU = { vaqt: { value: 0 }, kuch: { value: 1 }, joy: { value: new THREE.Vector2() }, chuqur: { value: HOZIR.chuqur }, sayoz: { value: HOZIR.sayoz }, ufq: { value: HOZIR.ufq }, tepa: { value: HOZIR.tepa }, quyosh: { value: quyosh }, past: { value: 0 }, shovqin: { value: shovqinRasm }, qirgoqR: { value: qirgoqRasm } };
const osmonMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: suvU,
  vertexShader: 'varying vec3 y; void main(){ y=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 y; uniform vec3 ufq,tepa,quyosh; uniform float vaqt;
  uniform sampler2D shovqin; float n(vec2 p){ return texture2D(shovqin,p/128.).r; }
  void main(){ vec3 d=normalize(y); float h=max(d.y,0.); vec3 c=mix(ufq,tepa,pow(min(1.,h*1.9),.6)); float k=max(0.,dot(d,quyosh)); c+=vec3(1.,.75,.4)*(pow(k,14.)*.28+smoothstep(.9975,.998,k)*.9)*(ufq.r*ufq.r);
  if(h>.02){ vec2 p=d.xz/(h+.12)*1.6+vaqt*.012; float b=n(p)*.55+n(p*2.3)*.3+n(p*5.)*.15; c=mix(c,mix(ufq,vec3(1.),.45),smoothstep(.52,.6,b)*smoothstep(.02,.18,h)*.75); }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` });
const suvMat = new THREE.ShaderMaterial({ uniforms: suvU,
  vertexShader: `uniform float vaqt,kuch,past; uniform vec2 joy; varying vec3 w; ${GLSL} void main(){ w=vec3(position.x+joy.x,0.,position.z+joy.y); w.y=balandlik(w.xz,vaqt)*kuch+past; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  fragmentShader: `uniform float vaqt,kuch,past; uniform vec3 chuqur,sayoz,ufq,tepa,quyosh; uniform sampler2D qirgoqR; varying vec3 w; ${GLSL}
  uniform sampler2D shovqin; float n(vec2 p){ return texture2D(shovqin,p/128.).r; }
  void main(){ float uz=distance(cameraPosition,w); vec2 q=qiyalik(w.xz,vaqt)*kuch; float ya=exp(-uz*.012);
  q+=(vec2(n(w.xz*.55+vaqt*.5),n(w.zx*.55-vaqt*.45))-.5)*.55*ya; vec3 N=normalize(vec3(-q.x,1.,-q.y)),V=normalize(cameraPosition-w);
  float h=(w.y-past)/kuch; vec3 c=mix(chuqur,sayoz,clamp(h*.28+.36+N.x*.25,0.,1.)); float qirgoq=0.;
  if(past==0.){ float d=texture2D(qirgoqR,w.xz/${DUNYO}.+.5).r*${QK}.; if(d<26.){ c=mix(c,vec3(.12,.72,.66)*(.35+ufq.r*.65),smoothstep(26.,0.,d)*.75); float b=n(w.xz*.35); qirgoq=smoothstep(.55,.75,sin(d*.75+vaqt*1.3)*.5+.5-d*.055+b*.25); } }
  float f=pow(1.-max(0.,dot(N,V)),4.); c=mix(c,mix(ufq,tepa,.45),f*.55);
  c+=vec3(1.,.86,.6)*pow(max(0.,dot(reflect(-quyosh,N),V)),70.)*ufq.r*ufq.r*1.1;
  float kopik=smoothstep(.8,.95,h*.36+n(w.xz*.9+vaqt*.2)*.4+n(w.zx*2.6-vaqt*.3)*.22+(kuch-1.)*.25)*ya; c=mix(c,vec3(.93,.98,1.)*(.4+ufq.r*.6),clamp(max(kopik*.75,qirgoq*.85),0.,1.));
  c=mix(c,ufq,smoothstep(130.,360.,uz)); gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` });
const suvGeo = (() => { const n = 104, p = [], ix = [], k = i => { const t = i / n * 2 - 1; return Math.sign(t) * (Math.abs(t) * 85 + Math.abs(t) ** 3 * 340); };      // markazda zich, chetda siyrak to'r
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) p.push(k(i), 0, k(j)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; })();

function sahnaYasa(soyaKengligi) {
  const s = new THREE.Scene(); s.fog = new THREE.Fog(HOZIR.ufq, 130, 380); s.fog.color = HOZIR.ufq;
  const osmon = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), osmonMat), suv = new THREE.Mesh(suvGeo, suvMat), atrof = new THREE.HemisphereLight('#dcecff', '#5a6a60', 1.7), nur = new THREE.DirectionalLight('#ffe2b0', 2.5);
  osmon.renderOrder = -2; osmon.frustumCulled = suv.frustumCulled = false; nur.castShadow = true; nur.shadow.mapSize.set(1024, 1024); nur.shadow.bias = -.0012; nur.shadow.normalBias = .06;
  const c = nur.shadow.camera; c.left = c.bottom = -soyaKengligi; c.right = c.top = soyaKengligi; c.near = 1; c.far = 260; s.add(osmon, suv, atrof, nur, nur.target);
  return { s, osmon, atrof, nur };
}
const dengiz = sahnaYasa(62), jangS = sahnaYasa(17);
OROLLAR.forEach((o, i) => dengiz.s.add(M.orol(o, i + 1)));

// ── Zarralar: uchqun, tutun, ko'pik ──
class Zarralar {
  constructor(sahna, soni) { this.n = soni; this.r = []; this.o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: .12 }), soni); this.o.frustumCulled = false; this.o.setColorAt(0, new THREE.Color()); this.o.count = 0; sahna.add(this.o); }
  qosh(x, y, z, rang, vx, vy, vz, umr, olcham, tur = 'uchqun') { if (this.r.length >= this.n) this.r.shift(); this.r.push({ x, y, z, vx, vy, vz, umr, bosh: umr, olcham, tur, c: Zarralar.rang[rang] ??= new THREE.Color(rang), a: rnd(0, 6) }); }
  portla(x, y, z, rang, soni, tez, olcham, tur, umr = .8) { for (let i = 0; i < soni; i++) this.qosh(x, y, z, rang, rnd(-1, 1) * tez, rnd(.1, 1.2) * tez, rnd(-1, 1) * tez, rnd(.5, 1) * umr, olcham * rnd(.6, 1.3), tur); }
  yur(dt, vaqt, kuch) {
    this.r = this.r.filter(p => (p.umr -= dt) > 0); this.o.count = this.r.length;
    this.r.forEach((p, i) => { const f = p.umr / p.bosh; let s = p.olcham * f, sy = s;
      if (p.tur === 'uchqun') p.vy -= 14 * dt; else if (p.tur === 'tutun') { const k = Math.exp(-2.2 * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k + dt * .8; s = sy = p.olcham * Math.sin(Math.min(1, (1 - f) * 3 + .25) * 1.57) * Math.min(1, f * 1.8); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.tur === 'kopik') { p.y = balandlik(p.x, p.z, vaqt, kuch) + .05; s = p.olcham * (1.6 - f * .8) * Math.min(1, f * 2.5); sy = .1; }
      O.position.set(p.x, p.y, p.z); O.rotation.set(p.tur === 'kopik' ? 0 : p.a, p.a, 0); O.scale.set(s, sy, s); O.updateMatrix(); this.o.setMatrixAt(i, O.matrix); this.o.setColorAt(i, p.c); });
    this.o.instanceMatrix.needsUpdate = this.o.instanceColor.needsUpdate = true;
  }
}
Zarralar.rang = {};
const O = new THREE.Object3D(), zd = new Zarralar(dengiz.s, 1100), zj = new Zarralar(jangS.s, 400);
const oqMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.42, 1), new THREE.MeshLambertMaterial(), 160); oqMesh.frustumCulled = false; oqMesh.setColorAt(0, new THREE.Color()); dengiz.s.add(oqMesh);
const oqRang = { yadro: new THREE.Color('#1c1c22'), zanjir: new THREE.Color('#aab0b8'), sochma: new THREE.Color('#e0b060'), siyoh: new THREE.Color('#5a1f6a') };
const chaqnash = [0, 1].map(() => { const l = new THREE.PointLight('#ffb050', 0, 40, 1.4); dengiz.s.add(l); return l; }); let chaqIdx = 0;

// ── Otish maydoni (ikki yondagi yelpig'ich) va paypas belgisi ──
const yelpigich = (() => { const p = [], B = SOZLAMA.otishBurchagi, n = 14; for (let i = 0; i < n; i++) { const a = -B + i / n * 2 * B, b = -B + (i + 1) / n * 2 * B, q = (r, u) => [Math.sin(u) * r, 0, Math.cos(u) * r]; for (const v of [q(.12, a), q(1, a), q(1, b), q(.12, a), q(1, b), q(.12, b)]) p.push(...v); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; })();
const yoylar = [0, 1].map(i => [0, 1].map(() => { const o = new THREE.Mesh(yelpigich, new THREE.MeshBasicMaterial({ transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, fog: false })); o.visible = false; o.renderOrder = 2; dengiz.s.add(o); return o; }));
const belgiGeo = new THREE.RingGeometry(.82, 1, 36).rotateX(-Math.PI / 2), izGeo = new THREE.RingGeometry(1.05, 2.05, 18, 1, -1.1, 2.2).rotateX(-Math.PI / 2);

// ── Kameralar ──
const kam = [0, 1].map(() => ({ c: new THREE.PerspectiveCamera(52, 1, .5, 900), a: 0, burilish: 0, qolda: 0, qoldaKut: 0, yaqin: false, silkin: 0 })), jc = new THREE.PerspectiveCamera(46, 1, .3, 900); let uzoqlik = 1, jx = 0, jsilkin = 0, darrov = true;
export let oynalar = [];                                      // [{x,y,w,h,c,i}] — HUD shu bo'yicha chizadi
export function kameraBur(dx) { kam[0].qolda = qis(kam[0].qolda - dx * .006, -3, 3); kam[0].qoldaKut = 2.5; }
export function kameraYaqin(d) { uzoqlik = qis(uzoqlik + d, .65, 1.6); }
let piksel = SOZLAMA.piksel, kadrVaqti = 0, kadrSoni = 0;
export function olcham() { render.setPixelRatio(1); render.setSize(Math.ceil(innerWidth * devicePixelRatio / piksel), Math.ceil(innerHeight * devicePixelRatio / piksel), false); }
/** Kompyuter ulgurmasa, rasm aniqligini biroz pasaytiradi (SOZLAMA.engYirik gacha) */
export function tezlikniMosla(dt) {
  if (document.hidden || dt >= .05) return; kadrVaqti += dt; if (++kadrSoni < 90) return;
  const o = kadrVaqti / kadrSoni; kadrVaqti = kadrSoni = 0; if (o > .024 && piksel < SOZLAMA.engYirik) { piksel = Math.min(SOZLAMA.engYirik, piksel * 1.2); olcham(); }
}
addEventListener('resize', olcham); olcham();
const v = new THREE.Vector3();
export function ekranda(o, x, y, z) { v.set(x, y, z).project(o.c); return { x: o.x + (v.x + 1) / 2 * o.w, y: o.y + (1 - v.y) / 2 * o.h, old: v.z < 1 }; }

function dengizKamera(G, i, dt, menyu) {
  const k = kam[i], p = G.oyinchilar[i], K = suvU.kuch.value; k.silkin = Math.max(0, k.silkin - dt * 1.6); k.qoldaKut -= dt; if (k.qoldaKut < 0) k.qolda *= Math.exp(-2.5 * dt);
  if (menyu) { k.a = G.vaqt * .08 + 2.4; const r = 34; k.c.position.set(p.x + Math.sin(k.a) * r, 9, p.z + Math.cos(k.a) * r); k.c.lookAt(p.x, 5, p.z); return; }
  // jang paytida kamera dushman tomonga biroz buriladi
  let e = null, m = 72; for (const q of [...G.dushmanlar, ...G.oyinchilar, ...(G.kraken?.holat === 'bosh' ? [G.kraken.bosh] : [])]) if (q !== p && q.tirik !== false && q.jamoa !== p.jamoa && masofa(q, p) < m && (q.tur !== 'savdo' || q.korpus < q.toliqKorpus)) { m = masofa(q, p); e = q; }
  const kerak = e ? qis(farq(Math.atan2(e.x - p.x, e.z - p.z) - p.a), -1.6, 1.6) * .75 * Math.min(1, (72 - m) / 20) : 0;
  k.burilish += (kerak - k.burilish) * (darrov ? 1 : Math.min(1, dt * 1.3)); k.a += farq(p.a - k.a) * (darrov ? 1 : Math.min(1, dt * 2.6));
  const a = k.a + k.burilish + k.qolda, r = (p.uzun * 1.35 + 12) * uzoqlik, s = k.silkin, cx = p.x - Math.sin(a) * r, cz = p.z - Math.cos(a) * r;
  let y = p.uzun * .62 + 6 + (uzoqlik - 1) * 10; for (const o of OROLLAR) { const d = Math.hypot(cx - o.x, cz - o.z); if (d < o.r * 1.1) y = Math.max(y, 8 + (1 - d / o.r / 1.1) * o.r * .9); }
  k.y = darrov || !k.y ? y : k.y + (y - k.y) * Math.min(1, dt * 3); k.c.position.set(cx + rnd(-s, s) * .5, Math.max(k.y, balandlik(cx, cz, G.vaqt, K) + 2) + rnd(-s, s) * .4, cz); k.c.lookAt(p.x + Math.sin(a) * 9, 4.2, p.z + Math.cos(a) * 9);
}

// ── Obyektlarni moslash ──
const olam = { kema: new Map(), bochka: new Map(), paypas: new Map(), jangchi: new Map(), kutuvchi: new Map(), uchuvchi: new Map() }; let bosh = null, palubalar = [], izlar = [];
function moslash(nom, sahna, royxat, yasa, joyla, kalit = o => o.id) {
  const r = olam[nom], bor = new Set(); for (const o of royxat) { const k = kalit(o); bor.add(k); let m = r.get(k); if (!m) { r.set(k, m = yasa(o)); sahna.add(m); } joyla(m, o); }
  for (const [k, m] of r) if (!bor.has(k)) { ochir(sahna, m); r.delete(k); }
}
function ochir(s, m) { s.remove(m); m.traverse(c => { if (c.geometry?.attributes.color) c.geometry.dispose(); }); }
export function tozala() {
  for (const [n, r] of Object.entries(olam)) { for (const m of r.values()) ochir(n === 'jangchi' || n === 'kutuvchi' ? jangS.s : dengiz.s, m); r.clear(); }
  if (bosh) { ochir(dengiz.s, bosh); bosh = null; } zd.r = []; zj.r = []; palubaOchir(); darrov = true; kam.forEach(k => { k.qolda = k.burilish = 0; });
}
function palubaOchir() { for (const p of palubalar) ochir(jangS.s, p); palubalar = []; for (const i of izlar) jangS.s.remove(i.o); izlar = []; for (const r of [olam.jangchi, olam.kutuvchi]) { for (const m of r.values()) { if (m.userData.arqon) jangS.s.remove(m.userData.arqon); ochir(jangS.s, m); } r.clear(); } }

const belgilar = new Map();
function kemaJoyla(m, k, G, dt) {
  const K = suvU.kuch.value, t = G.vaqt, f = k.uzun * .4, s = k.eni * .45, sa = Math.sin(k.a), ca = Math.cos(k.a), old = balandlik(k.x + sa * f, k.z + ca * f, t, K), orqa = balandlik(k.x - sa * f, k.z - ca * f, t, K), ong = balandlik(k.x - ca * s, k.z + sa * s, t, K), chap = balandlik(k.x + ca * s, k.z - sa * s, t, K);
  m.position.set(k.x, (old + orqa + ong + chap) / 4 * .8, k.z); m.rotation.order = 'YXZ'; let rx = -Math.atan2(old - orqa, f * 2) * .8, rz = Math.atan2(chap - ong, s * 2) * .45 - k.burTez * k.tez * .018;
  if (!k.tirik) { const c = Math.min(1, k.chok / 6); m.position.y -= c * c * k.uzun * 1.1; rx -= c * .9; rz += c * .7; if (Math.random() < dt * 14) zd.qosh(k.x + rnd(-4, 4), m.position.y + 3, k.z + rnd(-4, 4), '#4a4650', 0, 3, 0, 1.6, 2.4, 'tutun'); }
  m.rotation.set(rx, k.a, rz); m.visible = !(k.himoya > 0 && k.tirik && Math.sin(t * 16) > .55);
  const ochiq = otishda(G) && (k === G.jang.kema || k === G.jang.hujumchi) ? 0 : k.yelkanH;           // abordajda yelkan yig'iladi, odamlar ko'rinsin
  m.userData.och = (m.userData.och ?? ochiq) + (ochiq - (m.userData.och ?? ochiq)) * Math.min(1, dt * 4); M.yelkanSozla(m, m.userData.och, k.yelkan);
  for (const b of m.userData.bayroqlar) b.rotation.y = G.shamol.a - k.a - Math.PI / 2 + Math.sin(t * 5 + k.id) * .18;
  if (k.tirik && k.tez > 2 && dt) {                                                                    // orqadagi ko'pik va tumshuqdagi sachratqi
    m.userData.iz = (m.userData.iz ?? 0) + k.tez * dt; while (m.userData.iz > .8) { m.userData.iz -= .8; for (const q of [-1, 1]) { const y = q * k.eni * rnd(.18, .4), b = k.uzun * .46 + rnd(-.6, .6); zd.qosh(k.x - sa * b + ca * y, 0, k.z - ca * b - sa * y, '#d5eef2', ca * q * rnd(.4, 1.3), 0, -sa * q * rnd(.4, 1.3), rnd(1.4, 2.8), k.eni * rnd(.08, .17), 'kopik'); } }
    if (k.tez > 7 && Math.random() < dt * 22) { const q = Math.random() < .5 ? 1 : -1; zd.qosh(k.x + sa * k.uzun * .5, m.position.y + .8, k.z + ca * k.uzun * .5, '#ffffff', ca * q * 4 + sa * 3, rnd(2, 5), -sa * q * 4 + ca * 3, .6, .5); }
  }
  if (k.tirik && k.korpus < k.toliqKorpus * .4 && Math.random() < dt * 9) { const q = Math.random() < .4; zd.qosh(k.x + rnd(-1, 1) * k.eni * .3 - sa * rnd(-3, 3), m.position.y + 3, k.z + rnd(-2, 2), q ? '#ff9a3a' : '#3c3a42', 0, q ? 3 : 2.5, 0, q ? .6 : 2, q ? .9 : 1.8, 'tutun'); }
}
function dengizChiz(G, dt, menyu) {
  const K = suvU.kuch.value;
  moslash('kema', dengiz.s, [...G.oyinchilar, ...G.dushmanlar], M.kema, (m, k) => kemaJoyla(m, k, G, dt), k => `${k.id}-${k.nom}`);
  moslash('bochka', dengiz.s, G.bochkalar, M.bochka, (m, b) => { m.position.set(b.x, balandlik(b.x, b.z, G.vaqt, K) + .1, b.z); m.rotation.set(Math.sin(G.vaqt * 1.7 + b.id) * .4, b.id, Math.cos(G.vaqt * 1.3 + b.id) * .3); m.visible = b.umr > 6 || Math.sin(b.umr * 12) > 0; });
  let n = 0; for (const o of G.oqlar) if (o.kech <= 0 && n < 160) { O.position.set(o.x, o.y, o.z); O.rotation.set(0, 0, 0); O.scale.setScalar(o.siyoh ? 3 : o.oq === 'sochma' ? .7 : 1); O.updateMatrix(); oqMesh.setMatrixAt(n, O.matrix); oqMesh.setColorAt(n++, oqRang[o.siyoh ? 'siyoh' : o.oq]); if (dt && Math.random() < .35) zd.qosh(o.x, o.y, o.z, o.siyoh ? '#7a3a8a' : '#c8c4c0', 0, 0, 0, .5, o.siyoh ? 1.3 : .5, 'tutun'); }
  oqMesh.count = n; oqMesh.instanceMatrix.needsUpdate = oqMesh.instanceColor.needsUpdate = true;
  const T = G.kraken;
  moslash('paypas', dengiz.s, T?.paypaslar ?? [], M.paypas, (m, p) => {
    m.position.set(p.x, -21 * (1 - p.chiq) ** 1.5 + balandlik(p.x, p.z, G.vaqt, K) - 1.5, p.z); m.rotation.y = p.a; const uz = p.nx === undefined ? 1 : qis(Math.hypot(p.nx - p.x, p.nz - p.z) / 15, .75, 1.4); let egil = .09, tub = 0, cho = 1;
    if (p.holat === 'shayla') { const q = Math.min(1, p.t / 1.2); egil = .09 - q * .2; tub = -.3 * q; } else if (p.holat === 'zarba') { const q = p.t < .16 ? p.t / .16 : p.t < .75 ? 1 : Math.max(0, 1 - (p.t - .75) / .55); egil = .09 - .06 * q; tub = 1.45 * q; cho = 1 + (uz - 1) * q; }
    m.scale.set(1, cho, 1); m.userData.bogin.forEach((b, i) => { b.rotation.x = (i ? egil : tub) + Math.sin(G.vaqt * 2.2 + i * .6 + p.id) * .07; b.rotation.z = Math.sin(G.vaqt * 1.6 + i * .5 + p.id * 2) * .09; }); m.children[0].scale.setScalar(p.zarba > 0 ? 1.1 : 1);
    if (dt && Math.random() < dt * 8) zd.qosh(p.x + rnd(-3, 3), 0, p.z + rnd(-3, 3), '#e4f6f8', rnd(-1, 1), 0, rnd(-1, 1), 1.4, 1.4, 'kopik');
  });
  const kerak = new Set(); for (const p of T?.paypaslar ?? []) if (p.holat === 'shayla' && p.jon > 0) { kerak.add(p.id); let b = belgilar.get(p.id); if (!b) { b = new THREE.Mesh(belgiGeo, new THREE.MeshBasicMaterial({ color: '#ff4030', transparent: true, depthTest: false, depthWrite: false, fog: false })); b.renderOrder = 3; dengiz.s.add(b); belgilar.set(p.id, b); } b.position.set(p.nx, 1, p.nz); b.scale.setScalar(8.5 * (1.5 - .5 * Math.min(1, p.t))); b.material.opacity = .45 + .4 * Math.sin(G.vaqt * 16); }
  for (const [id, b] of belgilar) if (!kerak.has(id)) { dengiz.s.remove(b); b.material.dispose(); belgilar.delete(id); }
  if (T) { const B = T.bosh; if (!bosh) { bosh = M.krakenBosh(); dengiz.s.add(bosh); } bosh.visible = B.chiq > 0; const c = B.zarba > 0 ? 1.04 : 1; bosh.scale.setScalar(c); bosh.position.set(B.x, -24 * (1 - B.chiq) + Math.sin(G.vaqt * 1.5) * .6 - 1, B.z); bosh.rotation.set(Math.sin(G.vaqt * 1.1) * .06, B.a ?? 0, Math.sin(G.vaqt * .9) * .05); if (B.chiq > .1 && Math.random() < dt * 30) { const a = rnd(0, 6.28); zd.qosh(B.x + Math.sin(a) * 10, 0, B.z + Math.cos(a) * 10, '#e4f6f8', Math.sin(a) * 2, 0, Math.cos(a) * 2, 1.5, 2, 'kopik'); } }
  G.oyinchilar.forEach((p, i) => { for (const t of [0, 1]) { const o = yoylar[i][t]; o.userData.kor = !menyu && p.tirik && [...G.dushmanlar, ...G.oyinchilar].some(e => e.jamoa !== p.jamoa && e.tirik && masofa(e, p) < 95) || (T && T.holat !== 'oldi' && p.tirik); if (!o.userData.kor) continue; const y = yondagi(G, p, t); o.position.set(p.x, 1.1, p.z); o.rotation.y = p.a + (t ? -1 : 1) * Math.PI / 2; o.scale.setScalar(uzoqligi(p)); o.material.color.set(p.qayta[t] > 0 ? '#5a6068' : y ? '#ff5a3a' : '#ffffff'); o.material.opacity = p.qayta[t] > 0 ? .09 : y ? .25 : .1; } });
  otishChiz(G);
  for (const l of chaqnash) l.intensity *= Math.exp(-12 * dt);
  zd.yur(dt, G.vaqt, K);
}

// ── Kemadan kemaga arqonda uchib o'tish (dengiz sahnasida) ──
const arqonMat = new THREE.MeshLambertMaterial({ color: '#d8b67a' }), arqonGeo = new THREE.BoxGeometry(1, 1, 1), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
function arqonTort(o, a, b, yogon) { o.position.copy(a).add(b).multiplyScalar(.5); o.scale.set(yogon, yogon, a.distanceTo(b)); o.lookAt(b); }
const ilmoq = Array.from({ length: 4 }, () => { const o = new THREE.Mesh(arqonGeo, arqonMat); o.visible = false; dengiz.s.add(o); return o; });
function otishChiz(G) {
  const bor = otishda(G), D = G.jang; ilmoq.forEach(o => { o.visible = bor; });
  const odam = !bor ? [] : D.qarshi ? D.jangchilar.filter(f => f.oyinchi === D.hujumchi.oyinchi) : D.jangchilar.filter(f => !f.jamoa);
  let k, e, T, sa, ca, y;
  if (bor) {
    k = D.hujumchi; e = D.kema; y = D.yon; T = SOZLAMA.otishVaqti - D.otishKut; sa = Math.sin(k.a); ca = Math.cos(k.a);
    // l — kema bo'ylab, s — dushman tomonga siljish
    const nuqta = (v, q, l, s, h) => v.set(q.x + sa * l + ca * y * s, h, q.z + ca * l - sa * y * s), dk = 1.45 * k.eni / 4.6, de = 1.45 * e.eni / 4.6, L = Math.min(k.uzun, e.uzun);
    const ky = balandlik(k.x, k.z, G.vaqt, suvU.kuch.value) * .8, ey = balandlik(e.x, e.z, G.vaqt, suvU.kuch.value) * .8;
    ilmoq.forEach((o, i) => { const l = (i / 3 - .5) * L * .6, q = qis((T - .25 - i * .08) / .4, 0, 1); nuqta(a3, k, l, k.eni * .48, ky + dk + .6); nuqta(b3, e, l + 1, -e.eni * .48, ey + de + .6); b3.lerpVectors(a3, b3, q); b3.y += Math.sin(q * Math.PI) * 1.5; o.visible = q > .02; if (o.visible) arqonTort(o, a3, b3, .09); });
    olam.uchuvchi.nuqta = (f, i, n) => { const l = ((i + .5) / n - .5) * L * .62, q = qis((T - .75 - i * .2) / 1.05, 0, 1), s = q * q * (3 - 2 * q); nuqta(a3, k, l, k.eni * .32, ky + dk); nuqta(b3, e, l, -e.eni * .18, ey + de); const tepa = new THREE.Vector3().addVectors(a3, b3).multiplyScalar(.5); tepa.y = Math.max(ky, ey) + k.uzun * .62; a3.lerp(b3, s); a3.y += Math.sin(q * Math.PI) * 2.6; return { q, tepa, joy: a3 }; };
  }
  moslash('uchuvchi', dengiz.s, odam, f => { const g = M.jangchi(f), r = new THREE.Mesh(arqonGeo, arqonMat); r.name = 'arqon'; g.scale.setScalar(1.05); const o = new THREE.Group(); o.add(g, r); return o; }, (o, f) => {
    const { q, tepa, joy } = olam.uchuvchi.nuqta(f, odam.indexOf(f), odam.length), [g, r] = o.children, uch = q > 0 && q < 1;
    g.position.copy(joy); g.rotation.y = Math.atan2(ca * y, -sa * y); M.qiyofa(g, { id: f.id, holat: uch ? 'uchish' : q ? 'shayla' : 'erkin', t: 1, yur: 0 }, G.vaqt); r.visible = uch; if (uch) { b3.copy(joy); b3.y += 2.1; arqonTort(r, b3, tepa, .07); }
  });
}
function otishKamera(G) {
  const { kema: e, hujumchi: k, yon, otishKut } = G.jang, c = kam[0].c, t = 1 - otishKut / SOZLAMA.otishVaqti, a = k.a + yon * (.5 - t * .28), r = 15 + k.uzun * .5 - t * 3, x = (k.x + e.x) / 2, z = (k.z + e.z) / 2;
  c.position.set(x - Math.sin(a) * r, 9.5 - t * 1.5, z - Math.cos(a) * r); c.lookAt(x, 2.6, z);
}

// ── Abordaj sahnasi ──
export function jangBoshla(G) {
  palubaOchir(); const D = G.jang, a = M.paluba(D.kema.tur), b = M.paluba(D.hujumchi.tur); b.position.set(-1.5, -.4, -11.4); jangS.s.add(a, b); palubalar = [a, b]; jx = 0;
}
function jangChiz(G, dt) {
  const D = G.jang, t = D.vaqt;
  moslash('jangchi', jangS.s, D.jangchilar, M.jangchi, (m, f) => {
    let x = f.x, y = 0, z = f.z; if (f.holat === 'uchish') { const q = qis(f.t / UCHISH_VAQTI, 0, 1), e = q * q * (3 - 2 * q); const b = f.bosh ?? { x: f.x, z: -9.5 }; x = b.x + (f.x - b.x) * e; z = b.z + (f.z - b.z) * e; y = Math.sin(q * Math.PI) * 2.6 + (1 - q) * -.4; if (!m.userData.arqon) { m.userData.arqon = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 1), new THREE.MeshLambertMaterial({ color: '#c9a66b' })); jangS.s.add(m.userData.arqon); } const r = m.userData.arqon; v.set(x * .6, 13, -5); r.position.set((x + v.x) / 2, (y + 2.1 + v.y) / 2, (z + v.z) / 2); r.scale.z = Math.hypot(x - v.x, y + 2.1 - v.y, z - v.z); r.lookAt(v); }
    else if (m.userData.arqon) { jangS.s.remove(m.userData.arqon); m.userData.arqon = null; }
    m.position.set(x, y, z); const a = Math.atan2(f.nx, f.nz); m.rotation.y = f.holat === 'uchish' ? 0 : darrov ? a : m.rotation.y + farq(a - m.rotation.y) * Math.min(1, dt * 16); M.qiyofa(m, f, t);
    if (f.holat === 'oldi' && f.t > 3 && f.tur !== 'oyinchi') m.position.y = -(f.t - 3) * .5;
  });
  // kemangizda navbat kutayotgan dengizchilar qilich silkitib turadi
  moslash('kutuvchi', jangS.s, D.zaxira, z => { const m = M.jangchi({ id: z.id, tur: 'ittifoq' }); m.traverse(o => { o.castShadow = false; }); return m; }, (m, z) => { const j = kutishJoyi(z.joy), sakra = Math.max(0, Math.sin(t * 5 + z.joy * 1.7)) * .22; m.position.set(j.x, -.4 + sakra, j.z); m.rotation.y = Math.sin(z.joy * 2.3) * .3; M.qiyofa(m, { id: z.id, holat: 'shayla', t: 1 + Math.sin(t * 5 + z.joy) * .1, yur: 0 }, t); });
  for (const i of izlar) { i.t += dt; i.o.material.opacity = Math.max(0, .75 * (1 - i.t / .16)); i.o.scale.setScalar(1 + i.t * 1.2); if (i.t > .16) { jangS.s.remove(i.o); i.o.material.dispose(); } } izlar = izlar.filter(i => i.t <= .16);
  zj.yur(dt, t, 1);
  const o = D.jangchilar.filter(f => f.tur === 'oyinchi' && f.holat !== 'oldi'), n = o.length ? o : D.jangchilar.filter(f => f.tur === 'oyinchi'), x = n.reduce((s, f) => s + f.x, 0) / n.length, keng = n.length > 1 ? Math.abs(n[0].x - n[1].x) : 0;
  jx += (x * .75 - jx) * Math.min(1, dt * 4); jsilkin = Math.max(0, jsilkin - dt * 2.4); const s = jsilkin * .3, kir = qis(1 - t / 1.8, 0, 1), tik = Math.max(1, 1.35 / jc.aspect), r = (11.5 + keng * .35) * tik;
  for (const p of palubalar) p.rotation.x = Math.sin(t * .8 + (p === palubalar[1] ? 1 : 0)) * .012;
  jc.position.set(jx + kir * 7 + rnd(-s, s), 6.6 * tik + kir * 2.5 + rnd(-s, s), r + kir * 3); jc.lookAt(jx, 1 + kir, -1.2);
}

export function hodisaKorsat(h, G) {
  const silkit = (k, s) => { const i = k?.oyinchi; if (i !== undefined) kam[i].silkin = Math.max(kam[i].silkin, s); }, f = h.f;
  switch (h.tur) {
    case 'topOtdi': for (let i = 0; i < 5; i++) zd.qosh(h.x, h.y, h.z, i ? '#d9d4cc' : '#ffb040', h.vx * rnd(.1, .3), rnd(0, 1.5), h.vz * rnd(.1, .3), rnd(.7, 1.5), rnd(1, 2), 'tutun'); { const l = chaqnash[chaqIdx ^= 1]; l.position.set(h.x, h.y + 1, h.z); l.intensity = 260; } break;
    case 'tegdi': zd.portla(h.x, h.y, h.z, h.oq === 'kraken' ? '#b04aa0' : h.oq === 'siyoh' ? '#5a1f6a' : '#9a6a3a', 9, 6, .5); zd.portla(h.x, h.y, h.z, '#ffb040', 4, 4, .7, 'tutun', .5); silkit(h.k, .5); break;
    case 'suvga': zd.portla(h.x, .3, h.z, '#f2fbff', 7, 5, .6); zd.qosh(h.x, 0, h.z, '#e4f6f8', 0, 0, 0, 1.2, 2, 'kopik'); break;
    case 'yergaTushdi': zd.portla(h.x, h.y, h.z, '#d8c48a', 8, 5, .5); break;
    case 'toqnashdi': zd.portla(h.x, 2, h.z, '#9a6a3a', 16, 7, .6); G.oyinchilar.forEach(p => masofa(p, h) < 20 && silkit(p, .9)); break;
    case 'orolga': silkit(h.k, .5); break;
    case 'chokdi': zd.portla(h.k.x, 3, h.k.z, '#ff9a3a', 24, 9, 1.4, 'tutun', 1); zd.portla(h.k.x, 3, h.k.z, '#7a4a28', 26, 11, .7, 'uchqun', 1.6); zd.portla(h.k.x, 4, h.k.z, '#3a3840', 14, 5, 3, 'tutun', 2.4); G.oyinchilar.forEach(p => masofa(p, h.k) < 60 && silkit(p, .8)); break;
    case 'yigdi': zd.portla(h.x, 1.5, h.z, '#ffd257', 12, 5, .4); break;
    case 'paypasUrdi': { const p = h.p, n = 14; for (let i = 0; i < n; i++) zd.portla(p.x + (p.nx - p.x) * i / n * 1.1, .5, p.z + (p.nz - p.z) * i / n * 1.1, '#f2fbff', 4, 7, .9); G.oyinchilar.forEach(q => masofa(q, { x: p.nx, z: p.nz }) < 25 && silkit(q, 1.2)); break; }
    case 'paypasOldi': zd.portla(h.p.x, 6, h.p.z, '#8a4386', 24, 8, .9); break;
    case 'krakenUygondi': case 'boshChiqdi': case 'krakenOldi': G.oyinchilar.forEach(p => silkit(p, 1.4)); if (h.tur === 'krakenOldi') zd.portla(G.kraken.bosh.x, 8, G.kraken.bosh.z, '#a85aa0', 90, 14, 1.4, 'uchqun', 2); break;
    case 'tupurdi': zd.portla(h.x, 7, h.z, '#5a1f6a', 14, 6, 1); break;
    case 'silkidi': { const o = new THREE.Mesh(izGeo, new THREE.MeshBasicMaterial({ color: f.jamoa ? '#ffc0a0' : '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide })); o.position.set(f.x, 1.25, f.z); o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(f.nx, f.nz) - Math.PI / 2; o.rotation.x = f.ogir ? .9 : (f.kombo ? .35 : -.25); jangS.s.add(o); izlar.push({ o, t: -.05 }); break; }
    case 'kesdi': zj.portla(f.x, 1.2, f.z, '#ffe6a0', h.ogir ? 14 : 7, 4, .13, 'uchqun', .4); zj.portla(f.x, 1.2, f.z, f.jamoa ? '#e0503a' : '#ff8a5a', 5, 3, .12, 'uchqun', .5); jsilkin = Math.max(jsilkin, h.ogir ? .7 : f.tur === 'oyinchi' ? .5 : .2); break;
    case 'tosildi': case 'parri': { const x = (f.x + h.g.x) / 2, z = (f.z + h.g.z) / 2; zj.portla(x, 1.4, z, h.tur === 'parri' ? '#ffffff' : '#ffd060', h.tur === 'parri' ? 26 : 9, h.tur === 'parri' ? 7 : 4, .1, 'uchqun', .45); if (h.tur === 'parri') jsilkin = .5; break; }
    case 'tosiqSindi': jsilkin = .7; break;
    case 'dumala': case 'tushdi': zj.portla(f.x, .1, f.z, '#d8c8a8', 6, 1.6, .3, 'tutun', .5); break;
    case 'oqOtdi': zj.portla(f.x + f.nx * .9, 1.4, f.z + f.nz * .9, '#e0dcd4', 9, 2, .4, 'tutun', .9); zj.portla(f.x + f.nx * .9, 1.4, f.z + f.nz * .9, '#ffb040', 6, 5, .14, 'uchqun', .25); jsilkin = .5; break;
  }
}

export function chiz(G, dt, menyu = false) {
  const b = G.boron, u = suvU; u.vaqt.value = G.holat === 'jang' ? G.vaqt + G.jang.vaqt : G.vaqt; u.kuch.value = 1 + b * .6; for (const k in HOZIR) HOZIR[k].lerpColors(JUFT[k][0], JUFT[k][1], b);
  const uchish = otishda(G), jang = G.holat === 'jang' && !uchish, S = jang ? jangS : dengiz, W = render.domElement.width, H = render.domElement.height, EW = innerWidth, EH = innerHeight;
  S.atrof.intensity = 1.7 - b * .5 + (b > .6 && Math.random() < dt * .25 ? 6 : 0); S.nur.intensity = 2.5 - b * 1.7;
  if (jang) { jc.aspect = EW / EH; jc.updateProjectionMatrix(); jangChiz(G, dt); oynalar = [{ x: 0, y: 0, w: EW, h: EH, c: jc, i: 0 }]; }
  else {
    const n = menyu || uchish ? 1 : G.kishi, yon = EW > EH; dengizChiz(G, dt, menyu); oynalar = [];
    for (let i = 0; i < n; i++) { const o = { x: yon && n > 1 ? i * EW / 2 : 0, y: !yon && n > 1 ? i * EH / 2 : 0, w: yon ? EW / n : EW, h: yon ? EH : EH / n, c: kam[i].c, i }; o.c.aspect = o.w / o.h; o.c.fov = o.w < o.h ? 68 : 54; o.c.updateProjectionMatrix(); if (uchish) otishKamera(G); else dengizKamera(G, i, dt, menyu); oynalar.push(o); }
  }
  darrov = false; render.setScissorTest(oynalar.length > 1); render.clear();
  for (const o of oynalar) {
    const x = Math.round(o.x / EW * W), w = Math.round(o.w / EW * W), h = Math.round(o.h / EH * H), y = H - Math.round(o.y / EH * H) - h; render.setViewport(x, y, w, h); render.setScissor(x, y, w, h);
    o.c.updateMatrixWorld(); S.osmon.position.copy(o.c.position); u.past.value = jang ? -3.4 : 0; u.joy.value.set(Math.round(o.c.position.x), Math.round(o.c.position.z));
    const m = jang ? { x: jx, z: 0 } : G.oyinchilar[o.i]; S.nur.target.position.set(m.x, 0, m.z); S.nur.position.set(m.x, 0, m.z).addScaledVector(quyosh, jang ? 40 : 120); S.nur.target.updateMatrixWorld();
    if (!jang) yoylar.forEach((r, i) => r.forEach(q => { q.visible = !uchish && i === o.i && q.userData.kor; }));
    render.render(S.s, o.c);
  }
}
