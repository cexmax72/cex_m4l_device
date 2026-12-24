# cex_mod_RandomMod v3 — progetto

Modulatore casuale Max for Live basato su Two Drunks (modo del firmware alternativo "parasites" di Matthias Puech per Tides 1): due random walk e due clock casuali, su 4 uscite che modulano 4 parametri qualsiasi di Live. Stessa struttura di `cex_mod_TideMod`, con due versioni:

| Device | Tipo | Cosa fa da Trig | Cosa passa |
|---|---|---|---|
| `cex_midi_RandomMod.amxd` | MIDI effect | le note della traccia (ogni nota riparte, anche legata) | il MIDI, verso lo strumento |
| `cex_audio_RandomMod.amxd` | Audio effect | i transienti dell'audio sopra la soglia Thresh | l'audio, invariato |

Il nome della versione è scritto nell'interfaccia ("Drunks · MIDI" / "Drunks · Audio", "Performance · MIDI" / "Performance · Audio").

**Stato (22/12/2026): v3 (Evolve e Breath) completa, provata in simulazione, in Max e in Live.**

**Stato (19/12/2026): v2 completa, provata in Max e in Live.**

**Stato (13/12/2026): v1 completa, provata in Live con tutte e due le versioni.**
- In Max le 4 uscite girano e il display le mostra; con Rate a 2 Hz escono circa 2 impulsi al secondo.
- La console non ha errori; i layout A e B sono come nei mockup.

Device gemelli (stesso generatore): `cex_mod_TideMod` e gli audio effect di `cex_audio_Filter/other/`.

Two Bumps, l'altro modo "parasites" compilato insieme (`vb.mi.twobumps~`), è un oscillatore audio ad armoniche, non un modulatore: è nel catalogo come instrument a parte (`cex_instr_HarmOsc`).

## Motore: vb.mi.twodrunks~

- 7 ingressi signal:
  - 1: frequenza del clock principale (pitch in semitoni, nota 0 = 8.18 Hz);
  - 2–4: Shape, Slope, Smoothness (−1…1);
  - 5: freeze;
  - 6: trigger;
  - 7: clock.
- 4 uscite signal: walk 1 (0…1), clock 1 (gate), walk 2 (−1…1), clock 2 (gate).
- Messaggi `freq` (semitoni), `shape`, `slope`, `smooth`, `pw` (0…1).
- Attributi `ramp_mode` (0 AD, 1 Loop, 2 AR), `range` (il device usa HIGH, quello di default), `quant` (spento).
- Un intero nell'ingresso 7 accende la sincronizzazione al clock. **Senza sync, un fronte sul clock sceglie un range a caso**: per questo il device manda il clock solo con Sync acceso.
- Con sync il pitch sceglie il rapporto: indice = (pitch − 48) / 4, da 1/16 a 16 cicli per impulso di clock.
- Compilato senza modifiche dal sorgente di vb.mi (`source/parasites/tides`).

### Cosa fa Two Drunks

- Un clock principale (Rate) genera due clock derivati:
  - **clock 1** è ritardato di una quantità casuale a ogni ciclo;
  - **clock 2** è diviso: a ogni ciclo "lancia una moneta" e salta battiti a caso.
- A ogni impulso del proprio clock, ciascuna walk fa un passo casuale (avanti e indietro a turno, ripiegato dentro i limiti).
- **Shape** (Interp): da gradini netti a curve morbide tra un valore e il successivo; sulle due walk agisce al contrario.
- **Slope** (Random): quanto è casuale il ritardo del clock 1 e quanto spesso il clock 2 salta.
- **Smoothness** (Step): grandezza massima dei passi; le due walk vanno in senso opposto (una fa passi piccoli quando l'altra li fa grandi).
- **pw** (Width): durata dei gate di clock.
- Trigger: rilancia la moneta e fa ripartire i clock; in AD e AR i clock si fermano dopo un ciclo (AR: quando il gate si chiude).
- Freeze: ferma i clock.

## Controlli

| Sezione | Controlli |
|---|---|
| Drunks | Ramp (AD, Loop, AR), Sync, Trig, Freeze, Rate (0.02–40 Hz), Interp, Random, Step, Width |
| Outputs | display delle 4 uscite, Ratio (1/16…16 cicli per battito, con Sync), Amount (0–1, su tutte e 4), Thresh (−60…0 dB, solo Audio) |
| Map | 4 tasti Map con il nome del parametro, Depth −100…+100 % per ciascuno |

Uscite: **1** Walk 1, **2** Walk 2, **3** Clock 1, **4** Clock 2 (scritto anche nel pannello).

## Come funziona

- **Pitch:** `pak` di Sync, Rate e Ratio, poi un `expr`:
  - senza Sync: 12 · log2(Rate / 8.1758);
  - con Sync: 48 + 4 · k + 2 · segno(k), dove k = Ratio − 11 (così cade al centro della fascia del rapporto).
  
  Sync passa prima all'oggetto (ingresso 7) e poi al `pak`, così il pitch arriva già nel modo giusto.
- **Sync:** il clock è `phasor~ 4n @lock 1` (un impulso per battito, segue il trasporto di Live), moltiplicato per Sync.
- **Gate (Trig):** come in `cex_mod_TideMod` (note con un buco di un campione a ogni nota nuova, oppure transienti sopra Thresh), più il tasto Trig.
- **Uscite:** walk 1 portata a −1…1 (× 2 − 1), walk 2 così com'è, clock 0/1; `clip~ −1 1`, × Amount, × Depth della slot, poi `live.modulate~` con mappatura persistente.
- **Map e display:** gli stessi script di `cex_mod_TideMod` (`*_tidemap.js`, `*_tidescope.js`).

## Modelli (v2)

- Motore: `other/models.genexpr` (gen~, codice nostro). Riceve anche le quattro uscite di Two Drunks: con il modello Drunks le lascia passare identiche.
- Il clock è Rate, oppure il battito di Live × Ratio con Sync; Ramp, Trig e Freeze valgono per tutti i modelli.
- **Bernoulli:** Random = probabilità che il passo tocchi a Walk 2 (0.5 = moneta equa). Passi casuali fino a ±2 × Step, ripiegati dentro −1…1.
- **Urn:** 2 + Step × 14 livelli equidistanti. Estrazione senza ripetizioni; Random = probabilità di rimettere il livello. Walk 2 ha un'urna sua e pesca quando la prima si riempie.
- **Lorenz:** σ 10, ρ 28, β 8/3; 0.35 unità di tempo per ciclo. Uscite x e z, Random = ritardo del clock fino al 45 % del ciclo secondo x: il clock non perde mai il tempo.
- **Macro:** Random = Complex (metà in Bernoulli, perché la moneta più imprevedibile è quella equa), Step = 0.1 + 0.9 × Complex. I valori dei due dial non cambiano.

## Quantize (v2)

- Motore: `cex_audio_Filter/other/quantmod.genexpr` (gen~, codice nostro, condiviso da TideMod e RandomMod), tra Depth e `live.modulate~`. Con tutti i Q spenti il segnale passa identico.
- Con Q acceso −1…1 vale −oct…+oct ottave. Il motore trova la nota della scala sotto e quella sopra; **Soft** è la parte di strada tra le due usata per il glissato.
- Lo script `*_quantmap.js` manda al motore:
  - la maschera della scala (dal menu o da `scale_intervals` del set di Live);
  - la larghezza in semitoni del parametro mappato, letta da come Live ne scrive i valori: "st", note, oppure Hz se la manopola è logaritmica (il punto di mezzo è la media geometrica). Negli altri casi manda 0 e le ottave riempiono tutto il parametro.
- Parametri: Q 1–4, Scale, Soft, Oct (valori di partenza: spenti, Live scale, 0.00, 2).
- Gli oggetti aggiunti dalla v2 hanno id da `obj-1001` in su: quelli della v1, comprese le quattro `live.modulate~`, tengono il loro.
- Gli snapshot salvati con la v1 si leggono ancora (i valori nuovi vanno in fondo alla lista).
- Launchpad: colonna destra, tasti 2–5 = Q 1–4. Roto-Control: pagina *Quantize*.

## Flow: Evolve e Breath (v3)

- Idea da AMBIENTWS (senza licenza): codice scritto da zero. Lo script `*_flow.js` decide, ogni 30 ms; il segnale lo tratta `other/breath.genexpr` (gen~).
- **Evolve:** ogni comando ha una posizione u (0–1) che scivola verso mete casuali; un viaggio dura Time × 0.6–1.4. La patch calcola il valore da u e dalla fascia attorno alla manopola, ampia ±Evolve e tagliata ai limiti (Rate: ±3 ottave al 100 %). Con Evolve a 0 il valore è esattamente quello della manopola, e le automazioni passano senza lo script.
  - Random e Step si muovono dopo Macro, quindi anche quando li guida Complex.
  - Con il modello Urn, se Evolve muove Step cambia il numero di livelli e l'urna riparte: se non lo vuoi, spegni Step.
- **Breath:** fra un silenzio e l'altro 75 − 60 × Breath secondi, ± 30 %. Il silenzio dura Fade + Length, poi le uscite tornano in Fade secondi.
- **Zero / Hold** si legge quando il silenzio comincia. Il gen~ sta prima di Amount, Depth e Quantize; a zero il parametro mappato torna al suo valore anche con Q acceso.
- **Breathe** non è un parametro di Live: si accende anche nei silenzi automatici e non deve sporcare l'Undo.

## Interfaccia

- **A Panel:** Drunks · Outputs (display, Ratio, Amount, Thresh) · Map.
- **B Performance:** pad XY Interp × Random, fader Rate (esponenziale), Step, Width, Amount, tasti Trig e Freeze, Ramp, Sync, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: AD, Loop, AR, —, Sync, —, Freeze (tenuto), Trig (tenuto, rosso).
- Righe 2–3: Rate in 16 passi (scala esponenziale).
- Righe 4–8: pad XY 8×5 Interp × Random (layout A) oppure 40 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 6 = Breathe (v3), 7 = Clear, 8 = Save.
- Trig e Freeze non vengono salvati negli snapshot; le mappature nemmeno.

## Roto-Control (Learn)

- Pagina **Drunks:** Rate, Interp, Random, Step, Width, Ramp, Sync, Freeze.
- Pagina **Map:** Depth 1–4, Amount, Ratio, Trig (e Thresh nella versione Audio).
- Pagine **Flow** (Evolve, Time, Breath, Length, Fade, Breath Mode) ed **Evolve** (Ev Rate, Interp, Random, Step, Width), dalla v3.

## File

| File | Cosa |
|---|---|
| `cex_midi_RandomMod.amxd` | MIDI effect |
| `cex_audio_RandomMod.amxd` | audio effect |
| `rm_*.js`, `ra_*.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Compilati `vb.mi.twodrunks~` e `vb.mi.twobumps~`; Two Bumps è un oscillatore e va in un instrument a parte. Mockup A/B approvati. |
| 13/12/2026 | v1 costruita con il generatore di `cex_mod_TideMod` (parti comuni dei modulatori spostate in funzioni condivise) e provata in Max. |
| 13/12/2026 | Provato in Live: tutto ok. |
| 19/12/2026 | v2 costruita: modelli Bernoulli, Urn e Lorenz, Macro e Complex, Quantize per uscita. Simulata e provata in Max (MIDI e Audio); poi in Live: funziona. |
| 22/12/2026 | v3: pannello Flow con Evolve e Breath (664 → 818 px), cerchietto di Evolve sul pad XY. In simulazione: Breath al 40 % un silenzio ogni 51 s in media, snapshot di v1 e v2 ancora leggibili. In Max, registrando prima e dopo: fuori dai silenzi segnale identico, Zero arriva a 0, Hold resta fermo, nessun NaN. Provata in Live dall'utente: funziona. |
| 24/12/2026 | Meno CPU per la grafica: l'oscilloscopio si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
