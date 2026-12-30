# cex_audio_Dynamics v3 — progetto

Audio effect Max for Live con Streams, il "dual dynamics gate" di Mutable Instruments: un VCA seguito da un filtro passa-basso, comandati insieme da una di sei funzioni (inviluppo, vactrol, envelope follower, compressore, controllo del filtro, attrattore di Lorenz). Il motore è in **gen~**, scritto da noi partendo dal codice di Streams; non usa gli oggetti vb.mi.

**Stato (19/12/2026): completo (v3: carattere Half-life, canale 2 nel monitor), provato in Max e in Live.** La v2 (15/12/2026: secondo canale e sidechain) è completa, provata in Max e in Live. In Live funzionano tutte e sei le funzioni con il loro Alt, le tre Source (Input con Sense, Trig, Sync con Ratio), il monitor, Launchpad e Roto-Control. In Max, con rumore e impulsi in ingresso: Env e Vactrol aprono e chiudono a ogni impulso, Follow segue il volume, Comp riduce un rumore a 0,8 di picco a circa 0,31 (soglia −15 dB, rapporto 25:1), Lorenz modula da solo.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_GrainDelay](../cex_audio_GrainDelay/cex_audio_GrainDelay_PROGETTO.md) e gli altri effect. Il generatore è in `cex_audio_Filter/other/`.

## Motore: gen~ (port di Streams)

Il codice è in [`other/dynamics.genexpr`](other/dynamics.genexpr): il generatore lo legge e lo mette in un codebox dentro il `gen~` del device. Parte da `streams/` del repository `pichenettes/eurorack` (licenza MIT, © Emilie Gillet), clonato in `D:\Musica Elettronica\Strumenti\eurorack`.

- Ingressi: L, R e un `phasor~ 4n @lock 1` (il battito di Live, per Sync). Uscite: L e R già mixate, poi gain del VCA, frequenza del filtro (0…1) e riduzione del compressore in dB, per il monitor.
- I parametri arrivano come messaggi `<nome> <valore>` all'ingresso sinistro del gen~: `func alt shape modp sense source trig ratioi drywet level`, dalla v2 anche `role mode sh2 md2`, dalla v3 `vchar hatt hhalf`.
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
- **Due canali (v2):** il device usa due copie del motore (`role 0` = canale 1, `role 1` = canale 2, che fa anche l'instradamento finale, Dry/Wet e Level). Mode: Single (solo canale 1, come la v1), Linked, L/R, Series. In Linked il canale 1 riceve Shape 2 e Mod 2 come i "globals" del modulo (`Configure(..., globals)` di envelope.h, vactrol.h, follower.h e compressor.h): Env, Vactrol e Follow prendono l'attacco da Shape e il decadimento da Shape 2; Comp prende attacco da Shape, soglia da Mod, rilascio da Shape 2 e quantità da Mod 2. Filter e Lorenz non cambiano.
- **Sidechain (v2):** Source Side prende il comando dagli ingressi 3–4 (`plugin~ 1 2 3 4`), scelti con `live.routing` sulla porta `audio_inputs 1` come in `cex_audio_CrossMod`. Env, Vactrol, Filter e Lorenz ricevono il suo inviluppo, Follow lo analizza, Comp lo usa come rivelatore (l'EXCITE del modulo è proprio il sidechain del compressore).
- **Filtro:** già trapezoidale (TPT SVF, Q 0,75) dalla v1, stabile anche con modulazioni veloci.
- Al cambio di funzione il processore riparte da zero, come in `Processor::set_function`.

## Carattere Half-life (v3)

Un secondo Vactrol per il canale 1, scritto da noi sull'idea dei decadimenti a *half-life* di Wakefield e Taylor (*Generating Sound & Organizing Time*, cap. 6). Serve a confrontarlo con il vactrol di Streams.

- **Livello:** un solo valore da 0 a 1 che insegue il comando (1 = il gate "da 5 V" del modulo). Salita a un polo, 90 % in **Attack**; discesa a un polo, metà del livello ogni **Half**.
- **VCA e filtro** usano lo stesso livello: il gain è lineare, la frequenza è `1 + log2(livello)/10` sulle 10 ottave del filtro. Quindi ogni Half vale −6 dB e −1 ottava. Mod fa da quantità e offset come nelle altre funzioni (`ComputeAmountOffset`).
- **Alt (plucked):** a ogni trigger sale fino a 1 in Attack, poi scende anche con il gate aperto.
- **Input e Side:** un peak follower suo, che scende almeno due volte più in fretta di Half, così il decadimento che si sente è quello della manopola.
- Vale anche in Linked (al posto di Shape e Shape 2). Il canale 2 resta sul Vactrol di Streams.
- **Pannello:** con Vactrol e Half-life, Shape lascia il posto ad Attack e Half, e Mod scende accanto a Trig (`modeFrom` e `FACES` nel generatore).
- **Monitor:** canale 1 in ambra, canale 2 in verde (solo in L/R e Series).

## Controlli

| Sezione | Controlli |
|---|---|
| Function · Streams | Env, Vactrol, Follow, Comp, Filter, Lorenz; Alt; Streams / Half-life (carattere del Vactrol); Source (Input, Trig, Sync) |
| Function · Streams | Source anche Side, con i menu della traccia e del punto (Pre FX, Post FX, Post Mixer) |
| Dynamics · Ch 1 | Shape, Mod (con Half-life: Attack 0,5–500 ms, Half 5 ms–5 s, Mod), Sense (−24…+24 dB); Trig; Ratio (1/4…16 per battito, con Sync) |
| Channel 2 | Mode (Single, Linked, L/R, Series); Function 2; Shape 2, Mod 2; Alt 2; una riga dice cosa fa il modo |
| Monitor | cosa fanno Shape, Mod e Alt con la funzione scelta; Gain, Freq e Reduction negli ultimi 4 secondi |
| Output | Dry/Wet, Level (−24…+6 dB) |

Layout B (Performance): pad XY Shape × Mod, fader Shape, Mod, Sense e Mix, Trig, Alt, le 6 funzioni e 8 snapshot sullo schermo.

## Launchpad

- Riga 1: Env, Vactrol, Follow, Comp, Filter, Lorenz, Alt e Trig (tenuto).
- Righe 2–3: Shape in 16 passi.
- Riga 4: Single, Linked, L/R, Series, Alt 2, Side, Function 2 su Env e su Comp.
- Righe 5–8: pad XY Shape × Mod (layout A) o 32 snapshot (layout B). Gli snapshot non salvano i controlli del canale 2.
- Colonna destra, tasto 2: Streams / Half-life. Con Vactrol e Half-life le righe 2–3 sono Half e il pad XY Attack × Half.

## Roto-Control

- Pagina *Dynamics*: Shape, Mod, Function, Alt, Sense, Source, Dry/Wet, Level.
- Pagina *Trig · Half-life*: Trig, Ratio, Source, Sense, Character, Attack, Half, Mod.
- Pagina *Channel 2*: Mode, Function 2, Alt 2, Shape 2, Mod 2, Source, Sense, Level.

## File

| File | Cosa contiene |
|---|---|
| `cex_audio_Dynamics.amxd` | il device (generato) |
| `dy_layout.js`, `dy_xy.js`, `dy_mix.js`, `dy_xy2.js`, `dy_mix2.js` (pad e fader di Half-life), `dy_snaps.js`, `dy_launchpad.js` | layout A/B, pad XY, fader, snapshot, Launchpad |
| `dy_dynmon.js` | il monitor (modello `cex_audio_Filter/other/templates/dynmon.js`) |
| `other/dynamics.genexpr` | il motore gen~ |
| `_debug_cex_audio_Dynamics.maxpat` | copia in chiaro per il debug (non va nel repository) |

Si rigenera con `node genera_device.js dynamics` in `cex_audio_Filter/other/`.

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Mockup A/B approvati (v1 a un canale stereo, senza sidechain). Motore gen~ scritto dal codice di Streams; v1 provata in Max. |
| 13/12/2026 | Provata in Live: tutto ok. Completo. |
| 15/12/2026 | v2: mockup approvati; secondo canale con due copie del motore (Single, Linked, L/R, Series), Source Side con `live.routing`. Simulazione in JavaScript in tutti i modi (nessun NaN; in Linked Shape 2 allunga il decadimento, Mod 2 alza il makeup). In Max compila e suona; layout B con più spazio per gli snapshot; screenshot rifatti. Da provare in Live. |
| 15/12/2026 | v2 provata in Live dall'utente (Mode, Side, snapshot vecchi, Launchpad, Roto-Control): tutto ok. Completo. |
| 18/12/2026 | Controllo dei motori gen~: Dry/Wet, Level e Sense ora hanno uno smoothing di circa 10 ms (prima saltavano a gradini e potevano fare zipper noise). Con i parametri fermi l'uscita è identica a prima (simulazione); in Max compila e suona; provato in Live dall'utente: ok. |
| 19/12/2026 | v3 (mockup approvato): carattere Half-life, canale 2 nel monitor, Mod tenuto accanto a Trig, pad e fader di Half-life nel layout B. Con il carattere Streams il motore dà campioni identici alla v2 (simulazione, 48 casi); Half misurato: −6,02 dB e −1 ottava per ogni Half. Corretti i pad 5, 7 e 8 della riga 4 del Launchpad: mandavano un nome con lo spazio. Provata in Max: nessun errore, CPU 8–15 %. |
| 19/12/2026 | v3 provata in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il canale 2 dorme in Single e Linked, dove non si sente, e riparte da fermo in L/R e Series. Confronto in C++ con le 6 funzioni nei 4 modi: uscita del device identica a prima; il canale che dorme costa circa 0,12% di un core invece di 0,4-1,3% secondo la funzione. In Max il motore compila e dà la stessa uscita di quello vecchio, fianco a fianco con i valori di partenza. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU per la grafica: il monitor si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
