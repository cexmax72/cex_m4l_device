# cex_instr_Transient — progetto

Disegni un clic e il device lo ripete sempre più in fretta, finché le ripetizioni diventano una nota. Con Tone spento resta un ritmo.

**Fonte dell'idea:** Roads, *Microsound*, cap. 4. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_Transient_A.png)

![Layout B](../docs/img/cex_instr_Transient_B.png)

## Controlli

- **Click:** si disegna con il mouse o si parte da otto forme: click, thud, spike, chirp, glass, noise, double, saw.
- **Clones:** Rate di partenza (in Hz o a tempo), Rise per arrivare alla nota, Curve, numero di cloni, Jitter e Step, che traspone ogni clone.
- **Vary** cambia un po' ogni clic, **Flip** ne capovolge uno su due.

## Roto-Control

- **Click:** Duration, Dur Track, Vary, Rate, Rise, Curve, Clones, Jitter
- **Clones:** Step, Width, Tone, Flip, Sync, Div, Glide, Voices
- **Amp · Out:** Attack, Decay, Sustain, Release, Coarse, Fine, Level

La mappa del Launchpad è nel [README](../README.md#cex_instr_transient).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/table.js` | tabella del clic disegnato |
| `other/transient.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `tr_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
