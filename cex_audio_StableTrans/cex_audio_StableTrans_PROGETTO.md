# cex_audio_StableTrans — progetto

Divide la traccia in due: i suoni tenuti e gli attacchi, ognuno con il suo volume. Toglie la batteria da un loop, o ne lascia solo i colpi.

**Fonte dell'idea:** Roads, *Microsound*, cap. 6. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_audio_StableTrans_A.png)

![Layout B](../docs/img/cex_audio_StableTrans_B.png)

## Controlli

- **Stable** e **Transient:** i due volumi, da -70 a +12 dB, con un tasto acceso/spento ciascuno.
- **Time**, **Bands** e **Sharp:** come viene deciso che cosa è stabile.
- **Swell** e **Tail:** fanno entrare piano la parte stabile e allungano gli attacchi.

## Roto-Control

- **Split:** Stable, Transient, Time, Bands, Sharp, Balance, Swell, Tail
- **Out:** Stable On, Transient On, Mix, Level

La mappa del Launchpad è nel [README](../README.md#cex_audio_stabletrans).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/stabletrans.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `ss_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
