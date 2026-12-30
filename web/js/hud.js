// ───────────── EKRANDAGI YOZUVLAR ─────────────
import { tarjima } from './til.js';
import { SOZLAMA, OROLLAR, OQLAR } from './sozlama.js';
import * as Q from './mantiq.js';
import * as K from './korinish.js';
import { RANG } from './modellar.js';

const el = document.getElementById('hud'), c = el.getContext('2d');
const OQ = '#f6ead0', QORA = '#1c1410', FON = '#1c1410c0', TILLA = '#ffce54', QIZIL = '#ff5a45', YASHIL = '#7fce6a', KOK = '#7cc4e8';
function yoz(m, x, y, o = 16, rang = OQ, joy = 'left') { c.font = `bold ${o}px "Palatino Linotype", Palatino, Georgia, serif`; c.textAlign = joy; c.textBaseline = 'middle'; c.lineWidth = Math.max(3, o / 5); c.strokeStyle = QORA; c.lineJoin = 'round'; c.strokeText(m, x, y); c.fillStyle = rang; c.fillText(m, x, y); }
function chiziq(x, y, w, h, f, rang) { c.fillStyle = FON; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = rang; c.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); }
function strelka(o, x, y, z, rang, yozuv) {               // ekrandan tashqaridagi nishonni ko'rsatadi, ekranda bo'lsa nomini yozadi
  const e = K.ekranda(o, x, y, z), ichida = e.old && e.x > o.x + 30 && e.x < o.x + o.w - 30 && e.y > o.y + 60 && e.y < o.y + o.h - 90;
  if (ichida) { if (yozuv) yoz(yozuv, e.x, e.y, 13, rang, 'center'); return; }
  let dx = e.x - o.x - o.w / 2, dy = e.y - o.y - o.h / 2; if (!e.old) { dx = -dx; dy = Math.abs(dy) + o.h; }
  const a = Math.atan2(dy, dx), k = Math.min((o.w / 2 - 34) / Math.abs(Math.cos(a) || .001), (o.h / 2 - 110) / Math.abs(Math.sin(a) || .001)), px = o.x + o.w / 2 + Math.cos(a) * k, py = o.y + o.h / 2 + Math.sin(a) * k;
  c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = rang; c.strokeStyle = QORA; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -9); c.lineTo(-8, 9); c.closePath(); c.stroke(); c.fill(); c.restore();
  if (yozuv) yoz(yozuv, px - Math.cos(a) * 18, py - Math.sin(a) * 18 + (Math.abs(Math.sin(a)) < .4 ? 18 : 0), 12, rang, Math.cos(a) > .4 ? 'right' : Math.cos(a) < -.4 ? 'left' : 'center');
}

function qatorla(m, o, eni) {                             // uzun xabarni ekranga sig'adigan qatorlarga bo'ladi
  c.font = `bold ${o}px "Palatino Linotype", Palatino, Georgia, serif`; const r = ['']; for (const s of tarjima(m).split(' ')) { const q = r[r.length - 1], y = q ? `${q} ${s}` : s; if (q && c.measureText(y).width > eni) r.push(s); else r[r.length - 1] = y; } return r;
}
let xabarlar = [], vaqt = 0;
export function xabarBer(m, s = 3, rang = TILLA) { xabarlar = xabarlar.filter(x => x.m !== m).slice(-1); xabarlar.push({ m, s, rang }); }
let raqamlar = [];                                         // jangda ustidan uchib chiqadigan yozuvlar
export function raqam(x, y, z, m, rang) { raqamlar.push({ x, y, z, m, rang, t: 0 }); }
export function tozala() { c.clearRect(0, 0, el.width, el.height); raqamlar = []; }
export function xabarTozala() { xabarlar = []; }

function xarita(G, o, r, ox, oy) {
  const p = G.oyinchilar[o.i], k = r / SOZLAMA.dunyo, n = q => [ox - q.x * k, oy - q.z * k];                      // shimol tepada
  c.fillStyle = '#d9bf8ce8'; c.strokeStyle = '#5a3a22'; c.lineWidth = 4; c.beginPath(); c.arc(ox, oy, r + 4, 0, 7); c.fill(); c.stroke();
  for (const i of OROLLAR) { const [x, y] = n(i), yash = i.tur === 'xazina' && G.qism < SOZLAMA.qismlar; c.fillStyle = i.tur === 'port' ? '#b3432f' : '#7d8a4a'; c.beginPath(); c.arc(x, y, Math.max(3, i.r * k), 0, 7); c.fill(); if (i.tur === 'xazina' && !yash) { c.strokeStyle = '#c01818'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); } }
  const nuqta = (q, rang, s = 3) => { const [x, y] = n(q); c.fillStyle = rang; c.strokeStyle = QORA; c.lineWidth = 1; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); c.stroke(); };
  for (const e of G.dushmanlar) if (e.tirik) nuqta(e, { savdo: '#fff3c8', ovchi: '#3d86d0', harbiy: '#e0262c' }[e.tur], e.tur === 'harbiy' ? 4.5 : 3);
  for (const q of G.oyinchilar) if (q.tirik) { const [x, y] = n(q); c.save(); c.translate(x, y); c.rotate(-q.a); c.scale(1, -1); c.fillStyle = q === p ? RANG[q.oyinchi] : '#ffffff'; c.strokeStyle = QORA; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 8); c.lineTo(5, -6); c.lineTo(-5, -6); c.closePath(); c.stroke(); c.fill(); c.restore(); }
}
function shamol(G, k, x, y, r) {                            // strelka shamol qayoqqa esayotganini kemaga nisbatan ko'rsatadi
  const a = Q.farq(k.a - G.shamol.a), f = Q.shamolKuchi(G, k.a), rang = f > .95 ? YASHIL : f > .75 ? TILLA : QIZIL;
  c.fillStyle = FON; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = rang; c.beginPath(); c.moveTo(0, -r * .8); c.lineTo(r * .42, r * .1); c.lineTo(r * .13, r * .1); c.lineTo(r * .13, r * .7); c.lineTo(-r * .13, r * .7); c.lineTo(-r * .13, r * .1); c.lineTo(-r * .42, r * .1); c.closePath(); c.fill(); c.restore(); yoz('SHAMOL', x, y + r + 11, 11, rang, 'center');
}

function dengiz(G, o, T, telefon) {
  const p = G.oyinchilar[o.i], kichik = o.w < 640, X = o.x, Y = o.y, W = o.w, H = o.h, f = kichik ? 13 : 16, past = Y + H - (telefon ? 14 : 18);
  // bosh ustidagi ko'rsatkichlar
  for (const e of [...G.dushmanlar, ...G.oyinchilar]) {
    if (e === p || !e.tirik || Q.masofa(e, p) > 130) continue; const q = K.ekranda(o, e.x, e.uzun * .95 + 3, e.z), dush = e.jamoa !== p.jamoa; if (!q.old || q.x < X || q.x > X + W || q.y < Y || q.y > Y + H) continue;
    const w = 64, z = dush && Q.kuchsiz(e); yoz(e.tur === 'oyinchi' ? `${e.oyinchi + 1}-o'yinchi` : e.nom, q.x, q.y - 12, 12, z ? TILLA : dush ? OQ : RANG[e.oyinchi], 'center'); chiziq(q.x - w / 2, q.y - 2, w, 5, e.korpus / e.toliqKorpus, QIZIL); if (dush) { chiziq(q.x - w / 2, q.y + 6, w, 3, e.yelkan / 100, OQ); chiziq(q.x - w / 2, q.y + 12, w, 3, e.ekipaj / e.toliqEkipaj, KOK); }
  }
  const T2 = G.kraken; if (T2 && T2.holat !== 'oldi') {
    for (const n of T2.paypaslar) if (n.jon > 0 && n.chiq > .5) { const q = K.ekranda(o, n.x, 17, n.z); if (q.old && q.x > X && q.x < X + W) chiziq(q.x - 22, q.y, 44, 5, n.jon / n.toliq, '#d070c8'); }
    const w = Math.min(420, W * .5), y = Y + (kichik ? 120 : 64); chiziq(X + W / 2 - w / 2, y, w, 13, T2.bosh.jon / T2.bosh.toliq, '#c04ab8'); yoz(T2.holat === 'bosh' ? 'KRAKEN BOSHINI CHIQARDI. OTING!' : 'KRAKEN: avval paypaslarini uring', X + W / 2, y + 28, f, T2.holat === 'bosh' ? TILLA : OQ, 'center'); if (T2.holat === 'bosh') strelka(o, T2.bosh.x, 18, T2.bosh.z, '#f080e8', '');
  }
  // chap tepada
  if (G.rejim !== 'qarshi') { yoz(`Oltin ${G.oltin}`, X + 14, Y + 22, f + 4, TILLA); yoz(`Xarita ${G.qism}/${SOZLAMA.qismlar}`, X + 14, Y + 22 + f * 1.7, f); yoz(`Kemalar ${G.kemalar}`, X + 14, Y + 22 + f * 3.1, f); yoz(`Mukofot ${'★'.repeat(Q.unvon(G))}`, X + 14, Y + 22 + f * 4.5, f, '#ff9a6a'); }
  // o'ng tepada xarita
  const r = kichik ? 42 : G.kishi === 2 ? 56 : 70, tx = X + W - r - 16, ty = Y + r + (X + W >= T.W - 2 && Y === 0 ? 62 : 16); xarita(G, o, r, tx, ty); if (p.tirik) shamol(G, p, tx - r - 34, ty - r + 26, kichik ? 17 : 22);
  if (!p.tirik) { yoz('KEMANGIZ CHO\'KDI', X + W / 2, Y + H * .42, kichik ? 24 : 40, QIZIL, 'center'); if (G.kemalar > 1 && G.rejim !== 'qarshi') yoz('Portda yangi kema tayyorlanmoqda…', X + W / 2, Y + H * .42 + 36, f, OQ, 'center'); return; }
  // pastda kema holati
  const w = kichik ? 110 : 170, qator = [['Korpus', p.korpus / p.toliqKorpus, p.korpus < p.toliqKorpus * .35 ? QIZIL : YASHIL], ['Yelkan', p.yelkan / 100, OQ], ['Ekipaj', p.ekipaj / p.toliqEkipaj, KOK]], bx = X + (telefon ? W / 2 - w / 2 - 30 : 14), by = past - 44;
  qator.forEach(([n, v, rang], i) => { yoz(n, bx, by + i * 20, 12); chiziq(bx + 54, by - 5 + i * 20, w, 10, v, rang); });
  if (!telefon) {
    const m = X + W / 2, tor = W < 760, u = tor ? 64 : 90; yoz(OQLAR[p.oq].nom, m, past - 26, f + 2, TILLA, 'center'); yoz({ yadro: 'korpusni teshadi', zanjir: 'yelkanni yirtadi', sochma: 'ekipajni kamaytiradi' }[p.oq], m, past - 6, 12, OQ, 'center');
    const t = SOZLAMA.qaytaOqlash; for (const q of [0, 1]) { const x = tor ? (q ? m + 5 : m - u - 5) : q ? m + u : m - u * 2, y = p.qayta[q], ty = tor ? past - 68 : past - 30; chiziq(x, ty, u, 9, 1 - y / t, y > 0 ? '#8a8f98' : Q.yondagi(G, p, q) ? QIZIL : OQ); yoz(q ? "o'ng to'plar" : "chap to'plar", x + u / 2, tor ? ty - 13 : ty + 20, 11, OQ, 'center'); }
    yoz(`${Math.round(p.tez)} tugun`, X + W - 16, past - 6, f + 4, OQ, 'right'); chiziq(X + W - 122, past - 32, 106, 8, p.yelkanH, OQ); yoz('ochilgan yelkan', X + W - 16, past - 46, 11, OQ, 'right');
  }
  // maslahat
  const a = Q.abordajNishoni(G, p), tug = telefon ? 'ABORDAJ' : G.kishi === 1 ? 'E' : o.i ? 'L' : 'E', m = X + W / 2, my = Y + H * (telefon ? .3 : .72), pf = kichik ? 15 : 22;
  if (a) yoz(a.tayyor ? `${tug} — ABORDAJ!` : 'Avval kuchsizlantiring: 50% korpus, yirtiq yelkan yoki kam ekipaj', m, my, a.tayyor ? pf + 4 : kichik ? 11 : 15, a.tayyor ? TILLA : OQ, 'center');
  else if (Q.xazinada(G, p)) yoz(`${tug} — XAZINANI QAZISH`, m, my, pf + 4, TILLA, 'center'); else if (Q.port(G, p)) yoz(`${tug} — portga kirish (${Q.port(G, p).nom})`, m, my, pf, TILLA, 'center');
  // yo'l ko'rsatkichlari
  if (G.rejim === 'qarshi') { const e = G.oyinchilar[1 - o.i]; if (e.tirik) strelka(o, e.x, 8, e.z, RANG[e.oyinchi], ''); return; }
  if (G.qism >= SOZLAMA.qismlar && (!T2 || T2.holat === 'oldi')) { const x = OROLLAR.find(i => i.tur === 'xazina'); strelka(o, x.x, 30, x.z, TILLA, 'XAZINA'); }
  else if (!T2) { const n = G.dushmanlar.filter(e => e.tirik && (G.qism >= SOZLAMA.qismlar - 1 ? e.tur === 'harbiy' : e.tur === 'ovchi')).sort((x, y) => Q.masofa(x, p) - Q.masofa(y, p))[0]; if (n && Q.masofa(n, p) > 90) strelka(o, n.x, 12, n.z, '#8fc4ff', `xarita bo'lagi: ${n.nom}`); }
  if (p.korpus < p.toliqKorpus * .45 && !T2) { const n = OROLLAR.filter(i => i.tur === 'port').sort((x, y) => Q.masofa(x, p) - Q.masofa(y, p))[0]; strelka(o, n.x, 14, n.z, YASHIL, "ta'mirlash: port"); }
}

function jang(G, dt, telefon) {
  const D = G.jang, o = K.oynalar[0], W = o.w, H = o.h, kichik = W < 700, f = kichik ? 13 : 17;
  const oy = D.jangchilar.filter(q => q.tur === 'oyinchi'), kap = D.jangchilar.find(q => q.tur === 'kapitan');
  oy.forEach(p => { const w = kichik ? 140 : 240, x = p.oyinchi ? W - w - (kichik ? 16 : 122) : 16, y = kichik ? 26 : 34; yoz(oy.length > 1 || D.qarshi ? `${p.oyinchi + 1}-O'YINCHI` : 'KAPITAN', x, y - 12, f, RANG[p.oyinchi]); chiziq(x, y + 2, w, 16, p.jon / p.toliq, p.jon > p.toliq * .35 ? YASHIL : QIZIL); yoz(p.jon > 0 ? Math.ceil(p.jon) : 'YIQILDI', x + w / 2, y + 11, 13, OQ, 'center'); chiziq(x, y + 25, w * .8, 7, p.kuch / 100, p.kuch > 25 ? TILLA : QIZIL); yoz(`To'pponcha: ${p.oq}`, x, y + 46, f - 3); });
  if (!D.qarshi) { const n = D.jangchilar.filter(q => q.tur === 'ittifoq' && q.holat !== 'oldi').length; yoz(`Dengizchilarim: ${n}${D.zaxira.length ? ` + ${D.zaxira.length} kutmoqda` : ''}`, 16, (kichik ? 26 : 34) + 66, f - 3, YASHIL); }
  if (kap) { const w = Math.min(420, W * .42), x = oy.length > 1 || kichik ? W / 2 - w / 2 : W - w - 16 - (kichik ? 0 : 110), y = kichik ? 92 : 34; yoz(kap.nom.toUpperCase(), x, y - 12, f, '#ff9a6a'); chiziq(x, y + 2, w, 14, kap.jon / kap.toliq, '#d8343a'); const n = D.navbat.length + D.jangchilar.filter(q => q.jamoa && q.tur !== 'kapitan' && q.holat !== 'oldi').length; yoz(n ? `Dengizchilar: ${n}` : 'Faqat kapitan qoldi', x, y + 30, f - 3); }
  for (const q of D.jangchilar) {
    if (q.holat === 'oldi' || q.holat === 'uchish') continue; const e = K.ekranda(o, q.x, 2.55, q.z);
    if (q.tur !== 'oyinchi' && q.jon < q.toliq) chiziq(e.x - 20, e.y + 8, 40, 5, q.jon / q.toliq, q.jamoa ? QIZIL : YASHIL); if (q.tur === 'ittifoq') yoz('▼', e.x, e.y, 11, YASHIL, 'center'); if (q.tur === 'oyinchi') yoz('▼', e.x, e.y, 14, RANG[q.oyinchi], 'center');
    if (q.jamoa && q.holat === 'shayla') yoz('!', e.x, e.y - 8, q.ogir ? 46 : 32, q.ogir ? QIZIL : TILLA, 'center'); if (q.holat === 'karaxt') yoz('✶ ✶ ✶', e.x, e.y - 6 + Math.sin(vaqt * 9) * 3, 17, TILLA, 'center');
  }
  raqamlar = raqamlar.filter(q => (q.t += dt) < .8); for (const q of raqamlar) { const e = K.ekranda(o, q.x, q.y + q.t * 1.4, q.z); c.globalAlpha = Math.min(1, (.8 - q.t) * 4); yoz(q.m, e.x, e.y, typeof q.m === 'number' ? 19 : 25, q.rang, 'center'); c.globalAlpha = 1; }
  if (D.natija !== null) yoz(D.qarshi ? `${D.natija + 1}-O'YINCHI YENGDI!` : D.natija ? 'YENGILDINGIZ' : "KEMA QO'LGA OLINDI!", W / 2, H * .3, kichik ? 28 : 56, D.natija && !D.qarshi ? QIZIL : TILLA, 'center');
  else if (!telefon && D.vaqt < 14) yoz("Sariq ! — to'siq bilan qaytaring   Qizil ! — to'sib bo'lmaydi, chetga sakrang", W / 2, H - 26, kichik ? 11 : 16, OQ, 'center');
  const z = Math.max(0, ...oy.map(p => p.zarba)); if (z > 0) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .65); g.addColorStop(0, '#ff202000'); g.addColorStop(1, `rgba(220,30,20,${z * 1.8})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
export function chiz(G, dt, telefon) {
  if (el.width !== innerWidth || el.height !== innerHeight) { el.width = innerWidth; el.height = innerHeight; } vaqt += dt; c.clearRect(0, 0, el.width, el.height); const T = { W: el.width, H: el.height };
  if (G.boron > .4) { c.strokeStyle = `rgba(200,220,235,${(G.boron - .4) * .45})`; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 110; i++) { const x = (i * 97.3 + vaqt * 260) % (T.W + 60) - 30, y = (i * 53.7 * 7 + vaqt * (1100 + i % 5 * 90)) % (T.H + 60) - 30; c.moveTo(x, y); c.lineTo(x + 7, y + 26); } c.stroke(); }
  if (Q.otishda(G)) { yoz('ABORDAJ!', T.W / 2, T.H * .16, T.W < 700 ? 40 : 76, TILLA, 'center'); yoz(telefon ? "QILICH: o'tkazib yuborish" : "Zarba tugmasi: o'tkazib yuborish", T.W / 2, T.H - 24, 14, OQ, 'center'); }
  else if (G.holat === 'jang') jang(G, dt, telefon);
  else for (const o of K.oynalar) { c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); dengiz(G, o, T, telefon); const z = G.oyinchilar[o.i].zarba; if (z > 0) { c.strokeStyle = `rgba(230,50,30,${z * 2})`; c.lineWidth = 26; c.strokeRect(o.x, o.y, o.w, o.h); } c.restore(); }
  if (K.oynalar.length > 1) { const o = K.oynalar[1]; c.fillStyle = QORA; c.fillRect(o.x - (o.x ? 2 : 0), o.y - (o.y ? 2 : 0), o.x ? 4 : T.W, o.x ? T.H : 4); }
  xabarlar = xabarlar.filter(x => (x.s -= dt) > 0); let y = T.H * .2; const o = T.W < 700 ? 15 : 23;
  for (const x of xabarlar) { c.globalAlpha = Math.min(1, x.s * 2); for (const q of qatorla(x.m, o, T.W - 30)) { yoz(q, T.W / 2, y, o, x.rang, 'center'); y += o * 1.35; } c.globalAlpha = 1; }
}
