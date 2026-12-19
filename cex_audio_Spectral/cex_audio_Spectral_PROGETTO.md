# cex_audio_Spectral v2 — progetto

Audio effect Max for Live con il phase vocoder di Clouds (il modo "spectral" del modulo): lo spettro dell'ingresso viene scritto in alcune memorie, riletto, deformato, trasposto, quantizzato e risintetizzato. Ha Freeze e i quattro glitch spettrali del modulo.

**Stato (18/12/2026): v2 completa (Scrub), provata in Live. La v1 era completa e provata in Live il 13/12/2026.** In Max, con un dente di sega in ingresso, suona su tutti e due i canali. Pitch, Warp e Freeze agiscono sul suono e lo spettro si vede. Il livello d'uscita è simile a quello d'ingresso.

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

## Scrub (v2): gen~ in pfft~

- Codice in [`other/scrub.genexpr`](other/scrub.genexpr), dentro `pfft~ sp_scrub 2048 4` (metà spettro: 1024 bande per fotogramma, un fotogramma ogni 512 campioni), uno per canale. La patch `sp_scrub.maxpat` (fftin~ → gen~ → fftout~) è scritta dal generatore accanto al device.
- **Algoritmo** (Eric Lyon, *Designing Audio Objects for Max/MSP and Pd*, cap. 8, `scrubber~`): con Scrub spento registra in un anello gli ultimi 400 fotogrammi (circa 4,3 s a 48 kHz), per ogni banda l'ampiezza e la differenza di fase dal fotogramma prima. Con Scrub acceso legge i fotogrammi a Speed (fotogrammi per salto, negativo = indietro), interpolando tra due vicini, e ricostruisce la fase sommando le differenze ("running phase").
- **Aggiunte nostre:**
  - si salva anche la fase assoluta: all'avvio, a ogni salto di Scan e quando si passa il punto di ripetizione (dal più recente al più vecchio) le fasi ripartono da quelle del fotogramma, così le bande restano coerenti tra loro (senza, il livello calava fino a metà);
  - lo Scrub resta dentro la parte già registrata (subito dopo il caricamento l'anello non è pieno).
- **Catena:** l'uscita dello Scrub entra in `vb.mi.pvoc~` al posto dell'ingresso, con una dissolvenza di 50 ms; Pitch, Warp, Quant, Refresh e Glitch lavorano anche sul suono dello Scrub. Con Scrub acceso la seconda FFT aggiunge circa 40 ms di latenza.
- **Posizione:** esce da `pfft~` come segnale `nofft`; `pfft~` la somma in sovrapposizione, quindi accanto esce una costante 1 e la patch principale divide l'una per l'altra (`snapshot~ 40`) per la barra `sp_scrubpos.js`.
- **Verifiche:** in simulazione (FFT in JavaScript) un seno resta pulito a tutte le velocità (residuo sotto −60 dB, livello uguale all'ingresso). In Max, con Speed 0.5, le raffiche dell'ingresso passano da 2 a 1 al secondo e il tono resta a 220 Hz.

## Controlli

| Sezione | Controlli |
|---|---|
| Spectral | Position, Warp, Pitch (−24…+24 st), Refresh, Quant, Input (−18…+18 dB) |
| Freeze · Glitch | Freeze, Glitch, Freeze Mode e Glitch Mode (Latch, Mom) |
| Scrub | Scrub, Speed (−2…+2), Scan (0–1), Scrub Mode (Latch, Mom) |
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
- Riga 4: Scrub (con Scrub Mode) e Speed −1, −½, 0, ¼, ½, 1, 2.
- Righe 5–8: pad XY 8×4 Warp × Quant (layout A) oppure 32 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.
- Freeze, Glitch e Scrub non vengono salvati negli snapshot; nemmeno Scrub Mode, Speed e Scan, così gli snapshot salvati con la v1 si caricano ancora.

## Roto-Control (Learn)

- Pagina **Spectral:** Position, Warp, Pitch, Refresh, Quant, Input, Dry/Wet, Level.
- Pagina **Freeze:** Freeze, Glitch, Freeze Mode, Glitch Mode.
- Pagina **Scrub:** Scrub, Scrub Mode, Speed, Scan.

## File

| File | Cosa |
|---|---|
| `cex_audio_Spectral.amxd` | il device (audio effect) |
| `sp_layout.js`, `sp_xy.js`, `sp_mix.js`, `sp_snaps.js`, `sp_launchpad.js`, `sp_scrubpos.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |
| `sp_scrub.maxpat` | patch del `pfft~` dello Scrub (generata) |
| `other/scrub.genexpr` | motore gen~ dello Scrub |

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Compilato `vb.mi.pvoc~`; mockup A/B approvati. |
| 13/12/2026 | v1 costruita con il generatore di cex_audio_Filter; provata in Max con un dente di sega in ingresso. |
| 13/12/2026 | Provata in Live con Launchpad e Roto-Control: funziona. |
| 18/12/2026 | v2: Scrub (gen~ in `pfft~`), mockup approvato. Simulazione con FFT in JavaScript; in Max lo Scrub rallenta il suono senza cambiare intonazione; corretti il calo di livello al punto di ripetizione e la barra della posizione; screenshot rifatti. Da provare in Live. |
| 18/12/2026 | v2 provata in Live dall'utente (Scrub, Speed, Scan, Launchpad, Roto-Control): tutto ok. Completa. |
