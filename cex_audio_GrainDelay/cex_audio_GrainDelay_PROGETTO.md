# cex_audio_GrainDelay — progetto

Audio effect Max for Live con il delay granulare di Beads (il successore di Clouds): l'ingresso viene registrato di continuo in un buffer stereo di 4 secondi, da cui escono fino a 32 grani insieme. È il primo device del progetto con il motore in **gen~**: non usa oggetti vb.mi, quindi non dipende da Windows.

**Stato (13/12/2026): completo (v1, solo granulare), provato in Max e in Live.** In Live funzionano tutti i controlli: le zone di Density (regolare, casuale, Seed a mano al centro), Freeze, Sync e Ratio, i quattro Media, Feedback e Reverb alti, Launchpad e Roto-Control. In Max, con un dente di sega in ingresso, i grani escono su tutti e due i canali (picchi intorno a 0,25–0,4 con ingresso a 0,21). Possibile v2: la modalità delay di Beads.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_Spectral](../cex_audio_Spectral/cex_audio_Spectral_PROGETTO.md) e gli altri effect. Il generatore è in `cex_audio_Filter/other/`.

## Motore: gen~ (port di Beads)

Il codice è in [`other/graindelay.genexpr`](other/graindelay.genexpr): il generatore lo legge e lo mette in un codebox dentro il `gen~` del device. Parte da `beads/dsp/` del repository `pichenettes/eurorack` (licenza MIT), scaricato in `X:\Strumenti\eurorack`.

- Ingressi: L, R e un `phasor~ 4n @lock 1` (il battito di Live, per Sync). Uscite: L e R già mixate (dry/wet, riverbero e livello sono dentro il gen~).
- I parametri arrivano come messaggi `<nome> <valore>` all'ingresso sinistro del gen~: `time size shape pitch trnd srnd shrnd prnd density ratioi seed latch freeze sync media feedback drywet reverb level`.

Cosa è portato fedelmente:
- **Grani** (`DelayGranularPlayer`, `DelayGrain`): 32 grani, lettura con interpolazione cubica, durata da Size (il primo terzo al contrario), inviluppo di `GrainEnvelope` (attacco, sustain, release e smoothness da Shape), ampiezza 1/√(grani attivi), pan casuale che si allarga con i Rnd e con la densità casuale.
- **Rnd** (`RandomizedParameter` senza CV): Time, Size e Shape si avvicinano a un valore casuale (a 1 sono del tutto casuali), Pitch riceve ±24 semitoni casuali.
- **Generatore di trigger** (`TriggerGenerator`, clock interno): Density sotto 0,48 grani regolari (da 130 Hz a circa 0,6 Hz), sopra 0,52 grani casuali, al centro solo Seed. I grani partono solo con il "gate" acceso: Latch acceso, oppure Seed tenuto.
- **Feedback** con soft clip e limiter d'ingresso, filtro DC e passa-basso della risoluzione, come in `GranularProcessor`.
- **Dry/wet** con le curve di Beads; il dry passa anche per il supporto (12 bit o mu-law).
- **Riverbero** (`fx/reverb.h`) con la stessa rete di all-pass e ritardi; più chiaro in Digital, più scuro negli altri supporti.
- **Wow e flutter** del nastro sporco, limiter prima del riverbero e in uscita.

Cosa è approssimato o tolto:
- **Media:** il modulo cambia frequenza di campionamento del codec (24 o 32 kHz). Qui il motore gira alla frequenza di Live; le frequenze più basse sono imitate con passa-basso (Dirty 7 kHz, Clean 9 kHz, Vintage 14 kHz) e la profondità in bit è conservata (Dirty: mu-law 8 bit, Clean e Vintage: 12 bit). Il buffer dura sempre 4 secondi.
- **Furto dei grani:** semplificato. Si prende il grano libero o quello che ha meno da suonare; quando i grani attivi sono più di 28, il prossimo candidato sfuma in 5 ms.
- **Tolti:** la modalità delay (Size al massimo), il synth a wavetable senza ingresso, la modalità mono, il guadagno automatico d'ingresso.
- Il riverbero ha i ritardi in campioni come il modulo a 48 kHz: a 44,1 o 96 kHz il suo carattere cambia un po'.

**Aggiunto:** **Sync**. Con i grani regolari, un grano ogni 1/Ratio di battito di Live (Ratio: 1/4, 1/2, 1, 2, 3, 4, 6, 8, 12, 16 grani per battito), agganciato alla fase. Con i grani casuali, Ratio fissa la frequenza media. Con il trasporto fermo non partono grani.

## Controlli

| Sezione | Controlli |
|---|---|
| Grains · Beads | Time, Size, Shape, Pitch (−24…+24 st); T Rnd, S Rnd, Sh Rnd, P Rnd |
| Seed | Density, Ratio; Seed (un tocco = un grano), Freeze; Latch, Sync |
| Media | Dirty tape, Clean tape, Vintage, Digital |
| Output | Feedback, Dry/Wet, Reverb, Level (−24…+6 dB) |

- **Seed** sullo schermo è un pulsante: dà un tocco di 60 ms al parametro nascosto *Seed*, quindi fa partire un grano (e al centro di Density è il tocco a mano). Dal Launchpad Seed è tenuto: finché è premuto i grani partono alla densità impostata.
- **Latch** acceso (default) = il Seed di Beads bloccato: i grani partono da soli.
- **Freeze** smette di scrivere nel buffer: i grani continuano a leggere quello che c'è. Freeze e Seed non vengono salvati negli snapshot.

Layout B: pad XY Time × Size, fader Density, Pitch, Feedback, Mix e Reverb, Seed, Freeze e 8 snapshot.

## Launchpad

- **Riga 1:** Seed (tenuto), Freeze, Latch, Sync, Dirty tape, Clean tape, Vintage, Digital.
- **Righe 2–3:** Density in 16 passi.
- **Righe 4–8:** pad XY Time × Size (layout A) oppure 40 snapshot (layout B).

## Roto-Control

- Pagina *Grains*: Time, Size, Shape, Pitch, Density, Feedback, Dry/Wet, Reverb.
- Pagina *Random*: T Rnd, S Rnd, Sh Rnd, P Rnd, Media, Freeze, Seed, Level.

## File

| File | Cosa contiene |
|---|---|
| `cex_audio_GrainDelay.amxd` | il device (generato) |
| `other/graindelay.genexpr` | il motore gen~ (GenExpr), da modificare qui e non in Max |
| `gd_*.js` | script di layout, pad XY, fader, snapshot e Launchpad (generati dai modelli in `cex_audio_Filter/other/templates`) |

Per rigenerare: `node genera_device.js graindelay` in `cex_audio_Filter/other/`.

## Storia

| Data | Evento |
|---|---|
| 13/12/2026 | Mockup A/B approvati (v1 solo granulare). Motore gen~ scritto dal codice di Beads; il generatore degli effect ora sa incorporare un gen~. v1 provata in Max. |
| 13/12/2026 | Provata in Live: tutto ok. Completo. |
