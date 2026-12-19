# cex_audio_Reverb v1 — progetto

Audio effect Max for Live con il riverbero di Clouds (topologia Griesinger descritta da Dattorro: 4 diffusori all-pass in ingresso, poi un anello di 2 × (2 all-pass + 1 delay)), stereo, con Freeze, ducking e larghezza.

**Stato (12/12/2026): v1 completa, provata in Live (Launchpad e Roto-Control compresi).** Provata in Max con rumore in ingresso: suona su tutti e due i canali, Freeze e Duck funzionano, nessun errore in console.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_ModalFx](../cex_audio_ModalFx/cex_audio_ModalFx_PROGETTO.md), [cex_audio_CrossMod](../cex_audio_CrossMod/cex_audio_CrossMod_PROGETTO.md). Il generatore è in `cex_audio_Filter/other/`.

## Motore: vb.mi.verb~

- Ingressi: L e R (signal). Uscite: L e R, con un soft limiter.
- Messaggi: `time` (0–1.25; sopra 1 la coda cresce e distorce), `diffusion`, `damp`, `hp`, `gain`, `drywet`, `freeze 0/1`, `lfo <f1> <f2>` (Hz dei due LFO della coda, in origine 0.5 e 0.3), `space`, `bypass`.
- Buffer di 32768 campioni a 16 bit, come nel modulo (pensato per 32 kHz): a 44.1 o 48 kHz la coda è un po' più corta e i ritardi più brevi.
- Il device imposta `drywet 1` (solo riverbero) e fa da sé Dry/Wet, così Duck, Tail Mix e Width toccano solo la coda.
- Compilato al primo colpo dal sorgente di vb.mi.

## Controlli

| Sezione | Controlli |
|---|---|
| Reverb | Time (0–1.25), Diffusion, Damping, Low Cut, Input (−24…+12 dB), Shimmer (0.05–5 Hz), Width (0–2) |
| Freeze | Freeze, Freeze Mode (Latch, Momentary), Duck, Tail Mix |
| Output | Dry/Wet, Level (−24…+6 dB) |

## Come funziona

- **Ingresso:** L e R × Input → `vb.mi.verb~`.
- **Shimmer:** `lfo s, 0.6·s` (stesso rapporto dei valori originali).
- **Freeze:** `freeze 1` mette il tempo a 1, l'ingresso a 0 e toglie lo smorzamento: la coda resta. Se muovi Time mentre è congelato, Time vale di nuovo (il freeze del motore funziona così).
- **Width:** mid/side sulla coda: S × Width.
- **Duck:** |L| + |R| in uno `slide~` (circa 5 ms / 200 ms), × 4 e limitato a 1; la coda è moltiplicata per 1 − Duck × inviluppo.
- **Tail Mix:** con Freeze acceso la coda è moltiplicata per Tail Mix, altrimenti per 1.
- **Uscita:** Dry/Wet lineare, poi Level.
- **Freeze Mode** riguarda il Launchpad: Latch = un tocco accende e uno spegne, Momentary = congelato finché tieni premuto. Sullo schermo il tasto Freeze è sempre un interruttore.

## Interfaccia

- **A Panel:** Reverb · Freeze (tasto grande, Latch/Momentary, Duck, Tail Mix) · Output.
- **B Performance:** pad XY Time × Damping, fader Mix, Time, Diffusion, Low Cut, Freeze, Latch/Momentary, Level, Duck, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: Freeze (rosso), Latch/Momentary, Time 0.3, 0.55, 0.8, 1.0.
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Time × Damping (layout A) oppure 40 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.
- Freeze non viene salvato negli snapshot.

## Roto-Control (Learn)

- Pagina **Reverb:** Time, Diffusion, Damping, Low Cut, Input, Shimmer, Dry/Wet, Level.
- Pagina **Freeze · Out:** Freeze, Freeze Mode, Duck, Tail Mix, Width.

## File

| File | Cosa |
|---|---|
| `cex_audio_Reverb.amxd` | il device (audio effect) |
| `rv_layout.js`, `rv_xy.js`, `rv_mix.js`, `rv_snaps.js`, `rv_launchpad.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.verb~`; mockup A/B approvati. |
| 12/12/2026 | v1 costruita con il generatore di cex_audio_Filter; provata in Max con rumore in ingresso. |
| 12/12/2026 | Provata in Live con Launchpad e Roto-Control: funziona. |
