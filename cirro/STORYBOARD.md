---
format: 1920x1080
fps: 60
duration: 27.9s
tempo: 160 BPM (1 doba = 0,375 s)
message: "Trips that plan themselves."
version: v6 — „Day 214“ (nový príbeh aj štýl, v1–v5 sú v git histórii)
---

# CIRRO — v6 „Day 214“

## Príbeh (hlava a päta)
Žltý kufor 214 dní čaká na „mali by sme niekam ísť“. Plánovanie ho doslova prenasleduje, až spadne do ničoty. Chytí ho obláčik Cirro, vypočuje si, čo chce, a utečú spolu do Lisabonu. **Prvý titulok:** „Day 214 of “we should go somewhere.”“ **Posledný titulok na tom istom mieste:** „Day 1 of actually going.“

## Pravidlá vzhľadu
- Ručne tušovaný komiks: čierna linka, ktorá jemne „žije“ (9 kresieb za sekundu), výplne mierne mimo linky ako pri tlači.
- Ploché farby: tuš `#1b1026`, krém `#fff1d6`, paradajka `#ff4b2e`, slnko `#ffc312`, obloha `#7ccbff`, kobalt `#2f6bff`, noc `#2a1d5c`, ružová `#ff9fc0`, mäta `#28c7a0`. Bez gradientov.
- Farba rozpráva: fialová izba → červená panika → čierny pád → modrá záchrana → žltá radosť → skutočné fotky.
- Jediný font Space Grotesk, nadpisy z jeho obrysov, zdeformované a vytiahnuté do hĺbky.
- Fotky nie sú ilustrácia, ale kulisa: kufor sa ich dotýka.

## Scény
| Čas | Dej |
|---|---|
| 0,0–1,6 | Izba, pavučina na rúčke. Na podlahe zabzučí mobil a vyskáču z neho taby. |
| 1,6–3,7 | Kufor prerazí dvere. Horda **37 tabs**, prekážka „Accept cookies?“. |
| 3,7–5,6 | Z neba padá **12 apps**, skáče po nich. |
| 5,6–7,3 | Vybehne za okraj útesu, pozrie dole, pozrie na nás, zdvihne tabuľku **0 plan.** |
| 7,3–8,2 | Pád. |
| 8,2–10,5 | **Meet Cirro.** Trips that plan themselves. |
| 10,5–13,3 | **Describe the vibe.** Kufor kričí celým vekom, Cirro slová zje. |
| 13,3–21,6 | Kamera odstúpi: sme na komiksovej strane. **It finds the spots. Day 1, Day 2, Day 3.** 14 fotiek ako panely: beží po streche električky, po vode pri Beléme, surfuje, pália ho sardinky, skáče po kupole, sedle bicykla a pastéis. |
| 21,6–23,1 | **One tap.** Horda ho dobieha, bomba na tlačidlo, taby prasknú. **Booked!** |
| 23,1–24,4 | Prerazí nápis **Less planning.** → **More going.** |
| 24,4–27,9 | Skutočná strecha v Lisabone, okuliare, drink. „Day 1 of actually going.“ Cirro si sadne na logo ako bodka nad i. **cirro.travel** |

## Súbory
- `src/film.js` dej, kamera, časovanie · `src/toon.js` linka, postavy, nápisy · `src/illos.js` ikonky na appkách · `src/engine.js` pomocné funkcie
- `tools/make_audio.py` surf-rock (`cirro_v6_music.wav`) a zvuky (`cirro_v6_sfx.wav`), časy zo `src/marks.json`
- `node tools/peek.mjs out.jpg 4 1.9,5.2,…` rýchly kontaktný hárok
- Render: `npx hyperframes@0.9.13 render -o renders/cirro_v6.mp4 --quality delivery`
