# cex_midi_Row — progetto

Una serie di dodici note e le sue 48 forme. La stessa serie può comandare anche durate, intensità e ottave.

**Fonte dell'idea:** Allen, *Advanced Music Theory*, cap. 11. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_Row_A.png)

![Layout B](../docs/img/cex_midi_Row_B.png)

## Controlli

- **Order:** Hold, Chain (l'ultima nota è la prima della forma dopo), P I R RI, Fifths, Random.
- **Kind:** serie libera, a specchio o con tutti gli intervalli; **Learn** la prende da dodici note suonate.
- **Rhythm:** Even, Series, Notes o Random; **Oct ser** e Dyn legano ottave e intensità alla serie.
- Chord raccoglie fino a 6 note in un accordo, con Strum.

## Roto-Control

- **Row:** Unit, Gate, Rests, Chord, Strum, Order, Rhythm, Kind
- **Pitch:** Base, Octaves, Register, Velocity, Dynamics, Learn, Sync

La mappa del Launchpad è nel [README](../README.md#cex_midi_row).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `rw_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
