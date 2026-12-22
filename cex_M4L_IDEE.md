# cex_M4L — idee e proposte ancora aperte

Aggiornato il 22/12/2026. Raccoglie in un posto solo tutto quello che nei documenti del repository è ancora da fare: idee per device nuovi, aggiunte ai device esistenti, versioni VST3 e questioni tecniche. Quello che è già costruito non compare qui: sta nel [README](README.md) e nella cronologia del [catalogo](cex_M4L_CATALOGO.md).

Quando un'idea viene costruita si toglie da questo documento e si aggiunge una riga alla cronologia del catalogo. Per ogni idea scelta il giro è il solito: mockup A/B, costruzione, prova in Max, prova in Live.

## In breve

**Lavoro**, quando le schede lo stimano: piccolo = solo patch e script; medio = un motore gen~ nuovo o modificato; grande = port di un algoritmo intero o external da ricompilare. Un trattino vuol dire non ancora stimato.

| Idea | Tipo | Lavoro |
|---|---|---|
| [Composizioni di Hollos](#cex_midi_randomseq) | aggiunta a `cex_midi_RandomSeq` | – |
| [Breath ed Evolve](#cex_mod_randommod) | aggiunta a `cex_mod_RandomMod` | – |
| [Permutazioni di Mersenne](#permutazioni-di-mersenne) | modo di `cex_midi_RandomSeq` o device MIDI nuovo | – |
| [Stretch dell'ottava](#stretch-dellottava) | aggiunta agli oscillatori | – |
| [Materiali storici](#materiali-storici) | preset di `cex_instr_ModalVoice` e `cex_audio_Resonator` | – |
| [Versioni VST3](#versioni-vst3) | port | – |
| [Device congelati per Mac](#device-congelati-per-mac) | distribuzione | – |

## Aggiunte ai device esistenti

I nomi dei controlli sono provvisori.

### cex_midi_RandomSeq

- **Composizioni di Hollos** (*Creating Rhythms*): un altro modello, accanto a Partition. Il codice C del libro è GPL: si usano solo le idee.

### cex_mod_RandomMod

- **Breath** ed **Evolve** (da AMBIENTWS) come modo del device: silenzi periodici e parametri che vanno piano verso mete casuali.

## Idee dal libro su Mersenne

Dal libro di van der Miesen, *Marin Mersenne and the Study of Harmony* (2025), in `X:\Documentazione`. È un libro di storia della scienza e della musica: dà le idee, non il DSP.

### Permutazioni di Mersenne

- **Da dove viene:** Mersenne scrisse a mano tutte le 40.320 permutazioni delle 8 note dell'ottava (manoscritto fr. 24256, 672 pagine), come tavola da cui scegliere melodie (cap. 5, "Tables for Composing", pp. 268–292).
- **L'idea:** un sequencer "a permutazioni" con un **Index** da 1 a n!. Ogni numero è una melodia diversa sulle n note scelte (da 3 a 8, nella scala del Live set). La stessa melodia torna sempre con lo stesso numero, quindi si può salvare e richiamare.
  - Muovendo l'Index di poco cambiano solo le ultime note (codice di Lehmer): varianti vicine. Un salto grande dà una melodia nuova.
  - Altri controlli possibili: un Index che scorre da solo a ogni giro, la lunghezza, le ripetizioni ammesse o no.
- **Dove:** un modello nuovo di `cex_midi_RandomSeq` (accanto a Partition e alle composizioni di Hollos) oppure un device MIDI suo. Per l'export il trascinamento di file MIDI c'è già (`cex.dragfile`).

### Stretch dell'ottava

- **Da dove viene:** l'esperimento delle corde 1000:2001: l'orecchio non distingue un'ottava leggermente larga da quella esatta (cap. 1, "The Science of Harmonics", pp. 81–95). Sono le "ottave stirate" dell'accordatura dei pianoforti.
- **L'idea:** un controllo **Stretch** che allarga o stringe un poco l'ottava, per esempio da −20 a +20 cent per ottava. Agirebbe sulle note degli accordi e sui rapporti degli oscillatori:
  - il Chord di `cex_instr_TideOsc`, con i rapporti di intonazione naturale;
  - le armoniche di `cex_instr_Additive` e di `cex_instr_HarmOsc`;
  - il Chord di ShapeOsc e Wavetable (allocatore condiviso `chordalloc.js`).

### Materiali storici

- **Da dove viene:** le campane fuse con metalli diversi (oro, argento, rame, ottone, stagno, piombo, antimonio), i blocchi di 12 legni e la serie armonica della tromba (cap. 1 e 2).
- **L'idea:** preset o un menu **Material** con nomi e caratteri di questi materiali (campanella, blocco di legno, tromba marina…) in `cex_instr_ModalVoice` e `cex_audio_Resonator`, accanto al Material di `cex_audio_ModalFx` (fatto nella v3).
- **Attenzione:** il libro non dà dati utilizzabili, perché Mersenne stesso non ne ricavò risultati coerenti. I rapporti dei modi vanno presi da un testo di acustica, come per ModalFx.

## Versioni VST3

Da fare più avanti. Servono per usare alcuni device anche in Bitwig. Max non converte un device M4L: esporta solo il motore audio, quindi pannello, voci e script vanno rifatti.

- **Strada proposta:** JUCE con il codice C++ esportato da `gen~` ([progetto di esempio](https://github.com/Cycling74/gen-plugin-export)), senza comprare RNBO. Per i device con external `vb.mi` si usa direttamente il C++ di Mutable Instruments (MIT), con nomi nostri.
- **Primo candidato:** `cex_audio_GrainDelay` (effetto, senza polifonia, tutto in `gen~`). Poi gli altri in `gen~`: Dynamics, TableOsc, Additive, Gendy, OrbitDrum.
- **Poco adatti:** i modulatori (`cex_mod_*`), perché un VST3 non muove i parametri degli altri device.
- **Passi:** esportare il motore; progetto JUCE (VST3, eventualmente CLAP); parametri con gli stessi nomi e intervalli; voci e MIDI in C++; pannello dai mockup; preset al posto degli snapshot; prove in Bitwig e Live contro il device M4L.
- **Controller:** Roto-Control con i parametri del plug-in; l'integrazione del Launchpad si perde (usa le API di Live).
- **Prima di distribuire:** controllare le licenze di JUCE, VST3 e del codice esportato da Max.
- **Libro guida:** Hollemans, *The Complete Beginner's Guide to Audio Plug-in Development* (2024), in `X:\Documentazione`. Costruisce un delay completo con JUCE, quindi segue quasi lo stesso percorso di GrainDelay; il [codice](https://github.com/TheAudioProgrammer/getting-started-book) è MIT. Capitoli utili:
  - 3, 5, 6: JUCE, Visual Studio, host di prova;
  - 8: parametri, salvataggio, valori senza scatti;
  - 10, 11: pannello e stile delle manopole;
  - 15: sincronia con il tempo e valori di nota;
  - 16, 18: linea di ritardo, interpolazione, cambio del tempo con dissolvenza;
  - 17: dati dall'audio al pannello;
  - 19: pluginval, prestazioni, licenze.
  - Non copre synth, MIDI e polifonia (per quelli l'autore ha un altro libro, *Creating Synthesizer Plug-Ins with C++ and JUCE*), né il codice di `gen~`. È scritto per JUCE 7.0.9: controllare le differenze con la versione che useremo.

## Questioni tecniche aperte

### Device congelati per Mac

I device congelati contengono solo le build Windows di vb.mi. Per il Mac servirebbero anche le build `.mxo` accanto agli external.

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
- Roads, *Microsound*; Hollos, *Creating Rhythms*; van der Miesen, *Marin Mersenne and the Study of Harmony* (2025); gli altri libri di `X:\Documentazione` (mappa: "Biblioteca di X Documentazione — guida agli argomenti e correlazioni.pdf").
- Firmware [Parasites](https://mqtthiqs.github.io/parasites/) di Matthias Puech (MIT) e [AMBIENTWS](https://plantssystem.github.io/AMBIENTWS/AMBIENTWS.html).
- Fonti di ogni scheda: [cex_M4L_PROPOSTE_V2.md](cex_M4L_PROPOSTE_V2.md).
