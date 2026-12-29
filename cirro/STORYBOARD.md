---
format: 1920x1080
fps: 60
duration: 27.6s
tempo: 120 BPM (1 doba = 0,5 s)
message: "Trips that plan themselves."
version: v7 — „One window“ (fotografická koláž, v1–v6 sú v git histórii)
---

# CIRRO — v7 „One window“

## Myšlienka
**37 → 12 → 0 → 1.** Okná prehliadača sú zároveň okná domu v noci. Otvorených je 37, ani jedno nemá výhľad. Zavrú sa všetky, a potom Cirro otvorí jediné: do Lisabonu.
**Hlava a päta:** prvý a posledný záber je to isté okno a tá istá fotka (Miradouro). Najprv studená a bez farby, na konci živá.

## Pravidlá vzhľadu
- Hlavnú rolu majú skutočné fotky a výrezy z nich (električka, Belém, kupola, pastéis, citrón). Žiadne kreslené postavy.
- **Farby namerané z fotiek:** noc `#131e2e`, navy `#19283a`, bridlica `#2f445d`, oceľ `#647aa1`, púder `#97b1d3`, ľad `#e3ecf8`, súmrak `#9fa2ca`. Jediný teplý akcent je jantár lámp `#e9ab63`.
- Farba rozpráva: do nuly je všetko monochrómne, prvá farebná fotka je v nule o 7,5 s.
- Ploché farby bez gradientov, jemné filmové zrno, jeden font Space Grotesk.

## Scény
| Čas | Obraz | Prechod |
|---|---|---|
| 0,0–4,0 | Kamera cúva z jedného okna na fasádu. **37 windows open.** / **Not one with a view.** | okná sa preskladajú |
| 4,0–5,6 | **12 apps.** Dvanásť panelov s ikonami | rolety sa zatvoria jedna po druhej |
| 5,6–7,5 | Tma a ticho: **0 plan.** | v nule sa rozsvieti výhľad |
| 7,5–10,0 | Nula sa zmení na „o“: **cirro**, Trips that plan themselves. | prelet cez „o“ |
| 10,5–13,3 | **Describe the vibe.**, pole tesne pod nadpisom. Slová priťahujú výrezy: Belém, pastéis, slnko za kupolou | prelet cez tlačidlo |
| 13,5–19,0 | **It finds the spots.** Day 1, 2, 3. Jeden neprerušený prelet cez 11 fotiek: balkónové dvere, čelné sklo električky, pohár vína, veža Belém, skala, oblúk na pláži, citrón, veža Peny, okno LX Factory | parapet vyrastie na stenu |
| 19,0–21,2 | **One tap.** Tri okná, tri dni. Klik ich rozsvieti | odsun hore |
| 21,2–23,6 | **Less planning.** Skutočná električka zotrie obraz → **More going.** | kamera cúva oknom |
| 23,6–27,6 | Fasáda, všetko zatvorené, jedno okno svieti: **1 window open.** → **cirro**, cirro.travel | koniec |

## Súbory
- `src/film.js` celý film · `src/engine.js` pomocné funkcie · `src/glyphs.js` obrysy písma
- `assets/cut/` výrezy, `assets/duo/` studené verzie fotiek (`tools/prep_images.py`, masky z `@imgly/background-removal-node`)
- `tools/make_audio.py` hudba a zvuky, časy zo `src/marks.json` · `node tools/peek.mjs out.jpg 4 1.9,5.2` kontaktný hárok
- Render: `tools/render_parallel.sh renders/cirro_v7.mp4`
