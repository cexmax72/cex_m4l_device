# cex_audio_Dynamics — progetto

Audio effect Max for Live con Streams, il "dual dynamics gate" di Mutable Instruments: un VCA seguito da un filtro passa-basso, comandati insieme da una di sei funzioni (inviluppo, vactrol, envelope follower, compressore, controllo del filtro, attrattore di Lorenz). Il motore è in **gen~**, scritto da noi partendo dal codice di Streams; non usa gli oggetti vb.mi.

**Stato (13/12/2026): completo (v1, un canale stereo), provato in Max e in Live.** In Live funzionano tutte e sei le funzioni con il loro Alt, le tre Source (Input con Sense, Trig, Sync con Ratio), il monitor, Launchpad e Roto-Control. In Max, con rumore e impulsi in ingresso: Env e Vactrol aprono e chiudono a ogni impulso, Follow segue il volume, Comp riduce un rumore a 0,8 di picco a circa 0,31 (soglia −15 dB, rapporto 25:1), Lorenz modula da solo. Possibile v2: il secondo canale e il sidechain da un'altra traccia.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_GrainDelay](../cex_audio_GrainDelay/cex_audio_GrainDelay_PROGETTO.md) e gli altri effect. Il generatore è in `cex_audio_Filter/other/`.

## Motore: gen~ (port di Streams)

Il codice è in [`other/dynamics.genexpr`](other/dynamics.genexpr): il generatore lo legge e lo mette in un codebox dentro il `gen~` del device. Parte da `streams/` del repository `pichenettes/eurorack` (licenza MIT, © Emilie Gillet), clonato in `X:\Strumenti\eurorack`.

- Ingressi: L, R e un `phasor~ 4n @lock 1` (il battito di Live, per Sync). Uscite: L e R già mixate, poi gain del VCA, frequenza del filtro (0…1) e riduzione del compressore in dB, per il monitor.
- I parametri arrivano come messaggi `<nome> <valore>` all'ingresso sinistro del gen~: `func alt shape modp sense source trig ratioi drywet level`.
- I valori restano nelle scale intere del modulo (audio ±32767, gain e frequenza 0…65535), così le formule sono quasi quelle originali. Le tabelle (`lut_env_increments`, `lut_lp_coefficients`, `wav_gompertz`, `lut_lorenz_rate`…) sono calcolate al volo con le formule di `resources/lookup_tables.py`.
- Il modulo lavora a 31089 Hz: le costanti per campione sono convertite alla frequenza di Live.
- In gen~ le funzioni (`lpc`, `adapt`, `segtime`, `gomp`) vanno scritte **prima** di Param e History, altrimenti il codice non compila ("function definitions must precede all statements").

Le sei funzioni (Shape e Mod sono le due manopole del canale):

| Funzione | Shape | Mod | Alt |
|---|---|---|---|
| Env (`Envelope`) | attacco / decadimento (`ComputeAttackDecay`) | quanto il filtro segue l'inviluppo | AR: resta aperto finché il gate è tenuto |
| Vactrol (`Vactrol`) | tempi di risposta | quanto il filtro segue | plucked: un colpo breve a ogni trigger |
| Follow (`Follower`) | velocità | quanto il filtro segue la brillantezza (centroide su 3 bande) | solo filtro, segue la brillantezza |
| Comp (`Compressor`) | soglia (−30…0 dB) | rapporto (a sinistra, fino a 25:1) o makeup (a destra, fino al limiter) | knee morbido, attacco 2 ms e rilascio 70 ms |
| Filter (`FilterController`) | frequenza del filtro | quanto e in che verso il comando muove il filtro | nessun effetto |
| Lorenz (`LorenzGenerator`) | velocità | dal filtro al VCA | nessun effetto |

Il comando (l'ingresso EXCITE del modulo) dipende da **Source**:
- **Input:** l'audio stesso, regolato da **Sense** (±24 dB). Follow analizza l'audio così com'è; Env, Vactrol, Filter e Lorenz ricevono il suo inviluppo (rilascio di circa 30 ms), così i transienti fanno da trigger; Comp misura il proprio ingresso.
- **Trig:** solo il tasto Trig.
- **Sync:** un gate a tempo di Live (metà periodo acceso), **Ratio** da 1/4 a 16 per battito; a trasporto fermo non parte.
- Il tasto **Trig** funziona con ogni Source: finché è acceso manda un gate "da 5 V".

Cosa è approssimato o cambiato:
- **Parte analogica:** VCA lineare (gain 32767 = unità) e passa-basso a 12 dB (SVF, Q 0,75), con la frequenza da 20 Hz a 20 kHz in scala esponenziale. Il compressore lavora in dB, quindi il suo gain è esponenziale come nel codice originale (256 passi = 1,55 dB).
- **Filter:** il modulo scrive gain 0 in questa funzione; qui il VCA resta all'unità, così si sente il filtro.
- **Un solo canale**, applicato in stereo: niente secondo canale, niente modo "linked", niente sidechain da un'altra traccia.
- Al cambio di funzione il processore riparte da zero, come in `Processor::set_function`.

## Controlli

| Sezione | Controlli |
|---|---|
| Function · Streams | Env, Vactrol, Follow, Comp, Filter, Lorenz; Alt; Source (Input, Trig, Sync) |
| Dynamics | Shape, Mod, Sense (−24…+24 dB); Trig; Ratio (1/4…16 per battito, con Sync) |
| Monitor | cosa fanno Shape, Mod e Alt con la funzione scelta; Gain, Freq e Reduction negli ultimi 4 secondi |
| Output | Dry/Wet, Level (−24…+6 dB) |

Layout B (Performance): pad XY Shape × Mod, fader Shape, Mod, Sense e Mix, Trig, Alt, le 6 funzioni e 8 snapshot sullo schermo.

## Launchpad

- Riga 1: Env, Vactrol, Follow, Comp, Filter, Lorenz, Alt e Trig (tenuto).
- Righe 2–3: Shape in 16 passi.
- Righe 4–8: pad XY Shape × Mod (layout A) o 40 snapshot (layout B).

## Roto-Control

- Pagina *Dynamics*: Shape, Mod, Function, Alt, Sense, Source, Dry/Wet, Level.
- Pagina *Trig*: Trig, Ratio, Source, Sense.

## File

| File | Cosa contiene |
|---|---|
| `cex_audio_Dynamics.amxd` | il device (generato) |
| `dy_layout.js`, `dy_xy.js`, `dy_mix.js`, `dy_snaps.js`, `dy_launchpad.js` | layout A/B, pad XY, fader, snapshot, Launchpad |
| `dy_dynmon.js` | il monitor (modello `cex_audio_Filter/other/templates/dynmon.js`) |
| `other/dynamics.genexpr` | il motore gen~ |
| `_debug_cex_audio_Dynamics.maxpat` | copia in chiaro per il debug (non va nel repository) |

Si rigenera con `node genera_device.js dynamics` in `cex_audio_Filter/other/`.

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Mockup A/B approvati (v1 a un canale stereo, senza sidechain). Motore gen~ scritto dal codice di Streams; v1 provata in Max. |
| 13/12/2026 | Provata in Live: tutto ok. Completo. |
