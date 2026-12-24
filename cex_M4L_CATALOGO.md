# cex_M4L — catalogo dei device Max for Live

Device Max for Live per Ableton Live 12 Suite (Max 9), ispirati ai moduli Eurorack open source di Émilie Gillet (codice: https://github.com/pichenettes/eurorack).

> Questo non è un prodotto Mutable Instruments. "Mutable Instruments" è un marchio registrato: i device hanno nomi propri e non riusano i nomi dei moduli originali, che compaiono qui solo come riferimento.

## Convenzioni

- Nome del device: `cex_` più il tipo (`instr_`, `audio_`, `midi_`) e il nome (es. `cex_instr_MacroVoice.amxd`); le cartelle dei modulatori a due versioni usano `cex_mod_` e contengono le versioni `cex_midi_…` e `cex_audio_…` (rinomino fatto il 13/12/2026: i set di Live salvati prima cercano i vecchi nomi, lì i device vanno ricaricati).
- Repository: https://github.com/cexmax72/cex_m4l_device, clonato in `X:\Progetti\M4L\cex_m4l_device\`.
- Ogni device ha la sua cartella `cex_<tipo>_<Nome>\` dentro il repository, che contiene sorgenti, documentazione e mockup.
- Interfaccia in inglese, documentazione in italiano. Stile grafico: quello nativo di Live usato in Cex_GenPerf_001 (pannelli scuri, live.dial ad arco, tab selezionate in ambra).
- Parametri e interfaccia pensati per **Launchpad Mini MK3** e **Roto-Control**. I mockup si approvano prima di costruire l'interfaccia.
- Motore DSP:
  - **vb.mi**: oggetti Max di Volker Böhm (`X:\Strumenti\vb.mi-dev`). Funzionano solo su Windows, finché non si usa anche la build per Mac.
  - **gen~**: port fatti da noi, per i moduli che vb.mi non copre (Beads, Streams, Stages, Frames), e motori scritti da noi (`cex_instr_Gendy`, `cex_instr_Additive`, `cex_instr_TableOsc`, `cex_instr_OrbitDrum`). Funzionano anche su Mac.
- Distribuzione: `node congela_device.js` scrive in `dist/` (esclusa da git) le copie congelate dei device, con voci, script ed external dentro.

## Synth (instrument)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_instr_MacroVoice` | Plaits: macro-oscillatore a 24 motori | vb.mi `plts~` | **completo** (Live, Launchpad, Roto-Control) |
| `cex_instr_ShapeOsc` | Braids: macro-oscillatore, oltre 40 modelli; Chord (v2), LFO e Pitch Env (v3); Octave (v4) | vb.mi `brds~` (compilato) | **completo** (v4) |
| `cex_instr_ModalVoice` | Elements: voce modale con exciter (arco, soffio, colpo); WAV come colpo, LFO, Freeze (v2), Material (v3) | `cex.elmnts~` (da vb.mi `elmnts~`), gen~ | **completo** |
| `cex_instr_Strings` | Rings come synth: risonatore con eccitazione interna | vb.mi `rngs~` | **completo** |
| `cex_instr_TideOsc` | Tides come oscillatore; Chord (v2), Phase e LFO (v3); Octave (v4) | vb.mi `tds.osc~` e `cex.tide4~` (nostro, quattro uscite) | **completo** (v4) |
| `cex_instr_Wavetable` | wavetable "easter egg" di Tides; Unison (v2), Path e Snap (v3); Octave (v4) | vb.mi `sheep~` (compilato) | **completo** (v4) |
| `cex_instr_HarmOsc` | Two Bumps (Tides 1 "parasites"): oscillatore ad armoniche, con uscita lo-fi e sub; Width, Unison, Walk, Auto Shuffle (v2); Octave (v3) | vb.mi `twobumps~` (compilato), gen~ | **completo** (v3) |
| `cex_instr_Gendy` | GENDYN di Xenakis (non Mutable Instruments): sintesi stocastica dinamica | gen~ nostro (`gendy.genexpr`) | completo |
| `cex_instr_Additive` | Additivo a 32 armoniche disegnabili, due spettri A/B con Morph (non Mutable Instruments); Octave (v3) | gen~ nostro (`additive.genexpr`) | **completo** (v3) |
| `cex_instr_TableOsc` | Oscillatore a tabella d'onda a banda limitata (mipmap), banchi pronti e WAV dell'utente, Warp e Spectral (v3) (non Mutable Instruments) | gen~ nostro (`tableosc.genexpr`) | **completo** (v3) |
| `cex_instr_Ambient` | nessuno: grani, corde e percussioni euclidee, da un'idea di AMBIENTWS | nostro, **gen~** | completo (v1) |
| `cex_instr_Terrain` | nessuno: wave terrain, idea da Wakefield e Taylor | nostro, **gen~** | completo (v2) |
| `cex_instr_Pulsar` | nessuno: pulsar synthesis, modello di Roads | nostro, **gen~** | completo (v1) |
| `cex_instr_OrbitDrum` | Drum machine circolare: 8 anelli indipendenti, 16 pattern con Fill, campionatore (idea da Patterning 3, codice e grafica nostri) | gen~ nostro (`sequencer.genexpr`, `voice.genexpr`, `fx.genexpr`) | completo (v3) |
| `cex_instr_amenbreak` | Amen break: griglia di 4 battute, Chop, kit selezionabili | gen~ nostro (`sequencer.genexpr`, `voice.genexpr`, `fx.genexpr`) | completo (v1) |

## Effetti (audio effect)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_audio_Granular` | Clouds: granulare, stretch, looping, spettrale | vb.mi `clds~` | **completo** (Live, Launchpad, Roto-Control) |
| `cex_audio_Spectral` | Clouds, phase vocoder, più Scrub | vb.mi `pvoc~` (compilato) + gen~ in `pfft~` | **completo** |
| `cex_audio_Reverb` | riverbero di Clouds; Oliverb di Parasites (v2) | vb.mi `verb~` (compilato), gen~ | **completo** |
| `cex_audio_Resonator` | Rings come effetto; MIDI From (v2), Comb (v3), Material (v4) | `cex.rngs~` (da vb.mi `rngs~`), gen~ | **completo** |
| `cex_audio_ModalFx` | risonatore di Elements; MIDI From (v2), Material, Inharm e Custom (v3) | vb.mi `reson~` (compilato) | **completo** (v3) |
| `cex_audio_CrossMod` | Warps: meta-modulatore e vocoder, con sidechain; Doppler, Cheby, Bits (v2) | vb.mi `wrps~` (compilato), gen~ | completo |
| `cex_audio_Filter` | Ripples: filtro BP2/LP2/LP4, più Moog | vb.mi `rppls~` (compilato, build Windows corretta) + gen~ | **completo** |
| `cex_audio_GrainDelay` | Beads: delay granulare, successore di Clouds | **gen~** | completo (v3) |
| `cex_audio_Dynamics` | Streams: inviluppi, VCA e compressore "dual dynamics gate" | **gen~** | completo (v3) |

## Sequencer e modulatori (MIDI effect / modulator)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_midi_DrumMap` | Grids: sequencer di batteria topografico (codice GPL 3) | vb.mi `grds~` (compilato), Euclid, Sieve e Drift in `dm_engine.js` | completo (v3) |
| `cex_midi_RandomSeq` | Marbles: ritmi (t) e note quantizzate (x) casuali | vb.mi `mrbls~`, sette modelli a pattern in `rq_engine.js` | completo (v3) |
| `cex_midi_Conductor` e `cex_midi_Part` | nessuno: direttore generativo ambient, da un'idea di AMBIENTWS | nostro, `cd_engine.js` (v8) | completo (v1) |
| `cex_midi_Permute` | nessuno: melodie numerate, permutazioni di 8 note | nostro, `pm_engine.js` (v8) | completo (v1) |
| `cex_mod_TideMod` | Tides: LFO, inviluppi, forme d'onda, Quantize in scala (versioni MIDI e Audio) | vb.mi `tds~` (compilato) | completo |
| `cex_mod_RandomMod` | Two Drunks (Tides 1 "parasites"): random walk e clock casuali; v2 con Bernoulli, Urn, Lorenz e Quantize; v3 con Evolve e Breath (versioni MIDI e Audio) | vb.mi `twodrunks~` (compilato) | completo (v3) |
| `cex_mod_Segments` | Stages: generatore di segmenti (rampe, step, hold, loop), versioni MIDI e Audio | **gen~** | completo |
| `cex_mod_Keyframer` | Frames: interpolazione di keyframe su 4 canali, versioni MIDI e Audio | **gen~** | completo (v3) |
| `cex_mod_Euclid` | nessuno: quattro ritmi euclidei, versioni MIDI e Audio | nostro, **gen~** | completo (v1) |

## Sorgenti per i port gen~

I port gen~ partono dal codice originale, che va letto prima di scrivere l'algoritmo:

- Stages: `X:\Strumenti\vb.mi-dev\source\mutableSources32\stages\`, già presente in locale.
- Beads, Frames e Streams: dal repository `pichenettes/eurorack`, clonato in `X:\Strumenti\eurorack` (cartelle `beads/`, `frames/` e `streams/`).

## Idee da riprendere

Tutte le idee e le proposte ancora aperte (device nuovi, aggiunte ai device esistenti, versioni VST3, questioni tecniche) sono in [cex_M4L_IDEE.md](cex_M4L_IDEE.md).

## Note tecniche

- **`phasor~` e transport:** con `@lock 1` e una velocità in Hz `phasor~` resta fermo. Negli LFO con Sync lo script manda `lock 0` prima degli Hz e `lock 1` prima di un valore di nota. Nelle prove controllare sempre che l'LFO si muova in tutti e due i casi.
- **FM nostre (regola per il futuro):** oggi le FM dei device vengono tutte da vb.mi; se un giorno ne scriviamo una in gen~, mettere un passa-alto prima dell'indice di modulazione per non stonare con il feedback (Wakefield e Taylor, cap. 8).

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
| 15/12/2026 | Documentazione riordinata: "Idee da riprendere" contiene solo le cose ancora da fare; tolte le voci fatte (Gendy, Additive, distribuzione, controllo dei `---`, rinomino). |
| 15/12/2026 | LFO a tempo: Sync e Div (1/1 … 1/32, terzine, puntate) negli LFO di `cex_instr_Wavetable`, `cex_instr_HarmOsc`, `cex_instr_Gendy` e `cex_instr_Additive`; nei Ratio di TideMod, RandomMod, Segments, Keyframer, GrainDelay e Dynamics le etichette sono ora valori di nota (stessi valori, set salvati invariati). Provato in Live dall'utente: ok. |
| 14/12/2026 | `cex_instr_Gendy` provato in Live dall'utente: tutto ok. Completo. |
| 15/12/2026 | `cex_instr_Additive` (additivo a 32 armoniche disegnabili, gen~): mockup A/B approvati, v1 costruita con il generatore degli instrument e provata in Max. |
| 15/12/2026 | `cex_audio_GrainDelay` v2: modo Delay (multitap di Beads), Gliss, grani sub-sample, operazioni sul buffer congelato (da Lyon, cap. 7); tolte dalle Idee da riprendere. Provata in Max e in Live dall'utente: ok. Completo. |
| 15/12/2026 | `cex_audio_Dynamics` v2: secondo canale (Single, Linked con le quattro manopole del modo "linked" di Streams, L/R, Series) con due copie del motore gen~, Source Side (sidechain da un'altra traccia con `live.routing`, come CrossMod). Il filtro era già trapezoidale (TPT SVF) dalla v1. Provata in Max e in Live dall'utente: ok. Completo. |
| 17/12/2026 | `cex_audio_Filter` v2: modo Moog (scala a 4 poli in gen~, `other/moog.genexpr`): one-pole trapezoidali di Wakefield e Taylor, retroazione e saturazione del moogvcf di Stilson e Smith (Lyon, cap. 12); tolto dalle Idee da riprendere. Provato in simulazione, in Max e in Live dall'utente: tutto ok. Completo. |
| 18/12/2026 | `cex_audio_Spectral` v2: Scrub (gen~ in `pfft~`, `other/scrub.genexpr`, patch `sp_scrub.maxpat` scritta dal generatore), dallo `scrubber~` di Lyon (cap. 8); `congela_device.js` include anche i file di `pfft~`; tolto dalle Idee da riprendere. Provato in simulazione, in Max e in Live dall'utente: tutto ok. Completo. |
| 18/12/2026 | `cex_mod_Segments` v2: funzioni a segmento singolo di Stages con Length 1 (Decay, Tap LFO, LFO, S&H, Slew, Impulso, Gate casuale, Delay), tasti Free e Source; tolte dalle Idee da riprendere. Provata in simulazione, in Max e in Live dall'utente: tutto ok. Completo. |
| 18/12/2026 | Note tecniche: controllati tutti gli 8 motori gen~ per smoothing dei parametri, DC e feedback (Wakefield e Taylor, cap. 6–7). GrainDelay, Moog, Additive e Gendy erano già a posto; Scrub e Segments non ne hanno bisogno (parametri a fotogrammi o salti voluti). Aggiunto lo smoothing (circa 10 ms) a Dry/Wet, Level e Sense di `cex_audio_Dynamics` e a Frame di `cex_mod_Keyframer`. FM nostre: nessuna (sono tutte di vb.mi), la regola del passa-alto resta per il futuro. External in C: scheletro `cex.bufread~` in `cex_externals/` con l'API dei buffer attuale, compilato e provato in Max (anche dopo un resize del buffer). Dynamics e Keyframer provati in Live dall'utente: ok. Resta da fare la distribuzione su Mac. |
| 18/12/2026 | `cex_instr_TableOsc` (oscillatore a tabella, gen~, dalle idee "Oscillatori a tabella": mipmap di Wakefield e Taylor cap. 9, tabella di riserva e crossfade di Lyon cap. 5; tolta dalle Idee da riprendere): mockup A/B approvati, v1 costruita e provata in Max. Cambiati due punti del piano dopo le misure: niente sinc (con livelli da 2048 campioni la lineare è già a −90 dB di aliasing, la sinc a −75) e crossfade lineare invece che a potenza costante (i due set sono correlati). |
| 18/12/2026 | `cex_instr_TableOsc` provato in Live dall'utente: tutto ok. Completo. |
| 18/12/2026 | `cex_instr_TableOsc`: corretto il drop del WAV in Live (`live.drop` deve essere un parametro di tipo file); stato della lettura nel display. Provato in Live: funziona. |
| 19/12/2026 | `cex_instr_OrbitDrum` (drum machine circolare, gen~): mockup approvati, v1 costruita e provata in Max. Da provare in Live. v2: LFO e random assegnabili, condizioni di trigger, registrazione, traccia effetti, uscite separate, clip MIDI. |
| 19/12/2026 | `cex_instr_OrbitDrum`: alla prima prova in Live era muto (un `live.drop` vuoto manda `none`, preso per un file); corretto. Provato in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `congela_device.js`: le copie congelate hanno il tipo del device (instrument, MIDI, audio); prima erano tutte effetti audio. |
| 19/12/2026 | Mockup delle v2 di nove device approvati: OrbitDrum, DrumMap, RandomSeq, RandomMod, TideMod, Keyframer, Gendy, GrainDelay, Dynamics. `cex_instr_OrbitDrum` v2 costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `cex_midi_DrumMap` v2 (Sieve, Rotate) costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `cex_midi_RandomSeq` v2 (Euclid, Sieve, Necklace, De Bruijn, Partition, Markov) costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `cex_mod_RandomMod` v2 (modelli Bernoulli, Urn, Lorenz; Macro e Complex) e `cex_mod_TideMod` v2; in tutti e due Quantize in scala per ogni uscita. Costruite e provate in Max (MIDI e Audio), poi in Live: funzionano. |
| 19/12/2026 | `cex_mod_Keyframer` v2 (Poly LFO di Frames), provata in Max, poi in Live dall'utente: funziona. Completo. `cex_instr_Gendy`: sul Launchpad la tastiera resta anche nel layout B, gli snapshot si aprono con il tasto scena 6. |
| 19/12/2026 | Launchpad: la stessa regola del Gendy su tutti gli instrument che cambiavano pad con il layout (MacroVoice, ModalVoice, Strings, ShapeOsc, TideOsc, Wavetable, HarmOsc, Additive, TableOsc) e su `cex_audio_Resonator`, che condivide lo script di Strings. Provati in Live dall'utente: ok. |
| 19/12/2026 | `cex_instr_Gendy` v2 (leggi separate per altezze e durate, Poisson, Mirror, Low 3 Hz, Saw con hard sync), provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Versione nel titolo di tutti i 30 device (`versioni.js`, script `cex_version.js`): in Live la barra mostra per esempio `cex_instr_Gendy v2`, senza rinominare i file. Provato in Live dall'utente: ok. |
| 19/12/2026 | `cex_audio_GrainDelay` v3 (T Rnd e Sh Rnd nel modo Delay, nomi delle manopole secondo il modo), provata in Max, poi in Live dall'utente: funziona. Completo. Il synth a wavetable di Beads, previsto nel mockup, è stato costruito e poi tolto su richiesta dell'utente. |
| 19/12/2026 | `cex_audio_Dynamics` v3 (carattere Half-life del Vactrol con Attack e Half, canale 2 nel monitor), provata in Max, poi in Live dall'utente: funziona. Completo. Corretti tre pad del Launchpad (Alt 2 e Function 2) che dalla v2 non facevano nulla. |
| 19/12/2026 | "Idee da riprendere": tolta la sezione "v2 dei device esistenti", perché le v2 di TideMod, RandomMod, DrumMap e RandomSeq sono fatte. Restano fra le idee il modulatore di gate euclideo e le composizioni di Hollos. |
| 19/12/2026 | v2 di `cex_instr_ShapeOsc` e `cex_instr_TideOsc` (Chord: accordi da una nota) e di `cex_instr_Wavetable` e `cex_instr_TableOsc` (Unison), dai pezzi comuni di `cex_M4L_PROPOSTE_V2.md`: mockup approvati, costruite e provate in Max. Allocatore comune `chordalloc.js`. Poi provate in Live dall'utente: funzionano. Completi. |
| 19/12/2026 | v2 di `cex_audio_Resonator` e `cex_audio_ModalFx` (MIDI From: note di un'altra traccia con `live.routing` sulla porta `midi_inputs`, pannello comune `midifrom.js`): mockup approvati, costruite e provate in Max, poi in Live dall'utente: funzionano. Completi. |
| 19/12/2026 | `cex_audio_Granular` v2 (pannello Buffer: Save, Open e drop di un WAV, Peak Freeze, posizione e altezza casuali dei grani): mockup approvati, costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretti i tasti che non rispondevano al clic: ◀ ▶ del layout B (MacroVoice, ShapeOsc, Strings, Resonator, Granular), Trig, Save e Open di Granular, Reset di DrumMap, New di RandomSeq. Un clic su `live.text` in modo pulsante manda un `bang`, non 1. Corretti anche i comandi intercettati da una funzione dello script con lo stesso nome del messaggio: Strum di Resonator, numero di note di Chord in ShapeOsc e TideOsc, New di RandomSeq. Provati in Live dall'utente: ok. |
| 19/12/2026 | Mockup v2 approvati per Strings, Additive, Reverb, CrossMod, ModalVoice e HarmOsc, da costruire in quest'ordine. `cex_instr_Strings` v2 (Pluck, Mallet, Bow, Blow, cassa, Strum) costruita e provata in Max. Da provare in Live. |
| 19/12/2026 | `cex_instr_Strings` v2 pushata (9bf58cf) e congelata. `cex_instr_Additive` v2 (Damp, Width, Drift, spettro da WAV) costruita e provata in Max. Strings e Additive provate in Live dall'utente: funzionano. Complete. |
| 19/12/2026 | `cex_instr_Additive` v2 pushata (f74a5c2) e congelata. `cex_audio_Reverb` v2 (modello Space in gen~ con Size, Pitch, Tone e Mod Amt; pre-delay) costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `cex_audio_Reverb` v2 pushata (1f04ba2) e congelata. `cex_audio_CrossMod` v2 (modi Doppler, Cheby e Bits in gen~, Noise per il vocoder) costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `cex_audio_CrossMod` v2 pushata (5eea9fc) e congelata. `cex_instr_ModalVoice` v2 (WAV come colpo, LFO con Step per sequenze di accordi, nome dell'accordo, Freeze) costruita e provata in Max, poi in Live dall'utente: funziona. Completo. |
| 19/12/2026 | `cex_instr_ModalVoice` v2 pushata (b0b1e71) e congelata. `cex_instr_HarmOsc` v2 (Width, Unison, Walk, Auto Shuffle), ultima delle sei, costruita e provata in Max, poi in Live dall'utente: funziona. Completo. Trovato un difetto: in Max l'LFO con Sync spento (valore in Hz) resta fermo; corretto in HarmOsc, poi (1df0734 pushato) anche in Wavetable, Gendy, Additive, TableOsc, ModalVoice, `cex_audio_Filter` e `cex_audio_ModalFx`: provati in Max, poi in Live dall'utente: funziona. |
| 19/12/2026 | `cex_instr_HarmOsc` v2 pushata (1df0734) e congelata; correzione dell'LFO pushata (cffd100), sette device ricongelati. Le v2 dei 13 device sono finite. Documentazione riletta e allineata: README, catalogo, proposte e schede dei progetti. |
| 20/12/2026 | Idee e proposte ancora aperte raccolte in un documento nuovo, `cex_M4L_IDEE.md`: prima erano divise fra questo catalogo, le schede delle v2 e i documenti dei progetti. |
| 20/12/2026 | `cex_midi_Conductor` e `cex_midi_Part` v1 (direttore generativo a cinque parti e il suo aiutante per le altre tracce): mockup approvati, costruiti e provati in simulazione e in Max. |
| 20/12/2026 | Conductor e Part, aggiunte alla v1: export MIDI per parte anche trascinando le parti su una traccia, 12 melodie, 16 scale con progressioni e tipi d'accordo, nel Part tre modulatori e 8 mapping. Ok in Live: completi |
| 20/12/2026 | `cex_instr_Ambient` v1 (tre motori gen~ e delay incrociato, suona le parti del Conductor): mockup approvato, costruito e provato in simulazione, in Max e in Live. Ok in Live: completo |
| 20/12/2026 | `cex_instr_Terrain` v1 (wave terrain con orbite poligonali, mappa da WAV): mockup approvato, costruito e provato in simulazione, in Max e in Live. Ok in Live: completo |
| 20/12/2026 | `cex_instr_Pulsar` v1 (pulsar synthesis: tre formanti, modi Tone e Rhythm, maschere): mockup approvato, costruito e provato in simulazione, in Max e in Live. Ok in Live: completo |
| 20/12/2026 | `cex_mod_Euclid` v1 (modulatore, quattro ritmi euclidei, versioni MIDI e Audio): mockup approvato, costruito e provato in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 21/12/2026 | `cex_instr_TableOsc` v3 (Warp: Off, FM, PW, Sync, Fold; Spectral: Stretch e Smear sul banco): mockup approvato, costruita e provata in simulazione e in Max. Trovata la causa dell'errore `iffalse_32` (gli operatori `? :` nel gen~), corretta. Poi provata in Live dall'utente: funziona. Completo. |
| 21/12/2026 | `cex_instr_ShapeOsc` v3 (LFO con Sync e Div su Timbre, Color e altezza; Pitch Env per nota): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 21/12/2026 | `cex_instr_TideOsc` v3 (Output Off/Chord/Phase con il nuovo external `cex.tide4~`, LFO con Sync e Div su Shape, Slope, Smooth e Shift): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. Corretto anche il testo dei dial spenti (grigio anche da accesi) in TableOsc e ShapeOsc. |
| 21/12/2026 | `cex_instr_Wavetable` v3 (Path: Circle, Line, Square, Eight, Walk; Snap): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 21/12/2026 | `cex_audio_ModalFx` v3 (Material: Bar, Plate, Membrane, Bell, Tube, Custom da WAV; Inharm): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 21/12/2026 | `cex_audio_Resonator` v3 (modello Comb, port del Resonestor di Parasites in gen~: 2 voci di 4 corde a pettine su 17 accordi; Scatter, Harm, Drive, Stereo, Freeze): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 21/12/2026 | `cex_audio_Granular` v3 (pannello Grain: Window Clouds/Ramps con le finestre di Parasites, Reverse 0–100 %; nuovo external `cex.clds~` in `cex_externals`): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 22/12/2026 | `cex_midi_DrumMap` v3 (Drift: Drop, Ghost, Late, Roll per parte, Repeat, New): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Corretti due difetti del modo Map: Chaos a 0 lasciava la casualità al 50 % e gli accenti a volte erano letti sbagliati. Completo. |
| 22/12/2026 | `cex_midi_RandomSeq` v3 (modello Composition: somme ordinate di durate permesse, Hits Fill/Free, Walk Hold/Next/Rnd): mockup approvato, costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 22/12/2026 | `cex_mod_RandomMod` v3 (pannello Flow: Evolve muove piano i comandi, Breath mette silenzi periodici con Zero o Hold): mockup approvato, costruita e provata in simulazione e in Max (MIDI e Audio), poi in Live dall'utente: funziona. Completo. |
| 22/12/2026 | `cex_midi_Permute` v1 (melodie numerate: tutti gli ordini di 8 note, Walk Hold/Next/Swap/Rnd, note della scala o della tastiera, trascinamento di clip MIDI), dall'idea delle permutazioni di Mersenne: mockup approvato, costruito e provato in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 22/12/2026 | Octave (stretch dell'ottava, da −20 a +20 cent) in `cex_instr_TideOsc`, `cex_instr_ShapeOsc` e `cex_instr_Wavetable` (v4), `cex_instr_HarmOsc` e `cex_instr_Additive` (v3), dall'esperimento delle corde di Mersenne: mockup approvato, costruito e provato in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 22/12/2026 | Material in `cex_instr_ModalVoice` v3 e `cex_audio_Resonator` v4 (otto materiali, Inharm, Buzz; nuovi external `cex.elmnts~` e `cex.rngs~`), dai materiali storici di Mersenne: mockup approvato, costruito e provato in simulazione e in Max, poi in Live dall'utente: funziona. Completi. |
| 22/12/2026 | `cex_instr_amenbreak` v1 (amen break: 4 battute, 8 pattern, Chop, quattro banchi di suoni più User, clip MIDI), da uno screenshot dell'utente: mockup approvato, 15 campioni Splice scaricati (fuori da git), costruito e provato in simulazione e in Max, poi in Live dall'utente: funziona. Completo. |
| 23/12/2026 | Il device dell'amen break, nato come `cex_amen_break`, si chiama ora `cex_instr_amenbreak`, come gli altri instrument. Il funzionamento non cambia. |
| 23/12/2026 | `cex_instr_OrbitDrum` v3 (parametri per traccia, Tune senza aliasing, primo passo in anticipo): costruita e provata in simulazione e in Max, poi in Live dall'utente: funziona. Completo. `cex_midi_DrumMap`: lo swing funziona con ogni clock, corretta la documentazione. |
| 23/12/2026 | `cex_mod_Keyframer` v3 (Response lin/exp per canale, Trigger con slot T e nota MIDI): mockup approvato, costruita e provata in simulazione e in Max (MIDI e Audio), poi in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono, in `cex_mod_Keyframer`, `cex_mod_Segments`, `cex_audio_GrainDelay` e `cex_audio_Dynamics` (gruppo 1 della code review): uscita identica in C++ e in Max. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU, stesso suono, in `cex_instr_Additive` e `cex_instr_TableOsc` (gruppo 2 della code review): le voci senza nota riposano. Confronto in C++ e in Max. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU, stesso suono, anche in `cex_instr_MacroVoice`, `ShapeOsc`, `TideOsc`, `Wavetable`, `HarmOsc` e `ModalVoice` (fine del gruppo 2): le voci mute spengono il motore (`riposo.js`). Provato in Max e poi in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU, stesso suono, in `cex_audio_Filter` e `cex_audio_CrossMod` (gruppo 3): i motori non selezionati si spengono. `cex_audio_Spectral` resta com'è (da spento lo Scrub registra gli ultimi 4,3 s) e anche `cex_mod_RandomMod` (Two Drunks costa meno dello 0,1% di un core). Provato in Max e poi in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU per la grafica (gruppo 4) in `TideMod`, `RandomMod`, `Euclid`, `Keyframer`, `Segments`, `Dynamics` e `RandomSeq`: i display fermi non si ridisegnano più. In Max, 30 display fermi: processo da 61% a 12% di un core; in movimento quasi uguale. La lettura del trasporto (Euclid e altri) resta com'è, per la sincronia. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | External più leggeri, stesso suono: `cex.rppls~` (nuovo, in `cex_audio_Filter`) e `cex.elmnts~` (in `cex_instr_ModalVoice`). Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU, stesso suono, dopo la misura di tutti i device: `cex_audio_Resonator` (Rings e Comb accesi senza motivo), `cex_instr_OrbitDrum` (voci ed effetti fermi nel silenzio), `cex_instr_Gendy` (voci mute a riposo), `cex_instr_Additive` (seni come polinomi). Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | `cex_instr_Terrain` v2: tasto Eco (niente sovracampionamento, circa −40% di CPU con 8 note, suono un po' più scuro). Provato in Live dall'utente: tutto ok. |
