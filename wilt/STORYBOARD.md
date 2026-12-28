---
format: 1080x1920 (IG Story)
duration: 25s (45 dôb)
fps: 60
tempo: 108 BPM (1 doba = 0,556 s)
message: "Your plants text you what they need. WILT. So they don't."
version: v1
---

# WILT — story promo

WILT je fiktívna appka: tvoje rastliny ti píšu, čo potrebujú.

## Výtvarný princíp

- Vystrihnuté z papiera, plné farby, bez gradientov, tieňov a textúr. Na rozdiel od FLINT-u mäkké krivky, ohýbanie a rast namiesto rezov a úderov.
- Farby: levanduľa `#CDBBF7`, tmavá zelená `#143D2E`, list `#2E9E5B`, maslová `#FFDF6B`, ružová `#FF7FB0`, mliečna `#FFF8EA`, voda `#4F6DF5`.
- Vlastné mäkké písmo (jediné v celom videu). Písmená sa vedia ohnúť v stonke, takže slová doslova vädnú.
- Jeden zvislý záber: izba → pod hladinu → korene → hore po stonke → kvet → logo.
- Dôležitý text je medzi y 250 a 1580, mimo ovládacích prvkov Instagramu.

## Scény

| Doby | Dej |
| --- | --- |
| 0–4 | **THIS IS GARY.** Spokojná izbovka |
| 4–7,5 | Gary zvädne a jeho meno s ním. **HE'S NOT OK.** |
| 7,5–14 | Správy: **HEY. / IT'S BEEN 19 DAYS. / I'M A STICK NOW.** → **ON MY WAY!** |
| 14–17,6 | Krhla zaplaví celý obraz, na hladine pláva **WATER ME.** |
| 17,6–23 | Ponor do hliny, rastú korene. **WILT KNOWS WHEN.** Okolo ide červík. |
| 23–28 | Výstup po stonke, listy hovoria **WATER. LIGHT. GOSSIP.** |
| 28–33 | Dom so susednými rastlinami v oknách (obrázky) |
| 33–37 | **GARY'S THRIVING.** Rozkvitne a kvet pohltí obraz |
| 37–45 | Zvädnuté **WILT** ožije jednou kvapkou. **SO THEY DON'T.** Menovka na rastliny je tlačidlo **GET THE APP**. |

## Obrázky

`PLANT-1` … `PLANT-6`: rastliny pri okne, na výšku 3:4 (min. 720 × 960), rastlina v strede. Súbory do `assets/images/`, cesty do `WILT_SLOTS` v `index.html`. Prázdny slot ukazuje kreslenú rastlinu a kód.

## Zvuk (dočasný)

- `assets/audio/music.wav`: vlastná bossa nova v G dur, Garyho hlas hrá klarinet (`tools/make_music.py`; nástroje MuseScore General SoundFont, MIT)
- `assets/audio/sfx.wav`: syntetizované efekty (`tools/make_sfx.py`)

`MOTION_BLUR` v `index.html`: 10 pre render, 1 pre plynulý náhľad.
