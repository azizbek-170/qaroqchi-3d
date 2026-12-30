// ───────────── QILICH JANGI: abordajdagi qoidalar (rasmsiz) ─────────────
// Jangchi holati: uchish | erkin | shayla | zarba | tosiq | dumala | otish | titra | karaxt | oldi
export const PALUBA = { x: 10, z: 3.7, mashtlar: [-4.8, 4.8] };
const rnd = (a, b) => a + Math.random() * (b - a), masofa = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const FAOL = .11, ZARBA = .32, DUMALA = .34, PARRI = .22, UCHISH = 1.5;
let ID = 1;

function jangchi(tur, jamoa, x, z, o = {}) {
  const jon = o.jon ?? 30;
  return { id: ID++, tur, jamoa, x, z, y: 0, nx: 0, nz: jamoa ? -1 : 1, jon, toliq: jon, kuch: 100, zarar: o.zarar ?? 8, tez: o.tez ?? 2.7, oq: o.oq ?? 0, nom: o.nom,
    holat: 'erkin', t: 0, kombo: 0, komboKut: 0, urdi: false, kut: rnd(.4, 1.6), tomon: Math.random() < .5 ? 1 : -1, yur: 0, ix: 0, iz: 0, ogir: false, davom: 0, zarba: 0, ...o.qosh };
}

/** o: { oyinchilar:[{jon,zarar,oq}], ittifoq, zaxira, dengizchi, kapitan, zarar, qarshi } */
export function yasa(o) {
  const D = { jangchilar: [], navbat: [], hodisalar: [], vaqt: 0, natija: null, tugashKut: 1.8, zaxira: [], sherikMax: o.ittifoq, sherikKut: 1.5, yoqotish: 0, qarshi: !!o.qarshi, zarar: o.zarar ?? 1, chiqishKut: 2 };
  o.oyinchilar.forEach((p, i) => {
    const ikkinchi = o.qarshi && i;
    const f = jangchi('oyinchi', ikkinchi ? 1 : 0, ikkinchi ? 3 : (i ? 2.5 : -1.5), ikkinchi ? 1 : -1.4, { jon: p.jon, zarar: p.zarar, oq: p.oq, tez: 5, qosh: { oyinchi: i } });
    if (!ikkinchi) f.holat = 'uchish';
    D.jangchilar.push(f);
  });
  if (o.qarshi) return D;
  for (let i = 0; i < (o.zaxira ?? 0); i++) D.zaxira.push({ id: ID++, joy: i });            // kemangizda navbat kutayotganlar
  for (let i = 0; i < o.ittifoq; i++) D.jangchilar.push(jangchi('ittifoq', 0, -6 + i * 4, -2.2, { jon: 48, zarar: 6, tez: 3, qosh: { holat: 'uchish', t: -.25 * (i + 1) } }));
  for (let i = 0; i < o.dengizchi; i++) D.navbat.push('dengizchi');
  D.jangchilar.push(jangchi('kapitan', 1, 7.5, 1, { ...o.kapitan, qosh: { kut: 2.5 } }));
  for (let i = 0; i < 3 && D.navbat.length; i++) { D.navbat.pop(); D.jangchilar.push(jangchi('dengizchi', 1, -4 + i * 4, 1.8 - i % 2, { jon: 36, zarar: 10 })); }
  return D;
}

export const oyinchi = (D, i) => D.jangchilar.find(f => f.oyinchi === i);
const tirik = f => f.holat !== 'oldi';
const boshqa = (D, f) => D.jangchilar.filter(g => g.jamoa !== f.jamoa && tirik(g));
function yaqin(D, f, uzoq = 99) { let y = null, m = uzoq; for (const g of boshqa(D, f)) { const d = masofa(f, g); if (d < m) { m = d; y = g; } } return y; }
function qara(f, g) { const d = masofa(f, g) || 1; f.nx = (g.x - f.x) / d; f.nz = (g.z - f.z) / d; }
function holatga(f, h) { f.holat = h; f.t = 0; f.urdi = false; }
const qaraydi = (f, g, k) => { const d = masofa(f, g) || 1; return ((g.x - f.x) * f.nx + (g.z - f.z) * f.nz) / d > k; };

/** Zaxiradagi dengizchi o'z kemangizda qayerda turadi */
export const kutishJoyi = i => ({ x: -7.4 + i * 2.1, z: -8.6 - i % 2 * 1.3 });
function oldi(D, h) { if (h.tur === 'ittifoq') D.yoqotish++; h.jon = 0; holatga(h, 'oldi'); D.hodisalar.push({ tur: 'jangchiOldi', f: h }); }
function zarbaBer(D, g, h, zarar, ogir) {
  if (h.holat === 'oldi' || h.holat === 'uchish' || (h.holat === 'dumala' && h.t < DUMALA)) return;
  if (h.holat === 'tosiq' && qaraydi(h, g, .1)) {
    if (!ogir && h.t < PARRI && h.tur === 'oyinchi') { holatga(g, 'karaxt'); g.karaxtVaqt = 1.4; h.kuch = Math.min(100, h.kuch + 25); D.hodisalar.push({ tur: 'parri', f: h, g }); return; }
    h.kuch -= ogir ? 100 : 12 + zarar * 1.1; D.hodisalar.push({ tur: 'tosildi', f: h, g });
    if (h.kuch > 0) return;
    h.kuch = 0; holatga(h, 'karaxt'); h.karaxtVaqt = .9; D.hodisalar.push({ tur: 'tosiqSindi', f: h }); if (!ogir) return;
    zarar *= .5;
  }
  if (h.holat === 'karaxt' && h.tur !== 'oyinchi') zarar *= 1.6;
  h.jon -= zarar; h.zarba = .25;
  const d = masofa(g, h) || 1, k = ogir ? 6 : 2.6; h.ix += (h.x - g.x) / d * k; h.iz += (h.z - g.z) / d * k;
  D.hodisalar.push({ tur: 'kesdi', f: h, g, ogir, zarar });
  if (h.jon <= 0) return oldi(D, h);
  // kapitan oddiy zarbadan to'xtab qolmaydi
  if (h.holat !== 'karaxt' && (h.tur !== 'kapitan' || (ogir && h.holat !== 'shayla'))) { holatga(h, 'titra'); }
}
function kesish(D, f, zarar, ogir, uzunlik) { for (const h of boshqa(D, f)) if (masofa(f, h) < uzunlik && qaraydi(f, h, .3)) zarbaBer(D, f, h, zarar, ogir); }

// ── O'yinchi ──
function oyinchiYur(D, f, k, dt) {
  const l = Math.hypot(k.mx || 0, k.mz || 0), mx = l > 1 ? k.mx / l : k.mx || 0, mz = l > 1 ? k.mz / l : k.mz || 0;
  if (k.zarba) f.xohlaydi = .22; else f.xohlaydi = Math.max(0, (f.xohlaydi || 0) - dt);       // tugma biroz erta bosilsa ham hisobga olinadi
  f.komboKut -= dt; if (f.komboKut <= 0) f.kombo = 0;
  if (f.holat !== 'tosiq' && f.holat !== 'zarba') f.kuch = Math.min(100, f.kuch + 32 * dt);
  const erkin = f.holat === 'erkin' || f.holat === 'tosiq';
  const nishon = yaqin(D, f, 5);
  if (erkin) {
    if (nishon) qara(f, nishon); else if (l > .1) { const m = Math.hypot(mx, mz); f.nx = mx / m; f.nz = mz / m; }
    if (k.dumala && f.kuch >= 22) { f.kuch -= 22; holatga(f, 'dumala'); f.dx = l > .1 ? mx / Math.hypot(mx, mz) : -f.nx; f.dz = l > .1 ? mz / Math.hypot(mx, mz) : -f.nz; D.hodisalar.push({ tur: 'dumala', f }); return; }
    if (k.oq && f.oq > 0) { f.oq--; const g = yaqin(D, f, 12); if (g) qara(f, g); holatga(f, 'otish'); D.hodisalar.push({ tur: 'oqOtdi', f, g }); if (g) zarbaBer(D, f, g, 48, true); return; }
    if (f.xohlaydi > 0 && f.kuch >= 6) { f.xohlaydi = 0; f.kuch -= 6; holatga(f, 'zarba'); f.ogir = f.kombo === 2; f.ix += f.nx * 3.2; f.iz += f.nz * 3.2; D.hodisalar.push({ tur: 'silkidi', f });
      for (const g of boshqa(D, f)) if (g.tur !== 'oyinchi' && g.holat === 'erkin' && masofa(f, g) < 2.4 && Math.random() < (g.tur === 'kapitan' ? .38 : .1)) { qara(g, f); holatga(g, 'tosiq'); g.kuch = 60; }
      return; }
    if (k.tosiq) { if (f.holat !== 'tosiq') holatga(f, 'tosiq'); } else if (f.holat === 'tosiq') holatga(f, 'erkin');
    const v = f.tez * (f.holat === 'tosiq' ? .4 : 1); f.x += mx * v * dt; f.z += mz * v * dt; f.yur = l > .1 ? f.yur + dt * v : 0;
  } else if (f.holat === 'zarba') {
    if (!f.urdi && f.t >= FAOL) { f.urdi = true; kesish(D, f, f.zarar * (f.ogir ? 1.8 : 1), f.ogir, 2.15); }
    if (f.t >= ZARBA + (f.ogir ? .16 : 0)) { f.kombo = (f.kombo + 1) % 3; f.komboKut = .5; holatga(f, 'erkin'); }
  } else if (f.holat === 'dumala') { f.x += f.dx * 11 * dt; f.z += f.dz * 11 * dt; if (f.t >= DUMALA) holatga(f, 'erkin'); }
  else if (f.holat === 'otish' && f.t > .4) holatga(f, 'erkin');
}

// ── Dushman va sheriklar aqli ──
function aqlYur(D, f, dt) {
  const kap = f.tur === 'kapitan', g = yaqin(D, f);
  f.kut -= dt; f.kuch = Math.min(100, f.kuch + 15 * dt);
  if (f.holat === 'shayla') {
    if (g && f.t < f.shaylaVaqt * .7) qara(f, g);
    if (f.t >= f.shaylaVaqt) { holatga(f, 'zarba'); f.ix += f.nx * (f.ogir ? 6 : 3.4); f.iz += f.nz * (f.ogir ? 6 : 3.4); D.hodisalar.push({ tur: 'silkidi', f }); }
    return;
  }
  if (f.holat === 'zarba') {
    if (!f.urdi && f.t >= FAOL) { f.urdi = true; kesish(D, f, f.zarar * (f.ogir ? 1.7 : 1) * (f.jamoa ? D.zarar : 1), f.ogir, f.ogir ? 2.5 : 2.1); if (f.holat !== 'zarba') return; }
    if (f.t >= ZARBA + .12) {
      if (f.davom > 0 && g && masofa(f, g) < 3) { f.davom--; f.ogir = false; f.shaylaVaqt = .3; holatga(f, 'shayla'); }
      else { holatga(f, 'erkin'); f.kut = kap ? rnd(.9, 1.7) : rnd(1.1, 2.4); }
    }
    return;
  }
  if (f.holat === 'tosiq') { if (f.t > .55) holatga(f, 'erkin'); return; }
  if (f.holat !== 'erkin' || !g) { if (f.holat === 'erkin') f.yur = 0; return; }
  qara(f, g);
  const d = masofa(f, g), band = D.jangchilar.filter(q => q !== f && q.jamoa === f.jamoa && (q.holat === 'shayla' || q.holat === 'zarba') && masofa(q, g) < 3.5).length;
  const hujum = f.kut <= 0 && band < 2, kerak = hujum ? 1.6 : 2.9; let vx = 0, vz = 0;
  if (d > kerak) { vx = f.nx; vz = f.nz; } else if (d < kerak - .7) { vx = -f.nx * .6; vz = -f.nz * .6; }
  if (!hujum && d < 4.5) { vx += -f.nz * f.tomon * .5; vz += f.nx * f.tomon * .5; if (Math.random() < dt * .4) f.tomon *= -1; }
  f.x += vx * f.tez * dt; f.z += vz * f.tez * dt; f.yur += Math.hypot(vx, vz) * f.tez * dt;
  if (hujum && d < 1.95) {
    f.ogir = kap && Math.random() < .3; f.davom = kap && !f.ogir ? Math.floor(rnd(0, 2.99)) : 0;
    f.shaylaVaqt = f.ogir ? .95 : kap ? .5 : .62; holatga(f, 'shayla'); if (f.ogir) D.hodisalar.push({ tur: 'ogirShayla', f });
  }
}

export function qadam(D, dt, kirish) {
  D.vaqt += dt;
  for (const f of D.jangchilar) {
    f.t += dt; f.zarba = Math.max(0, f.zarba - dt);
    if (f.holat === 'uchish') { if (f.t >= UCHISH) { holatga(f, 'erkin'); f.y = 0; D.hodisalar.push({ tur: 'tushdi', f }); } }
    else if (f.holat === 'oldi') { /* yotibdi */ }
    else if (f.holat === 'titra') { if (f.t > .26) holatga(f, 'erkin'); }
    else if (f.holat === 'karaxt') { if (f.t > f.karaxtVaqt) holatga(f, 'erkin'); }
    else if (f.tur === 'oyinchi') oyinchiYur(D, f, D.natija === null ? kirish[f.oyinchi] ?? {} : {}, dt);
    else if (D.vaqt > UCHISH) aqlYur(D, f, dt);
    f.x += f.ix * dt; f.z += f.iz * dt; const s = Math.exp(-7 * dt); f.ix *= s; f.iz *= s;
  }
  const t = D.jangchilar.filter(f => tirik(f) && f.holat !== 'uchish');
  for (let i = 0; i < t.length; i++) {
    for (let j = i + 1; j < t.length; j++) { const a = t[i], b = t[j], d = masofa(a, b) || .01; if (d < .95) { const k = (.95 - d) / 2 / d, x = (a.x - b.x) * k, z = (a.z - b.z) * k; a.x += x; a.z += z; b.x -= x; b.z -= z; } }
    const f = t[i];
    for (const m of PALUBA.mashtlar) { const d = Math.hypot(f.x - m, f.z) || .01; if (d < .9) { f.x = m + (f.x - m) / d * .9; f.z = f.z / d * .9; } }
    f.x = Math.max(-PALUBA.x, Math.min(PALUBA.x, f.x)); f.z = Math.max(-PALUBA.z, Math.min(PALUBA.z, f.z));
  }
  // sheriklardan biri yiqilsa, kemangizdan keyingisi arqonda uchib o'tadi
  if (D.natija === null && D.zaxira.length && (D.sherikKut -= dt) <= 0 && D.jangchilar.filter(f => f.tur === 'ittifoq' && tirik(f)).length < D.sherikMax) {
    const z = D.zaxira.shift(), f = jangchi('ittifoq', 0, rnd(-6, 6), -2.4, { jon: 48, zarar: 6, tez: 3, qosh: { id: z.id, holat: 'uchish', bosh: kutishJoyi(z.joy) } }); D.sherikKut = 1.4; D.jangchilar.push(f); D.hodisalar.push({ tur: 'sherikOtdi', f });
  }
  // zaxiradagi dengizchilar pastdan chiqadi
  if (D.navbat.length && (D.chiqishKut -= dt) <= 0 && D.jangchilar.filter(f => f.jamoa && tirik(f)).length < 4) {
    D.navbat.pop(); D.chiqishKut = 1.6; const f = jangchi('dengizchi', 1, rnd(-1, 1), rnd(-.5, .5), { jon: 36, zarar: 10 }); D.jangchilar.push(f); D.hodisalar.push({ tur: 'chiqdi', f });
  }
  if (D.natija === null) {
    const o = D.jangchilar.filter(f => f.tur === 'oyinchi');
    if (D.qarshi) { const y = o.find(f => !tirik(f)); if (y) D.natija = 1 - y.oyinchi; }
    else if (!o.some(tirik)) D.natija = 1;
    else if (!D.navbat.length && !D.jangchilar.some(f => f.jamoa && tirik(f))) D.natija = 0;
    if (D.natija !== null) D.hodisalar.push({ tur: 'jangTugadi', natija: D.natija });
  } else D.tugashKut -= dt;
  return D.natija !== null && D.tugashKut <= 0;
}
export const UCHISH_VAQTI = UCHISH;
