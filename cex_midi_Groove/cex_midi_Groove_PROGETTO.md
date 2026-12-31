# cex_midi_Groove — progetto

Dice quanto è sincopato un ritmo a quattro corsie e lo trasforma in uno simile con la sincope che vuoi, spostando pochi colpi.

**Fonte dell'idea:** Zatorre, p. 248; misura della sincope di Longuet-Higgins e Lee. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_Groove_A.png)

![Layout B](../docs/img/cex_midi_Groove_B.png)

## Controlli

- **Target** è la sincope voluta, **Reach** quanto il ritmo si può allontanare da quello dato.
- **Learn:** scrive il ritmo dalle note che suoni; **Rhythm** passa ai ritmi pronti; **Take** tiene quello trovato.
- **Lanes** protegge la prima corsia (di solito la cassa); **Listen** fa sentire il ritmo trovato o quello dato.
- Swing, Accent, Human; quattro note a scelta.

## Roto-Control

- **Groove:** Target, Reach, Seed, Vary, Swing, Accent, Human, Rate
- **Lanes:** Note 1, Note 2, Note 3, Note 4, Velocity, Lanes, Listen, Shape

La mappa del Launchpad è nel [README](../README.md#cex_midi_groove).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `gm_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
