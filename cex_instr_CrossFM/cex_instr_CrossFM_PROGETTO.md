# cex_instr_CrossFM — progetto

Due oscillatori, ognuno modula l'altro e sé stesso. Da suoni FM puliti si arriva al rumore senza perdere la nota.

**Fonte dell'idea:** Wakefield e Taylor, *Generating Sound and Organizing Time*, cap. 8. Codice e grafica sono scritti da noi.

**Stato (30/12/2026):** v1 completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).

## Layout

![Layout A](../docs/img/cex_instr_CrossFM_A.png)

![Layout B](../docs/img/cex_instr_CrossFM_B.png)

## Controlli

- **Arrows:** A>B e B>A fra i due, A>A e B>B su sé stessi. Si trascinano anche sul disegno.
- **Ratio A e B:** con **Whole** restano su numeri interi; Detune, Smooth e Key Track addolciscono gli acuti.
- **Motion:** inviluppo e LFO sull'indice.
- Il motore lavora a quattro volte la frequenza di campionamento.

## Roto-Control

- **Arrows:** A>B, B>A, A>A, B>B, Ratio A, Ratio B, Detune, Mix
- **Motion:** E Decay, E Index, L Rate, L Index, Smooth, Key Track, Width, Glide
- **Amp · Out:** Attack, Decay, Sustain, Release, Voices, Coarse, Fine, Level

La mappa del Launchpad è nel [README](../README.md#cex_instr_crossfm).

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | descrizione di controlli, pannelli e Launchpad; la costruzione la fa `kit/kit.js` |
| `other/crossfm.genexpr` | motore gen~ |
| `other/view.js` | disegno del display |
| `xf_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** motore tradotto in C++, con valori a caso: nessun errore numerico.
- **Max 9:** la copia congelata si carica e suona; visti i due layout.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 30/12/2026 | v1 |
