# cex_instr_ModFM — progetto

Tre formanti, colline di armoniche che si spostano senza scalini: voci, ottoni e bassi vocali.

**Fonte dell'idea:** Wakefield e Taylor, *Generating Sound and Organizing Time*, cap. 8; tecnica di Lazzarini e Timoney. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_ModFM_A.png)

![Layout B](../docs/img/cex_instr_ModFM_B.png)

## Controlli

- **Formants:** frequenza e livello delle tre, da trascinare sul disegno; Wide 1 e Wide 2 le allargano.
- **Shift** le sposta insieme, Track le lega alla nota.
- **Motion:** inviluppo su frequenza e larghezza, LFO, Detune. Sub e Breath aggiungono corpo e soffio.

## Roto-Control

- **Formants:** Freq 1, Freq 2, Freq 3, Shift, Level 1, Level 2, Level 3, Track
- **Shape:** Wide 1, Wide 2, Sub, Breath, E Decay, E Freq, E Wide, Detune
- **Motion · Out:** L Rate, L Freq, Width, Glide, Voices, Coarse, Fine, Level
- **Amp:** Attack, Decay, Sustain, Release

La mappa del Launchpad è nel [README](../README.md#cex_instr_modfm).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/modfm.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `mf_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
