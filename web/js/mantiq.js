// ───────────── O'YIN QOIDALARI: dengiz (rasmsiz, faqat hisob-kitob) ─────────────
// Burchak a: kema (sin a, cos a) tomonga qaragan. O'ng yon: (-cos a, sin a).
import { SOZLAMA, DARAJALAR, KEMALAR, DUSHMANLAR, OQLAR, OQ_TARTIBI, DOKON, OROLLAR } from './sozlama.js';
import { balandlik } from './tolqin.js';
import * as Kr from './kraken.js';
import * as Ql from './qilich.js';

const rnd = (a, b) => a + Math.random() * (b - a), qis = (v, a, b) => Math.max(a, Math.min(b, v));
export const masofa = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const farq = a => Math.atan2(Math.sin(a), Math.cos(a));       // burchakni -π..π oralig'iga keltiradi
const XAZINA = OROLLAR.find(o => o.tur === 'xazina'), PORTLAR = OROLLAR.filter(o => o.tur === 'port');
let ID = 1;

function kemaYasa(tur, d, x, z, a, o = {}) {
  return { id: ID++, tur, nom: d.nom, x, z, a, tez: 0, yelkanH: 1, uzun: d.uzun, eni: d.eni, masht: d.masht, tezlik: d.tezlik, burilish: d.burilish, burTez: 0,
    korpus: d.korpus, toliqKorpus: d.korpus, yelkan: 100, ekipaj: d.ekipaj, toliqEkipaj: d.ekipaj, toplar: d.top, qayta: [0, 0], oq: 'yadro', jamoa: 1, tirik: true, chok: 0, himoya: 0, zarba: 0, ...o };
}
/** O'yinchi kemasining turi va kuchaytirishlardan kelib chiqqan ko'rsatkichlari */
function xususiyat(G) {
  const d = KEMALAR[G.kema], u = G.ust;
  return { ...d, korpus: Math.round(d.korpus * (1 + .2 * u.korpus)), top: d.top + u.top, tezlik: d.tezlik * (1 + .07 * u.yelkan) };
}

export function oyinYasa(daraja, rejim, saqlangan = null) {        // rejim: 'bir' | 'birga' | 'qarshi'
  const s = saqlangan ?? {}, kishi = rejim === 'bir' ? 1 : 2;
  const G = { daraja, rejim, kishi, holat: 'dengiz', vaqt: 0, oltin: s.oltin ?? 60, ochko: s.ochko ?? 0, shuhrat: s.shuhrat ?? 0, qism: s.qism ?? 0, kemalar: s.kemalar ?? SOZLAMA.kemalar,
    kema: s.kema ?? (rejim === 'qarshi' ? 'brig' : 'shxuna'), ust: { top: 0, yelkan: 0, korpus: 0, qilich: 0, jon: 0, toponcha: 0, ...s.ust }, olingan: s.olingan ?? 0,
    shamol: { a: rnd(0, 6.28), nishon: 0, kut: 0 }, boron: 0, boronKut: rnd(70, 110), oyinchilar: [], dushmanlar: [], oqlar: [], bochkalar: [], hodisalar: [], kraken: null, jang: null, chiqarKut: 1, ovchiKut: 40 };
  G.shamol.nishon = G.shamol.a;
  const d = xususiyat(G), p = PORTLAR[0];
  for (let i = 0; i < kishi; i++) {
    const [x, z, a] = rejim === 'qarshi' ? [i ? 45 : -45, -60, i ? -Math.PI / 2 : Math.PI / 2] : [p.x - 12 + i * 24, p.z - p.r - 22, Math.PI];
    G.oyinchilar.push(kemaYasa('oyinchi', d, x, z, a, { oyinchi: i, jamoa: rejim === 'qarshi' ? i : 0, yelkanH: 0 }));
  }
  if (rejim !== 'qarshi') { for (let i = 0; i < 4; i++) dushmanChiqar(G, 'savdo', i ? 130 : 85); dushmanChiqar(G, 'ovchi', 190); }
  return G;
}
export const saqlashUchun = G => ({ daraja: G.daraja, rejim: G.rejim, oltin: G.oltin, ochko: G.ochko, shuhrat: G.shuhrat, qism: G.qism, kemalar: G.kemalar, kema: G.kema, ust: G.ust, olingan: G.olingan });
export const unvon = G => Math.min(5, 1 + Math.floor(G.shuhrat / 6));          // boshingizga qo'yilgan mukofot darajasi: 1..5
const kemalar = G => [...G.oyinchilar, ...G.dushmanlar];

export function dushmanChiqar(G, tur, uzoq = 170) {
  const d = DUSHMANLAR[tur], k = DARAJALAR[G.daraja].jon * (tur === 'savdo' ? 1 : 1 + .1 * (unvon(G) - 1)) * (G.kishi === 2 ? 1.3 : 1);
  for (let i = 0; i < 40; i++) {
    const a = rnd(0, 6.28), m = G.oyinchilar[0], r = uzoq + rnd(0, 60), x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r;
    if (Math.hypot(x, z) > SOZLAMA.dunyo - 30 || OROLLAR.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 25) || G.oyinchilar.some(p => masofa(p, { x, z }) < uzoq * .8)) continue;
    const e = kemaYasa(tur, { ...d, korpus: Math.round(d.korpus * k) }, x, z, rnd(0, 6.28), { yelkanH: .7, maqsad: null });
    G.dushmanlar.push(e); return e;
  }
}

// ── Suzish ──
export function shamolKuchi(G, a) { const c = Math.cos(a - G.shamol.a); return c > 0 ? .88 + .24 * c : .88 + .4 * c; }
function suz(G, k, burish, dt) {
  const f = k.toliqEkipaj ? .7 + .3 * k.ekipaj / k.toliqEkipaj : 1;
  const nishon = k.tezlik * k.yelkanH * (.3 + .7 * k.yelkan / 100) * shamolKuchi(G, k.a);
  k.tez += (nishon - k.tez) * Math.min(1, dt * (nishon > k.tez ? .55 : .8));
  k.burTez += (burish * k.burilish * f * (.3 + .7 * Math.min(1, k.tez / 6)) - k.burTez) * Math.min(1, dt * 2.5);
  k.a += k.burTez * dt; k.x += Math.sin(k.a) * k.tez * dt; k.z += Math.cos(k.a) * k.tez * dt;
  k.qayta[0] = Math.max(0, k.qayta[0] - dt); k.qayta[1] = Math.max(0, k.qayta[1] - dt); k.himoya = Math.max(0, k.himoya - dt); k.zarba = Math.max(0, k.zarba - dt);
  const r = Math.hypot(k.x, k.z);
  if (r > SOZLAMA.dunyo) { k.x *= SOZLAMA.dunyo / r; k.z *= SOZLAMA.dunyo / r; if (k.tur === 'oyinchi' && G.vaqt - (k.chet ?? -9) > 6) { k.chet = G.vaqt; G.hodisalar.push({ tur: 'chegara', k }); } }
  for (const o of OROLLAR) {
    const d = masofa(k, o), m = o.r + k.eni * .8;
    if (d < m) {
      const f = farq(k.a - Math.atan2(o.x - k.x, o.z - k.z)), ichkari = Math.max(0, Math.cos(f));       // 1 — orolga tik qaragan, 0 — yonlab suzyapti
      k.x = o.x + (k.x - o.x) / d * m; k.z = o.z + (k.z - o.z) / d * m; if (k.tez * ichkari > 5) { zararBer(G, k, k.tez * .4, 0, 0); G.hodisalar.push({ tur: 'orolga', k }); k.tez *= 1 - .7 * ichkari; }
      k.a += (f >= 0 ? 1 : -1) * ichkari * .9 * dt; k.tez = Math.min(k.tez, k.tezlik * (1 - .75 * ichkari));       // qirg'oq bo'ylab sirg'alib chiqadi
    }
  }
}
const nuqta = (k, i) => ({ x: k.x + Math.sin(k.a) * k.uzun * .33 * i, z: k.z + Math.cos(k.a) * k.uzun * .33 * i });
function toqnash(G, a, b) {
  if (masofa(a, b) > (a.uzun + b.uzun) / 2 + 2) return;
  let eng = null, m = (a.eni + b.eni) / 2 + .6;
  for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const p = nuqta(a, i), q = nuqta(b, j), d = masofa(p, q); if (d < m) { m = d; eng = [p, q, d]; } }
  if (!eng) return;
  const [p, q, d] = eng, s = ((a.eni + b.eni) / 2 + .6 - d) / 2, x = (p.x - q.x) / (d || 1), z = (p.z - q.z) / (d || 1);
  a.x += x * s; a.z += z * s; b.x -= x * s; b.z -= z * s;
  const nisbiy = Math.abs(Math.sin(a.a - b.a)) * Math.max(a.tez, b.tez);
  if (nisbiy > 6 && G.vaqt - (a.urilgan ?? -9) > 2) { a.urilgan = b.urilgan = G.vaqt; zararBer(G, a, nisbiy * .6, 0, 0); zararBer(G, b, nisbiy * 1.4, 0, 0); G.hodisalar.push({ tur: 'toqnashdi', x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }); }
  const sek = Math.exp(-.04 * nisbiy); a.tez *= sek; b.tez *= sek;
}

// ── To'p otish ──
/** To'p otsa bo'ladigan nishonlar: dushman kemalar va kraken */
function nishonlar(G, k) {
  const n = kemalar(G).filter(e => e.jamoa !== k.jamoa && e.tirik);
  return k.tur === 'oyinchi' && G.kraken ? [...n, ...Kr.nishonlar(G.kraken)] : n;
}
export const uzoqligi = k => SOZLAMA.uzoqlik * OQLAR[k.oq].uzoq;
/** tomon: 0 — chap, 1 — o'ng. Shu yonda eng yaqin nishonni topadi. */
export function yondagi(G, k, tomon) {
  const yon = k.a + (tomon ? -1 : 1) * Math.PI / 2; let y = null, m = uzoqligi(k);
  for (const e of nishonlar(G, k)) { const d = masofa(k, e); if (d < m && Math.abs(farq(Math.atan2(e.x - k.x, e.z - k.z) - yon)) < SOZLAMA.otishBurchagi) { m = d; y = e; } }
  return y;
}
export function otish(G, k, tomon, aniqlik = 1) {
  if (!k.tirik || k.qayta[tomon] > 0) return false;
  const e = yondagi(G, k, tomon), yon = k.a + (tomon ? -1 : 1) * Math.PI / 2, V = SOZLAMA.oqTezligi;
  let bx = k.x + Math.sin(yon) * 45, bz = k.z + Math.cos(yon) * 45;
  if (e) { const t = masofa(k, e) / V; bx = e.x + Math.sin(e.a ?? 0) * (e.tez ?? 0) * t; bz = e.z + Math.cos(e.a ?? 0) * (e.tez ?? 0) * t; }      // oldindan mo'ljal
  const boshY = balandlik(k.x, k.z, G.vaqt, 1 + G.boron * .6) + 1.8;
  for (let i = 0; i < k.toplar; i++) {
    const l = ((i + .5) / k.toplar - .5) * k.uzun * .62, x = k.x + Math.sin(k.a) * l + Math.sin(yon) * k.eni * .5, z = k.z + Math.cos(k.a) * l + Math.cos(yon) * k.eni * .5;
    const nx = bx + Math.sin(k.a) * l * .5, nz = bz + Math.cos(k.a) * l * .5, d = Math.hypot(nx - x, nz - z), t = d / V, s = d * .035 / aniqlik;
    const vx = (nx - x + rnd(-s, s)) / t, vz = (nz - z + rnd(-s, s)) / t, vy = (1.6 - boshY) / t + 10 * t + rnd(-.6, .6);
    G.oqlar.push({ id: ID++, x, y: boshY, z, vx, vy, vz, oq: k.oq, ega: k, kech: i * .05 + rnd(0, .04) });
  }
  k.qayta[tomon] = SOZLAMA.qaytaOqlash * (k.jamoa && G.rejim !== 'qarshi' ? 1.5 : 1) * (1.8 - .8 * k.ekipaj / k.toliqEkipaj);
  return true;
}
/** O'yinchi otish tugmasini bosdi: nishon qaysi yonda bo'lsa, o'sha yon otadi */
export function yaylim(G, k) {
  if (!k.tirik || G.holat !== 'dengiz') return false;
  const y = [yondagi(G, k, 0), yondagi(G, k, 1)];
  let t = y[0] && y[1] ? (k.qayta[0] <= k.qayta[1] ? 0 : 1) : y[0] ? 0 : y[1] ? 1 : -1;
  if (t < 0) { const e = nishonlar(G, k).sort((a, b) => masofa(a, k) - masofa(b, k))[0]; t = e && farq(Math.atan2(e.x - k.x, e.z - k.z) - k.a) < 0 ? 1 : 0; }
  return otish(G, k, t);
}
export function oqAlmashtir(k) { k.oq = OQ_TARTIBI[(OQ_TARTIBI.indexOf(k.oq) + 1) % 3]; }

export function zararBer(G, k, korpus, yelkan, ekipaj) {
  if (!k.tirik || k.himoya > 0) return;
  k.korpus -= korpus; k.yelkan = Math.max(10, k.yelkan - yelkan); k.ekipaj = Math.max(2, k.ekipaj - ekipaj); if (korpus > 3) k.zarba = .3;
  if (k.korpus <= 0) { k.korpus = 0; k.tirik = false; k.chok = 0; G.hodisalar.push({ tur: 'chokdi', k }); chokdi(G, k); }
}
function chokdi(G, k) {
  if (k.tur !== 'oyinchi') {
    const jami = Math.round(DUSHMANLAR[k.tur].oltin * .4);
    for (let i = 0; i < 4; i++) G.bochkalar.push({ id: ID++, x: k.x + rnd(-7, 7), z: k.z + rnd(-7, 7), oltin: Math.round(jami / 4), umr: 60 });
    G.shuhrat += k.tur === 'savdo' ? 1 : 2; G.olingan++;
  } else if (G.rejim === 'qarshi') { if (G.natija === undefined) { G.natija = 1 - k.oyinchi; G.tamomKut = 3.5; } }
  else k.qaytishKut = 5;
}
function oqlarYur(G, dt) {
  for (const o of G.oqlar) {
    if (o.kech > 0) { o.kech -= dt; if (o.kech <= 0) G.hodisalar.push({ tur: 'topOtdi', x: o.x, y: o.y, z: o.z, vx: o.vx, vz: o.vz }); continue; }
    o.vy -= 20 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
    const suv = balandlik(o.x, o.z, G.vaqt, 1 + G.boron * .6), D = OQLAR[o.oq];
    if (!o.siyoh) for (const e of kemalar(G)) {
      if (e.jamoa === o.ega.jamoa || !e.tirik || o.y > suv + 4.6) continue;
      const dx = o.x - e.x, dz = o.z - e.z, b = dx * Math.sin(e.a) + dz * Math.cos(e.a), y = -dx * Math.cos(e.a) + dz * Math.sin(e.a);
      if (Math.abs(b) < e.uzun * .5 && Math.abs(y) < e.eni * .5 + .5) {
        const k = o.ega.tur === 'oyinchi' ? 1 : .38 * DARAJALAR[G.daraja].zarar;
        o.bitdi = true; zararBer(G, e, D.korpus * k, D.yelkan * k, D.ekipaj * k); G.hodisalar.push({ tur: 'tegdi', x: o.x, y: o.y, z: o.z, oq: o.oq, k: e }); break;
      }
    }
    if (!o.bitdi && o.siyoh) for (const e of G.oyinchilar) if (e.tirik && masofa(o, e) < e.uzun * .4 && o.y < suv + 4) { o.bitdi = true; zararBer(G, e, o.siyoh, 3, .5); G.hodisalar.push({ tur: 'tegdi', x: o.x, y: o.y, z: o.z, oq: 'siyoh', k: e }); break; }
    if (!o.bitdi && !o.siyoh && G.kraken && o.ega.tur === 'oyinchi') { const n = Kr.tegish(G, o, OQLAR[o.oq].korpus); if (n) { o.bitdi = true; G.hodisalar.push({ tur: 'tegdi', x: o.x, y: o.y, z: o.z, oq: 'kraken' }); } }
    if (!o.bitdi && OROLLAR.some(i => masofa(o, i) < i.r * .75 && o.y < 5)) { o.bitdi = true; G.hodisalar.push({ tur: 'yergaTushdi', x: o.x, y: o.y, z: o.z }); }
    if (!o.bitdi && o.y < suv) { o.bitdi = true; G.hodisalar.push({ tur: 'suvga', x: o.x, z: o.z }); }
  }
  G.oqlar = G.oqlar.filter(o => !o.bitdi);
}

// ── Dushman kemalar aqli ──
function chetla(G, k, a) {                       // orolga urilmaslik uchun yo'nalishni buradi
  for (const o of OROLLAR) { const d = masofa(k, o); if (d < o.r + 34) { const b = Math.atan2(o.x - k.x, o.z - k.z), f = farq(a - b), kerak = Math.asin(Math.min(1, (o.r + 9) / d)); if (Math.abs(f) < kerak) a = b + (f >= 0 ? 1 : -1) * (kerak + .1); } }
  if (Math.hypot(k.x, k.z) > SOZLAMA.dunyo - 25) a = Math.atan2(-k.x, -k.z);
  return a;
}
/** Hammasi birdan tashlanmasin: faqat eng yaqin bir-ikkita ovchi hujum qiladi */
function hujumgaKiradi(G, k) {
  const boshqa = G.dushmanlar.filter(e => e !== k && e.tirik && e.tur !== 'savdo' && e.hujumda).length;
  return k.hujumda = k.hujumda ? true : boshqa < G.kishi + (unvon(G) >= 4 ? 1 : 0);
}
function dushmanYur(G, k, dt) {
  const p = G.oyinchilar.filter(o => o.tirik).sort((a, b) => masofa(a, k) - masofa(b, k))[0], d = p ? masofa(p, k) : 999;
  let a = k.a; k.yelkanH = .7;
  if (k.tur === 'savdo') {
    if (!k.maqsad || masofa(k, k.maqsad) < k.maqsad.r + 35) k.maqsad = PORTLAR.filter(o => o !== k.maqsad)[Math.floor(Math.random() * (PORTLAR.length - 1))];
    a = Math.atan2(k.maqsad.x - k.x, k.maqsad.z - k.z);
    if (d < 75) { a = Math.atan2(k.x - p.x, k.z - p.z); k.yelkanH = 1; }                                    // qochadi
  } else if (d < 150 && hujumgaKiradi(G, k)) {
    const b = Math.atan2(p.x - k.x, p.z - k.z);
    if (!k.korgan) { k.korgan = true; G.hodisalar.push({ tur: 'korindi', k }); }
    if (d > 48) { a = b; k.yelkanH = 1; } else {                                                             // yonini o'girib otadi
      const c = b + Math.PI / 2, e = b - Math.PI / 2; a = Math.abs(farq(c - k.a)) < Math.abs(farq(e - k.a)) ? c : e;
      a += (d < 24 ? -1 : d > 38 ? 1 : 0) * .4 * Math.sign(farq(b - a)); k.yelkanH = .75;
    }
  } else { k.hujumda = false; if (!k.nuqta || masofa(k, k.nuqta) < 30) { const r = rnd(0, 6.28), q = rnd(60, 260); k.nuqta = { x: Math.sin(r) * q, z: Math.cos(r) * q }; } a = Math.atan2(k.nuqta.x - k.x, k.nuqta.z - k.z); }
  suz(G, k, qis(farq(chetla(G, k, a) - k.a) * 2, -1, 1), dt);
  k.otishKut = (k.otishKut ?? 1) - dt;
  if (d < 60 && k.otishKut <= 0) for (const t of [0, 1]) if (yondagi(G, k, t)) { if (otish(G, k, t, .5)) k.otishKut = .8; }
}

// ── Abordaj ──
export const kuchsiz = e => e.korpus <= e.toliqKorpus * .5 || e.yelkan <= 40 || e.ekipaj <= e.toliqEkipaj * .45;
/** Yaqinda abordaj qilsa bo'ladigan kema. { e, tayyor }: tayyor emas bo'lsa, hali kuchli */
export function abordajNishoni(G, k) {
  if (!k.tirik || G.holat !== 'dengiz') return null;
  const e = kemalar(G).filter(q => q.jamoa !== k.jamoa && q.tirik && q.himoya <= 0 && masofa(q, k) < (q.uzun + k.uzun) / 2 + 8).sort((a, b) => masofa(a, k) - masofa(b, k))[0];
  return e ? { e, tayyor: kuchsiz(e) } : null;
}
const kapitanJoni = G => 100 + 25 * G.ust.jon, qilichZarari = G => 13 * (1 + .25 * G.ust.qilich);
export function abordaj(G, k) {
  const n = abordajNishoni(G, k); if (!n?.tayyor) return false;
  const e = n.e, ov = () => ({ jon: kapitanJoni(G), zarar: qilichZarari(G), oq: 1 + G.ust.toponcha });
  if (G.rejim === 'qarshi') {
    // kemasi butunroq bo'lgan o'yinchi biroz ko'proq jon bilan boshlaydi
    G.jang = Ql.yasa({ qarshi: true, oyinchilar: G.oyinchilar.map(p => ({ ...ov(), jon: Math.round(90 + 40 * p.korpus / p.toliqKorpus) })) });
  } else {
    const c = DUSHMANLAR[e.tur].kapitan, m = DARAJALAR[G.daraja].jon * (G.kishi === 2 ? 1.4 : 1), odam = Math.max(1, Math.round(e.ekipaj / 3 * (G.kishi === 2 ? 1.4 : 1))), meniki = Math.floor(k.ekipaj / 4), ittifoq = Math.min(SOZLAMA.sheriklar, meniki);
    G.jang = Ql.yasa({ oyinchilar: G.oyinchilar.filter(p => p.tirik).map(ov), ittifoq, zaxira: Math.min(SOZLAMA.zaxira, meniki - ittifoq), dengizchi: odam, kapitan: { ...c, jon: Math.round(c.jon * m) }, zarar: DARAJALAR[G.daraja].zarar });
    // sherik cho'kkan bo'lsa, tugmalar o'z egasida qolsin
    G.jang.jangchilar.filter(f => f.tur === 'oyinchi').forEach((f, i) => { f.oyinchi = G.oyinchilar.filter(p => p.tirik)[i].oyinchi; });
  }
  G.jang.kema = e; G.jang.hujumchi = k; G.jang.otishKut = SOZLAMA.otishVaqti; G.jang.yon = farq(Math.atan2(e.x - k.x, e.z - k.z) - k.a) > 0 ? 1 : -1; G.holat = 'jang'; G.oqlar = []; G.hodisalar.push({ tur: 'abordaj', k, e });
  return true;
}
/** Kemalar yonma-yon kelib, odamlar hali arqonda uchayotgan payt */
export const otishda = G => G.holat === 'jang' && G.jang.otishKut > 0;
function yonmaYon(G, dt) {
  const { kema: e, hujumchi: k, yon } = G.jang, m = (k.eni + e.eni) / 2 + 2.2, f = Math.min(1, dt * 3.2), teskari = Math.cos(e.a - k.a) < 0 ? Math.PI : 0;
  G.vaqt += dt; e.x += (k.x + Math.cos(k.a) * yon * m - e.x) * f; e.z += (k.z - Math.sin(k.a) * yon * m - e.z) * f; e.a += farq(k.a + teskari - e.a) * f; k.tez = e.tez = k.burTez = e.burTez = 0;
}
function jangTugadi(G) {
  const { kema: e, hujumchi: k, natija, yoqotish } = G.jang; G.holat = 'dengiz'; k.ekipaj = Math.max(2, k.ekipaj - yoqotish); G.jang = null;
  if (G.rejim === 'qarshi') { const y = G.oyinchilar[1 - natija]; y.himoya = 0; zararBer(G, y, 9999, 0, 0); return; }
  for (const p of G.oyinchilar) p.himoya = 4;
  if (natija === 0) {
    const d = DUSHMANLAR[e.tur], oltin = Math.round(d.oltin * rnd(.9, 1.25)); let qism = false;
    G.oltin += oltin; G.ochko += oltin; G.olingan++; G.shuhrat += e.tur === 'savdo' ? 1 : 2;
    for (const p of G.oyinchilar) if (p.tirik) { p.ekipaj = Math.min(p.toliqEkipaj, p.ekipaj + 6); p.korpus = Math.min(p.toliqKorpus, p.korpus + p.toliqKorpus * .15); }      // o'lja yog'och bilan yamab olinadi
    if (d.xarita && (G.qism < SOZLAMA.qismlar - 1 || (e.tur === 'harbiy' && G.qism < SOZLAMA.qismlar))) { G.qism++; qism = true; }
    e.himoya = 0; e.korpus = 0; e.tirik = false; e.chok = 0;
    G.hodisalar.push({ tur: 'olja', oltin, qism, e, yoqotish }, { tur: 'chokdi', k: e });
  } else {
    k.himoya = 0; zararBer(G, k, k.toliqKorpus * .3, 0, 6); k.himoya = 6; e.himoya = 6; e.a = Math.atan2(e.x - k.x, e.z - k.z); e.tez = 8;
    G.hodisalar.push({ tur: 'jangMaglub' });
  }
}

// ── Port va do'kon ──
export const port = (G, k) => k.tirik && G.rejim !== 'qarshi' ? PORTLAR.find(o => masofa(o, k) < o.r + 24) ?? null : null;
export function dokon(G) {
  const jonli = G.oyinchilar, siniq = jonli.reduce((s, p) => s + (p.toliqKorpus - p.korpus) + (100 - p.yelkan) * .5, 0), odam = jonli.reduce((s, p) => s + p.toliqEkipaj - p.ekipaj, 0);
  const r = [{ id: 'tuzat', nom: "Ta'mirlash", izoh: 'korpus va yelkan', narx: Math.ceil(siniq * .3), bor: siniq < 1 }, { id: 'ekipaj', nom: 'Ekipaj yollash', izoh: `${Math.ceil(odam)} dengizchi`, narx: Math.ceil(odam * 3), bor: odam < 1 }];
  for (const [id, d] of Object.entries(DOKON)) r.push({ id, nom: d.nom, izoh: `${d.izoh} (${G.ust[id]}/${d.chegara})`, narx: d.narx * (G.ust[id] + 1), bor: G.ust[id] >= d.chegara });
  const t = ['shxuna', 'brig', 'galeon'], y = KEMALAR[t[t.indexOf(G.kema) + 1]];
  r.push(y ? { id: 'kema', nom: `Yangi kema: ${y.nom}`, izoh: `korpus ${y.korpus}, ${y.top} to'p`, narx: y.narx, bor: false } : { id: 'kema', nom: 'Galeon', izoh: 'eng katta kema', narx: 0, bor: true });
  return r;
}
function yangila(G, toliq = false) {
  const d = xususiyat(G);
  for (const p of G.oyinchilar) { const f = p.korpus / p.toliqKorpus, e = p.ekipaj / p.toliqEkipaj; Object.assign(p, { nom: d.nom, uzun: d.uzun, eni: d.eni, masht: d.masht, tezlik: d.tezlik, burilish: d.burilish, toplar: d.top, toliqKorpus: d.korpus, toliqEkipaj: d.ekipaj, korpus: toliq ? d.korpus : d.korpus * f, ekipaj: toliq ? d.ekipaj : d.ekipaj * e }); if (toliq) p.yelkan = 100; }
}
export function ol(G, id) {
  const b = dokon(G).find(q => q.id === id); if (!b || b.bor || G.oltin < b.narx) return false;
  G.oltin -= b.narx;
  if (id === 'tuzat') for (const p of G.oyinchilar) { p.korpus = p.toliqKorpus; p.yelkan = 100; }
  else if (id === 'ekipaj') for (const p of G.oyinchilar) p.ekipaj = p.toliqEkipaj;
  else if (id === 'kema') { G.kema = G.kema === 'shxuna' ? 'brig' : 'galeon'; yangila(G, true); }
  else { G.ust[id]++; yangila(G); }
  G.hodisalar.push({ tur: 'sotibOldi' }); return true;
}
export const xazinada = (G, k) => k.tirik && G.kraken?.holat === 'oldi' && masofa(k, XAZINA) < XAZINA.r + 22;
export function xazinaniOch(G) { G.holat = 'tamom'; G.oltin += 5000; G.ochko += 5000; G.hodisalar.push({ tur: 'galaba' }); }

// ── Asosiy qadam. kirish[i] = { bur, yelkan } yoki jangda { mx, mz, zarba, tosiq, dumala, oq } ──
export function qadam(G, dt, kirish) {
  if (otishda(G)) { yonmaYon(G, dt); G.jang.otishKut -= dt; if (kirish.some(k => k?.zarba) && G.jang.otishKut < SOZLAMA.otishVaqti - .5) G.jang.otishKut = 0; return; }        // zarba tugmasi sahnani o'tkazib yuboradi
  if (G.holat === 'jang') { const tugadi = Ql.qadam(G.jang, dt, kirish); G.hodisalar.push(...G.jang.hodisalar.splice(0)); if (tugadi) jangTugadi(G); return; }
  if (G.holat !== 'dengiz') return;
  G.vaqt += dt;
  const s = G.shamol; if ((s.kut -= dt) <= 0) { s.kut = rnd(25, 45); s.nishon = s.a + rnd(-1.3, 1.3); } s.a += farq(s.nishon - s.a) * dt * .12;
  G.boronKut -= dt; if (G.boronKut < -45) G.boronKut = rnd(90, 150);
  G.boron += ((G.boronKut < 0 || (G.kraken && G.kraken.holat !== 'oldi') ? 1 : 0) - G.boron) * dt * .25;

  G.oyinchilar.forEach((p, i) => {
    if (!p.tirik) {
      p.chok += dt; p.zarba = Math.max(0, p.zarba - dt);
      if (p.qaytishKut !== undefined && (p.qaytishKut -= dt) <= 0) {
        delete p.qaytishKut; G.kemalar--;
        if (G.kemalar <= 0) { G.holat = 'tamom'; G.hodisalar.push({ tur: 'maglub' }); return; }
        const o = PORTLAR.slice().sort((a, b) => masofa(a, p) - masofa(b, p))[0], b = Math.atan2(-o.x, -o.z - 1) + i * .5;
        G.oltin = Math.round(G.oltin * .8); Object.assign(p, { tirik: true, chok: 0, korpus: p.toliqKorpus, yelkan: 100, ekipaj: p.toliqEkipaj, x: o.x + Math.sin(b) * (o.r + 20), z: o.z + Math.cos(b) * (o.r + 20), a: b, tez: 0, yelkanH: 0, himoya: 5 }); G.hodisalar.push({ tur: 'qaytdi', p });
      }
      return;
    }
    const k = kirish[i] ?? {};
    p.yelkanH = qis(p.yelkanH + (k.yelkan ?? 0) * dt * .8, 0, 1);
    suz(G, p, k.bur ?? 0, dt);
  });
  for (const e of G.dushmanlar) if (e.tirik) dushmanYur(G, e, dt); else e.chok += dt;
  G.dushmanlar = G.dushmanlar.filter(e => e.tirik || e.chok < 7);
  const t = kemalar(G).filter(k => k.tirik); for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) toqnash(G, t[i], t[j]);
  oqlarYur(G, dt);
  for (const b of G.bochkalar) {
    b.umr -= dt; const p = G.oyinchilar.find(q => q.tirik && masofa(q, b) < q.uzun * .5 + 2.5);
    if (p) { b.umr = 0; G.oltin += b.oltin; G.ochko += b.oltin; G.hodisalar.push({ tur: 'yigdi', x: b.x, z: b.z, oltin: b.oltin }); }
  }
  G.bochkalar = G.bochkalar.filter(b => b.umr > 0);
  if (G.rejim === 'qarshi') { if (G.natija !== undefined && (G.tamomKut -= dt) <= 0) { G.holat = 'tamom'; G.hodisalar.push({ tur: 'qarshiTugadi', golib: G.natija }); } return; }

  // Kraken xarita to'lganda xazina orolini qo'riqlaydi
  if (!G.kraken && G.qism >= SOZLAMA.qismlar && G.oyinchilar.some(p => p.tirik && masofa(p, XAZINA) < 115)) { G.kraken = Kr.yasa(G); G.dushmanlar = G.dushmanlar.filter(e => masofa(e, XAZINA) > 220); G.hodisalar.push({ tur: 'krakenUygondi' }); }
  if (G.kraken) for (const p of Kr.qadam(G, dt)) zararBer(G, p, Kr.zarbasi(G), 6, 1);
  G.ovchiKut -= dt;
  if ((G.chiqarKut -= dt) <= 0) {                                  // dengiz bo'shab qolmasin
    G.chiqarKut = 5; const soni = q => G.dushmanlar.filter(e => e.tur === q && e.tirik).length, u = unvon(G), kr = G.kraken && G.kraken.holat !== 'oldi';
    if (!kr) { if (soni('savdo') < 5) dushmanChiqar(G, 'savdo'); if (G.ovchiKut <= 0 && soni('ovchi') < Math.min(3, 1 + Math.floor(u / 2))) { G.ovchiKut = 40; dushmanChiqar(G, 'ovchi', 190); } if ((u >= 3 || G.qism >= SOZLAMA.qismlar - 1) && soni('harbiy') < (u >= 5 ? 2 : 1)) dushmanChiqar(G, 'harbiy', 200); }
  }
}
