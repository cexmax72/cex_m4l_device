# cex_audio_SpecDyn — progetto

Gate, compressore ed expander che lavorano separatamente su ognuna delle 1024 bande dello spettro: pulisce, scava, tira fuori i dettagli.

**Fonte dell'idea:** Roads, *Microsound*, cap. 6. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_audio_SpecDyn_A.png)

![Layout B](../docs/img/cex_audio_SpecDyn_B.png)

## Controlli

- **Mode:** Gate, Comp, Lift (alza il debole) e Under (lascia solo ciò che sta sotto la soglia).
- **Threshold:** una linea con pendenza (Tilt), la media lenta della traccia (**Average**) o un'altra traccia (**Side**).
- **Hold** congela la soglia; **Delta** fa sentire solo ciò che viene tolto.
- **Side in:** la traccia di controllo si sceglie nei due menu.

## Roto-Control

- **Dynamics:** Threshold, Offset, Tilt, Ratio, Range, Smooth, Mode, Source
- **Time · Out:** Attack, Release, Average T, Hold, Delta, Makeup, Mix, Level

La mappa del Launchpad è nel [README](../README.md#cex_audio_specdyn).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/specdyn.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `sd_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
