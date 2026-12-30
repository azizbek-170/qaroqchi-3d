// ───────────── OVOZLAR ─────────────
// Tovush fayllari yo'q: hammasini, dengiz shovqini va kuyni ham brauzerning o'zi yaratadi.
let ctx = null, umumiy, shovqin, dengizG, yoqilgan = true, keyingi = 0, qadamN = 0;
const oxirgi = {};
export function ovozniYoq() {
  if (ctx) { ctx.resume(); return; }
  if (!window.AudioContext) return;
  ctx = new AudioContext(); umumiy = ctx.createGain(); umumiy.gain.value = yoqilgan ? .4 : 0; umumiy.connect(ctx.destination);
  shovqin = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = shovqin.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), l = ctx.createOscillator(), lg = ctx.createGain(); dengizG = ctx.createGain(); s.buffer = shovqin; s.loop = true; f.frequency.value = 420; dengizG.gain.value = .1; l.frequency.value = .13; lg.gain.value = .04; l.connect(lg).connect(dengizG.gain); s.connect(f).connect(dengizG).connect(umumiy); s.start(); l.start();
}
export function ovozAlmashtir() { yoqilgan = !yoqilgan; if (ctx) umumiy.gain.value = yoqilgan ? .4 : 0; return yoqilgan; }
function pasay(kuch, davom, kech = 0) { const g = ctx.createGain(), t = ctx.currentTime + kech; g.gain.setValueAtTime(kuch, t); g.gain.exponentialRampToValueAtTime(.001, t + davom); g.connect(umumiy); return g; }
function ton(dan, ga, davom, kuch, tur = 'square', kech = 0) { const o = ctx.createOscillator(), t = ctx.currentTime + kech; o.type = tur; o.frequency.setValueAtTime(dan, t); o.frequency.exponentialRampToValueAtTime(ga, t + davom); o.connect(pasay(kuch, davom, kech)); o.start(t); o.stop(t + davom); }
function shuv(chastota, davom, kuch, tur = 'lowpass') { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = shovqin; f.type = tur; f.frequency.value = chastota; s.connect(f).connect(pasay(kuch, davom)); s.start(0, Math.random()); s.stop(ctx.currentTime + davom); }
const jaranglash = (b, k) => { ton(b, b * .98, .25, k, 'triangle'); ton(b * 1.51, b * 1.48, .18, k * .6, 'square'); shuv(5000, .06, k, 'highpass'); };
const OVOZ = {
  topOtdi: () => { shuv(500, .5, .8); ton(95, 32, .35, .6, 'sine'); }, tegdi: () => { shuv(900, .22, .5); ton(150, 60, .12, .2, 'sawtooth'); }, suvga: () => shuv(1500, .25, .14), toqnashdi: () => { shuv(350, .6, .9); ton(80, 40, .4, .4, 'sawtooth'); }, orolga: () => shuv(260, .5, .8),
  chokdi: () => { shuv(300, 1.6, 1); ton(120, 28, 1.2, .5, 'sawtooth'); }, yigdi: () => { ton(880, 880, .08, .2, 'triangle'); ton(1320, 1320, .16, .2, 'triangle', .07); }, sotibOldi: () => [660, 880, 1100].forEach((f, i) => ton(f, f, .1, .18, 'triangle', i * .06)), xato: () => ton(160, 130, .14, .25), almashdi: () => ton(500, 700, .06, .14, 'triangle'),
  korindi: () => { ton(196, 196, .25, .25, 'sawtooth'); ton(147, 147, .5, .28, 'sawtooth', .25); }, abordaj: () => { shuv(1200, .5, .4, 'bandpass'); [220, 277, 330].forEach((f, i) => ton(f, f, .3, .22, 'sawtooth', i * .1)); },
  sherikOtdi: () => { shuv(900, .5, .22, 'bandpass'); ton(330, 520, .25, .12, 'sawtooth'); }, silkidi: () => shuv(2600, .13, .3, 'bandpass'), kesdi: () => { shuv(1400, .12, .5); ton(230, 90, .1, .25, 'sawtooth'); }, tosildi: () => jaranglash(1150, .22), parri: () => { jaranglash(1700, .4); ton(2500, 2450, .5, .12, 'sine'); }, tosiqSindi: () => { jaranglash(600, .35); shuv(500, .3, .5); }, dumala: () => shuv(700, .16, .22), oqOtdi: () => { shuv(1700, .3, .8); ton(140, 45, .2, .4); }, tushdi: () => shuv(260, .18, .5), jangchiOldi: () => ton(260, 70, .4, .22, 'sawtooth'), ogirShayla: () => ton(110, 240, .8, .22, 'sawtooth'), chiqdi: () => shuv(500, .15, .3),
  olja: () => [392, 523, 659, 784].forEach((f, i) => ton(f, f, .2, .22, 'triangle', i * .11)), jangMaglub: () => [300, 220, 160].forEach((f, i) => ton(f, f * .9, .3, .25, 'sawtooth', i * .2)), qaytdi: () => ton(300, 600, .4, .2, 'triangle'),
  krakenUygondi: () => { ton(60, 34, 2.4, .8, 'sawtooth'); ton(90, 45, 2, .4, 'square'); }, boshChiqdi: () => { ton(50, 95, 1.2, .7, 'sawtooth'); shuv(300, 1, .7); }, paypasShayla: () => ton(70, 150, 1, .35, 'sawtooth'), paypasUrdi: () => { shuv(420, .8, 1); ton(70, 30, .4, .6, 'sine'); }, paypasOldi: () => ton(200, 50, .8, .35, 'sawtooth'), tupurdi: () => { shuv(600, .4, .5); ton(160, 60, .3, .3); }, krakenOldi: () => { ton(130, 25, 3, .8, 'sawtooth'); shuv(300, 2, .8); },
  galaba: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => ton(f, f, .24, .25, 'square', i * .16)), qarshiTugadi: () => OVOZ.galaba(), maglub: () => [300, 220, 150].forEach((f, i) => ton(f, f * .85, .35, .3, 'sawtooth', i * .28)),
};
export function chal(nom) { if (!ctx || !OVOZ[nom] || ctx.currentTime - (oxirgi[nom] ?? -1) < .05) return; oxirgi[nom] = ctx.currentTime; OVOZ[nom](); }
// ── Kuy: 6/8 o'lchovli dengizchilar ohangi, jangda tezlashadi ──
const KUY = [0, 0, 3, 7, 7, 5, 3, 0, 3, 5, 0, -2, 0, 0, 3, 7, 10, 7, 5, 3, 2, 0, 0, 0], BAS = [0, 0, -4, -2];
export function kuy(jang, boron) {
  if (!ctx) return; dengizG.gain.value = .1 + boron * .14; const u = jang ? .15 : .27; if (keyingi < ctx.currentTime) keyingi = ctx.currentTime + .05;
  while (keyingi < ctx.currentTime + .1) { const k = keyingi - ctx.currentTime, i = qadamN % 24, bo = Math.floor(qadamN / 24) % 4, h = n => 220 * 2 ** (n / 12);
    if (jang || bo !== 3) { const n = KUY[i]; if (i % 24 < 21) ton(h(n + (bo === 2 ? 12 : 0)), h(n + (bo === 2 ? 12 : 0)), u * 1.5, jang ? .07 : .045, 'triangle', k); }
    if (i % 6 === 0) ton(h(BAS[Math.floor(i / 6)] - 12), h(BAS[Math.floor(i / 6)] - 12), u * 4, jang ? .12 : .07, 'triangle', k); if (jang && i % 3 === 0) ton(i % 6 ? 90 : 65, 40, .1, .22, 'sine', k);
    qadamN++; keyingi += u; }
}
