# cex_instr_Banded — progetto

Barre, marimbe, bicchieri, ciotole e corde come risonatori separati, uno per modo. Si possono colpire o suonare con un arco che non finisce mai.

**Fonte dell'idea:** Creasey, *Audio Processes*, 21.3.1; modello di Essl e Cook. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_Banded_A.png)

![Layout B](../docs/img/cex_instr_Banded_B.png)

## Controlli

- **Material** e **To:** i due materiali fra cui passa Morph; Inharm allarga o stringe i modi.
- **Strike:** colpo, durezza e punto. **Bow:** arco, pressione e velocità.
- **Choke** smorza al rilascio; Decay, Damp e fino a 8 voci.

## Roto-Control

- **Modes:** Material, To, Morph, Inharm, Decay T, Damp, Choke, Width
- **Exciter:** Strike, Hard, Position, Bow, Pressure, Speed, Attack, Release
- **Out:** Voices, Coarse, Fine, Glide, Level

La mappa del Launchpad è nel [README](../README.md#cex_instr_banded).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/banded.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `bd_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
