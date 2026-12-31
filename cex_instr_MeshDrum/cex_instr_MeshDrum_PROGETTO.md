# cex_instr_MeshDrum — progetto

Un tamburo a modello fisico: la pelle è una rete di 15 × 15 punti che si tirano a vicenda. Il punto in cui la colpisci cambia il suono. La pelle è una sola: una nota nuova la colpisce mentre sta ancora vibrando.

**Fonte dell'idea:** Creasey, *Audio Processes*, 21.3.2. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_MeshDrum_A.png)

![Layout B](../docs/img/cex_instr_MeshDrum_B.png)

## Controlli

- **Shape:** Square, Round o Long.
- **Hit:** Pos X e Pos Y, anche con un clic sulla pelle disegnata; Hard, Random.
- **Skin:** Decay, Damp e Tension (un colpo forte parte più acuto e scende); **Choke** ferma la pelle al rilascio.
- **Noise:** rumore del colpo e Wires, la cordiera.

## Roto-Control

- **Hit:** Position X, Position Y, Hard, Random, Decay, Damp, Tension, Shape
- **Noise · Out:** Skin, Skin Dec, Skin Tone, Wires, Width, Drive, Choke, Level
- **Pitch:** Coarse, Fine

La mappa del Launchpad è nel [README](../README.md#cex_instr_meshdrum).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/mesh.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `ms_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
