# cex_audio_Filter — progetto

Audio effect Max for Live basato su Ripples: filtro stereo con il modello analogico del modulo (passa-banda a 2 poli, passa-basso a 2 e 4 poli), un LFO e un inseguitore d'inviluppo che muovono il cutoff.

**Stato (12/12/2026): v1 completa, provata in Live (Launchpad e Roto-Control compresi).** Provata in Max con un segnale di prova: suona su tutti e due i canali, nessun errore in console.

Device gemelli (stesso generatore): [cex_audio_Reverb](../cex_audio_Reverb/cex_audio_Reverb_PROGETTO.md), [cex_audio_ModalFx](../cex_audio_ModalFx/cex_audio_ModalFx_PROGETTO.md), [cex_audio_CrossMod](../cex_audio_CrossMod/cex_audio_CrossMod_PROGETTO.md), [cex_audio_Spectral](../cex_audio_Spectral/cex_audio_Spectral_PROGETTO.md), [cex_mod_TideMod](../cex_mod_TideMod/cex_mod_TideMod_PROGETTO.md), [cex_mod_RandomMod](../cex_mod_RandomMod/cex_mod_RandomMod_PROGETTO.md), [cex_audio_GrainDelay](../cex_audio_GrainDelay/cex_audio_GrainDelay_PROGETTO.md), [cex_audio_Dynamics](../cex_audio_Dynamics/cex_audio_Dynamics_PROGETTO.md), [cex_mod_Segments](../cex_mod_Segments/cex_mod_Segments_PROGETTO.md), [cex_mod_Keyframer](../cex_mod_Keyframer/cex_mod_Keyframer_PROGETTO.md).

## Motore: vb.mi.rppls~

- Port di Volker Böhm dell'emulazione di Ripples per VCV Rack (Tyler Coy / Alright Devices, GPL 3). Il codice originale del modulo non è nel repository di Mutable Instruments: è un modello del circuito analogico, sovracampionato.
- Ingressi: 0 audio (moltiplicato per 10 internamente, ±10 V), 1 cutoff in V/oct (signal), 2 risonanza in volt (signal). Messaggi `freq` e `res` (0–1). La manopola della frequenza va da 20 Hz a 20 kHz in modo esponenziale (`freq = log(Hz/20) / log(1000)`).
- Uscite: BP2, LP2, LP4. Livelli misurati in Max: circa 0.6–0.75 volte l'ingresso; in autooscillazione al massimo circa 0.7. Non serve correggere il guadagno.
- Il rumore che fa partire l'autooscillazione è stato tolto da vb.mi: il device ne aggiunge uno molto basso (−90 dB) all'ingresso.

### Build per Windows

Nel sorgente di vb.mi `rppls~` è escluso con MSVC (gli header di VCV Rack usano estensioni GCC). Modifiche fatte in `X:\Strumenti\vb.mi-dev\source\projects\vb.mi.rppls_tilde\` (originali salvati come `.orig`):

- `CMakeLists.txt`: tolta l'esclusione per MSVC; aggiunti `/std:c++17`, `_USE_MATH_DEFINES`, `NOMINMAX` e l'include forzato di `msvc_compat.h`.
- `msvc_compat.h` (nuovo): `#define __attribute__(x)`, per ignorare gli attributi GCC.
- `vcvrack/Ripples/rack.hpp`: con MSVC salta `system.hpp`, `mutex.hpp` e `random.hpp` (usano pthread, il filtro non ne ha bisogno).

Poi CMake (rigenerare `build`) e MSBuild Release x64; il file `vb.mi.rppls~.mxe64` va copiato in `Documenti\Max 9\Packages\vb.mi\externals`.

## Controlli

| Sezione | Controlli |
|---|---|
| Filter | Mode (BP2, LP2, LP4), Cutoff (20 Hz–20 kHz), Res, Drive (0–24 dB), Spread (±24 st) |
| LFO | Shape (Sine, Tri, S&H), Sync, Rate (0.02–20 Hz), Div (1/1…1/32, T, D), Phase (0–360°), LFO>Cut (±5 ottave) |
| Envelope | Attack (0.5–500 ms), Release (5–3000 ms), Env>Cut (±5 ottave), Env>Res |
| Output | Dry/Wet, Level (−24…+6 dB) |

## Come funziona

- **Ingresso:** ogni canale × Drive (dB → guadagno) + rumore minimo → `vb.mi.rppls~`. L'uscita scelta da Mode (`selector~ 3`) è compensata di metà del Drive in dB.
- **Cutoff:** il dial va al messaggio `freq`; la modulazione entra in V/oct nell'ingresso 1, dove MSP somma i segnali: LFO × LFO>Cut, inviluppo × Env>Cut e Spread (metà dei semitoni per lato, in ottave: L −st/24, R +st/24).
- **LFO:** un `phasor~ @lock 1`; il destro è sfasato di Phase. Sine = `cycle~` letto dalla fase, Tri = 1 − 4·|p − 0.5|, S&H = `sah~` sul rumore a ogni ciclo. Con Sync lo script `fl_lfo.js` manda a `phasor~` un valore a tempo (4n, 8nt…), altrimenti i Hz di Rate. **Con Sync il LFO segue il trasporto di Live: a trasporto fermo resta fermo.**
- **Inviluppo:** |L| + |R| in uno `slide~`; Attack e Release in ms sono convertiti in campioni con la frequenza di campionamento letta da `dspstate~`. Env>Res: inviluppo × 4.3 V sull'ingresso della risonanza (4.3 V ≈ tutta la corsa della manopola).
- **Uscita:** Dry/Wet lineare tra la traccia e il filtro, poi Level.

## Interfaccia

- **A Panel:** Filter · LFO (con display delle due fasi) · Envelope · Response (curva approssimata) · Output.
- **B Performance:** pad XY Cutoff × Res (il cerchio = profondità dell'LFO), fader Drive, LFO, Env, Mix, Mode, Shape, Sync, Rate, Div, Level, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: BP2, LP2, LP4, Sync, Sine, Tri, S&H.
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Cutoff × Res (layout A) oppure 40 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.
- Gli snapshot (40) sono salvati nel Live set; i primi 8 sono anche sullo schermo nel layout B.

## Roto-Control (Learn)

- Pagina **Filter · Out:** Cutoff, Res, Mode, Drive, Spread, Env Amt, Dry/Wet, Level.
- Pagina **Mod:** Rate, Div, LFO Amt, Shape, Phase, Attack, Release, Res Mod.

## File

| File | Cosa |
|---|---|
| `cex_audio_Filter.amxd` | il device (audio effect) |
| `fl_layout.js`, `fl_xy.js`, `fl_mix.js`, `fl_snaps.js`, `fl_launchpad.js` | script generati dai modelli in `other/templates` |
| `fl_lfo.js`, `fl_resp.js`, `fl_lfoview.js` | rate dell'LFO, display della risposta e dell'LFO |
| `other/genera_device.js` | generatore degli effect: cex_audio_Filter, cex_audio_Reverb, cex_audio_ModalFx, cex_audio_CrossMod, cex_audio_Spectral, cex_audio_GrainDelay e cex_audio_Dynamics (motori gen~ incorporati con `genBox`) e i modulatori cex_mod_TideMod, cex_mod_RandomMod, cex_mod_Segments e cex_mod_Keyframer (gen~ anche questi due) (`node genera_device.js [filter\|reverb\|modalfx\|crossmod\|spectral\|tidemod\|randommod\|graindelay\|dynamics\|segments\|keyframer]`) |

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.rppls~` per Windows; mockup A/B approvati. |
| 12/12/2026 | v1 costruita con il generatore condiviso con cex_audio_Reverb; provata in Max con un segnale di prova. |
| 12/12/2026 | Provata in Live con Launchpad e Roto-Control: funziona. |
