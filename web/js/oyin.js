// ───────────── ASOSIY FAYL: menyu, port, boshqaruv, sikl ─────────────
import { DARAJALAR, SOZLAMA } from './sozlama.js';
import * as Q from './mantiq.js';
import * as K from './korinish.js';
import * as H from './hud.js';
import { chal, kuy, ovozniYoq, ovozAlmashtir } from './ovoz.js';

const $ = id => document.getElementById(id), TELEFON = matchMedia('(pointer: coarse)').matches;
const REJIMLAR = [['bir', 'BIR KISHI'], ['birga', 'IKKI KISHI BIRGA'], ['qarshi', 'BIR-BIRIGA QARSHI']];
const S = { rejim: 'bir', daraja: 0, holat: 'menyu', bosilgan: new Set(), yangi: new Set(), joy: { x: 0, z: 0 }, tosiq: false, toxta: 0 };      // holat: menyu | oyin | pauza | port | tamom
let G = Q.oyinYasa(0, 'bir');

// ── Saqlash: portdan chiqqanda va o'lja olinganda yoziladi ──
const KALIT = 'qaroqchi-saqlangan', REKORD = 'qaroqchi-rekord';
const oqi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, yozib = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* xotirasiz ham o'ynasa bo'ladi */ } };
const saqla = () => { if (G.rejim !== 'qarshi' && G.holat !== 'tamom') yozib(KALIT, Q.saqlashUchun(G)); };

// ── Oynalar ──
function oynaOch(sarlavha, matn, tugma, fn, ikkinchi = null, { menyu = false, dokon = false, nomi = 'MENYU' } = {}) {
  $('sarlavha').textContent = sarlavha; $('matn').textContent = matn; $('boshla').textContent = tugma; $('boshla').onclick = () => { ovozniYoq(); fn(); };
  $('ikkinchi').textContent = nomi; $('ikkinchi').hidden = !ikkinchi; $('ikkinchi').onclick = () => { ovozniYoq(); ikkinchi(); };
  $('tanlov').hidden = !menyu; $('dokon').hidden = !dokon; $('oyna').classList.toggle('menyu', menyu); $('boshla').hidden = $('oyna').hidden = false; $('tugmalar').hidden = $('telefon').hidden = true;
}
function oynaYop() { S.holat = 'oyin'; S.bosilgan.clear(); S.yangi.clear(); S.tosiq = false; S.joy = { x: 0, z: 0 }; $('oyna').hidden = true; $('tugmalar').hidden = false; $('telefon').hidden = !TELEFON; document.activeElement?.blur(); }
const YORDAM = () => TELEFON ? "Dengizda: doira bilan burilasiz, tepaga sursangiz yelkan ochiladi.\nTo'plar faqat yon tomonga otadi: dushmanga yoningiz bilan turing."
  : S.rejim === 'bir' ? "DENGIZ   W / S: yelkan   A / D: burilish   Bo'shliq: to'p   F: o'q turi   E: abordaj, port\nQILICH   WASD: yurish   Chap tugma yoki Bo'shliq: zarba   O'ng tugma yoki E: to'siq   Shift: sakrash   F: to'pponcha"
  : "1-o'yinchi: WASD   Bo'shliq: to'p, qilich   E: abordaj, port, to'siq   F: o'q turi, to'pponcha   Shift: sakrash\n2-o'yinchi: strelkalar   K: to'p, qilich   L: abordaj, port, to'siq   J: o'q turi, to'pponcha   I: sakrash";
function menyu() { S.holat = 'menyu'; yangiOyin(); const s = oqi(KALIT); oynaOch('QAROQCHI', '', 'YANGI O\'YIN', boshla, s ? davomEt : null, { menyu: true, nomi: 'DAVOM ETISH' }); tanlovChiz(); }
function tanlovChiz() {
  const maqsad = S.rejim === 'qarshi' ? "Raqib kemasini cho'ktiring yoki abordaj qilib, kapitanini qilichda yenging." : `Ovchi kemalarni abordaj qilib, xazina xaritasining ${SOZLAMA.qismlar} bo'lagini yig'ing.\nXazinani Kraken qo'riqlaydi.`;
  $('matn').textContent = `${maqsad}\n\n${YORDAM()}${S.rejim === 'qarshi' ? '' : `\n\nRekord: ${oqi(REKORD)?.[`${S.rejim}-${S.daraja}`] ?? 0} oltin`}`;
  const chizma = (id, r, kalit) => $(id).replaceChildren(...r.map(([q, nom]) => { const b = document.createElement('button'); b.textContent = nom; b.classList.toggle('tanlangan', S[kalit] === q); b.onclick = () => { S[kalit] = q; yangiOyin(); tanlovChiz(); }; return b; }));
  $('kishilar').hidden = TELEFON; chizma('kishilar', REJIMLAR, 'rejim'); $('darajalar').hidden = S.rejim === 'qarshi'; chizma('darajalar', DARAJALAR.map((d, i) => [i, d.nom]), 'daraja');
}
function yangiOyin(s = null) { G = Q.oyinYasa(S.daraja, S.rejim, s); K.tozala(); H.tozala(); H.xabarTozala(); }
let darslar = [];
function boshla() {
  if (S.rejim !== 'qarshi') yozib(KALIT, null); yangiOyin(); oynaYop(); for (const p of G.oyinchilar) p.yelkanH = .5;
  darslar = S.rejim === 'qarshi' ? [[1, "Raqibga yoningiz bilan turing: to'plar faqat yon tomonga otadi"]] : [[1, `${TELEFON ? 'Doirani tepaga suring' : S.rejim === 'bir' ? 'W' : 'W yoki ↑'}: yelkan to'liq ochiladi. Shamol orqadan essa, kema tezroq suzadi`], [9, "To'plar faqat yon tomonga otadi: dushmanga yoningizni o'giring"], [19, "Kuchsizlangan kemaga yaqinlashib, abordaj qiling: o'lja ikki barobar ko'p"], [30, "Zanjir yelkanni yirtadi, sochma dengizchilarni kamaytiradi"]];
}
function davomEt() { const s = oqi(KALIT); if (!s) return menyu(); S.rejim = s.rejim; S.daraja = s.daraja; yangiOyin(s); darslar = []; oynaYop(); for (const p of G.oyinchilar) p.yelkanH = .5; H.xabarBer('Dengizga qaytdingiz, kapitan!', 3); }
function pauza() { if (S.holat === 'pauza') return oynaYop(); if (S.holat !== 'oyin' || G.holat === 'tamom') return; S.holat = 'pauza'; oynaOch('PAUZA', YORDAM(), 'DAVOM ETISH', oynaYop, menyu); }
function portOch(o) { S.holat = 'port'; for (const p of G.oyinchilar) { p.tez = 0; p.yelkanH = 0; } oynaOch(o.nom.toUpperCase(), '', 'DENGIZGA CHIQISH', () => { saqla(); oynaYop(); for (const p of G.oyinchilar) p.yelkanH = .4; }, null, { dokon: true }); portChiz(); }
function portChiz() {
  $('matn').textContent = `Oltin: ${G.oltin}      ${G.oyinchilar.map((p, i) => `${G.kishi === 2 ? `${i + 1}-kema` : p.nom}: korpus ${Math.ceil(p.korpus)}/${p.toliqKorpus}, ${p.toplar} to'p`).join('   ')}`;
  $('dokon').replaceChildren(...Q.dokon(G).map((d, i) => { const b = document.createElement('button'); b.innerHTML = `${i + 1}. ${d.nom}<br><b>${d.bor ? (d.id === 'tuzat' || d.id === 'ekipaj' ? "TO'LA" : 'BOR') : d.narx}</b><br><small>${d.izoh}</small>`; b.disabled = d.bor || G.oltin < d.narx; b.onclick = () => sotibOl(d.id); return b; }));
}
function sotibOl(id) { if (!Q.ol(G, id)) chal('xato'); hodisalar(); portChiz(); }
function tugadi(tur, h) {
  S.holat = 'tamom'; let matn;
  if (tur === 'qarshiTugadi') matn = "Dengiz endi uniki. Qasos olasizmi?";
  else { yozib(KALIT, null); const k = `${G.rejim}-${G.daraja}`, r = oqi(REKORD) ?? {}, yangi = G.ochko > (r[k] ?? 0); if (yangi) { r[k] = G.ochko; yozib(REKORD, r); } matn = `${tur === 'galaba' ? "Kraken yengildi, xazina sizniki." : "Oxirgi kemangiz cho'kdi."}\nQo'lga olingan va cho'ktirilgan kemalar: ${G.olingan}\nJami o'lja: ${G.ochko} oltin${yangi ? '   YANGI REKORD!' : `   Rekord: ${r[k]}`}`; }
  const shu = G; setTimeout(() => { if (G === shu && S.holat === 'tamom') oynaOch(tur === 'qarshiTugadi' ? `${h.golib + 1}-O'YINCHI YUTDI!` : tur === 'galaba' ? 'XAZINA SIZNIKI!' : 'DENGIZ SIZNI YUTDI', matn, 'QAYTADAN', boshla, menyu); }, 900);
}

// ── Klaviatura ──
const BIR = { yuq: ['KeyW'], past: ['KeyS'], chap: ['KeyA'], ong: ['KeyD'], ot: ['Space'], amal: ['KeyE'], tur: ['KeyF'], sakra: ['ShiftLeft'] };
const IKKI = { yuq: ['ArrowUp'], past: ['ArrowDown'], chap: ['ArrowLeft'], ong: ['ArrowRight'], ot: ['KeyK'], amal: ['KeyL'], tur: ['KeyJ'], sakra: ['KeyI'] };
const YAKKA = { ...BIR, yuq: ['KeyW', 'ArrowUp'], past: ['KeyS', 'ArrowDown'], chap: ['KeyA', 'ArrowLeft'], ong: ['KeyD', 'ArrowRight'], sakra: ['ShiftLeft', 'ShiftRight'] };
const sxema = i => G.kishi === 1 ? YAKKA : i ? IKKI : BIR, bosiq = k => k.some(q => S.bosilgan.has(q)), endi = k => k.some(q => S.yangi.has(q));
function amal(p) {                                          // E: abordaj, xazina yoki port
  if (!p.tirik) return; if (Q.abordaj(G, p)) return; if (Q.xazinada(G, p)) return Q.xazinaniOch(G); const o = Q.port(G, p); if (o) portOch(o);
}
addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || (e.ctrlKey && S.holat !== 'oyin')) return;
  if (S.holat === 'port' && !e.repeat) { if (e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); $('boshla').click(); } const d = Q.dokon(G)[Number(e.code.replace(/Digit|Numpad/, '')) - 1]; if (d) sotibOl(d.id); return; }
  if (e.code === 'KeyM' && !e.repeat) return ovoz(); if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) return pauza(); if (S.holat !== 'oyin') return;
  if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat) return; S.bosilgan.add(e.code); S.yangi.add(e.code);
  if (G.holat === 'dengiz') for (const p of G.oyinchilar) { const s = sxema(p.oyinchi); if (s.tur.includes(e.code)) { Q.oqAlmashtir(p); chal('almashdi'); } if (s.amal.includes(e.code)) { S.yangi.clear(); amal(p); if (S.holat !== 'oyin' || G.holat !== 'dengiz') return; } }
});
addEventListener('keyup', e => S.bosilgan.delete(e.code));
addEventListener('blur', () => { S.bosilgan.clear(); S.tosiq = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && S.holat === 'oyin') pauza(); });

// ── Sichqoncha (bir kishilikda): jangda qilich, dengizda kamera ──
let surish = null;
$('sahna').addEventListener('mousedown', e => { if (S.holat !== 'oyin' || G.kishi === 2) return; if (G.holat === 'jang') { if (e.button === 0) S.yangi.add('Space'); if (e.button === 2) S.tosiq = true; } else surish = e.clientX; });
addEventListener('mousemove', e => { if (surish !== null) { K.kameraBur(e.clientX - surish); surish = e.clientX; } });
addEventListener('mouseup', e => { surish = null; if (e.button === 2) S.tosiq = false; });
addEventListener('wheel', e => { if (S.holat === 'oyin') K.kameraYaqin(Math.sign(e.deltaY) * .08); });
addEventListener('contextmenu', e => e.preventDefault());

// ── Telefon ──
const joy = $('joystik');
function joyYur(e) { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 45, z = (e.clientY - r.top - r.height / 2) / 45; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } S.joy = { x, z }; joy.firstElementChild.style.transform = `translate(${x * 45}px,${z * 45}px)`; }
joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); joyYur(e); }); joy.addEventListener('pointermove', e => { if (joy.hasPointerCapture(e.pointerId)) joyYur(e); });
for (const n of ['pointerup', 'pointercancel']) joy.addEventListener(n, () => { S.joy = { x: 0, z: 0 }; joy.firstElementChild.style.transform = ''; });
document.querySelectorAll('#amal button').forEach(b => {
  const a = b.dataset.a, kod = { ot: 'Space', tur: 'KeyF', sakra: 'ShiftLeft' }[a];
  b.addEventListener('pointerdown', () => { if (S.holat !== 'oyin') return; const p = G.oyinchilar[0]; if (a === 'amal') { if (G.holat === 'jang') S.tosiq = true; else amal(p); } else if (a === 'tur' && G.holat === 'dengiz') { Q.oqAlmashtir(p); chal('almashdi'); } else { S.yangi.add(kod); if (a === 'ot') S.bosilgan.add(kod); } });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { if (a === 'amal') S.tosiq = false; else S.bosilgan.delete(kod); });
});
function telefonYoz() { const j = G.holat === 'jang', n = { ot: j ? 'QILICH' : "TO'P", amal: j ? "TO'SIQ" : 'ABORDAJ', tur: j ? "TO'PPONCHA" : "O'Q TURI", sakra: 'SAKRASH' }; document.querySelectorAll('#amal button').forEach(b => { if (b.textContent !== n[b.dataset.a]) b.textContent = n[b.dataset.a]; if (b.dataset.a === 'sakra') b.style.visibility = j ? '' : 'hidden'; }); }
const ovoz = () => { $('ovoz').textContent = ovozAlmashtir() ? '🔊' : '🔇'; }; $('pauza').onclick = pauza; $('ovoz').onclick = () => { ovoz(); $('ovoz').blur(); };

// ── Asosiy sikl ──
function kirish(p, i) {
  const s = sxema(i), jx = i ? 0 : S.joy.x, jz = i ? 0 : S.joy.z, x = bosiq(s.ong) - bosiq(s.chap) + jx, z = bosiq(s.past) - bosiq(s.yuq) + jz;
  if (G.holat === 'jang') return { mx: x, mz: z, zarba: endi(s.ot), tosiq: bosiq(s.amal) || (!i && S.tosiq), dumala: endi(s.sakra), oq: endi(s.tur) };
  if (bosiq(s.ot) && Q.yaylim(G, p)) p.ot = G.vaqt; return { bur: -x, yelkan: Math.abs(z) > .35 ? -z : 0 };
}
const tomosha = f => [f.x, 2.2, f.z];
function hodisalar() {
  for (const h of G.hodisalar.splice(0)) {
    K.hodisaKorsat(h, G); chal(h.tur);
    if (h.tur === 'abordaj') { K.jangBoshla(G); H.xabarTozala(); S.yangi.clear(); }
    else if (h.tur === 'kesdi') { H.raqam(...tomosha(h.f), Math.round(h.zarar), h.f.jamoa ? '#ffe08a' : '#ff7a5c'); S.toxta = h.ogir ? .075 : .035; }
    else if (h.tur === 'parri') { H.raqam(...tomosha(h.f), 'QAYTARDI!', '#ffffff'); S.toxta = .12; } else if (h.tur === 'tosiqSindi') H.raqam(...tomosha(h.f), "to'siq sindi", '#ff7a5c');
    else if (h.tur === 'olja') { H.xabarBer(`O'lja: ${h.oltin} oltin, ${h.yoqotish ? `${h.yoqotish} dengizchi yiqildi, ` : ''}yangilari safingizga qo'shildi`, 4); if (h.qism) H.xabarBer(G.qism >= SOZLAMA.qismlar ? "Xarita to'liq! Bosh chanoq oroliga suzing" : G.qism === SOZLAMA.qismlar - 1 ? "Oxirgi bo'lak Admiralda: harbiy galeonni toping" : `Xarita bo'lagi topildi: ${G.qism}/${SOZLAMA.qismlar}`, 6, '#8fe0ff'); saqla(); }
    else if (h.tur === 'jangMaglub') H.xabarBer("Kemangizga chekindingiz. Korpus shikastlandi", 4, '#ff7a5c'); else if (h.tur === 'korindi') H.xabarBer(`${h.k.nom} sizni ko'rdi!`, 3, '#ff9a6a'); else if (h.tur === 'chegara') H.xabarBer('Bu yog\'i xaritada yo\'q. Orqaga buriling', 3); else if (h.tur === 'qaytdi') H.xabarBer("Yangi kema tayyor. Oltinning beshdan biri ketdi", 4);
    else if (h.tur === 'krakenUygondi') H.xabarBer('KRAKEN UYG\'ONDI!', 5, '#f080e8'); else if (h.tur === 'krakenOldi') H.xabarBer('Kraken yengildi! Orolga yaqinlashib, xazinani qazing', 7); else if (h.tur === 'yigdi') H.xabarBer(`+${h.oltin} oltin`, 1.2);
    else if (['galaba', 'maglub', 'qarshiTugadi'].includes(h.tur)) tugadi(h.tur, h);
  }
}
function kadr(dt) {
  const yur = S.holat === 'oyin', menyuda = S.holat === 'menyu';
  if (yur && S.toxta > 0) S.toxta -= dt;
  else if (yur) { const n = dt > .02 ? 2 : 1, jang = G.holat; for (let i = 0; i < n && G.holat === jang; i++) { Q.qadam(G, dt / n, G.oyinchilar.map(kirish)); S.yangi.clear(); } while (G.holat === 'dengiz' && darslar.length && G.vaqt > darslar[0][0]) H.xabarBer(darslar.shift()[1], 6); }
  else if (menyuda) G.vaqt += dt;
  hodisalar(); if (TELEFON) telefonYoz(); kuy(G.holat === 'jang' || !!(G.kraken && G.kraken.holat !== 'oldi') || G.dushmanlar.some(e => e.hujumda && Q.masofa(e, G.oyinchilar[0]) < 90), G.boron);
  K.chiz(G, S.holat === 'pauza' || S.holat === 'port' ? 0 : dt, menyuda); if (menyuda) H.tozala(); else H.chiz(G, dt, TELEFON);
}
let oldingi = performance.now();
K.render.setAnimationLoop(hozir => { const dt = Math.min(.05, Math.max(0, (hozir - oldingi) / 1000)); oldingi = hozir; K.tezlikniMosla(dt); kadr(dt); });
menyu();

// Brauzer konsolida (F12) tajriba qilish uchun: qaroqchi.G.oltin = 9999
window.qaroqchi = { get G() { return G; }, S, Q, K, kadr, amal };
