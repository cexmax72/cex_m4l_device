# cex_M4L — idee e proposte ancora aperte

Aggiornato il 23/12/2026. Raccoglie in un posto solo tutto quello che nei documenti del repository è ancora da fare: idee per device nuovi, aggiunte ai device esistenti, versioni VST3 e CLAP e questioni tecniche. Quello che è già costruito non compare qui: sta nel [README](README.md) e nella cronologia del [catalogo](cex_M4L_CATALOGO.md).

Quando un'idea viene costruita si toglie da questo documento e si aggiunge una riga alla cronologia del catalogo. Per ogni idea scelta il giro è il solito: mockup A/B, costruzione, prova in Max, prova in Live.

## In breve

**Lavoro**, quando le schede lo stimano: piccolo = solo patch e script; medio = un motore gen~ nuovo o modificato; grande = port di un algoritmo intero o external da ricompilare. Un trattino vuol dire non ancora stimato.

| Idea | Tipo | Lavoro |
|---|---|---|
| [Versioni VST3 e CLAP](#versioni-vst3-e-clap) | port | grande |

## Versioni VST3 e CLAP

Il lavoro si fa in un repository a parte, [cex_vst3_m4l_device](https://github.com/cexmax72/cex_vst3_m4l_device), con la roadmap completa. Serve per usare i device anche in Bitwig. Max non converte un device M4L: esporta solo il motore audio, quindi pannello, voci e script vanno rifatti.

- **Strada proposta:** JUCE con il codice C++ esportato da `gen~` ([progetto di esempio](https://github.com/Cycling74/gen-plugin-export)), senza comprare RNBO. Per i device con external `vb.mi` si usa direttamente il C++ di Mutable Instruments (MIT), con nomi nostri.
- **Primo candidato:** `cex_audio_GrainDelay` (effetto, senza polifonia, tutto in `gen~`). Poi gli altri in `gen~`: Dynamics, TableOsc, Additive, Gendy, OrbitDrum.
- **Modulatori** (`cex_mod_*`): non diventano plug-in, perché un VST3 o un CLAP non muove i parametri degli altri device. I loro motori diventano modulazioni interne degli instrument (deciso il 23/12/2026).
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

## Da non fare

- **Device congelati per Mac:** tolti dalle cose da fare su richiesta dell'utente (23/12/2026).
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
