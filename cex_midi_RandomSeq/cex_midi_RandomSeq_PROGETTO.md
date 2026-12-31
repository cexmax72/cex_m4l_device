# cex_midi_RandomSeq v4 — progetto

Sequencer generativo Max for Live (**MIDI effect**) basato su Marbles: genera ritmi casuali (sezione T) e note casuali quantizzate in scala (sezione X), con la memoria "Déjà vu" che trasforma il caso in loop ripetibili. Va messo davanti a uno strumento, per esempio `cex_instr_MacroVoice` o `cex_instr_Strings`, oppure a un Drum Rack.

**Stato (30/12/2026): v4 (Pitch Sieve) completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).** **v3 (Composition) completa, provata in simulazione, in Max e in Live.** v2 completa (19/12/2026). v1 provata in Live: note, sync, scale, Launchpad e Roto-Control funzionano.

## Motore: `vb.mi.mrbls~`

Studiato dal sorgente (`D:\Musica Elettronica\Strumenti\vb.mi-dev\source\projects\vb.mi.mrbls_tilde`).

- 10 ingressi: 0 clock esterno T (segnale; int 1 = clock esterno attivo), 1–8 CV/float (T rate, T bias, T jitter, Déjà vu, ingresso esterno, X spread, X bias, X steps), 9 clock esterno XY.
- 8 uscite: `t1`, `t2`, `t3` (gate 0/1), `y` (tensione lenta), `X1`, `X2`, `X3` (tensioni in volt), più un'uscita info.
- Messaggi: `rate` (0..1) o `bpm` (10..800), `t_bias`, `jitter`, `dejavu`, `length` (1..16), `spread`, `xbias`, `steps`, `t 0/1/2` e `x 0/1/2` (Déjà vu off / on / locked), `set_scale <lista di semitoni>`.
- Attributi: `t_model` (coin, divide, pattern), `t_range` (/4, x1, x4), `x_mode` (identical, bump, tilt), `x_range` (+2, +5, ±5 V), `x_scale` (major, minor, penta, gamelan, bhairav, shree), `y_div`, `y_spread`, `y_bias`, `y_steps`.
- `t2` è il clock principale; `t1` e `t3` sono i gate casuali. Ogni uscita X viene campionata sul suo gate (X1 su t1, X2 su t2, X3 su t3).
- X e Y escono in decimi di volt (0,1 = 1 V = 12 semitoni, come nella patch di aiuto di vb.mi), già quantizzati alla scala quando Steps supera la metà.
- Il blocco interno è di 64 campioni: il vettore di segnale di Max deve essere almeno 64 (in Max for Live lo è).

### Cose da sapere emerse dal sorgente

- **Bug dell'ingresso 3:** un float su quell'ingresso (Jitter) imposta anche Déjà vu, perché nel codice manca un `break`. Il device userà i messaggi (`jitter`, `dejavu`…) invece degli ingressi float.
- **Gate cortissimi:** la larghezza dei gate è fissa al 5% del passo (i messaggi per cambiarla sono commentati nel port). La durata delle note la decide il device con il dial **Gate**.
- `set_scale` sovrascrive la scala selezionata solo in questa istanza: serve per usare la scala del Live set.

## Come funziona

- **Sync:** con Sync attivo, il clock arriva da Live (un impulso a ogni 1/16 dal trasporto) e Rate sceglie la divisione (`t_range` /4, x1, x4). Senza Sync, Rate imposta i BPM interni.
- **Tre voci:** voce 1 = t1 + X1, voce 2 = t2 + X2, voce 3 = t3 + X3. Ogni voce si può spegnere (pulsanti 1, 2, 3).
- **Output Melody:** nota = ottava base + X × 12, nella scala scelta. **Scale: Live** legge tonica e scala del Live set (Live 12) e le passa a Marbles con `set_scale`; in alternativa le 6 scale di Marbles.
- **Output Drums:** t1, t2, t3 suonano note fisse (C1, D1, F#1: cassa, rullante, charleston del Drum Rack); X diventa la velocity.
- **Velocity:** valore base più la quantità di Y (Y→Vel).
- **Gate:** durata della nota in percentuale del passo; il passo è misurato tra due impulsi di t2 (il clock principale).
- **Le scale di Marbles** (Major, Minor…) sono trasposte nella tonica del Live set, come la scala Live.
- **Note solo in Play:** il device legge lo stato del trasporto di Live; quando Live si ferma chiude le note aperte. Il MIDI in ingresso passa attraverso.
- **Clock in Sync:** quattro `phasor~` agganciati al trasporto (1/4, 1/8, 1/16, 1/32); a ogni giro un impulso entra nell'ingresso clock di Marbles. Marbles impiega qualche passo ad agganciarsi al clock.
- **Dai gate alle note:** il fronte di salita di t1, t2, t3 (`edge~`) campiona X1, X2, X3 e Y (`snapshot~`); lo script `rq_engine.js` calcola nota, velocity e durata e le manda a `makenote` → `midiformat` → `midiout`.

## Modelli a pattern (v2)

- **Clock:** resta Marbles. Il suo t2 (con Sync, Clock e T Range) scandisce i passi; i pattern li calcola `rq_engine.js`. Colpo = voce 1, pausa = voce 3, voce 2 a ogni passo, come nel modello Coin.
- **Posizione:** con Sync viene dal trasporto (`transport`), quindi il pattern è sempre allineato al brano, anche dopo un salto o un loop. Senza Sync conta i passi da Play.
- **Altezze:** t2 entra anche nell'ingresso 9 di Marbles (clock esterno di X e Y) attraverso `send~`/`receive~`; un intero sullo stesso ingresso lo accende solo con questi modelli. Così X1 e X3 cambiano a ogni passo. Scala, Spread, Steps e Déjà vu di X funzionano come prima; Déjà vu T, T Bias e Jitter no.
- **Seed:** parametro salvato, senza posto sul pannello. New ne sceglie uno a caso; lo stesso numero dà sempre lo stesso pattern. In Euclid non cambia nulla.
- **Necklace** e **De Bruijn** partono sempre dalla rotazione con i colpi raccolti all'inizio. **Partition** scorre tutte le partizioni di Length in tante parti quanti sono i colpi.
- **Markov:** due stati che tendono a ripetersi; il pattern dipende da Seed e dal numero del giro. Il giro tenuto da Lock non si salva col set.
- **Licenza:** idee da Hollos, *Creating Rhythms*. I loro programmi sono GPL 2 o successiva: non è stato copiato nulla.

## Composition (v3)

- **Regola:** somme ordinate di Length fatte solo con le durate permesse, con un numero fisso di durate (Hits su Fill) o libero (Free).
- **Senza elenco:** `ways()` conta gli ordini e `pickOrder()` costruisce quello con un certo numero, dalle durate più lunghe alle più corte. Con 32 passi e tutte le durate gli ordini sono circa 2 miliardi, senza rallentamenti.
- **Punto di partenza:** viene da Seed; New ne cerca uno che cambi davvero l'ordine. Next aggiunge il numero del giro, Rnd sorteggia con Seed e numero del giro: con Sync, nello stesso punto del brano c'è sempre lo stesso ordine.
- **Casi impossibili:** Fill passa al numero di colpi possibile più vicino; se nessuna somma dà Length, l'ultima durata è accorciata del minimo; senza durate scelte valgono tutte. L'ultima riga del pannello lo dice.
- **Pannello:** `rq_blocks.js` disegna i blocchi; con Rotate il testo resta quello dell'ordine e la luce segue il passo giusto. Con gli altri modelli i comandi sono spenti.
- **Licenza:** l'idea viene da Hollos; codice scritto da zero (i loro programmi sono GPL).

## Layout

- **A · Panel:** sezioni T (modello, range, Sync, Rate, Bias, Jitter, Gate), Déjà vu (T, X, Lock, Amount, Length), X (scala, estensione, Spread, Bias, Steps, modo), Output (Melody/Drums, Octave, Y→Vel, voci 1-2-3, selettore A|B).
- **B · Performance:** display dell'attività delle tre voci (note come barre, altezza = nota), grande dial Déjà vu con Lock, grafico della distribuzione di X (Spread e Bias), quattro dial macro (Rate, Spread, T bias, Steps).

## Launchpad Mini MK3

| Zona | Funzione |
|---|---|
| Riga 1 | T model (Coin, Divide, Pattern), T range (/4, x1, x4), Déjà vu T, Déjà vu X |
| Riga 2 | Déjà vu Length: 1, 2, 3, 4, 5, 6, 8, 16; con Composition (v3) le durate permesse 1–8 |
| Righe 3–7 (layout A) | cinque "fader" orizzontali da 8 pad: Déjà vu, T bias (Fill nei modelli a pattern), Spread, X bias, Steps |
| Riga 8 (layout A) | voci 1, 2, 3 on/off; Lock; Melody/Drums; Sync; ottava −/+ |
| Riga 3 (layout B) | fader Déjà vu |
| Righe 4–8 (layout B) | 40 snapshot, come negli altri device |
| Colonna destra | 1 = layout A/B; 2 = modello a pattern successivo; 3 = New; 4 e 5 = Rotate −/+; 6 = Walk (Composition, v3); 7 = Clear; 8 = Save |

## Roto-Control (Learn)

- **Pagina T:** Rate, T bias, Jitter, Déjà vu, Length, Gate, T model, T range.
- **Pagina X:** Spread, X bias, Steps, Scale, Range, X mode, Octave, Y→Vel.
- **Pagina Play:** Sync, Clock, Output, Lock, Déjà T, Déjà X.
- **Pagina Voices:** V1, V2, V3.
- **Pagina Pattern (v2):** Fill, Length, Rotate, Seed, Gate, T model, T range, Clock.
- **Pagine Compose e Parts (v3):** Fill, Length, Rotate, Seed, Hits, Walk, Gate, Lock; poi le otto durate.

## File

- `cex_midi_RandomSeq.amxd`: il device (MIDI effect), scritto da `other/genera_device.js` (`node genera_device.js`), che scrive anche `rq_layout.js`.
- `rq_engine.js`: logica (messaggi a Marbles, scala, clock, note).
- `rq_launchpad.js`: Launchpad Mini MK3 via Live API.
- `rq_activity.js`, `rq_dist.js`: display del layout B. `rq_pattern.js`: i punti del pattern (v2). `rq_blocks.js`: i blocchi di Composition (v3).

## Storia

| Data | Evento |
|---|---|
| 11/12/2026 | Studio di `vb.mi.mrbls~` e mockup v1 approvati. |
| 11/12/2026 | v1 costruita e provata in Max. Corretti in prova: X e Y escono in decimi di volt (le note erano troppo vicine), la lista della scala arrivava a Marbles come array annidato. In layout B, Length accanto a Déjà vu. |
| 11/12/2026 | Provata in Live dall'utente. Il Launchpad all'inizio non veniva trovato tra le Control Surface di Live; dopo il controllo delle preferenze di Live e degli altri device funziona. |
| 12/12/2026 | Segnato come completo. |
| 19/12/2026 | v2: sei modelli a pattern, Fill, Length, Rotate, New. T Model è ora un menu. In simulazione: conteggi esatti per ogni lunghezza da 2 a 32, cicli di de Bruijn completi, 13 partizioni di 12 in 5, modelli di Marbles con le stesse note della v1, snapshot della v1 (25 valori) leggibili. In Max: passi allineati al trasporto, altezze nuove a ogni passo, nessun errore del device in console. Provata in Live dall'utente: funziona. |
| 22/12/2026 | v3: modello Composition (durate permesse, Hits, Walk), pannello a destra (664 → 818 px), New anche nel layout B. Simulazione: 5.932 ordini uguali a un elenco completo, 4.816 combinazioni di comandi senza errori, i nove modelli di prima uguali alla v2, snapshot di v1 (25 valori) e v2 (29) ancora leggibili. In Max: 107 passi allineati al trasporto, i 10 ordini di 12 in 5 percorsi tutti, ogni nota si chiude. Provata in Live dall'utente: funziona. |
| 24/12/2026 | Meno CPU per la grafica: il display delle note si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
| 30/12/2026 | v4: sette crivelli in fondo al menu Scale (`SIEVES`). Marbles lavora in cromatico e `toSieve()` porta la nota sul crivello. Le sette scale vecchie danno le stesse note della v3 (simulazione). Provata in simulazione e in Max. Provata in Live dall'utente (31/12/2026). |
