# Sumi, promo v4 „One line“

32 s · 1920×1080 · 60 fps · texty po anglicky · jeden font (Inter Tight, ručne „vystrihnutý“)

## Myšlienka
Sumi = atrament. Celý film je **jedna atramentová čiara**: vyjde ľuďom z úst, zamotá sa do klbka, stane sa otázkou,
kvapkou, poľom na písanie, riadkami plánu a nakoniec znakom (slučka = reč, fajka = hotovo).

## Výtvarné pravidlá
- Papier, nožnice, atrament. Len ploché farby, žiadne gradienty, žiadne rozmazané tiene ani žiary.
- Farby: ink `#17140f`, paper `#f3f3ee`, butter `#ffc51f`, tomato `#f2401f`, pink `#ff9fc0`, green `#0b7a4d`, sky `#8fc6ee`.
- Každé písmeno má dva rôzne strihy, takže opakované písmená nie sú rovnaké.
- Zrno tlače je prilepené na predmety a hýbe sa s nimi.
- Prechody sú fyzické deje (kvapka, strih, posun papiera), nie efekty.

## Scény
| Čas | Text | Dej | Prechod ďalej |
|---|---|---|---|
| 0,0–3,0 | Great meeting. | Dva profily sa rozprávajú, z úst im rastie klbko | Ružový papier sa otvorí za klbkom |
| 3,0–5,6 | So, who does what? | Klbko sa stiahne do otáznika, bodka doskočí | Bodka vcucne hák, vyskočí, rozstrekne sa |
| 6,1–9,35 | sumi / Meeting notes that act. | Písmená s-u-m-i obiehajú a dosadnú do slova (bez znaku) | Tvrdý strih |
| 9,35–11,6 | – | Jeden znak, šesť plagátov po 0,38 s | Čiara znaku sa vystrie |
| 11,6–16,35 | Ask Sumi → Turn this into one plan. | Čiara sa zabalí do poľa, naskáču 4 podklady, stlačí ho ruka | Nožnice prestrihnú obraz |
| 16,6–20,75 | Q3 launch + 3 úlohy | **Klbko z úvodu sa rozmotá na riadky plánu** | Posun kamery |
| 20,75–23,8 | Missed something? | Koleso obrázkov, z hovoru sa vytiahne veta, nožnice odstrihnú „Oh!“ | Zvyšok vety letí do plánu |
| 23,8–26,2 | Invite the Acme team | Veta sa vlepí ako 4. riadok, štyri fajky | Posledná fajka zaleje obraz |
| 26,2–28,05 | Less recap. More done. | Druhá veta zlisuje prvú | Text sa zlisuje do čiary |
| 28,05–32 | sumi / sumi.app | Čiara medzi tými istými ľuďmi nakreslí znak, usmejú sa | koniec |

## Kde čo zmeniť
- **Fotky:** súbory do `assets/photos/`, cesty do poľa `PHOTOS` v `index.html` (poradie call, chat, doc, voice memo). `null` = papierová kresba.
- **Texty, časy scén:** `assets/film/scenes.js`, konštanta `T` je celý časový plán. Časy zvukov sú osobitne v `tools/make_sfx.py`.
- **Postavy, ruka, nožnice, znak:** `assets/film/cast.js`. **Kreslenie a textúra:** `assets/film/engine.js`.
- **Zvuky:** dočasné, `python3 tools/make_sfx.py` ich vyrobí a rozmiestni do `index.html`.
- **Hudba:** rytmické body pre strihy sú 9,35 s + 6 × 0,38 s (≈ 158 BPM).
- **Rýchly náhľad bez renderu:** `node tools/shot.cjs out.png 4 1.0 2.5 17.9`
