# Qaroqchi — 3D dengiz qaroqchilari o'yini

### ▶ [Brauzerda oʻynash](https://qaroqchi-3d.pages.dev/)

[![Qaroqchi oʻyinidan kadr](rasm.jpg)](https://qaroqchi-3d.pages.dev/)

**Zaxira havola:** https://azizbek-170.github.io/qaroqchi-3d/

**Tillar / Languages / Языки:** O'zbekcha, English, Русский. Til menyudagi tugmalar bilan tanlanadi, matnlar `web/js/tarjima.js` da.

**Ishga tushirish:** PyCharm'da `main.py` ni oching va ▶ Run bosing. O'yin brauzerda ochiladi.
Hech narsa o'rnatish shart emas, internet ham kerak emas.

**PyCharm'siz:** Python 3 o'rnatilgan bo'lsa, shu papkada `python main.py` deb yozing.

**Maqsad:** ovchi kemalarni abordaj qilib, xazina xaritasining 4 bo'lagini yig'ish (oxirgisi Admiralda), keyin Krakenni yengib, xazinani qazish.

**Rejimlar:** bir kishi, ikki kishi birga, bir-biriga qarshi.

| Dengizda | Bir kishi | 1-o'yinchi | 2-o'yinchi |
|---|---|---|---|
| Yelkan va burilish | WASD yoki strelkalar | WASD | strelkalar |
| To'p otish | Bo'shliq | Bo'shliq | K |
| O'q turi | F | F | J |
| Abordaj, port, xazina | E | E | L |

| Qilich jangida | Bir kishi | 1-o'yinchi | 2-o'yinchi |
|---|---|---|---|
| Zarba | chap tugma yoki Bo'shliq | Bo'shliq | K |
| To'siq | o'ng tugma yoki E | E | L |
| Sakrab qochish | Shift | Shift (chap) | I |
| To'pponcha | F | F | J |

P — pauza, M — ovoz, g'ildirak — yaqinlashtirish, sichqonchani bosib surish — atrofga qarash. Portda 1–9 — sotib olish, Enter — dengizga chiqish.

## Sirlar

- To'plar faqat yon tomonga otadi. Suvdagi yelpig'ich qizarsa, nishon to'g'ri keldi.
- **Yadro** korpusni teshadi, **zanjir** yelkanni yirtadi, **sochma** ekipajni kamaytiradi (palubada dushman kam bo'ladi).
- **Ekipaj** ko'p bo'lsa, abordajda siz bilan ko'proq dengizchi o'tadi (4 tagacha birdan). Kimdir yiqilsa, kemangizda kutayotgan keyingisi arqonda uchib keladi. Yiqilganlar o'rniga portda yangisini yollang.
- Abordaj uchun kema kuchsiz bo'lishi kerak: korpusi yarmidan kam, yelkani yirtiq yoki ekipaji oz.
- Sariq **!** chiqqanda to'siqni ayni vaqtida bossangiz, dushman gangib qoladi. Qizil **!** ni to'sib bo'lmaydi, qoching.
- O'yin portdan chiqqanda va kema qo'lga olinganda o'zi saqlanadi.

## Fayllar (`web/js`)

| Fayl | Ichida nima bor |
|---|---|
| `sozlama.js` | kemalar, o'qlar, orollar, narxlar — **o'zgartirishni shu yerdan boshlang** |
| `mantiq.js` | dengiz qoidalari: suzish, to'p, dushmanlar, port (rasmsiz) |
| `qilich.js` | qilich jangi qoidalari (rasmsiz) |
| `kraken.js` | Kraken qoidalari (rasmsiz) |
| `tolqin.js` | to'lqin formulasi |
| `modellar.js` | kema, orol, Kraken va jangchilar ko'rinishi |
| `korinish.js` | hammasini 3D da chizadi, suv, kamera, portlashlar |
| `hud.js` | ekrandagi yozuvlar va xarita |
| `ovoz.js` | ovozlar va kuy |
| `oyin.js` | menyu, port, boshqaruv, asosiy sikl |

O'yin sekin ishlasa, `sozlama.js` da `piksel` ni 2 yoki 2.4 qiling.

3D kutubxona: [Three.js](https://threejs.org) (MIT litsenziyasi), `web/kutubxona` ichida.
