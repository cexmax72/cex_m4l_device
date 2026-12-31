# cex_audio_Mutation — progetto

Trasforma lo spettro della traccia in quello di un'altra, scelta nel menu Other track. Serve quindi una seconda traccia.

**Fonte dell'idea:** Roads, *Microsound*, cap. 6, e Creasey. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_audio_Mutation_A.png)

![Layout B](../docs/img/cex_audio_Mutation_B.png)

## Controlli

- **Mode:** Blend, Signed, Unsign, Irreg, Irr Uns, Swap, Max e Min: otto modi di mescolare le bande.
- **Mutate** va da questa traccia all'altra; **Tilt** lo fa prima sui bassi o sugli acuti; Phase sceglie di chi è la fase.
- **Clump**, **Change** e **Hold:** quante bande insieme, ogni quanto e per quanto tempo.
- **Match** porta le due tracce allo stesso livello.

## Roto-Control

- **Mutation:** Mutate, Tilt, Phase, Clump, Change, Hold, Mode, Side Gain
- **Out:** Match, Mix, Level

La mappa del Launchpad è nel [README](../README.md#cex_audio_mutation).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/mutation.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `mu_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
