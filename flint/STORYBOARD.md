---
format: 1920x1080
duration: 24.375s (52 dôb)
fps: 60
tempo: 128 BPM (1 doba = 0,469 s)
message: "Raw clips in. Fire reels out."
version: v3
---

# FLINT — promo · v3 „ručne rezané“

Film je od nuly nový. Z v1/v2 ostala len značka a posolstvo.

## Výtvarný princíp

- **Všetko je vyrezané nožom.** Rovné rezy, mierne nepresné hrany. Žiadne gradienty, tiene, žiara, sklo, textúry ani zaoblené UI prvky.
- **Päť plných farieb:** `#150A0B` čierna, `#2B1113` uhlie, `#6B1118` tmavočervená, `#FF2E1F` červená, `#F7E8D9` kosť.
- **Jedno písmo, vlastné: „Flint Cut“.** Bezpätkové, každé písmeno je plný blok otvorený klinovými rezmi. Dá sa natiahnuť na ľubovoľnú šírku a výšku bez toho, aby rezy hrubli. Kreslí ho `assets/js/kit.js` (A–Z, 0–9 a . , : ! ? ' - /).
- **Vyrezané pozadie.** 920 zárezov ako v linoryte sa natáča podľa deja a každý úder nimi prebehne ako vlna.
- **Postava.** Plamienok sa narodí z kresadla, zje surové klipy, vypľuje hotové reels a na konci zapáli zápalku.
- **Jeden záber.** Každá scéna vyrastie z predošlej, žiadny tvrdý strih ani prelínačka.

## Scény

| Doby | Čo vidíme | Prechod ďalej |
| --- | --- | --- |
| 0–4 | **400 CLIPS**. Klipy padajú na číslo a stláčajú ho svojou váhou. | Nula zhora všetko rozdrví |
| 4–8 | **0 REELS**, slovo sa rozbalí spoza nuly ako harmonika | Kamera vletí do zárezu v nule |
| 8–11,5 | **STILL CUTTING?** Nožnice slovo naozaj prestrihnú. | Polovice papiera sa rozletia |
| 11,5–14 | Dva kresadlové kamene, tri údery | Trojitý výbuch (kosť, červená, tma) |
| 14–16 | **ME🔥ET**, plamienok stojí uprostred slova | Skok |
| 16–20 | **FLINT**, plamienok skáče po písmenách a každé pod ním pruží a zapáli sa | Skok |
| 20–25 | **RAW CLIPS IN →** Zje klipy, potom aj samotný text | Pohltí kameru |
| 25–28 | **FINDS THE HOOK**, háčik uloví klip | Háčik vytiahne celú scénu hore |
| 28–31 | **CUTS DEAD AIR**, gilotína vysekne ticho a zvuk sa zrazí k sebe | Stĺpce zvuku zatvoria obraz |
| 31–34 | **CAPTIONS THAT POP!** | Karta sa roztiahne na široký záber |
| 34–37 | **REFRAMES ITSELF**, `9 ▮ 16`: dvojbodku tvorí samotné video | Záber sa stane reelom |
| 37–41 | **FIRE REELS OUT** | Reels sa zložia do číslice, slovo REELS narastie |
| 41–45 | **12 REELS BEFORE LUNCH**, rovnaká kompozícia ako „0 REELS“ | Stena papierových plameňov |
| 45–52 | Logo na zápalke. Tlačidlo **TRY IT FREE** je zápalka a plamienok na nej stojí. | — |

## Obrázky

Súbory patria do `assets/images/`, cesty sa zapíšu do `FLINT_SLOTS` v `index.html`. Prázdny slot ukazuje kreslenú scénu a svoj kód. Orezanie je automatické na stred.

| Kód | Pomer | Obsah |
| --- | --- | --- |
| `CLIP-1` … `CLIP-8` | približne 3:2 (min. 900 × 600) | surové zábery z telefónu, každý iný; `CLIP-7` je najsilnejší, ten uloví háčik |
| `CAP` | 16:9 (min. 1920 × 1080) | človek hovoriaci do kamery, presne v strede (záber sa oreže aj na 9:16) |
| `REEL-1`, `REEL-2`, `REEL-3` | 9:16 (min. 720 × 1280) | hotové reels; `REEL-2` nech je tá istá osoba ako v `CAP` |

## Súbory

- `assets/js/film.js` — scény, texty a časovanie; `b(n)` je čas n-tej doby
- `assets/js/kit.js` — písmo, postava, nástroje, kresby, pozadie, farby
- `tools/make_audio.py` → vzorky, `tools/make_mix.py` → `beat.wav` a `sfx_mix.wav` (zoznam `CUES` na dobách)
- `MOTION_BLUR` v `index.html`: 14 pre render, 1 pre plynulý náhľad
