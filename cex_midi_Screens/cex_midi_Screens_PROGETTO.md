# cex_midi_Screens — progetto

Otto schermi, ognuno con i suoi registri, intensità e densità. Una tabella dice da quale schermo si può passare a quale altro.

**Fonte dell'idea:** Xenakis, *Formalized Music*, cap. III. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_midi_Screens_A.png)

![Layout B](../docs/img/cex_midi_Screens_B.png)

## Controlli

- **Time** è la durata di uno schermo; **Inertia** lo fa restare, **Return** lo riporta al primo.
- **Tabella:** righe = da, colonne = a; ogni clic rende il passaggio più probabile. **Table** ne inventa una nuova.
- **Contrast** e **Spread:** quanto gli schermi sono diversi e larghi. Seed li ricrea uguali.

## Roto-Control

- **Screens:** Time, Inertia, Return, Density, Contrast, Spread, Seed, Length
- **Pitch:** Base, Span, Chromatic, Sync

La mappa del Launchpad è nel [README](../README.md#cex_midi_screens).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/engine.js` | regole musicali (l'orologio è in `kit/templates/midi.js`) |
| `other/view.js` | disegno del display |
| `sk_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore e display fuori da Max, con valori a caso, tasti e pad.
- **Max 9:** la copia congelata si carica e manda note e note-off; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
