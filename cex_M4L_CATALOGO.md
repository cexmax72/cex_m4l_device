# cex_M4L — catalogo dei device Max for Live

Device Max for Live per Ableton Live 12 Suite (Max 9), ispirati ai moduli Eurorack open source di Émilie Gillet (codice: https://github.com/pichenettes/eurorack).

> Questo non è un prodotto Mutable Instruments. "Mutable Instruments" è un marchio registrato: i device hanno nomi propri e non riusano i nomi dei moduli originali, che compaiono qui solo come riferimento.

## Convenzioni

- Nome del device: prefisso `cex_` (es. `cex_MacroVoice.amxd`).
- Repository: https://github.com/cexmax72/cex_m4l_device, clonato in `X:\Progetti\M4L\cex_m4l_device\`.
- Ogni device ha la sua cartella `cex_<Nome>\` dentro il repository, che contiene sorgenti, documentazione e mockup.
- Interfaccia in inglese, documentazione in italiano. Stile grafico: quello nativo di Live usato in Cex_GenPerf_001 (pannelli scuri, live.dial ad arco, tab selezionate in ambra).
- Parametri e interfaccia pensati per **Launchpad Mini MK3** e **Roto-Control**. I mockup si approvano prima di costruire l'interfaccia.
- Motore DSP:
  - **vb.mi**: oggetti Max di Volker Böhm (`X:\Strumenti\vb.mi-dev`). Funzionano solo su Windows, finché non si usa anche la build per Mac.
  - **gen~**: port fatti da noi, per i moduli che vb.mi non copre. Funzionano anche su Mac.

## Synth (instrument)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_MacroVoice` | Plaits: macro-oscillatore a 24 motori | vb.mi `plts~` | **completo** (Live, Launchpad, Roto-Control) |
| `cex_ShapeOsc` | Braids: macro-oscillatore, oltre 40 modelli | vb.mi `brds~` (compilato) | **completo** |
| `cex_ModalVoice` | Elements: voce modale con exciter (arco, soffio, colpo) | vb.mi `elmnts~` (compilato) | **completo** |
| `cex_Strings` | Rings come synth: risonatore con eccitazione interna | vb.mi `rngs~` | **completo** |
| `cex_TideOsc` | Tides come oscillatore | vb.mi `tds.osc~` (compilato) | **completo** |
| `cex_Wavetable` | wavetable "easter egg" di Tides | vb.mi `sheep~` (compilato) | **completo** |
| `cex_HarmOsc` | Two Bumps (Tides 1 "parasites"): oscillatore ad armoniche, con uscita lo-fi e sub | vb.mi `twobumps~` (compilato) | completo |

## Effetti (audio effect)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_Granular` | Clouds: granulare, stretch, looping, spettrale | vb.mi `clds~` | **completo** (Live, Launchpad, Roto-Control) |
| `cex_Spectral` | Clouds, phase vocoder | vb.mi `pvoc~` (compilato) | **completo** |
| `cex_Reverb` | riverbero di Clouds | vb.mi `verb~` (compilato) | **completo** |
| `cex_Resonator` | Rings come effetto | vb.mi `rngs~` | **completo** |
| `cex_ModalFx` | risonatore di Elements | vb.mi `reson~` (compilato) | **completo** |
| `cex_CrossMod` | Warps: meta-modulatore e vocoder, con sidechain | vb.mi `wrps~` (compilato) | completo |
| `cex_Filter` | Ripples: filtro BP2/LP2/LP4 | vb.mi `rppls~` (compilato, build Windows corretta) | **completo** |
| `cex_GrainDelay` | Beads: delay granulare, successore di Clouds | **gen~** | completo |
| `cex_Dynamics` | Streams: inviluppi, VCA e compressore "dual dynamics gate" | **gen~** | completo |

## Sequencer e modulatori (MIDI effect / modulator)

| Device | Modulo di riferimento | Motore | Stato oggetto |
|---|---|---|---|
| `cex_DrumMap` | Grids: sequencer di batteria topografico (codice GPL 3) | vb.mi `grds~` (compilato) | **completo** |
| `cex_RandomSeq` | Marbles: ritmi (t) e note quantizzate (x) casuali | vb.mi `mrbls~` | **completo** |
| `cex_TideMod` | Tides: LFO, inviluppi, forme d'onda (versioni MIDI e Audio) | vb.mi `tds~` (compilato) | completo |
| `cex_RandomMod` | Two Drunks (Tides 1 "parasites"): random walk e clock casuali (versioni MIDI e Audio) | vb.mi `twodrunks~` (compilato) | completo |
| `cex_Segments` | Stages: generatore di segmenti (rampe, step, hold, loop), versioni MIDI e Audio | **gen~** | completo |
| `cex_Keyframer` | Frames: interpolazione di keyframe su 4 canali, versioni MIDI e Audio | **gen~** | completo |

## Sorgenti per i port gen~

I port gen~ partono dal codice originale, che va letto prima di scrivere l'algoritmo:

- Stages: `X:\Strumenti\vb.mi-dev\source\mutableSources32\stages\`, già presente in locale.
- Beads, Frames e Streams: dal repository `pichenettes/eurorack`, clonato in `X:\Strumenti\eurorack` (cartelle `beads/`, `frames/` e `streams/`).

## Da fare alla fine del progetto

- **Rinominare cartelle e device con il tipo dopo `cex_`:** `cex_instr_…`, `cex_audio_…`, `cex_midi_…` (es. `cex_instr_MacroVoice`, `cex_audio_Filter`, `cex_midi_RandomSeq`).
  - I modulatori a due versioni diventano `cex_midi_TideMod` / `cex_audio_TideMod` (e così `cex_RandomMod`), senza più il suffisso _MIDI/_Audio. Da decidere il nome delle loro cartelle.
  - Il rinomino si fa nei generatori (poi si rigenera), con `git mv`. Vanno aggiornati anche README, catalogo, `_PROGETTO.md`, screenshot e la tabella di `vb.mi-win64`.
  - Prima di consegnare, verificare cosa succede ai set di Live già salvati con i vecchi nomi. Probabilmente i device vanno ricaricati.
  - Stima: circa 1–1,5 ore, più una prova in Live di tutti i device.

## Stato

| Data | Evento |
|---|---|
| 10/12/2026 | Catalogo e convenzioni definiti. Nessun device ancora costruito. |
| 10/12/2026 | `cex_MacroVoice`: mockup v2 scelti (A e B con selettore); prima versione generata e provata in Max. Da provare in Live (vedi `cex_MacroVoice\cex_MacroVoice_PROGETTO.md`). |
| 10/12/2026 | `cex_MacroVoice` completo: provato in Live, Launchpad via Live API, motori 6-op corretti, Roto-Control con Learn. |
| 11/12/2026 | `cex_Granular`: mockup A/B approvati; prima versione generata e provata in Max e in Live: funziona. |
| 11/12/2026 | `cex_Granular` provato in Live: ok. |
| 11/12/2026 | `cex_Granular` completo: Launchpad e Roto-Control provati. |
| 11/12/2026 | `cex_Strings` e `cex_Resonator` (Rings): studio di `vb.mi.rngs~` e mockup v1. |
| 11/12/2026 | `cex_Strings` e `cex_Resonator` v1 costruiti con un generatore condiviso e provati in Max. |
| 11/12/2026 | `cex_Strings` e `cex_Resonator` provati in Live: funzionano. |
| 11/12/2026 | `cex_RandomSeq` (Marbles): studio di `vb.mi.mrbls~` e mockup v1 (MIDI effect). |
| 11/12/2026 | `cex_RandomSeq` v1 costruito (MIDI effect) e provato in Max e in Live: funziona. |
| 11/12/2026 | `cex_RandomSeq` provato in Live: funziona (Launchpad compreso). |
| 11/12/2026 | `cex_DrumMap` v1 costruito (MIDI effect, `vb.mi.grds~` compilato e corretto per Windows), provato in Max e in Live: funziona. |
| 12/12/2026 | `cex_ShapeOsc`: compilato `vb.mi.brds~`, studio del motore e mockup A/B. |
| 12/12/2026 | `cex_ShapeOsc` v1 costruito (instrument polifonico, inviluppo e VCA aggiunti nel device) e provato in Max e in Live: funziona. |
| 12/12/2026 | `cex_ModalVoice`: compilato `vb.mi.elmnts~`, mockup A/B approvati, v1 costruita (fino a 4 voci con `poly~`) e provata in Max e in Live: funziona. |
| 12/12/2026 | `cex_TideOsc` e `cex_Wavetable` (Tides): compilati `vb.mi.tds.osc~` e `vb.mi.sheep~`, mockup A/B approvati, v1 costruite con un generatore condiviso e provate in Max. |
| 12/12/2026 | `cex_TideOsc` e `cex_Wavetable` provati in Live: funzionano. |
| 12/12/2026 | Tutti i device realizzati finora (10) segnati come completi. |
| 12/12/2026 | `cex_Filter` e `cex_Reverb`: compilati `vb.mi.rppls~` (riattivato su Windows) e `vb.mi.verb~`, mockup A/B approvati, v1 costruite con un generatore condiviso per gli audio effect e provate in Max. |
| 12/12/2026 | `cex_Filter` e `cex_Reverb` provati in Live: funzionano. |
| 12/12/2026 | `cex_ModalFx` (Elements) e `cex_CrossMod` (Warps): compilati `vb.mi.reson~` e `vb.mi.wrps~`, mockup A/B approvati, v1 costruite col generatore degli audio effect e provate in Max (CrossMod: sidechain con `live.routing`, vocoder sbloccato con `pre_gain`). |
| 12/12/2026 | Provati in Live: `cex_ModalFx` funziona; in `cex_CrossMod` il vocoder non funziona bene, da sistemare. |
| 12/12/2026 | `cex_CrossMod` v1.1: il vocoder dipendeva dalla curva di drive dei livelli di Warps (muto o distorto); Carrier e Modulator ora sono guadagni in dB. |
| 13/12/2026 | `cex_Spectral` (Clouds, phase vocoder): compilato `vb.mi.pvoc~`, mockup A/B approvati, v1 costruita con il generatore degli audio effect e provata in Max. |
| 13/12/2026 | `cex_Spectral` provato in Live (Launchpad e Roto-Control compresi): funziona. |
| 13/12/2026 | `cex_TideMod` (Tides 2 come modulatore): compilato `vb.mi.tds~`, mockup A/B approvati, due versioni (MIDI effect e audio effect) costruite con il generatore degli effect e provate in Max. |
| 13/12/2026 | `cex_TideMod` provato in Live (MIDI e Audio): completo. |
| 13/12/2026 | `cex_RandomMod`: compilati `vb.mi.twodrunks~` e `vb.mi.twobumps~`. Two Bumps è un oscillatore, spostato nel nuovo instrument `cex_HarmOsc`. Mockup A/B approvati; v1 (MIDI e Audio) costruita con il generatore di `cex_TideMod` e provata in Max. |
| 13/12/2026 | `cex_RandomMod` provato in Live (MIDI e Audio): completo. |
| 13/12/2026 | `cex_HarmOsc` (Two Bumps): mockup A/B approvati; v1 (instrument fino a 4 voci) costruita con il generatore di cex_TideOsc e cex_Wavetable e provata in Max. |
| 13/12/2026 | `cex_HarmOsc` provato in Live: Shuffle si sentiva poco, ora il mix parte con Main 0 e Perm 1 e Shape a −0,6. Completo. |
| 13/12/2026 | `cex_GrainDelay` (Beads, primo device gen~): mockup A/B approvati, v1 solo granulare costruita con il generatore degli effect, provata in Max e in Live (tutto ok): completo. |
| 13/12/2026 | `cex_Dynamics` (Streams, gen~): mockup A/B approvati, v1 a un canale stereo (6 funzioni, senza sidechain) costruita con il generatore degli effect, provata in Max e in Live (tutto ok): completo. |
| 13/12/2026 | `cex_Segments` (Stages) e `cex_Keyframer` (Frames), gen~: mockup A/B approvati, v1 (modulatori MIDI e Audio) costruite con il generatore degli effect e provate in Max. Da provare in Live. |
| 13/12/2026 | `cex_Segments` e `cex_Keyframer` provati in Live (MIDI e Audio, sequencer, salvataggio dei fotogrammi, Map, Launchpad, Roto-Control): completi. Tutti i device del catalogo sono costruiti. |
| 13/12/2026 | `cex_CrossMod` segnato completo. |
