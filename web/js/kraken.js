// ───────────── KRAKEN: avval paypaslar, keyin boshi suvdan chiqadi ─────────────
import { KRAKEN, DARAJALAR, OROLLAR, SOZLAMA } from './sozlama.js';
const rnd = (a, b) => a + Math.random() * (b - a), masofa = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
let ID = 1;
const kuch = G => DARAJALAR[G.daraja].jon * (G.kishi === 2 ? 1.4 : 1);

export function yasa(G) {
  const jon = Math.round(KRAKEN.jon * kuch(G));
  return { holat: 'paypas', t: 0, raund: 0, paypaslar: [], bosh: { bosh: true, x: 0, z: 0, r: 7, jon, toliq: jon, chiq: 0 }, chiqarildi: false, tupur: 2 };
}
export const nishonlar = K => K.holat === 'oldi' ? [] : [...K.paypaslar.filter(p => p.jon > 0 && p.chiq > .5), ...(K.holat === 'bosh' && K.bosh.chiq > .5 ? [K.bosh] : [])];
const tirikKema = G => G.oyinchilar.filter(p => p.tirik);
const quruq = (x, z, k) => OROLLAR.some(o => Math.hypot(o.x - x, o.z - z) < o.r + k) || Math.hypot(x, z) > SOZLAMA.dunyo + 20;
function joy(k, a, b, chet) { let x, z; for (let i = 0; i < 30; i++) { const u = k.a + rnd(-2.4, 2.4), r = rnd(a, b); x = k.x + Math.sin(u) * r; z = k.z + Math.cos(u) * r; if (!quruq(x, z, chet)) break; } return { x, z }; }

export function tegish(G, o, zarar) {
  const K = G.kraken;
  for (const n of nishonlar(K)) {
    const r = n.bosh ? n.r : 2.6; if (Math.hypot(o.x - n.x, o.z - n.z) > r || o.y > (n.bosh ? 11 : 12)) continue;
    n.jon -= zarar; n.zarba = .2;
    if (n.jon <= 0) {
      n.jon = 0;
      if (n.bosh) { K.holat = 'oldi'; K.t = 0; for (const p of K.paypaslar) p.jon = 0; G.ochko += 1000; G.hodisalar.push({ tur: 'krakenOldi' }); }
      else { n.t = 0; n.holat = 'oldi'; G.hodisalar.push({ tur: 'paypasOldi', p: n }); }
    }
    return n;
  }
  return null;
}

export const zarbasi = G => KRAKEN.zarba * DARAJALAR[G.daraja].zarar;
/** Paypas urgan kemalar ro'yxatini qaytaradi */
export function qadam(G, dt) {
  const urilgan = [], K = G.kraken, B = K.bosh; K.t += dt; B.zarba = Math.max(0, (B.zarba ?? 0) - dt);
  for (const p of K.paypaslar) p.zarba = Math.max(0, (p.zarba ?? 0) - dt);
  if (K.holat === 'oldi') { B.chiq = Math.max(0, B.chiq - dt * .3); for (const p of K.paypaslar) p.chiq = Math.max(0, p.chiq - dt * .6); K.paypaslar = K.paypaslar.filter(p => p.chiq > 0); return urilgan; }
  const kema = tirikKema(G); if (!kema.length) return urilgan;

  if (K.holat === 'paypas') {
    B.chiq = Math.max(0, B.chiq - dt * .6);
    if (!K.chiqarildi && K.t > 1.5) { K.chiqarildi = true; const n = KRAKEN.paypaslar + K.raund + (G.kishi === 2 ? 2 : 0), jon = Math.round(KRAKEN.paypasJon * kuch(G)); for (let i = 0; i < n; i++) K.paypaslar.push({ id: ID++, ...joy(kema[i % kema.length], 18, 32, 4), chiq: 0, jon, toliq: jon, holat: 'tur', t: rnd(-1, 1), kut: 2 + i * 1.1, a: 0 }); G.hodisalar.push({ tur: 'paypasChiqdi' }); }
    if (K.chiqarildi && !K.paypaslar.some(p => p.jon > 0)) { K.holat = 'bosh'; K.t = 0; K.tupur = 2.5; Object.assign(B, joy(kema[0], 34, 44, 12)); G.hodisalar.push({ tur: 'boshChiqdi' }); }
  } else {
    B.chiq = Math.min(1, B.chiq + dt * .6);
    const k = kema.slice().sort((a, b) => masofa(a, B) - masofa(b, B))[0]; B.a = Math.atan2(k.x - B.x, k.z - B.z);
    if ((K.tupur -= dt) <= 0 && B.chiq >= 1) {                                                 // siyoh tupuradi, chetga burilsa, tegmaydi
      K.tupur = 2.4; const t = masofa(k, B) / 26;
      for (let i = -1; i <= 1; i++) { const nx = k.x + Math.sin(k.a) * k.tez * t * .8 + rnd(-3, 3) + i * 5, nz = k.z + Math.cos(k.a) * k.tez * t * .8 + rnd(-3, 3); G.oqlar.push({ id: 'k' + ID++, x: B.x, y: 7, z: B.z, vx: (nx - B.x) / t, vz: (nz - B.z) / t, vy: -6 / t + 10 * t, oq: 'yadro', siyoh: KRAKEN.siyoh * DARAJALAR[G.daraja].zarar, ega: { jamoa: 1 }, kech: 0 }); }
      G.hodisalar.push({ tur: 'tupurdi', x: B.x, z: B.z });
    }
    if (K.t > KRAKEN.boshVaqti) { K.holat = 'paypas'; K.t = 0; K.raund = Math.min(3, K.raund + 1); K.chiqarildi = false; G.hodisalar.push({ tur: 'boshBotdi' }); }
  }

  for (const p of K.paypaslar) {
    p.t += dt;
    if (p.jon <= 0) { p.chiq -= dt * .7; continue; }
    const k = kema.slice().sort((a, b) => masofa(a, p) - masofa(b, p))[0], d = masofa(k, p);
    if (p.holat === 'botish') { p.chiq -= dt * 1.2; if (p.chiq <= 0) { p.chiq = 0; Object.assign(p, joy(k, 18, 30, 4)); p.holat = 'tur'; p.kut = rnd(1.5, 3); } continue; }
    p.chiq = Math.min(1, p.chiq + dt * .8);
    if (p.holat === 'tur') {
      p.a = Math.atan2(k.x - p.x, k.z - p.z); p.kut -= dt;
      if (d > 42) p.holat = 'botish';
      else if (p.kut <= 0 && d < 26 && K.paypaslar.filter(q => q.holat === 'shayla').length < 2) {
        const nx = k.x + Math.sin(k.a) * k.tez * 1.1, nz = k.z + Math.cos(k.a) * k.tez * 1.1, r = Math.min(24, Math.hypot(nx - p.x, nz - p.z)), a = Math.atan2(nx - p.x, nz - p.z);
        p.a = a; p.nx = p.x + Math.sin(a) * r; p.nz = p.z + Math.cos(a) * r; p.holat = 'shayla'; p.t = 0; G.hodisalar.push({ tur: 'paypasShayla', p });
      }
    } else if (p.holat === 'shayla' && p.t > 1.5) {
      p.holat = 'zarba'; p.t = 0; G.hodisalar.push({ tur: 'paypasUrdi', p });
      for (const q of kema) if (Math.hypot(q.x - p.nx, q.z - p.nz) < 6.5 + q.eni * .4) urilgan.push(q);
    } else if (p.holat === 'zarba' && p.t > 1.3) { p.holat = 'tur'; p.kut = rnd(2.5, 4.5); }
  }
  K.paypaslar = K.paypaslar.filter(p => p.jon > 0 || p.chiq > 0);
  return urilgan;
}
