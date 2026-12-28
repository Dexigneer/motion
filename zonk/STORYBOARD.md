# Zonk, IG story „Boring on purpose“

30 s · 1080×1920 · 60 fps · texty po anglicky · jeden font (Caprasimo, OFL, ručne „vystrihnutý“)

**Appka:** Zonk číta dospelým zámerne nudné rozprávky na zaspatie (fiktívna).
**Myšlienka:** film začne úplne bdelý a postupne sa spomaľuje, až zaspí. Písmená vstávajú z postele a zase si líhajú. „Fall asleep“ je doslovný pád nadol, preto formát na výšku.

**Paleta:** night `#2b3a7c`, ink `#17172f`, paper `#f2e7d2`, lilac `#bba7f0`, apricot `#f7a36c`, moss `#8c9b3f`, plum `#6d2b56`, sand `#dcc6a2`. Bez gradientov.

| Čas | Text | Dej |
|---|---|---|
| 0–1,45 | 3:07 (v zrenici) | Oko sa otvorí na celú obrazovku |
| 1,45–6,2 | 410 → 413 | Kamera vycúva a otočí sa: muž leží, ovce skáču cez jeho nos a zhadzujú číslice |
| 6,2–8,35 | Still awake? | Štvrtá ovca si na nos sadne |
| 8,35–10,15 | Try something boring. | Nasadí si okuliare, vytiahne knihu, kamera vletí do obálky |
| 10,15–14,6 | A short history of gravel / Tax law, softly. / Every beige. | Tri obálky, každá padá pomalšie a ťažšie |
| 14,6–18,8 | Gravel is small rocks. Small rocks are gravel. | Slová zaspia prvé, potom sa zavrú viečka |
| 19,2–23,2 | Nobody has ever heard the ending. | Muž padá snom |
| 23,2–27,0 | zonk / Bedtime stories. Boring on purpose. / zonk.app | Dopadne na logo ako na matrac, ovca naň |
| 27,0–30 | (to isté) | Ovca potiahne šnúrku mesiaca, cvak, tma |

## Kde čo zmeniť
- **Časy:** `T` v `assets/film/scenes.js`. Zvuk ich číta odtiaľ; po zmene spusti `SAMPLES=/cesta python3 tools/make_audio.py`.
- **Texty:** `scenes.js`. **Postavy:** `cast.js`. **Farby:** `C` v `engine.js`.
- **Zvuk je dočasný:** `music.flac`, `sfx.flac` (nahrané CC0 nástroje VCSL a VSCO-2-CE + syntéza).
- **Bezpečné zóny IG:** dôležitý text je medzi y ≈ 250 a 1580.
- **Náhľad bez renderu:** `W=360 node tools/shot.cjs out.png 5 0.6 5.05 7.6 21.5 27.6`
