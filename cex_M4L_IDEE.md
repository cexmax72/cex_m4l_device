# cex_M4L — idee e proposte ancora aperte

Aggiornato il 20/12/2026. Raccoglie in un posto solo tutto quello che nei documenti del repository è ancora da fare: idee per device nuovi, aggiunte ai device esistenti, versioni VST3 e questioni tecniche. Quello che è già costruito non compare qui: sta nel [README](README.md) e nella cronologia del [catalogo](cex_M4L_CATALOGO.md).

Quando un'idea viene costruita si toglie da questo documento e si aggiunge una riga alla cronologia del catalogo. Per ogni idea scelta il giro è il solito: mockup A/B, costruzione, prova in Max, prova in Live.

## In breve

**Lavoro**, quando le schede lo stimano: piccolo = solo patch e script; medio = un motore gen~ nuovo o modificato; grande = port di un algoritmo intero o external da ricompilare. Un trattino vuol dire non ancora stimato.

| Idea | Tipo | Lavoro |
|---|---|---|
| [`cex_midi_Conductor`](#cex_midi_conductor) | device nuovo (MIDI effect) | – |
| [`cex_instr_Ambient`](#cex_instr_ambient) | device nuovo (instrument) | – |
| [Wave terrain](#wave-terrain) | device o modello nuovo | – |
| [Pulsar synthesis](#pulsar-synthesis) | device o modello nuovo | – |
| [Modulatore di gate euclideo](#modulatore-di-gate-euclideo) | device nuovo (modulatore) | – |
| [Warp e Spectral](#cex_instr_tableosc) | aggiunta a `cex_instr_TableOsc` | medio (stima di tutta la scheda) |
| [LFO ed Env>Pitch](#cex_instr_shapeosc) | aggiunta a `cex_instr_ShapeOsc` | piccolo (stima di tutta la scheda) |
| [LFO e Phase](#cex_instr_tideosc) | aggiunta a `cex_instr_TideOsc` | medio (stima di tutta la scheda) |
| [Path e Snap](#cex_instr_wavetable) | aggiunta a `cex_instr_Wavetable` | piccolo (stima di tutta la scheda) |
| [Material, Inharm e Custom](#cex_audio_modalfx) | aggiunta a `cex_audio_ModalFx` | medio |
| [Comb](#cex_audio_resonator) | aggiunta a `cex_audio_Resonator` | grande |
| [Reverse e Rise/Fall](#cex_audio_granular) | aggiunta a `cex_audio_Granular` | grande |
| [Drift](#cex_midi_drummap) | aggiunta a `cex_midi_DrumMap` | – |
| [Composizioni di Hollos](#cex_midi_randomseq) | aggiunta a `cex_midi_RandomSeq` | – |
| [Breath ed Evolve](#cex_mod_randommod) | aggiunta a `cex_mod_RandomMod` | – |
| [Versioni VST3](#versioni-vst3) | port | – |
| [Device congelati per Mac](#device-congelati-per-mac) | distribuzione | – |
| [Errore `iffalse_32` di TableOsc](#errore-iffalse_32-di-tableosc) | da chiarire | – |

## Device nuovi

### Ispirati ad AMBIENTWS

[AMBIENTWS](https://plantssystem.github.io/AMBIENTWS/AMBIENTWS.html) è un generatore ambient per browser e Raspberry Pico. Non indica nessuna licenza, quindi si riprendono le idee e il codice si scrive da zero.

#### cex_midi_Conductor

MIDI effect in v8, **il primo dei due da fare**. È il "direttore": manda 5 parti MIDI (melodia, basso, accordi, note fantasma, percussioni) da suonare con i nostri instrument.

- **Scale:** Hirajoshi, Miyako, Ryukyu, Maj7, ognuna con progressioni di 4 accordi; cambio d'accordo ogni 12 s.
- **Auto Key:** trasporto ogni 20–40 s, scala nuova ogni 80–120 s.
- **Breath:** silenzi di 5–8 s.
- **Evolve:** parametri che vanno piano verso mete casuali.
- Arpeggi che salgono e scendono, Density, Sync al tempo di Live, Mute per parte.

#### cex_instr_Ambient

Instrument in gen~, dopo il Conductor. Usa lo stesso direttore e tre motori:

- grani lunghi da wavetable, con Glide e Freeze sul picco;
- voci Karplus-Strong e modali, con "cassa" a 3 risuonatori;
- percussioni sintetiche a pattern euclidei poliritmici, con Drift.

In uscita un delay stereo incrociato.

### Dai libri

#### Wave terrain

Un "terreno" letto da orbite poligonali guidate dal pad XY. Fonte: Wakefield e Taylor, cap. 9.

#### Pulsar synthesis

Fonte: Wakefield e Taylor, cap. 10; la teoria completa è in Roads, *Microsound*.

#### Modulatore di gate euclideo

I ritmi Euclid, che oggi sono in `cex_midi_DrumMap` e `cex_midi_RandomSeq`, usati per modulare i parametri di Live. Fonte: Wakefield e Taylor, cap. 5.

## Aggiunte ai device esistenti

Le idee dei primi sette device vengono dalle [schede delle v2](cex_M4L_PROPOSTE_V2.md), dove ci sono anche le fonti e i video. I nomi dei controlli sono provvisori.

### cex_instr_TableOsc

- **Warp:** menu Off, FM, PW, Sync, Fold, con un dial **Amount** e il suo inviluppo (**Env>Warp**).
- **Spectral:** Stretch e Smear sui fotogrammi, calcolati dallo script con la FFT che ha già. Agiscono sul banco intero, quindi non si modulano nota per nota.
- **Attenzione:** Warp crea armoniche oltre Nyquist. La mipmap va scelta più scura in base ad Amount e l'aliasing va misurato.

[Scheda](cex_M4L_PROPOSTE_V2.md#2-cex_instr_tableosc-v2)

### cex_instr_ShapeOsc

- **LFO** con Sync e Div su Timbre, Color e altezza.
- **Env>Pitch**, utile per i modelli di percussione.

[Scheda](cex_M4L_PROPOSTE_V2.md#9-cex_instr_shapeosc-v2)

### cex_instr_TideOsc

- **LFO** con Sync e Div su Shape, Slope, Smooth e Shift.
- **Phase:** quattro copie sfasate, con Shift che regola lo sfasamento. L'oggetto attuale non lo permette: servirebbe ricompilarlo con le quattro uscite attive.

[Scheda](cex_M4L_PROPOSTE_V2.md#10-cex_instr_tideosc-v2)

### cex_instr_Wavetable

- **Path:** la forma del giro sulla mappa: Circle (adesso), Line, Square, Eight, Walk (passeggiata casuale). Il percorso si vede sulla griglia.
- **Snap:** X e Y saltano di onda in onda invece di sfumare.

[Scheda](cex_M4L_PROPOSTE_V2.md#12-cex_instr_wavetable-v2)

### cex_audio_ModalFx

- **Material:** Elements (quello di adesso), Bar, Plate, Membrane, Bell, Tube, ognuno con la sua tabella di frequenze, durate e volumi.
- **Inharm:** stringe o allarga i modi rispetto alla tabella.
- **Custom:** i modi presi da un WAV trascinato (i 32 picchi più forti).
- **Attenzione:** con i materiali Geometry, Brightness e Damping li deve rifare lo script, e va sentito se i cambi veloci fanno rumore. Le tabelle vanno prese da un testo di acustica.

[Scheda](cex_M4L_PROPOSTE_V2.md#6-cex_audio_modalfx-v2)

### cex_audio_Resonator

- **Comb:** il modello Resonestor del firmware Parasites: 4 corde accordate su 18 accordi che sfumano uno nell'altro, con **Scatter** (le corde partono sfasate).

[Scheda](cex_M4L_PROPOSTE_V2.md#7-cex_audio_resonator-v2)

### cex_audio_Granular

- **Reverse:** grani suonati al contrario.
- **Rise / Fall:** finestre asimmetriche dei grani. L'idea viene sia da Parasites sia da AMBIENTWS.
- **Attenzione:** serve l'external ricompilato con il codice di Parasites.

[Scheda](cex_M4L_PROPOSTE_V2.md#5-cex_audio_granular-v2)

### cex_midi_DrumMap

- **Drift** (da AMBIENTWS): colpi tolti, colpi fantasma, ritardi e rulli.

### cex_midi_RandomSeq

- **Composizioni di Hollos** (*Creating Rhythms*): un altro modello, accanto a Partition. Il codice C del libro è GPL: si usano solo le idee.

### cex_mod_RandomMod

- **Breath** ed **Evolve** (da AMBIENTWS) come modo del device: silenzi periodici e parametri che vanno piano verso mete casuali.

## Versioni VST3

Da fare più avanti. Servono per usare alcuni device anche in Bitwig. Max non converte un device M4L: esporta solo il motore audio, quindi pannello, voci e script vanno rifatti.

- **Strada proposta:** JUCE con il codice C++ esportato da `gen~` ([progetto di esempio](https://github.com/Cycling74/gen-plugin-export)), senza comprare RNBO. Per i device con external `vb.mi` si usa direttamente il C++ di Mutable Instruments (MIT), con nomi nostri.
- **Primo candidato:** `cex_audio_GrainDelay` (effetto, senza polifonia, tutto in `gen~`). Poi gli altri in `gen~`: Dynamics, TableOsc, Additive, Gendy, OrbitDrum.
- **Poco adatti:** i modulatori (`cex_mod_*`), perché un VST3 non muove i parametri degli altri device.
- **Passi:** esportare il motore; progetto JUCE (VST3, eventualmente CLAP); parametri con gli stessi nomi e intervalli; voci e MIDI in C++; pannello dai mockup; preset al posto degli snapshot; prove in Bitwig e Live contro il device M4L.
- **Controller:** Roto-Control con i parametri del plug-in; l'integrazione del Launchpad si perde (usa le API di Live).
- **Prima di distribuire:** controllare le licenze di JUCE, VST3 e del codice esportato da Max.

## Questioni tecniche aperte

### Device congelati per Mac

I device congelati contengono solo le build Windows di vb.mi. Per il Mac servirebbero anche le build `.mxo` accanto agli external.

### Errore iffalse_32 di TableOsc

Alla prima apertura di `cex_instr_TableOsc` in Max la console scrive che un gen~ non compila (`use of undeclared identifier 'iffalse_32'`). Le voci suonano tutte; la causa non è ancora nota.

### Limiti noti

Sono scritti nelle schede dei progetti come limiti, non come proposte:

- `cex_instr_OrbitDrum`: le manopole di traccia e suono agiscono sulla traccia scelta, quindi la loro automazione segue la selezione; con Tune molto in alto i campioni brillanti possono dare aliasing; il primo passo non può suonare in anticipo quando Live parte da quel punto.
- `cex_mod_Keyframer`: mancano la risposta lin/exp per canale e l'uscita di trigger del modulo.
- `cex_midi_DrumMap`: con il clock esterno non c'è swing.

## Da non fare

- **Synth a wavetable in `cex_audio_GrainDelay`:** tolto su richiesta dell'utente, da non riproporre.
- **Modo Delay di Parasites in `cex_audio_CrossMod`:** c'è già `cex_audio_GrainDelay`.
- **Delay a nota, gliss e operazioni sul buffer in `cex_audio_Granular`:** sono già in `cex_audio_GrainDelay`.
- **Warp e WAV dell'utente in `cex_instr_Wavetable`:** il loro posto è `cex_instr_TableOsc`.
- **Voce SAM di Braids Renaissance in `cex_instr_ShapeOsc`:** è un altro motore e l'origine del codice è da verificare.

## Fonti

- Wakefield e Taylor, *Generating Sound & Organizing Time* (`X:\Documentazione`, patch nel package Max "go"). Gli autori annunciano un Book 2 su BLIT, BLEP e oversampling.
- Eric Lyon, *Designing Audio Objects for Max/MSP and Pd* (`X:\Documentazione`, codice aggiornato in `DAOCD_Update_2016`).
- Roads, *Microsound*; Hollos, *Creating Rhythms*; gli altri libri di `X:\Documentazione` (mappa: "Biblioteca di X Documentazione — guida agli argomenti e correlazioni.pdf").
- Firmware [Parasites](https://mqtthiqs.github.io/parasites/) di Matthias Puech (MIT) e [AMBIENTWS](https://plantssystem.github.io/AMBIENTWS/AMBIENTWS.html).
- Fonti di ogni scheda: [cex_M4L_PROPOSTE_V2.md](cex_M4L_PROPOSTE_V2.md).
