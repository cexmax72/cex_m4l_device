# cex_M4L — catalogo dei device Max for Live

Device Max for Live per Ableton Live 12 Suite (Max 9), ispirati ai moduli Eurorack open source di Émilie Gillet (codice: https://github.com/pichenettes/eurorack).

> Questo non è un prodotto Mutable Instruments. "Mutable Instruments" è un marchio registrato: i device hanno nomi propri e non riusano i nomi dei moduli originali, che compaiono qui solo come riferimento.

## Convenzioni

- Nome del device: `cex_` più il tipo (`instr_`, `audio_`, `midi_`) e il nome (es. `cex_instr_MacroVoice.amxd`); le cartelle dei modulatori a due versioni usano `cex_mod_`.
- Repository: https://github.com/cexmax72/cex_m4l_device, clonato in `X:\Progetti\M4L\cex_m4l_device\`.
- Ogni device ha la sua cartella `cex_<tipo>_<Nome>\` dentro il repository, che contiene sorgenti, documentazione e mockup.
- Interfaccia in inglese, documentazione in italiano. Stile grafico: quello nativo di Live usato in Cex_GenPerf_001 (pannelli scuri, live.dial ad arco, tab selezionate in ambra).
- Parametri e interfaccia pensati per **Launchpad Mini MK3** e **Roto-Control**. I mockup si approvano prima di costruire l'interfaccia.
- Motore DSP:
  - **vb.mi**: oggetti Max di Volker Böhm (`X:\Strumenti\vb.mi-dev`). Funzionano solo su Windows, finché non si usa anche la build per Mac.
  - **gen~**: port fatti da noi, per i moduli che vb.mi non copre. Funzionano anche su Mac.

## Synth (instrument)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_instr_MacroVoice` | Plaits: macro-oscillatore a 24 motori | vb.mi `plts~` | **completo** (Live, Launchpad, Roto-Control) |
| `cex_instr_ShapeOsc` | Braids: macro-oscillatore, oltre 40 modelli | vb.mi `brds~` (compilato) | **completo** |
| `cex_instr_ModalVoice` | Elements: voce modale con exciter (arco, soffio, colpo) | vb.mi `elmnts~` (compilato) | **completo** |
| `cex_instr_Strings` | Rings come synth: risonatore con eccitazione interna | vb.mi `rngs~` | **completo** |
| `cex_instr_TideOsc` | Tides come oscillatore | vb.mi `tds.osc~` (compilato) | **completo** |
| `cex_instr_Wavetable` | wavetable "easter egg" di Tides | vb.mi `sheep~` (compilato) | **completo** |
| `cex_instr_HarmOsc` | Two Bumps (Tides 1 "parasites"): oscillatore ad armoniche, con uscita lo-fi e sub | vb.mi `twobumps~` (compilato) | completo |
| `cex_instr_Gendy` | GENDYN di Xenakis (non Mutable Instruments): sintesi stocastica dinamica | gen~ nostro (`gendy.genexpr`) | completo |
| `cex_instr_Additive` | Additivo a 32 armoniche disegnabili, due spettri A/B con Morph (non Mutable Instruments) | gen~ nostro (`additive.genexpr`) | completo |

## Effetti (audio effect)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_audio_Granular` | Clouds: granulare, stretch, looping, spettrale | vb.mi `clds~` | **completo** (Live, Launchpad, Roto-Control) |
| `cex_audio_Spectral` | Clouds, phase vocoder | vb.mi `pvoc~` (compilato) | **completo** |
| `cex_audio_Reverb` | riverbero di Clouds | vb.mi `verb~` (compilato) | **completo** |
| `cex_audio_Resonator` | Rings come effetto | vb.mi `rngs~` | **completo** |
| `cex_audio_ModalFx` | risonatore di Elements | vb.mi `reson~` (compilato) | **completo** |
| `cex_audio_CrossMod` | Warps: meta-modulatore e vocoder, con sidechain | vb.mi `wrps~` (compilato) | completo |
| `cex_audio_Filter` | Ripples: filtro BP2/LP2/LP4 | vb.mi `rppls~` (compilato, build Windows corretta) | **completo** |
| `cex_audio_GrainDelay` | Beads: delay granulare, successore di Clouds | **gen~** | completo |
| `cex_audio_Dynamics` | Streams: inviluppi, VCA e compressore "dual dynamics gate" | **gen~** | completo |

## Sequencer e modulatori (MIDI effect / modulator)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_midi_DrumMap` | Grids: sequencer di batteria topografico (codice GPL 3) | vb.mi `grds~` (compilato) | **completo** |
| `cex_midi_RandomSeq` | Marbles: ritmi (t) e note quantizzate (x) casuali | vb.mi `mrbls~` | **completo** |
| `cex_mod_TideMod` | Tides: LFO, inviluppi, forme d'onda (versioni MIDI e Audio) | vb.mi `tds~` (compilato) | completo |
| `cex_mod_RandomMod` | Two Drunks (Tides 1 "parasites"): random walk e clock casuali (versioni MIDI e Audio) | vb.mi `twodrunks~` (compilato) | completo |
| `cex_mod_Segments` | Stages: generatore di segmenti (rampe, step, hold, loop), versioni MIDI e Audio | **gen~** | completo |
| `cex_mod_Keyframer` | Frames: interpolazione di keyframe su 4 canali, versioni MIDI e Audio | **gen~** | completo |

## Sorgenti per i port gen~

I port gen~ partono dal codice originale, che va letto prima di scrivere l'algoritmo:

- Stages: `X:\Strumenti\vb.mi-dev\source\mutableSources32\stages\`, già presente in locale.
- Beads, Frames e Streams: dal repository `pichenettes/eurorack`, clonato in `X:\Strumenti\eurorack` (cartelle `beads/`, `frames/` e `streams/`).

## Nomi con il tipo (fatto il 13/12/2026)

- Cartelle e device hanno il tipo dopo `cex_`: `cex_instr_…` (instrument), `cex_audio_…` (audio effect), `cex_midi_…` (MIDI effect).
- I modulatori a due versioni stanno in una cartella `cex_mod_…`, con dentro `cex_midi_…` e `cex_audio_…` (es. `cex_mod_TideMod` contiene `cex_midi_TideMod.amxd` e `cex_audio_TideMod.amxd`).
- I set di Live salvati prima del rinomino cercano i device con il vecchio nome: lì i device vanno ricaricati.

## Idee da riprendere

Spunti dallo studio di *Designing Audio Objects for Max/MSP and Pd* di Eric Lyon (`X:\Documentazione\Eric.Lyon.Designing.Audio.Objects.for.Max_MSP.and.Pd.PDF`; codice aggiornato in `DAOCD_Update_2016`), 14/12/2026.

- **Nuovo instrument: oscillatore additivo a armoniche disegnabili** (capitolo 5, `oscil~`). **Costruito il 15/12/2026 come `cex_instr_Additive`** (v1, vedi la tabella degli instrument): somma diretta di 32 sinusoidi invece della tabella, quindi niente crossfade; restano idee per una v2 la tabella con mipmap e sinc del libro gen~.
  - In gen~ o v8, 16–32 armoniche con peso proprio, date come lista (come il metodo `list` di `oscil~`).
  - Armoniche limitate in base alla nota: numero di armoniche = Nyquist / frequenza, oppure tabelle per fasce di ottava. Il libro usa un numero fisso di armoniche, che sulle note acute fa aliasing.
  - Lettura della tabella con interpolazione lineare: il libro la tronca, ed è più rumorosa.
  - Cambio di forma senza clic: tabella di riserva, crossfade a potenza costante (sin/cos), e niente crossfade alla prima costruzione.
  - Diverso da `cex_instr_HarmOsc`: lì comanda la forma dello spettro (due dossi), qui i pesi delle singole armoniche.
- **Oscillatori a tabella nostri:** se `cex_instr_TideOsc` o `cex_instr_Wavetable` passano a una tabella propria (gen~ o v8), usare per il cambio di forma lo stesso metodo (tabella di riserva + crossfade + flag di prima costruzione).
- **`cex_audio_GrainDelay` v2: elaborazioni sul buffer congelato** (capitolo 7, `bed`).
  - Dopo Freeze, operazioni non in tempo reale sul buffer: normalize, reverse, fade-in/fade-out, rimescolamento casuale di segmenti con brevi fade.
  - Con un undo: copia della parte che cambia prima di modificarla, e ogni operazione azzera i flag delle altre (l'errore del flag `undo_cut` descritto nel libro).
  - Fattibile in v8 con l'oggetto `Buffer` (`peek`/`poke`), senza external.
- **Se un giorno scriviamo un external in C** (SDK di Max 9): usare l'API dei buffer del codice 2016 (`buffer_ref_new`, `buffer_locksamples`/`buffer_unlocksamples`, `buffer_setdirty`, metodo `notify`) e `dsp64`/`perform64`, non l'API Max 5 stampata nel libro. Dopo un resize del buffer va ripreso il puntatore ai campioni.
- **Nuovo instrument `cex_instr_Gendy`: sintesi stocastica dinamica di Xenakis (GENDYN)** (capitolo 13). **Costruito il 14/12/2026** (v1, vedi la tabella degli instrument); restano idee per una v2 la sawtooth a banda limitata e i dettagli qui sotto non ancora usati.
  - Un periodo d'onda diviso in N segmenti con punti casuali uniti da linee; a ogni ciclo altezza dei punti e durata dei segmenti cambiano a caso entro dei limiti ("elastic boundaries").
  - Calcolo segmento per segmento in gen~, senza tabella; controlli Points, Amp dev, Dur dev, limiti di frequenza intorno alla nota MIDI; DC blocker in uscita.
  - Non viene da Mutable Instruments: stesso stile e stessi controller degli altri device. Il libro non dà il codice (è un esercizio); letture consigliate: Serra su *Gendy 3*, Luque su *The Stochastic Synthesis of Iannis Xenakis*.
- **`cex_audio_Spectral`: modo Scrub** (capitolo 8, `scrubber~`): scorrere avanti e indietro uno spettro registrato, con correzione di fase, accanto al Freeze di Clouds.
- **`cex_audio_Filter`: modello Moog a 4 poli** (capitolo 12, port di `moogvcf` da Csound), da scrivere in gen~; citare l'origine nei crediti.
- **Distribuzione:** **fatto il 15/12/2026** con `congela_device.js` (copie congelate in `dist/`, esclusa da git; formato letto da un device congelato da Live). Idea originale: se un giorno i device vanno dati ad altri, usare Freeze Device per includere nel `.amxd` gli external `vb.mi` e gli script (capitolo 14). Controllo del 14/12/2026: tutti i send, receive e buffer~ dei device e delle voci usano già il prefisso `---`, quindi più copie dello stesso device non interferiscono.
- **Dal libro *Generating Sound & Organizing Time* (Wakefield e Taylor, gen~ Book 1)** (`X:\Documentazione\Cycling.74.Generating.Sound.&.Organizing.Time…\book.pdf`; patch del libro nel package Max "go"), 14/12/2026:
  - **`cex_audio_GrainDelay`:** grani sub-sample (cap. 10, *Subsample-accurate grains*) per Density alta e Sync più puliti; per la modalità delay v2, cambio di tempo senza clic né glissato con due letture e crossfade di 12 ms (cap. 7, `go.background.change`).
  - **`cex_audio_Dynamics`:** confrontare il nostro SVF con i filtri trapezoidali e l'LPG del cap. 6 (decadimento in secondi, *half-life*), più stabili con modulazioni veloci.
  - **`cex_audio_Filter` Moog:** scriverlo con la struttura trapezoidale del cap. 6.
  - **Tutti i motori gen~:** controllare slew/lag dei parametri (cap. 6), rimozione del DC e limitazione del feedback (cap. 7).
  - **Oscillatore additivo:** wavetable a banda limitata, interpolazione sinc e mipmapping (cap. 9) contro l'aliasing.
  - **`cex_instr_Gendy`:** sawtooth a banda limitata con hard sync che corregge solo il campione del salto (cap. 10), da applicare ai segmenti.
  - **Nuovi instrument possibili:** wave terrain con orbite poligonali guidate dal pad XY (cap. 9); pulsar synthesis (cap. 10).
  - **Sequencer e modulatori:** ritmi euclidei con l'algoritmo di Bresenham, calcolabili passo per passo in gen~ (cap. 5), come modo Euclid in `cex_midi_DrumMap`/`cex_midi_RandomSeq` o come modulatore di gate; quantizzazione morbida in scala (cap. 5) come opzione Quantize sulle uscite di `cex_mod_TideMod`/`cex_mod_RandomMod`; Bernoulli gate, modello dell'urna e clock "umanizzato" con Lorenz (cap. 4) per `cex_mod_RandomMod`.
  - **FM nostre:** passa-alto prima dell'indice di modulazione per non stonare con il feedback (cap. 8).
  - Il libro annuncia un Book 2 su BLIT, BLEP e oversampling.
- **Da altri libri di `X:\Documentazione`** (mappa: "Biblioteca di X Documentazione — guida agli argomenti e correlazioni.pdf"), 14/12/2026:
  - **`cex_instr_Gendy`, dettagli dall'originale** (Xenakis, *Formalized Music*, cap. XIII–XIV): random walk di secondo ordine (la casualità muove la "velocità" di ogni vertice, poi la posizione), barriere elastiche a specchio (i valori fuori limite rimbalzano dentro), leggi separate per ampiezze e durate, distribuzione a scelta (logistica, Cauchy, Poisson, esponenziale). Valori di Xenakis: 12 segmenti, frequenza minima 3 Hz. Controlli possibili: Distribution, Amp step, Dur step, Mirror size, Segments.
  - **Modo Sieve per `cex_midi_DrumMap`/`cex_midi_RandomSeq`** (Xenakis, cap. XI–XII, crivelli): pattern costruiti unendo e intersecando griglie periodiche (generalizzano gli euclidei).
  - **Particelle di Microsound** (Roads, cap. 3–4): controllo Glisson in `cex_audio_GrainDelay` (pitch che scorre dentro il grano); teoria completa per l'instrument pulsar; capitolo 3 per rivedere i range dei controlli granulari.
  - **Generatori di Hollos per `cex_midi_RandomSeq`** (*Creating Rhythms*, codice C in `X:\Documentazione\Hollos – Creating Rhythms (2014)\Creating Rhythms c program`): necklace (rotazioni distinte), sequenze de Bruijn, composizioni e partizioni, Markov; facili da portare in v8.
  - **Polimetria** (Hewitt; slide Euclidean Rhythms): lunghezza indipendente per traccia in `cex_midi_DrumMap`, se non c'è già.
  - **Controllo "Complexity"** (Danieli, U rovesciata tra ordine e caos): un solo controllo che muove insieme più parametri dei modulatori casuali.
- **Altre v2 già annotate nei progetti:** modalità delay di `cex_audio_GrainDelay` (Beads), secondo canale e sidechain di `cex_audio_Dynamics`, funzioni a segmento singolo di Stages in `cex_mod_Segments`, Poly LFO di Frames in `cex_mod_Keyframer`.

## Stato

| Data | Evento |
|---|---|
| 10/12/2026 | Catalogo e convenzioni definiti. Nessun device ancora costruito. |
| 10/12/2026 | `cex_instr_MacroVoice`: mockup v2 scelti (A e B con selettore); prima versione generata e provata in Max. Da provare in Live (vedi `cex_instr_MacroVoice\cex_instr_MacroVoice_PROGETTO.md`). |
| 10/12/2026 | `cex_instr_MacroVoice` completo: provato in Live, Launchpad via Live API, motori 6-op corretti, Roto-Control con Learn. |
| 11/12/2026 | `cex_audio_Granular`: mockup A/B approvati; prima versione generata e provata in Max e in Live: funziona. |
| 11/12/2026 | `cex_audio_Granular` provato in Live: ok. |
| 11/12/2026 | `cex_audio_Granular` completo: Launchpad e Roto-Control provati. |
| 11/12/2026 | `cex_instr_Strings` e `cex_audio_Resonator` (Rings): studio di `vb.mi.rngs~` e mockup v1. |
| 11/12/2026 | `cex_instr_Strings` e `cex_audio_Resonator` v1 costruiti con un generatore condiviso e provati in Max. |
| 11/12/2026 | `cex_instr_Strings` e `cex_audio_Resonator` provati in Live: funzionano. |
| 11/12/2026 | `cex_midi_RandomSeq` (Marbles): studio di `vb.mi.mrbls~` e mockup v1 (MIDI effect). |
| 11/12/2026 | `cex_midi_RandomSeq` v1 costruito (MIDI effect) e provato in Max e in Live: funziona. |
| 11/12/2026 | `cex_midi_RandomSeq` provato in Live: funziona (Launchpad compreso). |
| 11/12/2026 | `cex_midi_DrumMap` v1 costruito (MIDI effect, `vb.mi.grds~` compilato e corretto per Windows), provato in Max e in Live: funziona. |
| 12/12/2026 | `cex_instr_ShapeOsc`: compilato `vb.mi.brds~`, studio del motore e mockup A/B. |
| 12/12/2026 | `cex_instr_ShapeOsc` v1 costruito (instrument polifonico, inviluppo e VCA aggiunti nel device) e provato in Max e in Live: funziona. |
| 12/12/2026 | `cex_instr_ModalVoice`: compilato `vb.mi.elmnts~`, mockup A/B approvati, v1 costruita (fino a 4 voci con `poly~`) e provata in Max e in Live: funziona. |
| 12/12/2026 | `cex_instr_TideOsc` e `cex_instr_Wavetable` (Tides): compilati `vb.mi.tds.osc~` e `vb.mi.sheep~`, mockup A/B approvati, v1 costruite con un generatore condiviso e provate in Max. |
| 12/12/2026 | `cex_instr_TideOsc` e `cex_instr_Wavetable` provati in Live: funzionano. |
| 12/12/2026 | Tutti i device realizzati finora (10) segnati come completi. |
| 12/12/2026 | `cex_audio_Filter` e `cex_audio_Reverb`: compilati `vb.mi.rppls~` (riattivato su Windows) e `vb.mi.verb~`, mockup A/B approvati, v1 costruite con un generatore condiviso per gli audio effect e provate in Max. |
| 12/12/2026 | `cex_audio_Filter` e `cex_audio_Reverb` provati in Live: funzionano. |
| 12/12/2026 | `cex_audio_ModalFx` (Elements) e `cex_audio_CrossMod` (Warps): compilati `vb.mi.reson~` e `vb.mi.wrps~`, mockup A/B approvati, v1 costruite col generatore degli audio effect e provate in Max (CrossMod: sidechain con `live.routing`, vocoder sbloccato con `pre_gain`). |
| 12/12/2026 | Provati in Live: `cex_audio_ModalFx` funziona; in `cex_audio_CrossMod` il vocoder non funziona bene, da sistemare. |
| 12/12/2026 | `cex_audio_CrossMod` v1.1: il vocoder dipendeva dalla curva di drive dei livelli di Warps (muto o distorto); Carrier e Modulator ora sono guadagni in dB. |
| 13/12/2026 | `cex_audio_Spectral` (Clouds, phase vocoder): compilato `vb.mi.pvoc~`, mockup A/B approvati, v1 costruita con il generatore degli audio effect e provata in Max. |
| 13/12/2026 | `cex_audio_Spectral` provato in Live (Launchpad e Roto-Control compresi): funziona. |
| 13/12/2026 | `cex_mod_TideMod` (Tides 2 come modulatore): compilato `vb.mi.tds~`, mockup A/B approvati, due versioni (MIDI effect e audio effect) costruite con il generatore degli effect e provate in Max. |
| 13/12/2026 | `cex_mod_TideMod` provato in Live (MIDI e Audio): completo. |
| 13/12/2026 | `cex_mod_RandomMod`: compilati `vb.mi.twodrunks~` e `vb.mi.twobumps~`. Two Bumps è un oscillatore, spostato nel nuovo instrument `cex_instr_HarmOsc`. Mockup A/B approvati; v1 (MIDI e Audio) costruita con il generatore di `cex_mod_TideMod` e provata in Max. |
| 13/12/2026 | `cex_mod_RandomMod` provato in Live (MIDI e Audio): completo. |
| 13/12/2026 | `cex_instr_HarmOsc` (Two Bumps): mockup A/B approvati; v1 (instrument fino a 4 voci) costruita con il generatore di cex_instr_TideOsc e cex_instr_Wavetable e provata in Max. |
| 13/12/2026 | `cex_instr_HarmOsc` provato in Live: Shuffle si sentiva poco, ora il mix parte con Main 0 e Perm 1 e Shape a −0,6. Completo. |
| 13/12/2026 | `cex_audio_GrainDelay` (Beads, primo device gen~): mockup A/B approvati, v1 solo granulare costruita con il generatore degli effect, provata in Max e in Live (tutto ok): completo. |
| 13/12/2026 | `cex_audio_Dynamics` (Streams, gen~): mockup A/B approvati, v1 a un canale stereo (6 funzioni, senza sidechain) costruita con il generatore degli effect, provata in Max e in Live (tutto ok): completo. |
| 13/12/2026 | `cex_mod_Segments` (Stages) e `cex_mod_Keyframer` (Frames), gen~: mockup A/B approvati, v1 (modulatori MIDI e Audio) costruite con il generatore degli effect e provate in Max. Da provare in Live. |
| 13/12/2026 | `cex_mod_Segments` e `cex_mod_Keyframer` provati in Live (MIDI e Audio, sequencer, salvataggio dei fotogrammi, Map, Launchpad, Roto-Control): completi. Tutti i device del catalogo sono costruiti. |
| 13/12/2026 | `cex_audio_CrossMod` segnato completo. |
| 13/12/2026 | Rinomino di fine progetto: cartelle e device con il tipo dopo `cex_` (`instr_`, `audio_`, `midi_`; cartelle `cex_mod_` per i modulatori a due versioni). Generatori aggiornati e tutti i device rigenerati: a parte i nomi sono identici a prima. |
| 13/12/2026 | Correzioni dopo la prova in Live del rinomino: nome corto del modello nel layout B di `cex_instr_Strings` e `cex_audio_Resonator`; selettore **Div** del clock in Sync per `cex_midi_DrumMap`. |
| 14/12/2026 | Aggiunta la sezione "Idee da riprendere": spunti dai capitoli 5 e 7 del libro di Eric Lyon e le v2 già annotate. |
| 14/12/2026 | "Idee da riprendere": aggiunti gli spunti dal libro gen~ di Wakefield e Taylor. |
| 14/12/2026 | "Idee da riprendere": aggiunti spunti da Xenakis, Roads (Microsound), Hollos, Hewitt e Danieli. |
| 14/12/2026 | `cex_instr_Gendy` (GENDYN di Xenakis, gen~): mockup A/B approvati, v1 costruita con il generatore degli instrument e provata in Max. |
| 15/12/2026 | `cex_instr_Additive` provato in Live dall'utente: tutto ok. Completo. |
| 15/12/2026 | Distribuzione: `congela_device.js` scrive in `dist/` (esclusa da git) le copie congelate dei 28 device, con voci, script ed external vb.mi dentro; formato ricavato da `cex_audio_Spectral` congelato da Live. |
| 14/12/2026 | `cex_instr_Gendy` provato in Live dall'utente: tutto ok. Completo. |
| 15/12/2026 | `cex_instr_Additive` (additivo a 32 armoniche disegnabili, gen~): mockup A/B approvati, v1 costruita con il generatore degli instrument e provata in Max. |
