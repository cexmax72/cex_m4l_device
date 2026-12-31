# cex_midi_Density — progetto

Otto voci per otto celle di tempo. Ogni cella dice in media quanti eventi contiene; dove cadono lo decide il caso.

**Fonte dell'idea:** Xenakis, *Formalized Music*, cap. I. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_Density_A.png)

![Layout B](../docs/img/cex_midi_Density_B.png)

## Controlli

- **Fill** riempie la matrice con la legge di Poisson intorno a **Mean**; un clic su una cella ne cambia il livello.
- **Events** è il numero medio di eventi per livello, **Evolve** rinnova un po' la matrice a ogni giro.
- **Pitch:** scala di Live, cromatico o batteria; Overlap mescola i registri delle voci; **Grid** mette gli eventi a tempo.

## Roto-Control

- **Density:** Mean, Events, Evolve, Seed, Cell, Length, Velocity, Vel Rnd
- **Pitch:** Base, Span, Mix, Pitch, Grid, Sync

La mappa del Launchpad è nel [README](../README.md#cex_midi_density).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `dm_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
