# cex_midi_Duel — progetto

Due giocatori, A e B, scelgono a turno una di sei tattiche musicali; una tabella dà punti a ogni coppia di scelte. Più Skill, meno mosse a caso.

**Fonte dell'idea:** Xenakis, *Formalized Music*, cap. IV. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_Duel_A.png)

![Layout B](../docs/img/cex_midi_Duel_B.png)

## Controlli

- **Tabella 6 × 6:** clic per cambiare i punti, verde per A e rosso per B.
- **Skill**, **Overlap** (quanto si sovrappongono) e **Contrast**.
- **Su due tracce:** metti due copie con gli stessi valori, una su Only A e una su Only B: giocano la stessa partita.

## Roto-Control

- **Duel:** Turn, Skill, Overlap, Seed, Gate, Contrast, Play, Sync
- **Players:** Oct A, Vel A, Oct B, Vel B

La mappa del Launchpad è nel [README](../README.md#cex_midi_duel).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `du_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
