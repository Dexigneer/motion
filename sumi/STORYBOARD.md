# Sumi, promo v5 „One line“

42 s · 1920×1080 · 60 fps · texty po anglicky · jeden font (Inter Tight, ručne „vystrihnutý“)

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
Celý film stojí na mriežke 144 BPM (doba = 0,4167 s) a na voiceoveri.

| Čas | Text na obraze | Voiceover | Dej |
|---|---|---|---|
| 0,0–3,3 | Great meeting. | Well, that was a great meeting. | Dva profily sa rozprávajú, z úst im rastie klbko |
| 3,3–6,1 | So, who does what? | So... who's doing what? | Klbko sa stiahne do otáznika |
| 6,1–11,7 | sumi / Meeting notes that act. | This is Sumi. It takes what you said, and turns it into what happens next. | Kvapka sa rozstrekne, s-u-m-i dosadnú do slova |
| 11,7–14,2 | – | (dobieha veta) | Znak, šesť plagátov, každý na jednu dobu |
| 14,2–21,25 | Ask Sumi → Turn this into one plan. | Give it the call, the chat, the doc. Even a voice memo. | Každý podklad priletí na svoje slovo, písanie, stlačenie |
| 21,25–26,7 | Q3 launch + 3 úlohy | And the whole mess becomes one clear plan. Who's on it, and by when. | Strih, klbko sa rozmotá na riadky plánu |
| 26,7–30,6 | Missed something? | And if something slips through, Sumi catches it. | Koleso obrázkov, vytiahnutá veta, odstrihnuté „Oh!“ |
| 30,6–33,3 | Invite the Acme team | – | Veta sa vlepí ako 4. riadok, štyri fajky |
| 33,3–36,7 | Less recap. More done. | Less recap. More done. | Druhá veta zlisuje prvú |
| 36,7–42 | sumi / sumi.app | That's Sumi. | Čiara nakreslí znak, ľudia sa usmejú |

## Zvuk
- **Voiceover:** ElevenLabs, hlas `O5TYS1yUXiYQFGY4QSlY`, model `eleven_v4`, jeden súvislý záber (`assets/audio/voiceover_take.mp3`). Predĺžené sú iba tichá medzi vetami. Bez dozvuku, kompresora a zmeny tempa; len orez hukotu pod 70 Hz a plynulé stiahnutie niekoľkých hlasnejších slabík.
- **Hudba:** vlastná skladba v D dur na skutočných nahraných nástrojoch (knižnice VCSL a VSCO-2-CE, obe CC0). Štyri tóny A–H–D–Fis = s-u-m-i. Fagot je Leo, klarinet Ava: na začiatku si skáču do reči, po upratanom pláne hrajú spolu.
- **Ruchy:** papier, štetec, nožnice, drevo; ladené do tóniny. Štyri fajky zahrajú znelku.

## Kde čo zmeniť
- **Fotky:** súbory do `assets/photos/`, cesty do poľa `PHOTOS` v `index.html` (poradie call, chat, doc, voice memo). `null` = papierová kresba.
- **Texty, časy scén:** `assets/film/scenes.js`, konštanta `T` je celý časový plán. Ten istý plán je hore v `tools/make_audio.py`; pri zmene času treba upraviť oboje.
- **Postavy, ruka, nožnice, znak:** `assets/film/cast.js`. **Kreslenie a textúra:** `assets/film/engine.js`.
- **Zvuk:** `SAMPLES=/cesta python3 tools/make_audio.py` vyrobí `music`, `sfx` a `voice` (tri samostatné stopy v `index.html`, hlasitosť cez `data-volume`). Kde stiahnuť nástroje, je v hlavičke `tools/sampler.py`. Rozmiestnenie viet: zoznam `LINES`.
- **Rýchly náhľad bez renderu:** `node tools/shot.cjs out.png 4 1.0 2.5 17.9`
