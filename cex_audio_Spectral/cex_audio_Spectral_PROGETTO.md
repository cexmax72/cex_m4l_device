# cex_audio_Spectral — progetto

Audio effect Max for Live con il phase vocoder di Clouds (il modo "spectral" del modulo): lo spettro dell'ingresso viene scritto in alcune memorie, riletto, deformato, trasposto, quantizzato e risintetizzato. Ha Freeze e i quattro glitch spettrali del modulo.

**Stato (13/12/2026): v1 completa, provata in Live (Launchpad e Roto-Control compresi).** In Max, con un dente di sega in ingresso, suona su tutti e due i canali. Pitch, Warp e Freeze agiscono sul suono e lo spettro si vede. Il livello d'uscita è simile a quello d'ingresso.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_Reverb](../cex_audio_Reverb/cex_audio_Reverb_PROGETTO.md), [cex_audio_ModalFx](../cex_audio_ModalFx/cex_audio_ModalFx_PROGETTO.md), [cex_audio_CrossMod](../cex_audio_CrossMod/cex_audio_CrossMod_PROGETTO.md). Il generatore è in `cex_audio_Filter/other/`.

## Motore: vb.mi.pvoc~

- Ingressi: L e R (signal). Uscite: L e R.
- FFT di 4096 campioni con finestra seno, alla frequenza di campionamento di Live (il wrapper non sottocampiona come il modulo). Lavora a blocchi di 32 campioni.
- Messaggi:
  - `position`: quale memoria spettrale si scrive e si rilegge, con dissolvenza tra due vicine.
  - `warp`: deforma l'asse delle frequenze con un polinomio. A 0.5 non cambia nulla.
  - `pitch`: sposta lo spettro, ±48 semitoni; il device usa ±24.
  - `refresh`:
    - sotto 0.5 aggiorna a caso solo una parte delle bande;
    - sopra 0.5 mescola il nuovo spettro con il vecchio (sbavatura);
    - lontano da 0.5 rende casuali le fasi.
  - `quant`:
    - sotto 0.48 quantizza le ampiezze (gradini);
    - sopra 0.52 le satura;
    - in mezzo non fa nulla.
  - `in_gain` (±18 dB), `freeze 0/1`, `glitch 0/1`, `drywet`.
- **Glitch:** quando si accende sceglie a caso uno di 4 algoritmi:
  - scie che si allungano verso l'alto;
  - spettro spostato verso l'alto con aliasing;
  - l'armonica più forte tolta e la seconda alzata;
  - un passa-alto casuale e aspro.
- Compilato senza modifiche dal sorgente di vb.mi.

## Controlli

| Sezione | Controlli |
|---|---|
| Spectral | Position, Warp, Pitch (−24…+24 st), Refresh, Quant, Input (−18…+18 dB) |
| Freeze · Glitch | Freeze, Glitch, Freeze Mode e Glitch Mode (Latch, Mom) |
| Output | Dry/Wet, Level (−24…+6 dB) |

## Come funziona

- **Ingresso:** L e R vanno direttamente a `vb.mi.pvoc~`. Input è il guadagno interno dell'oggetto.
- **Valori iniziali:** Warp 0.5, Quant 0.5 e Refresh 0.5 lasciano passare lo spettro così com'è: si sente l'ingresso risintetizzato.
- **Uscita:** l'oggetto lavora con `drywet 1` (solo effetto). Il device fa da sé Dry/Wet lineare e poi Level.
- **Latenza:** l'effetto arriva in ritardo rispetto al segnale dry, per la finestra FFT. Con Dry/Wet a metà strada il risultato può sembrare un po' sfasato o "doppio".
- **Freeze Mode e Glitch Mode** riguardano il Launchpad:
  - Latch: un tocco accende e uno spegne;
  - Mom: acceso finché tieni premuto.
  
  Sullo schermo i due tasti sono sempre interruttori. Glitch parte in Mom.
- **Spectrum:** `spectroscope~` sull'uscita sinistra dell'effetto, con frequenze logaritmiche (solo layout A).

## Interfaccia

- **A Panel:** Spectral (sei dial e lo spettro) · Freeze · Glitch (due tasti grandi e i due modi) · Output.
- **B Performance:** pad XY Warp × Quant, fader Mix, Pitch, Position e Refresh, Freeze, Glitch, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: Freeze (rosso), modo del Freeze, Glitch (arancio), Pitch −12, −5, 0, +7, +12.
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Warp × Quant (layout A) oppure 40 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.
- Freeze e Glitch non vengono salvati negli snapshot.

## Roto-Control (Learn)

- Pagina **Spectral:** Position, Warp, Pitch, Refresh, Quant, Input, Dry/Wet, Level.
- Pagina **Freeze:** Freeze, Glitch, Freeze Mode, Glitch Mode.

## File

| File | Cosa |
|---|---|
| `cex_audio_Spectral.amxd` | il device (audio effect) |
| `sp_layout.js`, `sp_xy.js`, `sp_mix.js`, `sp_snaps.js`, `sp_launchpad.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Compilato `vb.mi.pvoc~`; mockup A/B approvati. |
| 13/12/2026 | v1 costruita con il generatore di cex_audio_Filter; provata in Max con un dente di sega in ingresso. |
| 13/12/2026 | Provata in Live con Launchpad e Roto-Control: funziona. |
