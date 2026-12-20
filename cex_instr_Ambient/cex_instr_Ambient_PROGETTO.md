# cex_instr_Ambient — progetto

Instrument ambient per Ableton Live 12 Suite (Max 9), versione 1. Tre motori in uno: una nuvola di grani lunghi, corde pizzicate o barre modali, quattro percussioni euclidee; in uscita un delay stereo incrociato. Suona le note della sua traccia e, con **Link**, le parti di [`cex_midi_Conductor`](../cex_midi_Conductor/): un solo device può suonarle tutte.

L'idea viene da [AMBIENTWS](https://plantssystem.github.io/AMBIENTWS/AMBIENTWS.html), che non indica una licenza: qui il motore è scritto da zero.

**Stato:** completo, confermato dall'utente in Live.

## Layout

**A – Panel**

![Layout A](../docs/img/cex_instr_Ambient_A.png)

**B – Performance**

![Layout B](../docs/img/cex_instr_Ambient_B.png)

## Play from

| Controllo | Funzione |
|---|---|
| This track | suona le note MIDI della traccia (e il pitch bend, ±2 semitoni). Vanno a Grains e Strings insieme, e a Rhythm in modo Notes |
| Link Off, 1–4 | ascolta il Conductor con lo stesso numero; sotto c'è scritto se è stato trovato |
| Voices | 2, 4, 6 o 8 voci per Grains e per Strings |
| Coarse, Fine | intonazione di Grains e Strings |

This track e Link sono indipendenti: possono stare accesi insieme. I menu **From** dei tre motori scelgono quali parti del Conductor suonare e non cambiano nulla per le note della traccia. In partenza: Grains accordi e note fantasma, Strings melodia e basso, Rhythm percussioni.

## Grains

Nuvola di grani da tabelle d'onda calcolate dal device, fino a 64 insieme, con 9 versioni di ogni onda per non avere aliasing. Ogni grano segue altezza e volume della sua nota.

- **Banchi:** Glass, Choir, Organ, Soft, Air; **Wave** scorre fra 8 onde.
- **Size** 50 ms – 8 s, **Density** 1–40 grani al secondo, **Spray** (durata, posizione e panorama casuali), **Pitch** (scordatura casuale in centesimi).
- **Glide, Attack, Release, Tone** (passa-basso a 12 dB per ottava), **Level**.
- **Freeze:** ogni grano si ferma nel punto più forte e il suono resta finché non si spegne.

## Strings

- **Pluck:** corda Karplus-Strong. **Modal:** barra a 8 modi.
- **Decay, Bright, Position, Soft** (durezza del colpo), **Spread**, **Level**.
- **Body:** cassa a tre risonanze, con **Amount** e **Size**.

## Rhythm

- Quattro suoni sintetici, Low, Mid, Tick e Air, ognuno con i suoi colpi e la sua lunghezza (2–16), quindi cicli diversi fra loro.
- **Step** 1/2 – 1/16, **Drift** (ogni ciclo scivola piano con la sua velocità; a 0 tornano in griglia), **Tune, Decay, Level**.
- **Euclid** suona solo con il play di Live, e tace nei silenzi Breath del Conductor. In questo modo le note della parte Perc non servono.
- **Notes:** i suoni si suonano con le note 36 Low, 38 Mid, 42 Tick, 46 Air.

## Delay · Out

Tempi L e R da 1/16 a 1 battuta (**Sync** spento = 120 BPM fissi), **Feedb, Cross** (quanto ogni lato rimanda nell'altro), **Damp, Mix**. **Evolve** muove piano i timbri dei tre motori, e con Link aggiunge il movimento del Conductor. **Width** e **Level** sono l'uscita.

## Layout B

Nuvola come pad XY (Wave in orizzontale, Size in verticale), **Freeze**, **Scatter** (valori casuali per i grani), cursori di Strings e dei livelli, ritmi ad anelli con **New rhythm** e **Drift** acceso o spento.

## Launchpad Mini MK3

| Pad | Funzione |
|---|---|
| Riga 1 | Grains, Strings, Rhythm on/off; Freeze; Pluck/Modal; Euclid/Notes; Scatter; New rhythm |
| Righe 2–3 | layout A: Wave e Size; layout B: Evolve e Mix del delay |
| Righe 4–8 | tastiera nella scala di Live, o 40 snapshot |
| Colonna destra | layout A/B, ottava, tastiera/snapshot, Clear, Save, come in `cex_instr_Strings` |

Gli snapshot non contengono Level, This track e Link.

## Roto-Control (Learn)

- **Grains:** Wave, Size, Density, Spray, Glide, Attack, Release, Level.
- **Strings:** Decay, Bright, Position, Soft, Body Amount, Body Size, Spread, Level.
- **Rhythm:** Step, Drift, Tune, Decay, Level, On, Mode, Evolve.
- **Steps:** K e N dei quattro suoni.
- **Delay · Out:** Delay L, Delay R, Feedb, Cross, Damp, Mix, Width, Level.
- **Play:** Grains, Strings, Freeze, Pluck/Modal, banco, Tone, Pitch, Link.

## File

- `cex_instr_Ambient.amxd`: il device, scritto da `other/genera_device.js` insieme agli script `am_*.js` (modelli in `other/templates/`).
- `other/grains.genexpr`, `strings.genexpr`, `rhythm.genexpr`, `space.genexpr`: i quattro gen~. `notes.genexpr` e `notes_run.genexpr`: ricezione delle note, inserita nei primi tre.
- `am_tables.js`: banchi d'onda. `am_cloud.js`, `am_rings.js`, `am_strs.js`, `am_levs.js`: disegni e cursori. `am_tools.js`: pulsanti e spia del Conductor.

Le note entrano nei gen~ come numeri in 16 caselle a rotazione (`q<casella>` = conteggio, altezza, velocity): così gli accordi arrivano tutti, anche nello stesso istante.

## Prove

- **Simulazione:** corde e barre intonate a 0 centesimi dalla nota 33 alla 96, a 44,1 e 48 kHz; grani alla densità massima con 8 voci, Freeze, furto di voci, feedback massimo: nessun valore fuori scala. Corretti gli acuti di Modal, che partivano con i coefficienti della nota precedente.
- **Max:** registrati i tre motori separati, il Conductor simulato (parti, silenzi, rilascio) e la coda del delay. Console senza errori del device.
- **Live:** con un vero Conductor suona tutte le parti; note della traccia dalla tastiera del computer; pulsanti, cursori e pad del layout B con il mouse; stop con silenzio finale; set salvato e riaperto. Con il device che suona il carico di Live è passato dal 14 al 22 %, in un set con altri cinque strumenti.
- **Da provare con l'hardware:** Launchpad e Roto-Control.

## Storia

| Data | Evento |
|---|---|
| 20/12/2026 | Mockup approvato. v1 costruita e provata in simulazione, in Max e in Live. |
| 20/12/2026 | Confermata dall'utente in Live: completa. |
