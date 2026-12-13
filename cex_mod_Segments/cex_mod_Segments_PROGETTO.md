# cex_mod_Segments — progetto

Modulatore Max for Live basato sul generatore di segmenti di Stages: fino a 6 segmenti (Ramp, Step, Hold, con Loop) incatenati in un unico inviluppo o in un sequencer, come un gruppo di canali collegati sul modulo. Le 4 uscite modulano 4 parametri qualsiasi di Live con i tasti **Map**, come in `cex_mod_TideMod`. Due versioni:

| Device | Tipo | Cosa fa da gate | Cosa passa |
|---|---|---|---|
| `cex_midi_Segments.amxd` | MIDI effect | le note della traccia (ogni nota riparte, anche legata) | il MIDI, verso lo strumento |
| `cex_audio_Segments.amxd` | Audio effect | i transienti dell'audio sopra la soglia Thresh | l'audio, invariato |

Il nome della versione è scritto nell'interfaccia ("Segments · MIDI" / "Segments · Audio", "Performance · MIDI" / "Performance · Audio").

**Stato (13/12/2026): v1 completa, provata in Max e in Live con tutte e due le versioni.**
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

### Approssimazioni rispetto al modulo

- Le funzioni speciali di un segmento singolo (LFO, sample & hold, slew, ritardo del gate) non ci sono nella v1: con Length 1 il segmento fa la sua parte normale.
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
| Chain | Length (1–6 segmenti), Amount, Ratio, Thresh (solo Audio), Sync, Trig |
| Map | 4 tasti Map con il nome del parametro e Depth |
| Layout B | disegno dell'inviluppo con il segmento attivo, 6 fader Main, Trig, Sync, display delle uscite, 8 snapshot |

Valori di partenza: Ramp, Ramp, Hold con Loop, Ramp (un ADSR) e due Step non usati (Length 4).

## Launchpad

- Riga 1: Length 1–6, Sync, Trig (tenuto).
- Righe 2–3: Amount in 16 passi.
- Righe 4–8: pad XY Main 1 × Main 2 (layout A) o 40 snapshot (layout B).

## Roto-Control

- Pagina *Main*: Main 1–6, Length, Amount.
- Pagina *Aux*: Aux 1–6, Ratio, Trig.
- Pagina *Map*: Depth 1–4, Sync, Thresh (solo Audio).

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
