# cex_midi_Windows — progetto

Fino a otto voci: ognuna suona una nota per ciclo, che comincia e finisce in un momento libero dentro la sua finestra. Il tempo è in secondi, non in battute.

**Fonte dell'idea:** Allen, *Advanced Music Theory*, p. 215. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_Windows_A.png)

![Layout B](../docs/img/cex_midi_Windows_B.png)

## Controlli

- **Cycle** da 4 secondi a 10 minuti; Window è quanto sono larghe le finestre, Length quanto dura la nota.
- **Change:** quanto spesso cambia nota una voce; **Rests:** quanto spesso tace.
- **Notes:** scala di Live, quinte, armonici o cromatico. Le finestre si spostano con il mouse.
- **Play** acceso segue Play e Stop di Live, spento suona sempre.

## Roto-Control

- **Windows:** Cycle, Voices, Window, Hold, Rests, Change, Seed, Notes
- **Pitch:** Base, Span, Velocity, Vel Rnd, Sync

La mappa del Launchpad è nel [README](../README.md#cex_midi_windows).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `tw_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
