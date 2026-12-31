# cex_audio_CloudConv — progetto

La traccia passa dentro una nuvola di grani: pochi grani danno echi intonati, molti grani un riverbero liquido.

**Fonte dell'idea:** Roads, *Microsound*, cap. 5. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_audio_CloudConv_A.png)

![Layout B](../docs/img/cex_audio_CloudConv_B.png)

## Controlli

- **Cloud:** Size, Grains (da 2 a 64), Pre Delay, forma nel tempo (Flat, Fall, Rise, Arch) ed Evolve, che rinnova la nuvola.
- **Grains:** durata, frequenza centrale e Spread in ottave; **Harmonic** li mette su una serie armonica.
- **Loop:** Feedback, Dark e **Stop In**, che chiude l'ingresso e lascia girare la coda.

## Roto-Control

- **Cloud:** Size, Grains, Pre Delay, Evolve, Grain, Centre, Spread, Envelope
- **Loop · Out:** Feedback, Dark, Harmonic, Freeze, Width, Mix, Level

La mappa del Launchpad è nel [README](../README.md#cex_audio_cloudconv).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/cloudconv.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `cc_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
