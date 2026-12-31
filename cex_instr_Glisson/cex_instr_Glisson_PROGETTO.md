# cex_instr_Glisson — progetto

Nuvole di grani in cui ogni grano scivola di altezza: tutti in su, tutti in giù, a caso, verso la nota suonata o via dalla nota.

**Fonte dell'idea:** Roads, *Microsound*, cap. 4. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_Glisson_A.png)

![Layout B](../docs/img/cex_instr_Glisson_B.png)

## Controlli

- **Way:** Up, Down, Random, In (i grani arrivano alla nota) e Out (partono dalla nota).
- **Cloud:** Density da 0,5 a 400 grani al secondo, Duration, Jitter, forma del grano (Bell, Strike, Swell).
- **Slide:** Depth è quanto scivola ogni grano, fino a 4 ottave; Scatter sparge le partenze, **Octaves** le porta su ottave intere; Bright aggiunge armoniche.
- **Envelope:** muove Density e Depth durante la nota.

## Roto-Control

- **Cloud:** Way, Density, Duration, Jitter, Depth, Scatter, Bright, Width
- **Env · Amp:** E Decay, E Density, E Depth, Shape, Attack, Decay, Sustain, Release
- **Out:** Voices, Coarse, Fine, Glide, Octaves, Level

La mappa del Launchpad è nel [README](../README.md#cex_instr_glisson).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/glisson.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `gs_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
