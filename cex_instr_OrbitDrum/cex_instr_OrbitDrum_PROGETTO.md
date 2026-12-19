# cex_instr_OrbitDrum — progetto

Drum machine Max for Live (**instrument**) con 8 tracce ad anello: ogni traccia ha lunghezza, velocità e rotazione proprie, un campionatore interno e valori diversi per ogni passo.

**Stato (19/12/2026): v1 completa, provata in Max e in Live.**
Prima prova in Live: muto. Al caricamento un `live.drop` vuoto manda la parola `none`, presa per un file: il kit interno non veniva caricato. Corretto in `od_engine.js` (`none` = nessun file; se un file non si legge torna il suono interno).

## Da dove viene

L'idea del sequencer circolare con anelli indipendenti viene da Patterning 3 (Olympia Noise Co.). Sono state lette solo le funzioni descritte nella pagina pubblica del prodotto. Codice, interfaccia, nome e suoni sono nostri: niente decompilazione, niente grafica, kit o preset presi dall'app. Non usare il nome "Patterning" nel device.

## Come funziona

- **Sequencer:** un `gen~` (`other/sequencer.genexpr`). La fase del beat arriva da `phasor~ 4n @lock 1`, precisa al campione; il numero del beat arriva da `plugsync~`, che è in ritardo di qualche ms ma basta a sapere in quale beat siamo. Le 8 tracce sono calcolate a turno, una per campione (errore massimo 8 campioni).
- **Loop di Live:** `od_engine.js` legge inizio e durata del loop dell'arrangiamento (Live API) e il sequencer anticipa il salto, così il primo passo del loop non sbaglia.
- **Dati:** `od_engine.js` scrive pattern e impostazioni in due `buffer~` (`---oda`, `---opa`), che il `gen~` legge. Il tempo non dipende quindi dall'interfaccia. Il `gen~` scrive in `---ost` i passi in esecuzione, che display e Launchpad leggono.
- **Meter / Divide:** in Meter un passo vale 1/16 per Rate, quindi anelli di lunghezza diversa si sfasano (polimetria). In Divide ogni anello dura una battuta per Rate, divisa nei suoi passi (poliritmia). La battuta segue il tempo in chiave di Live.
- **Per ogni passo:** Vel, Prob, Time (da −1/2 a +1/2 passo), Rat (1–8 colpi, ognuno più debole del 12%), Pitch (±24 semitoni), Cut (±4 ottave), Pan.
- **Rotate / Auto Rot:** Rotate sposta l'anello; Auto Rot lo sposta di altrettanti passi a ogni giro.
- **Pattern:** 16, ognuno con una versione **Fill** (la prima volta è una copia del pattern). Il pattern nuovo parte alla battuta successiva, il Fill subito. I passi e le impostazioni dell'anello sono del pattern; il suono è della traccia, uguale in tutti i pattern.
- **Voce:** un `gen~` per traccia (`other/voice.genexpr`): lettura lineare del campione mono o stereo, Tune, Start, Decay, Drive, passa-basso a 12 dB (SVF), Pan, Level. Un nuovo colpo sfuma il precedente in pochi ms.
- **Kit iniziale:** otto suoni calcolati dallo script, quindi il device suona anche senza campioni.
- **Salvataggio:** pattern, impostazioni, suoni e mute in un pattr nascosto (`od_store`), due interi per ogni passo modificato. I percorsi dei campioni li salvano gli otto `live.drop` (parametri di tipo file).
- **Note MIDI:** da C1 a G1 (36–43) suonano le tracce, senza i valori dei passi.

## Layout

- **A · Edit:** tracce, anello della traccia scelta (clic = passo acceso o spento), corsia dei valori (trascina), manopole della traccia e del suono, riquadro Drop, Window, Meter/Divide, Fill, Random, Clear.
- **B · Performance:** otto anelli (clic al centro = sceglie la traccia, secondo clic = mute), griglia dei pattern (numero chiaro = pieno, riga verde = in esecuzione), Fill, Copy, Paste, macro.
- **Window:** finestra separata con le otto orbite concentriche; a destra il punto colorato fa mute, il nome sceglie la traccia.
- Nei display la grandezza del punto è la velocity, la trasparenza è la probabilità.

## Launchpad Mini MK3

| Zona | Funzione |
|---|---|
| Riga 1 | tracce |
| Righe 2–5 | passi della traccia (32 per pagina) |
| Righe 6–7 | pattern 1–16 |
| Riga 8 | mute (verde = suona, rosso = muta) |
| Colonna destra | 1 = layout A/B; 2 = pagina 1–32 / 33–64; 3 = Fill finché è premuto; 4 = Meter/Divide; 7 = Clear; 8 = Random |

## Roto-Control (Learn)

- **Track:** Steps, Rate, Rotate, Auto Rot, Swing, Tune, Decay, Level.
- **Sound:** Start, Cutoff, Reso, Drive, Pan, Chance, M Cutoff, M Decay.
- **Play:** Track, Pattern, Fill, Mode, M Swing, M Rotate, Out, Lane.

## Limiti noti

- Le manopole di traccia e suono agiscono sulla traccia scelta: un'automazione su Steps o Cutoff segue quindi la selezione. Pattern, Fill, macro e Out si automatizzano senza problemi.
- Il primo passo non può suonare in anticipo (Time negativo) quando Live parte da quel punto.
- Con Tune molto in alto i campioni brillanti possono dare aliasing (lettura lineare).

## v2 (da fare)

LFO, random e velocity assegnabili ai parametri; condizioni di trigger; registrazione dai pad; traccia effetti; uscite separate; esportazione in clip MIDI.

## File

- `cex_instr_OrbitDrum.amxd`: scritto da `other/genera_device.js` (`node genera_device.js`), che usa il costruttore di patch di `cex_instr_TideOsc/other`.
- `od_engine.js`: dati, campioni, salvataggio. `od_view.js`: tutti i display. `od_launchpad.js`, `od_layout.js`.
- `other/templates/`: modelli degli script. `other/*.genexpr`: i due motori gen~.

## Storia

| Data | Evento |
|---|---|
| 19/12/2026 | Studio delle funzioni dalla pagina pubblica, mockup A/B e Window approvati. |
| 19/12/2026 | v1 costruita. Simulazione del sequencer: polimetria, swing, anticipo e ritardo, ratchet, rotazione, loop, cambio di pattern corretti. In Max: colpi sulla griglia, campione stereo a 32 kHz intonato giusto, CPU circa 4%, salvataggio e riapertura dei dati identici (in node). In gen~ `e` è una costante riservata. `live.tab` non fa una griglia 4×4: i pattern sono disegnati da `od_view.js`. |
