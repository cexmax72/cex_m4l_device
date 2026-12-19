# cex_instr_TideOsc v2 — progetto

Instrument Max for Live costruito sull'oscillatore di Tides 2 (generatore di rampe di Émilie Gillet, codice MIT): una forma d'onda sola, scolpita da Shape, Slope e Smooth, con un inviluppo di modulazione che la muove. Nome proprio: non usa il marchio né il nome del modulo.

**Stato (19/12/2026): completo.** Ultima verifica: v2 provata in Max e in Live: funziona.

## Motore: vb.mi.tds.osc~

- Compilato da `X:\Strumenti\vb.mi-dev` (CMake rigenerato, poi MSBuild Release x64) e installato in `Documenti\Max 9\Packages\vb.mi\externals`.
- È il `PolySlopeGenerator` di Tides 2 in modo LOOPING e uscita SLOPE_PHASE, con un'uscita sola (±1).
- Ingressi a segnale (si sommano al valore impostato con un float o un messaggio):
  0. frequenza in **Hz** (`freq`);
  1. Shape (`shape`, 0–1);
  2. Slope (`slope`, 0–1): è la larghezza della rampa (pw), cioè il rapporto salita/discesa;
  3. Smooth (`smooth`, 0–1): sotto 0,5 un filtro passa-basso, sopra 0,5 un wavefolder.
- Attributo `range`: 0 control, 1 audio. Il device usa `@range 1`.
- Legge gli ingressi a segnale una volta ogni 8 campioni. Nessun inviluppo, nessun gate.

## Come funziona

- **Voci**: `poly~ to_voice 4` con l'allocatore di cex_instr_MacroVoice (Voices 1–4, default 4).
- **Pitch**: nota MIDI + Transp + Fine + bend → `line~` (Glide) → `mtof~` → ingresso frequenza. Il valore fisso `freq` è messo a 0 al caricamento.
- **Amp**: `adsr~` (Attack, Decay, Sustain, Release); la velocity fissa il livello del trigger, scalata da Velo.
- **Mod env**: un secondo `adsr~` con sustain 0 (Attack, Decay; il release segue il Decay). Il segnale passa per Mod Amt e poi per tre dosaggi bipolari (> Shape, > Slope, > Smooth) che vanno sugli ingressi a segnale del motore.
- **Preset rapidi** (tab Wave, nascosto: non è un parametro salvato né automatizzabile): Saw (0,5 / 0 / 0,5), Tri (0,5 / 0,5 / 0,5), Pulse (1 / 0,5 / 0,5), Fold (0,5 / 0,5 / 0,85) per Shape / Slope / Smooth.
- **Display Wave**: disegno approssimato della forma calcolato nello script (`to_wave.js`); le curve vere sono tabelle del motore.

## Layout

- **A · Panel**: Wave (display, Shape, Slope, Smooth, Fine, preset), Mod env (Attack, Decay, Mod Amt, > Shape, > Slope, > Smooth), Amp (display ADSR e quattro dial), Play · Out (Transp, Glide, Bend, Velo, Voices, Level, pulsante Launchpad).
- **B · Performance**: display grande e preset; pad XY Shape × Slope con il fader di Smooth; display ADSR, Attack, Release, Mod Amt, Decay, Sustain, Transp, Velo, Level.
- Rispetto al mockup, nel layout A il terzo dial della prima riga di Mod env è Mod Amt (al posto di Velo, che è già in Play · Out).

## Launchpad Mini MK3

- **Riga 1**: pad 1–4 i preset Saw, Tri, Pulse, Fold (il pad dell'ultimo scelto è bianco); pad 5–8 Voices 1–4.
- **Righe 2–4**: fader orizzontali (8 passi) per Shape, Slope e Smooth.
- **Righe 5–8**: tastiera nella scala del Live set, in tutti e due i layout; con il tasto scena 6 diventano i 32 snapshot.
- Tasti scena: 1 = layout, 3–4 = ottava (tastiera), 6 = tastiera/snapshot, 7 = Clear, 8 = Save (snapshot).

## Roto-Control (Learn)

- **Pagina Wave · Mod**: Shape, Slope, Smooth, Mod Amt, Mod Attack, Mod Decay, Shape Mod, Smooth Mod.
- **Pagina Amp · Out**: Attack, Decay, Sustain, Release, Slope Mod, Transp, Glide, Level.

## v2: Chord: accordi a intonazione naturale con i rapporti di Tides 2

Il device è largo 784 pixel: il pannello nuovo è a destra, uguale nei due layout, e il resto non si è spostato.

- `to_alloc.js` viene dal modello nuovo `other/templates/chordalloc.js` (argomenti `16 4 ji`), comune a ShapeOsc e Wavetable: gruppi fissi di voci consecutive, un gruppo per nota.
- `poly~` ha 16 voci: con Chord spento le 12 in più sono spente (`mute`), dopo aver portato il guadagno a 0 perché la coda di una nota non torni quando si riaccendono.
- Con Chord spento i messaggi alle voci sono identici alla v1 (20 sequenze casuali confrontate).
- I rapporti sono `audio_ratio_table_` di `tides2/poly_slope_generator.cc` (MIT). L'oggetto non è ricompilato, quindi il modo Phase del modulo non c'è.
- Ogni voce ha due uscite (`place <pan> <guadagno>`); con 4 note il livello è la metà per voce.
- Parametri nuovi: Chord, Shift, Detune, Width. Negli snapshot sono in fondo: quelli della v1 si caricano con Chord spento.
- **Launchpad:** secondo tasto della colonna destra Chord acceso/spento, quinto tasto seconda pagina dei fader (Shift, Detune, Width).
- **Roto-Control:** pagina *Chord* (Chord, Shift, Detune, Width, Shape, Slope, Smooth, Level).

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.tds.osc~`, studio del motore, mockup A/B approvati. |
| 12/12/2026 | v1 costruita e provata in Max: suona (picchi 0,75–0,93 con 4 note), i quattro preset danno le forme attese allo scope, layout A e B come nei mockup. |
| 12/12/2026 | Provata in Live: funziona. |
| 12/12/2026 | Segnato come completo. |
| 19/12/2026 | v2 (Chord: accordi a intonazione naturale con i rapporti di Tides 2): mockup approvato, costruita. In Max: spento/1 copia i due canali sono uguali, acceso le altezze e i livelli sono quelli attesi; snapshot della v1 caricati correttamente; Launchpad provato in simulazione. Poi provata in Live dall'utente: funziona. Completo. |

## Note di costruzione

- Generatore condiviso con cex_instr_Wavetable e cex_instr_HarmOsc: `other/genera_device.js` (`node genera_device.js tide` per questo solo). Scrive `cex_instr_TideOsc.amxd`, `to_voice.maxpat`, gli script `to_*.js` dai modelli in `other/templates/` e la tabella dei layout.
- Le voci sono sempre 4 in `poly~` (Voices limita solo l'allocazione).
- Provata in Live dall'utente: funziona.
