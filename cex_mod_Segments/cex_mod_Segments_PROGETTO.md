# cex_mod_Segments v2 — progetto

Modulatore Max for Live basato sul generatore di segmenti di Stages: fino a 6 segmenti (Ramp, Step, Hold, con Loop) incatenati in un unico inviluppo o in un sequencer, come un gruppo di canali collegati sul modulo. Le 4 uscite modulano 4 parametri qualsiasi di Live con i tasti **Map**, come in `cex_mod_TideMod`. Due versioni:

| Device | Tipo | Cosa fa da gate | Cosa passa |
|---|---|---|---|
| `cex_midi_Segments.amxd` | MIDI effect | le note della traccia (ogni nota riparte, anche legata) | il MIDI, verso lo strumento |
| `cex_audio_Segments.amxd` | Audio effect | i transienti dell'audio sopra la soglia Thresh | l'audio, invariato |

Il nome della versione è scritto nell'interfaccia ("Segments · MIDI" / "Segments · Audio", "Performance · MIDI" / "Performance · Audio").

**Stato (18/12/2026): v2 completa (funzioni a segmento singolo), provata in simulazione, in Max e in Live.** La v1 era già completa, provata in Max e in Live con tutte e due le versioni.
- In Max: l'inviluppo di partenza (ADSR) sale, tiene il sustain a 0,6 e torna a 0 al rilascio; in modo sequencer 4 gate portano ai passi 2, 3, 1, 2 (direzione Up).
- I layout A e B sono come nei mockup; il disegno dell'inviluppo segue i controlli e mostra il segmento attivo.

Device gemelli (stesso generatore, `cex_audio_Filter/other/genera_device.js`): `cex_mod_TideMod`, `cex_mod_RandomMod`, `cex_mod_Keyframer` e gli audio effect.

## Motore: gen~ (segments.genexpr)

Port del codice di Stages (`stages/segment_generator.cc` di `pichenettes/eurorack`, licenza MIT) scritto in GenExpr: [other/segments.genexpr](other/segments.genexpr), incorporato nel device dal generatore con `genBox`.

- **Configure:** a ogni campione ricostruisce la catena dai tipi e dai Loop, con le regole del modulo:
  - un Ramp va al livello del segmento dopo se quello è Step o Hold, a 1 se è il primo Ramp, a Aux se è un Ramp dopo un altro Ramp, a 0 se è l'ultimo;
  - i segmenti con Loop formano il ciclo: con un solo segmento in Loop è un sustain, con più segmenti un ciclo che si ripete;
  - il gate che si chiude porta al segmento dopo il loop; il gate che si apre riparte dal primo (o dal prossimo Step, se nella catena ci sono Step).
- **Tempi:** tabella `env_frequency` del modulo, da 1 ms a 16 s (legge rate^-8), convertita alla frequenza di Live.
- **Curva dei Ramp:** `WarpPhase` del modulo (Aux al centro = lineare, a sinistra logaritmica, a destra esponenziale).
- **Portamento degli Step:** tabella `portamento_coefficient`, da 0,1 ms a 4 s.
- **Sequencer:** se il primo segmento non è Step e non ha Loop, e tutti gli altri (almeno 2) sono Step, la catena è un sequencer (`ProcessSequencer`):
  - ogni gate avanza di un passo; i passi vanno dal primo all'ultimo Step, oppure tra gli Step con Loop se ce ne sono;
  - **Aux 1** sceglie la direzione: Up, Down, Up/Down, Alternating, Random, Random senza ripetizioni, Address;
  - **Main 1** è il reset (sopra 0,125 torna al primo passo) o, in Address, sceglie il passo. Va tenuto basso negli altri modi.
- **Gate:** note o transienti, il tasto Trig, oppure con **Sync** un gate a tempo di Live (Ratio: da 1/4 a 16 per battito).

### v2: funzioni a segmento singolo (Length 1)

Con **Length 1** il segmento fa una delle funzioni speciali di Stages (`SegmentGenerator::process_fn_table_`), scelta come sul modulo da Type 1, Loop 1 e dal gate. Il tasto nuovo **Free** corrisponde a "nessun cavo nell'ingresso di gate": note, transienti, Trig e Sync vengono ignorati.

| Type 1 | Loop 1 | Con il gate | Free |
|---|---|---|---|
| Ramp | no | **Decay**: a ogni gate scende da 1 a 0 (Main = tempo, Aux = curva) | spento (0) |
| Ramp | sì | **Tap LFO**: segue il periodo tra i gate, Main = rapporto ÷4, ÷3, ÷2, ×1, ×2, ×3, ×4; con Sync va a tempo di Live | **LFO** libero, Main = velocità (0,01–30 Hz circa) |
| Step | — | **Sample & Hold** della Source, 2 ms dopo il gate (Aux = slew) | **Slew** della Source (Aux = tempo) |
| Hold | no | **Impulso** a tempo: Main = livello, Aux = durata | **Delay** della Source, da circa 60 ms a 4 s (Aux), campionato a 575 passi come sul modulo |
| Hold | sì | **Gate casuale** (porta di Bernoulli): ogni gate passa con probabilità Aux, al livello Main | **Delay**, come sopra |

- **Forma degli LFO:** `ShapeLFO` del modulo, scelta da Aux (rampa, triangolo, seno, onda con plateau).
- **Source** (per S&H, Slew e Delay): **Main** (il dial Main 1), **Rnd** (un valore casuale nuovo a ogni gate; con Free un rumore), **In** (MIDI: l'altezza dell'ultima nota / 127; Audio: l'inviluppo dell'ingresso).
- Nella sezione Chain una riga dice quale funzione è attiva ("1 seg: Tap LFO"); il disegno del layout B con Length 1 mostra gli ultimi secondi dell'uscita.
- Free e Source sono fuori dagli snapshot, e con Length da 2 a 6 il motore dà esattamente le stesse uscite della v1 (verificato in simulazione): set e snapshot salvati non cambiano.
- **Approssimazione:** il Tap LFO del modulo usa un estrattore di rampa con predizione; qui il periodo è la distanza tra gli ultimi due gate, e la fase si riallinea a ogni gate (ogni 2, 3 o 4 gate nelle divisioni).

### Approssimazioni rispetto al modulo

- Niente CV: Main e Aux sono solo i controlli dello schermo (o le mappature di Live e del Roto-Control).
- Il canale "slave" dei segmenti dopo il primo non esiste: le uscite sono le 4 descritte sotto.

## Uscite

| Uscita | Cosa porta | Range |
|---|---|---|
| 1 | l'inviluppo (o il valore del passo, in sequencer) | 0…1 |
| 2 | l'inviluppo rovesciato | −1…0 |
| 3 | la fase del segmento attivo | 0…1 |
| 4 | il segmento o passo attivo, a gradini | 0…1 |

Ogni uscita passa per **Amount** (tutte insieme) e per il proprio **Depth** (−100…+100 %), poi va al parametro mappato.

## Controlli

| Sezione | Controlli |
|---|---|
| Segmenti 1–6 | Type (Ramp, Step, Hold), Loop, Main (tempo per Ramp, livello per Step e Hold), Aux (curva per Ramp, portamento per Step, durata per Hold) |
| Chain | Length (1–6 segmenti), Amount, Ratio, Thresh (solo Audio), Sync, Trig; con Length 1: Free, Source (Main, Rnd, In) e il nome della funzione |
| Map | 4 tasti Map con il nome del parametro e Depth |
| Layout B | disegno dell'inviluppo con il segmento attivo (con Length 1 la traccia dell'uscita), 6 fader Main, Trig, Sync, Free, Source, display delle uscite, 8 snapshot |

Valori di partenza: Ramp, Ramp, Hold con Loop, Ramp (un ADSR) e due Step non usati (Length 4).

## Launchpad

- Riga 1: Length 1–6, Sync, Trig (tenuto).
- Righe 2–3: Amount in 16 passi.
- Righe 4–8: pad XY Main 1 × Main 2 (layout A) o 40 snapshot (layout B).

## Roto-Control

- Pagina *Main*: Main 1–6, Length, Amount.
- Pagina *Aux*: Aux 1–6, Ratio, Trig.
- Pagina *Map*: Depth 1–4, Sync, Thresh (solo Audio), Free, Source.

## File

| File | Cosa contiene |
|---|---|
| `cex_midi_Segments.amxd`, `cex_audio_Segments.amxd` | i due device |
| `sm_*.js`, `sa_*.js` | script delle due versioni (layout, Launchpad, Map, display, disegno dell'inviluppo `*_segview.js`) |
| `other/segments.genexpr` | il motore gen~ |

## Storia

| Data | Evento |
|---|---|
| 13/12/2026 | Mockup A/B approvati; v1 (MIDI e Audio) costruita con il generatore degli effect e provata in Max. |
| 13/12/2026 | Provato in Live (MIDI e Audio): tutto ok. Completo. |
| 18/12/2026 | v2: funzioni a segmento singolo di Stages (Decay, Tap LFO, LFO, S&H, Slew, Impulso, Gate casuale, Delay), tasti Free e Source, nome della funzione, traccia dell'uscita nel layout B; device largo 720 px. Provata in simulazione (con Length 2–6 uguale alla v1) e in Max. |
| 18/12/2026 | v2 provata in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il motore guarda i controlli ogni 32 campioni (0,7 ms) invece che a ogni campione. Uscita identica a prima (motori tradotti in C++, 300 impostazioni casuali con i cambi sulla griglia dei 32 campioni); con 6 segmenti passa da 0,91% a circa 0,21% di un core. In Max il motore compila e dà la stessa uscita di quello vecchio, fianco a fianco con i valori di partenza. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU per la grafica: il disegno dei segmenti si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
