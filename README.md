# cex_m4l_device

Device **Max for Live** per **Ableton Live 12 Suite** (Max 9), ispirati ai moduli Eurorack open source di Émilie Gillet ([pichenettes/eurorack](https://github.com/pichenettes/eurorack)).

Ogni device è pensato per suonare con le mani sui controller, non solo con il mouse:

- **Launchpad Mini MK3**, collegato tramite la Live API: selezione dei motori o dei modi, tastiera in scala, snapshot richiamabili dal vivo;
- **Roto-Control**, con due pagine da 8 manopole per device, mappate con il Learn.

Ogni device ha due layout con selettore **A/B**: **A "Panel"** mostra tutti i controlli come un pannello, **B "Performance"** mette in primo piano i gesti da live (pad XY, Freeze, mappe).

> Questo non è un prodotto Mutable Instruments. "Mutable Instruments" è un marchio registrato: i device hanno nomi propri con prefisso `cex_`, e i nomi dei moduli originali compaiono solo come riferimento.

## Device

| Device | Tipo | Ispirato a | Stato |
|---|---|---|---|
| [`cex_MacroVoice`](cex_MacroVoice/) | Instrument | Plaits | completo |
| [`cex_Granular`](cex_Granular/) | Audio effect | Clouds | v1 provata in Live |

Il piano completo (synth, effetti, sequencer e modulatori) è nel [catalogo](cex_M4L_CATALOGO.md).

---

### cex_MacroVoice

Synth polifonico (da 1 a 8 voci) basato sul macro-oscillatore di Plaits: **24 motori** in tre gruppi (Pitched, Noise·Drum, Bank 2), dal virtual analog alla FM a 6 operatori, dalle corde ai modelli di batteria.

**Layout A – Panel**

![cex_MacroVoice, layout A](docs/img/cex_MacroVoice_A.png)

**Layout B – Performance**

![cex_MacroVoice, layout B](docs/img/cex_MacroVoice_B.png)

- **Voice:** Freq, Harmonics, Timbre, Morph; per ogni motore l'interfaccia spiega cosa fanno i tre controlli.
- **Env mod:** quanto l'inviluppo interno modula FM, Timbre e Morph; Velo per la sensibilità alla dinamica.
- **Gate:** low pass gate con Decay e Colour; modo **Ping** (colpo, come sul modulo) o **Hold** (suona finché tieni la nota).
- **Output:** uscita principale/ausiliaria, livello, numero di voci, **Poly/Mono** (Mono con legato e Glide), estensione del pitch bend.
- **Launchpad:** righe 1–3 = i 24 motori; righe 4–8 = tastiera nella scala del Live set (layout A) o 40 snapshot (layout B); colonna destra = A/B, ottava, Save e Clear.
- **Roto-Control:** pagina *Voice* (Engine, Freq, Harmonics, Timbre, Morph, FM amt, Tim amt, Mor amt) e pagina *Gate/Out* (Decay, Colour, Out/Aux, Level, Glide, Velo, Voices, Bend).

Dettagli: [cex_MacroVoice_PROGETTO.md](cex_MacroVoice/cex_MacroVoice_PROGETTO.md)

---

### cex_Granular

Effetto granulare stereo basato su Clouds, con un buffer di 4 secondi e i **4 modi** del modulo: Granular, Stretch, Looping delay, Spectral.

**Layout A – Panel**

![cex_Granular, layout A](docs/img/cex_Granular_A.png)

**Layout B – Performance**

![cex_Granular, layout B](docs/img/cex_Granular_B.png)

- **Grains:** Position, Size, Pitch (±24 semitoni), Density, Texture; il significato di Size, Density e Texture cambia con il modo, e l'interfaccia lo indica.
- **Freeze** congela il buffer, **Trig** lancia un grano, **Lo-fi** attiva la qualità ridotta del modulo.
- **Sync:** grani a tempo con Live (1/4, 1/8, 1/16, 1/32), con il trasporto in Play.
- **Blend:** Dry/Wet, Spread, Feedback, Reverb. **I/O:** guadagno d'ingresso (±18 dB) e livello d'uscita.
- **Layout B:** pad XY Position/Size, grande pulsante Freeze, oscilloscopio.
- **Launchpad:** riga 1 = modi, Freeze, Trig, Lo-fi, Sync; righe 2–3 = 16 punti di Position; righe 4–8 = 40 snapshot.
- **Roto-Control:** pagina *Grains* (Position, Size, Pitch, Density, Texture, Dry/Wet, Spread, Feedback) e pagina *Blend/IO* (Reverb, In, Out, Mode, Freeze, Trig, Sync, Lo-fi).

Dettagli: [cex_Granular_PROGETTO.md](cex_Granular/cex_Granular_PROGETTO.md)

---

## Requisiti

- Ableton Live 12 Suite (o Live 12 con Max for Live) e Max 9.
- Per i device basati su vb.mi: il package **vb.mi** di Volker Böhm ([v7b1/vb.mi-dev](https://github.com/v7b1/vb.mi-dev)) installato in `Documenti\Max 9\Packages\vb.mi`. Per ora i device usano la build Windows.
- `cex_MacroVoice` richiede una build di `vb.mi.plts~` con la correzione per Windows dei motori 6-op (vedi il documento di progetto).

## Installazione

1. Clona il repository o scarica lo zip.
2. Nel browser di Live aggiungi la cartella del repository ai **Places**.
3. Trascina il file `.amxd` del device su una traccia: gli instrument su una traccia MIDI, gli audio effect su una traccia audio o dopo uno strumento.
4. Per il Launchpad: in *Preferenze → Link, Tempo & MIDI* il Launchpad Mini MK3 deve essere attivo come Control Surface; poi accendi il pulsante **Launchpad** sul device.
5. Per il Roto-Control: in modalità Plugin, fai il **Learn** dei parametri secondo le due pagine indicate sopra (si fa una volta sola per device).

## Struttura del repository

```
cex_m4l_device/
├── README.md
├── cex_M4L_CATALOGO.md         piano dei device e convenzioni
├── docs/img/                   schermate dei device
├── cex_MacroVoice/
│   ├── cex_MacroVoice.amxd     il device
│   ├── mv_*.js, mv_voice.maxpat
│   ├── cex_MacroVoice_PROGETTO.md
│   └── other/genera_device.js  generatore del device
└── cex_Granular/
    ├── cex_Granular.amxd
    ├── gr_*.js
    ├── cex_Granular_PROGETTO.md
    └── other/genera_device.js
```

I device sono **generati** da uno script Node (`other/genera_device.js`, si lancia con `node genera_device.js`), che scrive il file `.amxd` e le tabelle dei layout. Le modifiche si fanno nel generatore, non a mano in Max.

## Crediti e licenze

- DSP: codice di Émilie Gillet / Mutable Instruments (licenza MIT per i moduli STM32; GPL 3 per Grids), portato in Max da Volker Böhm (vb.mi).
- Device, interfacce, script e integrazione con i controller: cexmax72.
