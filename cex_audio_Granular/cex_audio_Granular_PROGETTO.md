# cex_audio_Granular v1

Effetto audio Max for Live basato su `vb.mi.clds~` (port di Volker Böhm del codice di Clouds, licenza MIT).

**Stato (12/12/2026): completo.** Ultima verifica: provato in Live con Launchpad e Roto-Control.

## Motore

`vb.mi.clds~ 4000`: buffer di 4 secondi, stereo, qualità piena; Lo-fi attiva la modalità a bassa fedeltà.

| Controllo | Range | Messaggio |
|---|---|---|
| Mode | Granular, Stretch, Looping delay, Spectral | `mode n` |
| Position, Size, Density, Texture | 0–1 | `position`, `size`, `density`, `texture` |
| Pitch | ±24 semitoni | `pitch` |
| Dry/Wet, Spread, Feedback, Reverb | 0–1 | `drywet`, `spread`, `feedback`, `reverb` |
| In | ±18 dB | `in_gain` |
| Out | −70…+6 dB | nel device |
| Freeze | on/off | `freeze` |
| Trig | pulsante | `bang` (un grano) |
| Sync | Off, 1/4, 1/8, 1/16, 1/32 | trigger dei grani a tempo con Live |
| Lo-fi | on/off | `lofi` |

Ogni modo mostra cosa fanno Size, Density e Texture in quel modo, come i suggerimenti di cex_instr_MacroVoice.

## File

| File | Contenuto |
|---|---|
| `cex_audio_Granular.amxd` | il device (audio effect, generato) |
| `gr_mode.js` | nome del modo, suggerimenti, ◀ ▶ e trigger a tempo (Sync) |
| `gr_xy.js` | pad XY Position/Size del layout B |
| `gr_layout.js` | cambio di layout A/B (tabella scritta dal generatore) |
| `gr_launchpad.js` | Launchpad Mini MK3 via Live API |
| `other/genera_device.js` | generatore: `node genera_device.js` |

Note: Sync usa un `metro` a valori musicali, che segue il trasporto di Live (i grani a tempo partono solo con Live in Play). Il pad XY riceve `setpos`/`setsize`, perché `size` è un messaggio interno di v8ui.

## Interfaccia

- **A Panel:** Mode con suggerimenti; Grains (Position, Size, Pitch, Density, Texture, Freeze, Trig, Sync, Lo-fi); Blend (Dry/Wet, Spread, Feedback, Reverb); I/O (In, Out, Launchpad, selettore A/B).
- **B Performance:** Mode con ◀ ▶ e grande Freeze; pad XY Position/Size; vista del buffer; dial di Pitch, Density, Texture e Blend.

Colori espliciti nello stile scuro di Cex_GenPerf_001 (viola per i grani, verde acqua per il Blend, grigio per l'I/O).

## Launchpad Mini MK3 (Live API, come cex_instr_MacroVoice)

| Righe | Funzione |
|---|---|
| 1 | Granular, Stretch, Looping, Spectral, Freeze, Trig, Lo-fi, Sync (cicla) |
| 2–3 | 16 pad di Position: salto immediato a 0, 1/15, … 1 |
| 4–8 | 40 snapshot (tocco = richiamo; Save/Clear tenuti) |

Colonna destra: 1 layout A/B, 7 Clear, 8 Save.

## Roto-Control (Learn)

| Pagina | Manopole 1–8 |
|---|---|
| Grains | Position, Size, Pitch, Density, Texture, Dry/Wet, Spread, Feedback |
| Blend/IO | Reverb, In, Out, Mode, Freeze, Trig, Sync, Lo-fi |

## Storia

| Data | Evento |
|---|---|
| 11/12/2026 | Studio di vb.mi.clds~ e mockup v1 (A e B). |
| 11/12/2026 | Prima versione generata e provata in Max: console pulita, layout A e B corretti, segnale in uscita (sinusoide in ingresso, picco 0,25). |
| 11/12/2026 | Provato in Live: ok. |
| 12/12/2026 | Segnato come completo. |
