# cex_mod_TideMod v2 — progetto

Modulatore Max for Live basato su Tides 2 (generatore di rampe "poly slope"): 4 uscite che modulano 4 parametri qualsiasi di Live, come il device LFO di Live. Ci sono due versioni, con gli stessi controlli:

| Device | Tipo | Cosa fa partire AD/AR | Cosa passa |
|---|---|---|---|
| `cex_midi_TideMod.amxd` | MIDI effect | le note della traccia (ogni nota riparte, anche legata) | il MIDI, verso lo strumento |
| `cex_audio_TideMod.amxd` | Audio effect | i transienti dell'audio sopra la soglia Thresh | l'audio, invariato |

Il nome della versione è scritto nell'interfaccia ("Tides · MIDI" / "Tides · Audio", "Performance · MIDI" / "Performance · Audio").

**Stato (19/12/2026): v2 completa, provata in Max e in Live.**

**Stato (13/12/2026): v1 completa, provata in Live con tutte e due le versioni (Map e mappature salvate, note, transienti, Sync, Launchpad, Roto-Control).**
- In Max le 4 uscite girano in modo Loop/Phase e il display le mostra.
- La console non ha errori.
- I layout A e B sono come nei mockup.

Device gemelli (stesso generatore): `cex_mod_RandomMod`, che condivide gate, uscite, Map e display (funzioni `modGate`, `modOuts`, `modExtras`), e gli audio effect di `cex_audio_Filter/other/`.

## Motore: vb.mi.tds~

- 7 ingressi signal:
  - 1–5: Frequency, Shape, Slope, Smoothness, Shift/Level;
  - 6: trigger/gate;
  - 7: clock.
- 4 uscite signal.
- Messaggi `freq` (Hz), `shape`, `slope`, `smooth`, `shift`, `ratio` (0–18).
- Attributi `ramp_mode` (0 AD, 1 Loop, 2 AR), `output_mode` (0 Gates, 1 Amplitude, 2 Phase, 3 Frequency), `range` (0 control, 1 audio; il device usa control).
- Un intero nell'ingresso 6 accende l'uso del trigger, uno nell'ingresso 7 quello del clock.
- Le uscite sono i volt del modulo × 0.1:
  - Loop è bipolare, ±0.5;
  - AD e AR sono unipolari, da 0 a 0.8.

  Il device le moltiplica per 2 (Loop) o per 1.25 (AD/AR) e le limita a −1…1.
- Compilato senza modifiche dal sorgente di vb.mi.

### Cosa fanno le 4 uscite (Output)

- **Gates:** 1 = la rampa con la forma scelta, 2 = la rampa grezza, 3 = gate di fine salita (EOA), 4 = gate di fine discesa (EOR).
- **Ampl:** la stessa forma con 4 ampiezze diverse; Shift decide come si distribuiscono.
- **Phase:** la stessa forma con 4 fasi diverse; Shift è lo sfasamento.
- **Freq:** 4 rapporti di frequenza; Shift sceglie quali.

## Controlli

| Sezione | Controlli |
|---|---|
| Tides | Ramp (AD, Loop, AR), Sync, Trig, Rate (0.02–40 Hz), Shape, Slope, Smooth, Shift, Output (Gates, Ampl, Phase, Freq) |
| Outputs | display delle 4 uscite, Ratio (1/16…16 cicli per battito, con Sync), Amount (0–1, su tutte e 4), Thresh (−60…0 dB, solo Audio) |
| Map | 4 tasti Map con il nome del parametro, Depth −100…+100 % per ciascuno |

## Come funziona

- **Gate:**
  - MIDI: `midiparse` e `borax` contano le note tenute; ogni nota nuova fa un buco di un campione nel gate, così anche le note legate ripartono.
  - Audio: inviluppo di |L| + |R| (`slide~`), poi un confronto con Thresh.
  
  In tutte e due il tasto Trig si somma al gate. Sullo schermo Trig è un interruttore: acceso = gate tenuto. Dal Launchpad è momentaneo.
- **Sync:** il clock è `phasor~ 4n @lock 1` (un impulso per battito, segue il trasporto di Live). Ratio decide quanti cicli per battito. Con Sync spento comanda Rate.
- **Uscite:** × 2 o × 1.25 secondo Ramp, `clip~ −1 1`, × Amount, × Depth della slot, poi `live.modulate~`.
- **Map:** ogni slot ha un `live.map` (sceglie il parametro con il mouse) e un `live.modulate~` con mappatura persistente (`_persistence 1`: Live salva il parametro con il set). Lo script `*_tidemap.js` gestisce i tasti:
  - libero → si mette in ascolto ("click a parameter");
  - in ascolto → annulla;
  - mappato → toglie la mappatura.
  
  All'avvio chiede ai `live.modulate~` il parametro salvato e ne mostra il nome (device · parametro).
- **Display:** 4 `snapshot~` 30 volte al secondo, rullo di circa 4.6 secondi per uscita.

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

## Interfaccia

- **A Panel:** Tides · Outputs (display, Ratio, Amount, Thresh) · Map.
- **B Performance:** pad XY Shape × Slope, fader Rate (esponenziale), Smooth, Shift, Amount, tasto Trig grande, Ramp, Sync, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: AD, Loop, AR, Gates, Ampl, Phase, Freq, Trig (rosso, momentaneo).
- Righe 2–3: Rate in 16 passi (scala esponenziale).
- Righe 4–8: pad XY 8×5 Shape × Slope (layout A) oppure 40 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.
- Trig non viene salvato negli snapshot; le mappature nemmeno.

## Roto-Control (Learn)

- Pagina **Tides:** Rate, Shape, Slope, Smooth, Shift, Ramp, Output, Sync.
- Pagina **Map:** Depth 1–4, Amount, Ratio, Trig (e Thresh nella versione Audio).

## File

| File | Cosa |
|---|---|
| `cex_midi_TideMod.amxd` | MIDI effect |
| `cex_audio_TideMod.amxd` | audio effect |
| `tm_*.js`, `ta_*.js` | script generati dai modelli in `cex_audio_Filter/other/templates` (anche i nuovi `tidescope.js` e `tidemap.js`) |

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Compilato `vb.mi.tds~`; mockup A/B approvati; scelte due versioni, MIDI e Audio. |
| 13/12/2026 | v1 costruita con il generatore degli audio effect (esteso per MIDI effect e modulatori) e provata in Max. |
| 13/12/2026 | Provato in Live: tutto ok. |
| 19/12/2026 | v2 costruita: Quantize per uscita. Simulata e provata in Max (MIDI e Audio); poi in Live: funziona. |
| 13/12/2026 | Le parti comuni con `cex_mod_RandomMod` spostate in funzioni condivise del generatore; il device rigenerato è uguale. |
| 24/12/2026 | Meno CPU per la grafica: l'oscilloscopio si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
