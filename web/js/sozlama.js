// ───────────── SOZLAMALAR: o'yinni o'zgartirishni shu yerdan boshlang ─────────────
export const SOZLAMA = {
  piksel: 1.5,            // katta bo'lsa, rasm yirik pikselli va tez bo'ladi
  engYirik: 2.4,          // kompyuter sekin bo'lsa, o'yin pikselni shu qiymatgacha o'zi kattalashtiradi
  dunyo: 380,             // dengiz radiusi
  kemalar: 3,             // nechta kemangiz bor (cho'ksa, bittasi kamayadi)
  qismlar: 4,             // xazina xaritasi necha bo'lakdan iborat (oxirgisi Admiralda)
  otishBurchagi: .56,     // to'p yon tomonga shuncha burchak ichida otadi (radian)
  sheriklar: 4,           // palubada bir vaqtda nechta dengizchingiz jang qiladi
  zaxira: 7,              // kemangizda ko'pi bilan nechta dengizchi navbat kutadi
  otishVaqti: 3,          // arqonda uchib o'tish sahnasi, soniya
  uzoqlik: 72,            // yadro uchish masofasi
  oqTezligi: 52,
  qaytaOqlash: 3.2,       // soniya
};

export const DARAJALAR = [
  { nom: 'OSON', zarar: .65, jon: .85 },
  { nom: "O'RTA", zarar: 1, jon: 1 },
  { nom: 'QIYIN', zarar: 1.4, jon: 1.2 },
];

// korpus — kema joni, top — bir yondagi to'plar soni
export const KEMALAR = {
  shxuna: { nom: 'Shxuna', korpus: 130, ekipaj: 20, top: 4, tezlik: 16, burilish: .68, uzun: 14, eni: 4.4, masht: 2 },
  brig: { nom: 'Brig', korpus: 210, ekipaj: 30, top: 6, tezlik: 15, burilish: .58, uzun: 18, eni: 5.4, masht: 2, narx: 500 },
  galeon: { nom: 'Galeon', korpus: 330, ekipaj: 45, top: 8, tezlik: 14, burilish: .48, uzun: 23, eni: 7, masht: 3, narx: 1300 },
};

export const DUSHMANLAR = {
  savdo: { nom: 'Savdo kemasi', korpus: 85, ekipaj: 12, top: 2, tezlik: 9.5, burilish: .42, uzun: 17, eni: 5.8, masht: 2, oltin: 130, kapitan: { nom: 'Savdogar', jon: 90, zarar: 12, tez: 2.9 } },
  ovchi: { nom: 'Ovchi kema', korpus: 130, ekipaj: 20, top: 4, tezlik: 13, burilish: .55, uzun: 16, eni: 4.8, masht: 2, oltin: 180, xarita: true, kapitan: { nom: 'Ovchi kapitan', jon: 180, zarar: 16, tez: 3.6 } },
  harbiy: { nom: 'Harbiy galeon', korpus: 240, ekipaj: 34, top: 6, tezlik: 11, burilish: .4, uzun: 24, eni: 7.2, masht: 3, oltin: 330, xarita: true, kapitan: { nom: 'Admiral', jon: 280, zarar: 20, tez: 3.5 } },
};

// Bitta o'q korpusga, yelkanga va ekipajga qancha zarar qiladi
export const OQLAR = {
  yadro: { nom: 'YADRO', korpus: 9, yelkan: 2, ekipaj: .4, uzoq: 1, rang: '#2a2a30' },
  zanjir: { nom: 'ZANJIR', korpus: 1.5, yelkan: 13, ekipaj: .3, uzoq: .85, rang: '#9aa0a8' },
  sochma: { nom: 'SOCHMA', korpus: 1.5, yelkan: 2, ekipaj: 2.4, uzoq: .6, rang: '#d0b070' },
};
export const OQ_TARTIBI = ['yadro', 'zanjir', 'sochma'];

export const DOKON = {
  top: { nom: "Qo'shimcha to'p", izoh: "har yonga +1 to'p", narx: 90, chegara: 4 },
  yelkan: { nom: 'Ipak yelkan', izoh: 'tezlik +7%', narx: 80, chegara: 3 },
  korpus: { nom: 'Eman korpus', izoh: 'kema joni +20%', narx: 100, chegara: 3 },
  qilich: { nom: "O'tkir qilich", izoh: 'qilich zarbi +25%', narx: 90, chegara: 3 },
  jon: { nom: 'Charm zirh', izoh: 'kapitan joni +25', narx: 80, chegara: 3 },
  toponcha: { nom: "To'pponcha", izoh: "abordajda +1 o'q", narx: 110, chegara: 2 },
};

// Orollar: x, z — joyi, r — radiusi
export const OROLLAR = [
  { x: 0, z: 70, r: 30, tur: 'port', nom: 'Tortuga' },
  { x: -230, z: -130, r: 34, tur: 'port', nom: 'Sirli bandar' },
  { x: 235, z: 150, r: 30, tur: 'port', nom: "Marvarid porti" },
  { x: 215, z: -215, r: 36, tur: 'xazina', nom: 'Bosh chanoq oroli' },
  { x: 120, z: -45, r: 24, tur: 'oddiy' }, { x: -115, z: 5, r: 26, tur: 'oddiy' },
  { x: -170, z: 190, r: 32, tur: 'oddiy' }, { x: 60, z: 235, r: 22, tur: 'oddiy' },
  { x: -40, z: -160, r: 28, tur: 'oddiy' }, { x: 80, z: -270, r: 20, tur: 'oddiy' },
];

export const KRAKEN = { jon: 380, paypasJon: 42, paypaslar: 4, zarba: 17, siyoh: 7, boshVaqti: 15 };
