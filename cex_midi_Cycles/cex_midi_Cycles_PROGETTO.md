# cex_midi_Cycles e cex_midi_CyclePart — progetto

Quattro anelli di numeri che girano insieme: ognuno può essere una melodia, un ritmo, una modulazione o un'eco che cambia nota. La griglia 8×8 è quella del Launchpad: premi un pad e parte l'anello che passa di lì. Le lunghezze diverse creano sfasamenti da sole.

**Fonte dell'idea:** [Fibonacci Music Box](https://marcthespark.github.io/FibonacciMusicBox/) (GPL 3): ripresa solo la matematica, codice e grafica sono scritti da noi.

**Stato (31/12/2026):** v1 completa, provata in simulazione, in Max e in Live dall'utente.

## Layout

![Layout A](../docs/img/cex_midi_Cycles_A.png)

![Layout B](../docs/img/cex_midi_Cycles_B.png)

![CyclePart](../docs/img/cex_midi_CyclePart.png)

## Controlli

- **Rings:** quattro anelli di numeri, ognuno con il suo ruolo. Il numero dopo è A × il penultimo + B × l'ultimo, e arrivato a **Size** riparte da zero: la sequenza torna sempre su se stessa, dopo al massimo 48 passi.
- **Cycle:** la griglia mostra tutti gli anelli della regola, un colore per ciascuno; un clic fa ripartire da lì. **Size** 3–8, **A**, **B**, **Rate** da 1/1 a 1/32. **New rule** passa a un'altra regola. Certe regole hanno una o due note di introduzione prima dell'anello.
- **Notes:** i numeri sono gradi della scala (quella di Live o un'altra). Octave, Gate, Velocity, **Accent** (sul numero più alto), **Rests** (quanti numeri tacciono), Chance.
- **Drums:** per ogni numero scegli Kick, Snare, Hat, Open o silenzio (note 36, 38, 42, 46 di un Drum Rack); **Repeats** ripete il colpo sul numero più alto.
- **Mod:** ogni numero è un valore fra **Min** e **Max**; con **Map** muove un parametro di Live, **Smooth** ammorbidisce i passaggi.
- **Echo:** ogni nota che suoni fa partire l'anello, sempre più piano: **Echoes** quante ripetizioni, **Fade** quanto calano, **Shift** di quante ottave si spostano. Funziona anche con Live fermo.
- **This track** suona l'anello sulla traccia del device; il piccolo **cex_midi_CyclePart** lo porta su un'altra traccia, con lo stesso **Link** (1–4), Transp e Velo.
- **Align** fa ripartire tutti gli anelli insieme; **Sync** segue il trasporto di Live, altrimenti il device va da solo; 32 snapshot nel layout B.
- **Roto-Control:** pagine *Ring 1–4* (regola e tempo) e *Ring 1–4 role* (comandi del ruolo).

La mappa del Launchpad è nel [README](../README.md#cex_midi_cycles-e-cex_midi_cyclepart).

## Come funziona

- La posizione di ogni anello si calcola dalla posizione del brano: saltando avanti o indietro la stessa battuta suona sempre uguale (tranne Chance). Un pad premuto o **Align** spostano l'origine dell'anello.
- L'eco non segue il trasporto: usa l'orologio del computer, con la durata di **Rate** al tempo di Live.
- Cycles manda le note a CyclePart con i messaggi `cex_cycles1`…`cex_cycles4` (il numero è **Link**): `anello nota velocity durata`; `anello -1 0 0` chiude le note.
- Che cosa suona ogni numero in Drums sta in un solo parametro nascosto per anello (un numero in base 5), così Live lo salva e lo automatizza.

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | genera i due device e gli script |
| `other/templates/engine.js` | motore: anelli, ruoli, eco, snapshot, luci del Launchpad |
| `other/templates/view.js`, `layout.js` | display e pannelli |
| `other/templates/launchpad.js`, `map.js`, `part.js` | Launchpad, tasti Map, ricevitore |
| `other/test/` | prove fuori da Max: `node engine_test.js`, `node view_test.js` |
| `other/mockup.html` | mockup approvato |
| `cy_*.js` | script generati: non modificarli |

## Prove

- **Simulazione:** tutti gli anelli di tutte le regole contro il calcolo diretto; tempi, ruoli, eco, snapshot, ogni pad e tasto del Launchpad, ogni zona cliccabile dei display.
- **Max 9:** le copie congelate si caricano senza errori; note, batteria, ripetizioni, eco e ricevitore arrivano a tempo e con le note-off.
- **Live:** provato dall'utente il 31/12/2026, ok.

## Storia

| Data | Cosa |
|---|---|
| 31/12/2026 | v1 |
