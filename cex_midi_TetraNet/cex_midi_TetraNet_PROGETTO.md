# cex_midi_TetraNet — progetto

Accordi di quattro note legati fra loro: a ogni passo tre voci restano ferme e una si muove di uno o due semitoni.

**Fonte dell'idea:** Cubarsi, cap. 5 e 8. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_TetraNet_A.png)

![Layout B](../docs/img/cex_midi_TetraNet_B.png)

## Controlli

- **Net:** al centro l'accordo, intorno quelli a un passo; un clic ci va. Verde = dentro la scala di Live.
- **Colour** lascia uscire dalla scala, **New** evita gli accordi già sentiti, **Way** manda le voci in giù, in su o verso casa; **Lock** resta sull'accordo.
- **Play:** Chord, Arp, Moved (solo la voce che si muove) e Bass+.

## Roto-Control

- **Net:** Chord, Step, Colour, New, Play, Way, Lock, Rate
- **Voices:** Gate, Strum, Base, Velocity, Human, Arp, Open, Restart

La mappa del Launchpad è nel [README](../README.md#cex_midi_tetranet).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `tn_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
