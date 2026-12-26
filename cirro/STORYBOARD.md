---
format: 1920x1080
fps: 60
duration: 25.3s
tempo: 128 BPM (1 doba = 0,469 s)
message: "Trips that plan themselves."
version: v5 — „One line“ (úplný redizajn, v1–v4 sú v git histórii)
---

# CIRRO — v5 „One line“

## Myšlienka
**Jedna čiara, ktorá sa od prvej po poslednú sekundu nepretrhne.** Je to obrys tabov, šnúra na bielizeň, nula, písmeno „o“, stopa lietadla, trasa výletu, koľajnica aj podpis. Všetko ostatné je vystrihnuté z papiera.

## Pravidlá vzhľadu
- **Iba ploché farby.** Žiadne gradienty, žiara, rozmazané tiene, sklo ani zaoblené UI karty.
- **Strihané nožnicami:** nadpisy sú obrysy Space Grotesk Bold s jemne nerovnými fazetami, rovnako ilustrácie a papiere.
- **Jediný font:** Space Grotesk. **Ikony:** vlastné papierové ilustrácie, žiadna sada ikon.
- **Farby:** noc `#070d1c` · papier `#0f1c38`, `#1c3466` · modrá `#3f7fd9` · obloha `#8ec5ff` · ľad `#cfe8ff` · mráz `#f3f9ff`. Teplé tóny nesú len fotky.
- **Kompozícia:** zarovnanie na ľavý okraj, plagátové mierky, nič automaticky na stred.
- **Pohyb:** pružiny, zotrvačnosť, slučka lana podľa rovnice elastiky, skutočný shutter motion blur (5–14 vzoriek na snímku pri exporte).

## Beaty
| # | Čas | Obraz | Prechod von |
|---|---|---|---|
| 01 | 0,0–2,1 | Čiara obkresľuje taby, pribúdajú čoraz rýchlejšie, kamera cúva: **37 tabs open.** | taby sa zložia, čiara vyletí hore a prepíše nadpis |
| 02 | 2,1–3,5 | Šnúra na bielizeň, na štipcoch visí **12 apps.** | šnúra sa napne a vystrelí ich von |
| 03 | 3,5–4,7 | Čiara dopadne, slučka je nula: **0 plan.** | slučka prejde slovom |
| 04 | 4,7–5,6 | Pred slučkou „plan.“, za ňou vstáva **Meet** | slučka sa vráti a ťahá za sebou ľadový papier (drop) |
| 05 | 5,6–7,7 | **cirro** — slučka zastane ako „o“, bodka nad i je oblak | kamera ide po čiare |
| 06 | 7,7–10,3 | **Describe the vibe.** tesne nad papierovým pásikom, slová vyhadzujú ilustrácie, múzeum vypadne | pásik sa zloží na šípku z papiera |
| 07 | 10,3–14,1 | Šípka obletí hárok a lepí známky: **It finds the spots.** | známky odfúkne, hlavná letí do itinerára |
| 08 | 14,1–17,6 | Skladačka **Day by day.**, čiara je trasa cez sklady | zloží sa a otočí na lístok |
| 09 | 17,6–19,4 | **One tap.** Ruka ťukne, lístok dostane „Booked“ | vyrazený krúžok vypadne |
| 10 | 19,4–22,5 | Krúžok sa odrazí a ostane ako mesiac. Električka 28 rozhádže **Less planning.** a privezie **More going.** | električka odtiahne nápis |
| 11 | 22,5–25,3 | Slučka dobehne: **cirro** · cirro.travel | hold |

## Fotky
Všetkých 15 je použitých: 13 známok (img01–12, thumb_d1) a skladačka (img03, thumb_d2, thumb_d3). Fotky na šírku sú na známkach na šírku, bez veľkého orezu.

## Súbory
- `src/film.js` scény a kamera · `src/engine.js` strihanie tvarov, lano, pružiny · `src/illos.js` ilustrácie · `src/glyphs.js` obrysy písma (`tools/extract_glyphs.py`)
- `tools/make_audio.py` hudba (`cirro_v5_music.wav`, brnkané struny) a zvuky v samostatnej stope (`cirro_v5_sfx.wav`). Časy berie zo `src/marks.json`.
- `node tools/peek.mjs out.jpg 4 1.9,5.2,…` rýchly kontaktný hárok
- Render: `npx hyperframes@0.9.13 render -o renders/cirro_v5.mp4 --quality delivery`
