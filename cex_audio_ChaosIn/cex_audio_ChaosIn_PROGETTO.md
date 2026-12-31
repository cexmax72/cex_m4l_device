# cex_audio_ChaosIn — progetto

Il suono entra nelle equazioni di Lorenz e l'orbita che ne esce torna sul suono. Reagisce a come suoni e non si ripete.

**Fonte dell'idea:** Wakefield e Taylor, *Generating Sound and Organizing Time*, cap. 4. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_audio_ChaosIn_A.png)

![Layout B](../docs/img/cex_audio_ChaosIn_B.png)

## Controlli

- **Mode:** Ring, Voice (si sente l'orbita), Filter e Delay.
- **Attractor:** Speed, Push (quanto il suono spinge, verso X, Y o Z), Follow, Rho, Sigma, Beta.
- **Filter · Delay:** Freq, Reso, Time e Feedback; Smooth ammorbidisce l'orbita.

## Roto-Control

- **Attractor:** Speed, Push, Follow, Rho, Sigma, Beta, Depth, Mode
- **Filter · Delay:** Freq, Reso, Time, Feedback, Smooth, Width, Mix, Level

La mappa del Launchpad è nel [README](../README.md#cex_audio_chaosin).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/chaosin.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `ci_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
