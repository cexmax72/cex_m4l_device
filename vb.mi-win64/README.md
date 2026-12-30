# vb.mi per Windows (build usate dai device cex_*)

I device di questo repository usano gli oggetti Max **vb.mi** di Volker Böhm ([v7b1/vb.mi-dev](https://github.com/v7b1/vb.mi-dev)), port del codice dei moduli Mutable Instruments. Qui ci sono le build Windows (x64, Max 9) usate e provate con i device, alcune con correzioni che il sorgente originale non ha.

Senza questi oggetti i device si caricano ma non suonano, e la console di Max scrive per esempio `vb.mi.wrps~: No such object`.

## Installazione

1. Chiudi Live e Max.
2. In PowerShell, dalla cartella `vb.mi-win64`:

   ```powershell
   powershell -ExecutionPolicy Bypass -File install.ps1
   ```

3. Riapri Live.

Lo script copia gli oggetti in `Documenti\Max 9\Packages\vb.mi\externals` e crea il package se non c'è. Se trova oggetti con lo stesso nome ma diversi, prima li salva in una cartella `externals_backup_<data>` accanto.

In alternativa si può copiare a mano il contenuto di `externals\` in quella cartella.

## Oggetti

| Oggetto | Device | Note |
|---|---|---|
| `vb.mi.plts~` | cex_instr_MacroVoice | correzione per Windows dei motori FM a 6 operatori |
| `vb.mi.clds~` | nessuno | cex_audio_Granular usa ora `cex.clds~` |
| `vb.mi.rngs~` | nessuno | cex_audio_Resonator e cex_instr_Strings usano ora `cex.rngs~` |
| `vb.mi.mrbls~` | cex_midi_RandomSeq | |
| `vb.mi.grds~` | cex_midi_DrumMap | correzione del clock per Windows (codice GPL 3) |
| `vb.mi.brds~` | cex_instr_ShapeOsc | |
| `vb.mi.elmnts~` | nessuno | cex_instr_ModalVoice usa ora `cex.elmnts~` |
| `vb.mi.tds.osc~` | nessuno | cex_instr_TideOsc usa ora `cex.tide4~` |
| `vb.mi.sheep~` | cex_instr_Wavetable | |
| `vb.mi.rppls~` | nessuno | cex_audio_Filter usa ora `cex.rppls~`; escluso su Windows nel sorgente originale: riattivato (codice GPL 3, Tyler Coy / Alright Devices) |
| `vb.mi.verb~` | cex_audio_Reverb | |
| `vb.mi.reson~` | cex_audio_ModalFx | |
| `vb.mi.wrps~` | cex_audio_CrossMod | |
| `vb.mi.pvoc~` | cex_audio_Spectral | |
| `vb.mi.tds~` | cex_mod_TideMod | |
| `vb.mi.twodrunks~` | cex_mod_RandomMod | |
| `vb.mi.twobumps~` | cex_instr_HarmOsc | |

Gli oggetti dipendono solo dalle librerie di Max (`MaxAPI.dll`, `MaxAudio.dll`, `jitlib.dll`), non da altri runtime.

## Sorgente e correzioni

Compilati dal commit `cd3a5c9` di vb.mi-dev con Visual Studio 2022 Build Tools (CMake + MSBuild, Release x64). Le modifiche al sorgente sono in `patches/`:

- `vb.mi-windows-fixes.patch`: le differenze rispetto a quel commit (Plaits 6-op, clock di Grids, build di Ripples con MSVC). Si applica dalla radice di vb.mi-dev con `git apply`.
- `msvc_compat.h`: file nuovo, va in `source/projects/vb.mi.rppls_tilde/`.

I dettagli di ogni correzione sono nei documenti di progetto dei device (cex_instr_MacroVoice, cex_midi_DrumMap, cex_audio_Filter).

## Licenze

Codice di Émilie Gillet / Mutable Instruments e di Volker Böhm sotto licenza MIT (vedi `License.md`). `vb.mi.grds~` (Grids) e `vb.mi.rppls~` (emulazione di Ripples di Tyler Coy / Alright Devices) sono GPL 3: il sorgente è pubblico (vb.mi-dev) e le nostre modifiche sono in `patches/`.
