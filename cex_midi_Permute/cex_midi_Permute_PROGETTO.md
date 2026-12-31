# cex_midi_Permute – documento di progetto

MIDI effect che suona fino a 8 note scelte, una volta ciascuna, in un ordine che ha un numero. Con n note gli ordini sono n! (8 note: 40 320). Lo stesso numero, con le stesse note, ridà sempre la stessa melodia. L'idea viene dalle permutazioni citate nel libro di van der Miesen su Mersenne, che scrisse a mano tutti i 40 320 ordini delle 8 note dell'ottava (cap. 5, pp. 268–292); le regole sono scritte da noi.

**Stato (30/12/2026):** v2 (Pitch Sieve) completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026). v1 completa (22/12/2026): provata in simulazione e in Max, poi in Live dall'utente.

![Layout A](../docs/img/cex_midi_Permute_A.png)

![Layout B](../docs/img/cex_midi_Permute_B.png)

## File

| File | Cosa fa |
|---|---|
| `pm_engine.js` | ordini e numeri, Walk, note, orologio, file MIDI (scritto a mano) |
| `pm_grid.js` | griglia della melodia (scritto a mano) |
| `pm_drag.js` | i due riquadri da trascinare (scritto a mano) |
| `pm_launchpad.js`, `pm_layout.js`, `pm_faders.js`, `pm_snaps.js` | generati da `other/genera_device.js` |
| `cex.dragfile.mxe64` | external nostro per il trascinamento (solo Windows), da `cex_externals` |

## Regole

- **Numero:** gli ordini sono in fila come le parole di un dizionario, dal primo (note che salgono) all'ultimo (note che scendono).
- **Sieve (v2):** sette crivelli in fondo al menu Scale (tabella `SIEVES`: nome, periodo, note). Il periodo non è sempre 12, quindi alcune scale non si ripetono a ogni ottava. Dalla teoria dei crivelli di Xenakis (*Formalized Music*, cap. XI–XII). Le 14 scale vecchie danno le stesse note della v1.
- **Index** è una percentuale: numero = 1 + parte intera di (Index × n!). È un parametro con la virgola, perché quelli interi di Live hanno al massimo 256 valori.
- **Change** dice quante note alla fine possono cambiare; le altre restano ferme.
- **Walk** a ogni cambio (ogni 1, 2, 4 o 8 cicli, menu Every):
  - *Hold*: sempre lo stesso ordine;
  - *Next*: il numero dopo, dentro gli ordini delle note che cambiano, poi da capo;
  - *Swap*: due note vicine si scambiano (i "plain changes" delle campane inglesi);
  - *Rnd*: un ordine a caso, mai lo stesso due volte di fila.
- L'ordine dipende solo da Index e dal numero del ciclo: con Sync lo stesso punto del brano ha sempre la stessa melodia. Walk non muove la manopola Index.
- Quando si sceglie un ordine a mano (griglia, +, −, New), Index si sposta in modo che il ciclo in corso abbia quell'ordine.
- **Keys:** le note tenute, fino a 8 (le più basse). Il ciclo parte con il primo tasto. Con Latch restano quando si lasciano i tasti; il primo tasto nuovo ricomincia. In Keys le note in arrivo non passano allo strumento, in Scale sì.
- **Clip:** formato 0, 480 tick, con un nota-off finale che dà a Live la lunghezza giusta.

## Controller

- **Launchpad, layout A:** la griglia (colonne = passi, righe = note, la bassa in fondo). Un pad porta la sua nota su quel passo.
- **Launchpad, layout B:** riga 1 note, righe 2–3 Index in 16 parti, riga 4 Walk ed Every, righe 5–8 32 snapshot.
- **Colonna destra:** A/B, +1, −1, Walk, New, Latch, Clear e Save (questi due nel layout B).
- **Roto-Control:** pagine *Order*, *Notes*, *Rhythm*.

## Prove

- Simulazione degli script: tutti gli ordini da 1 a 8 note, andata e ritorno fra numero e ordine; Swap scambia sempre due note vicine; i 40 320 numeri si ritrovano dal parametro di Live; griglia, pause, salti nel brano, Keys, Latch, file MIDI, Launchpad e snapshot.
- Max: layout A, B e Keys; nessuna nota appesa, nessuna nota ripetuta in un ciclo.
- Live: provata dall'utente, funziona.
