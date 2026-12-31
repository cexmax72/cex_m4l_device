# cex_instr_Trainlet — progetto

Ogni particella è un breve treno di impulsi con un numero di armoniche scelto: da ticchettii radi a nuvole metalliche.

**Fonte dell'idea:** Roads, *Microsound*, cap. 4. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_Trainlet_A.png)

![Layout B](../docs/img/cex_instr_Trainlet_B.png)

## Controlli

- **Trainlet:** Harmonics e Low scelgono quali armoniche ci sono; Chroma dice se pesano di più quelle basse o quelle alte.
- **Cloud:** Rate in Hz o a tempo (**Sync**), Duration, Jitter, inviluppo che muove Chroma e Rate.
- **Link:** lega durata e posizione stereo di ogni particella alla sua frequenza.

## Roto-Control

- **Trainlet:** Harmonics, Low, Chroma, E Chroma, Rate, Duration, Jitter, Shape
- **Link:** Scatter, Link, Link Pan, Width, E Decay, E Rate, Sync, Div
- **Amp · Out:** Attack, Decay, Sustain, Release, Coarse, Fine, Glide, Level

La mappa del Launchpad è nel [README](../README.md#cex_instr_trainlet).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/trainlet.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `tl_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
