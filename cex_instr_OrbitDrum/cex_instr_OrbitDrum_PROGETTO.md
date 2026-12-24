# cex_instr_OrbitDrum v3 — progetto

Drum machine Max for Live (**instrument**) con 8 tracce ad anello: ogni traccia ha lunghezza, velocità e rotazione proprie, un campionatore interno e valori diversi per ogni passo.

**Stato (23/12/2026): v3 completa, provata in simulazione, in Max e in Live dall'utente.**

**Stato (19/12/2026): v2 completa, provata in simulazione, in Max e in Live.**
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
- **Voce:** un `gen~` per traccia (`other/voice.genexpr`): lettura del campione mono o stereo (dalla v3 senza aliasing), Tune, Start, Decay, Drive, passa-basso a 12 dB (SVF), Pan, Level. Un nuovo colpo sfuma il precedente in pochi ms.
- **Kit iniziale:** otto suoni calcolati dallo script, quindi il device suona anche senza campioni.
- **Salvataggio:** pattern, impostazioni, suoni e mute in un pattr nascosto (`od_store`), due interi per ogni passo modificato. I percorsi dei campioni li salvano gli otto `live.drop` (parametri di tipo file).
- **Note MIDI:** da C1 a G1 (36–43) suonano le tracce, senza i valori dei passi.

## v2

- **Condizioni:** stanno nel campo "acceso" del passo (0 spento, 1 acceso, 1 + condizione). I rapporti a:b contano i giri dell'anello dall'inizio del set, quindi sono ripetibili. 1st è il primo giro dopo Play. Pre guarda l'ultimo passo della traccia con una condizione o una probabilità. Nel mockup c'erano Fill e !Fill: tolte, perché Fill suona già una sua versione del pattern; al loro posto Pre e !Pre.
- **Modulazioni:** calcolate nel `gen~` della voce ogni 16 campioni e a ogni colpo. Gli LFO seguono la posizione di Live. Con quantità al 100%: Tune ±24 semitoni, Cutoff ±4 ottave, Decay da 1/4 a 4 volte, Level ±24 dB (massimo +6 dB), gli altri tutta la corsa. I controlli seguono la traccia scelta e li salva l'engine: non sono automatizzabili.
- **Effetti:** `other/fx.genexpr`. Delay stereo con ritorno incrociato, sempre più scuro; riverbero FDN a 8 linee (matrice di Householder) con due passa-tutto per lato. La mandata è dopo Level e Pan, e parte da zero.
- **Uscite:** `plugout~` a 8 canali. Il bus effetti esce sempre da 1/2. Out vale per tutte le coppie.
- **Rec:** l'engine legge passo e posizione nel passo da `---ost`. Un passo ancora da venire viene scritto dopo che è passato, altrimenti suonerebbe due volte. Non si registra se il pattern mostrato non è quello che suona. Rec si spegne quando il set si riapre.
- **To Clip:** `create_clip` e `add_new_notes` della Live API. La clip dura quanto serve perché tutti gli anelli tornino all'inizio, al massimo 16 battute. Comprende swing, Time, ratchet, rotazioni e condizioni; la probabilità diventa quella della nota. Restano fuori Pitch, Cut, Pan e la macro Chance.
- **Salvataggio:** formato 2; i dati del formato 1 (v1) si aprono ancora.

## v3

Nessun comando nuovo sul pannello: la v3 toglie i tre limiti noti della v2.

- **Parametri per traccia:** ogni traccia ha i suoi 15 parametri di Live, da `Kick Steps` a `Perc Mute` (120 in tutto). Non si vedono sul device: si scelgono nella lista dell'automazione di Live e nel Roto-Control. Un'automazione su `Snare Cutoff` agisce quindi sul rullante, qualunque sia la traccia scelta. Le manopole del pannello restano quelle della traccia scelta e i due valori si seguono.
- L'engine scrive un parametro solo quando il valore cambia davvero, perché una scrittura sospende la sua automazione in Live. Steps, Rate, Rotate, Auto Rot e Swing sono del pattern: se due pattern hanno valori diversi, il cambio di pattern li riscrive.
- **Tune senza aliasing:** `od_engine.js` prepara cinque copie del campione, ognuna a metà della frequenza della precedente (passa-basso half-band a 63 coefficienti, `buffer~ ---om0`…`7`), e la voce legge quella adatta all'altezza, con una dissolvenza tra due copie. Fino a circa +2 semitoni legge il campione originale, come nella v2. I file oltre 30 secondi restano a lettura lineare.
- **Primo passo in anticipo:** se Play parte su un passo con Time negativo, il colpo suona subito. Nel loop di Live i colpi anticipati del primo passo del loop suonano prima del salto (nella v2 sparivano), e quelli del passo dopo la fine del loop non suonano più.

## Layout

- **A · Edit:** tracce, anello della traccia scelta (clic = passo acceso o spento), corsia dei valori e delle condizioni (trascina), manopole della traccia e del suono, riquadro Drop, Window, Rec, Meter/Divide, Fill, Random, Clear, To Clip.
- **B · Performance:** otto anelli (clic al centro = sceglie la traccia, secondo clic = mute), griglia dei pattern (numero chiaro = pieno, riga verde = in esecuzione), Fill, Copy, Paste, macro.
- **C · Modulation, effects, outputs (v2):** tracce, quattro modulazioni della traccia scelta, bus effetti, griglia delle uscite, Rec e Pads play.
- **Window:** finestra separata con le otto orbite concentriche; a destra il punto colorato fa mute, il nome sceglie la traccia.
- Nei display la grandezza del punto è la velocity, la trasparenza è la probabilità.

## Launchpad Mini MK3

| Zona | Funzione |
|---|---|
| Riga 1 | tracce |
| Righe 2–5 | passi della traccia (32 per pagina) |
| Righe 6–7 | pattern 1–16 |
| Riga 8 | mute (verde = suona, rosso = muta); con Pads play suona le tracce |
| Colonna destra | 1 = layout A/B/C; 2 = pagina 1–32 / 33–64; 3 = Fill finché è premuto; 4 = Meter/Divide; 5 = Pads mute/play; 6 = Rec; 7 = Clear; 8 = Random |

## Roto-Control (Learn)

- **Track:** Steps, Rate, Rotate, Auto Rot, Swing, Tune, Decay, Level.
- **Sound:** Start, Cutoff, Reso, Drive, Pan, Chance, M Cutoff, M Decay.
- **Play:** Track, Pattern, Fill, Mode, M Swing, M Rotate, Out, Lane.
- **FX:** Send, Time, Feedbk, Delay, Reverb, Size, Duck, Rec.
- **Kick … Perc (v3):** una pagina per traccia con Tune, Decay, Cutoff, Drive, Pan, Level, Send, Mute.

## Limiti noti

- Le automazioni sulle manopole del pannello (`Tune`, `Steps`…) seguono la traccia scelta: per una traccia fissa si usano i parametri con il suo nome (v3).

## File

- `cex_instr_OrbitDrum.amxd`: scritto da `other/genera_device.js` (`node genera_device.js`), che usa il costruttore di patch di `cex_instr_TideOsc/other`.
- `od_engine.js`: dati, campioni, salvataggio. `od_view.js`: tutti i display. `od_launchpad.js`, `od_layout.js`.
- `other/templates/`: modelli degli script. `other/*.genexpr`: i due motori gen~.

## Storia

| Data | Evento |
|---|---|
| 19/12/2026 | Studio delle funzioni dalla pagina pubblica, mockup A/B e Window approvati. |
| 19/12/2026 | v1 costruita. Simulazione del sequencer: polimetria, swing, anticipo e ritardo, ratchet, rotazione, loop, cambio di pattern corretti. In Max: colpi sulla griglia, campione stereo a 32 kHz intonato giusto, CPU circa 4%, salvataggio e riapertura dei dati identici (in node). In gen~ `e` è una costante riservata. `live.tab` non fa una griglia 4×4: i pattern sono disegnati da `od_view.js`. |
| 19/12/2026 | v2: condizioni, modulazioni, effetti, uscite separate, Rec, To Clip, layout C. Simulazione: v1 invariata, condizioni giuste, set della v1 riaperti identici, clip uguale al sequencer (errore massimo 0,0003 battiti). In Max: groove, ripetizioni del delay ogni 0,375 s a 120 BPM, pan mosso dall'LFO, tracce instradate fuori dall'uscita principale, nessun errore del device in console. Provata in Live dall'utente: funziona. |
| 23/12/2026 | v3: parametri per traccia, Tune senza aliasing, primo passo in anticipo. Simulazione: con passi normali il sequencer dà gli stessi colpi della v2; dati riaperti identici; ids degli oggetti invariati. In Max: seno a 9 kHz con Tune +19, la frequenza falsa passa da −22 dB a meno di −70 dB; con Tune +12 il livello cambia di 2 dB; passo 1 con Time −0,3 suona all'avvio; i parametri per traccia seguono le manopole e viceversa. |
| 23/12/2026 | v3 provata in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: ogni voce si ferma quando il campione e il filtro sono in silenzio, gli effetti quando le loro linee sono vuote da più di 410000 campioni. Vecchio e nuovo registrati insieme in Max: voci identiche, effetti entro −90 dB dopo un riposo. Provato in Live dall'utente: tutto ok. |
