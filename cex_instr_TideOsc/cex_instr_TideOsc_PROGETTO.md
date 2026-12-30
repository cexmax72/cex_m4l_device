# cex_instr_TideOsc v4 — progetto

Instrument Max for Live costruito sull'oscillatore di Tides 2 (generatore di rampe di Émilie Gillet, codice MIT): una forma d'onda sola, scolpita da Shape, Slope e Smooth, con un inviluppo di modulazione che la muove. Nome proprio: non usa il marchio né il nome del modulo.

**Stato (22/12/2026): completo.** Ultima verifica: v4 provata in Max e in Live: funziona.

## Motore: vb.mi.tds.osc~

- Compilato da `D:\Musica Elettronica\Strumenti\vb.mi-dev` (CMake rigenerato, poi MSBuild Release x64) e installato in `Documenti\Max 9\Packages\vb.mi\externals`.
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

## v3: Output Phase e LFO

Il device è largo 936 pixel: il pannello *LFO* è a destra, uguale nei due layout; il pannello Chord diventa *Output*.

- **cex.tide4~** (nostro, in `cex_externals/source/projects/cex.tide4_tilde`): è `vb.mi.tds.osc~` con le quattro uscite del modo SLOPE_PHASE di Tides 2 riattivate. Il codice è MIT (Émilie Gillet, Volker Böhm).
  - Una sola rampa e quattro sagomatori: l'uscita *j* legge la rampa spostata di −*j*·shift/3 di giro (ingresso 4, `shift` 0–1, 0,5 = nessuno spostamento).
  - `outputs 1` calcola solo l'uscita 0, che è identica campione per campione a `vb.mi.tds.osc~` (provato in Max: differenza 0). `outputs 4` le calcola tutte; `reset` riparte da capo.
  - Con shift 1 le uscite sono a 120°, 240° e 360° (misurate in Max). La copia sta accanto al device (`cex.tide4~.mxe64`) e finisce nella copia congelata.
- **Output Off | Chord | Phase:** è lo stesso parametro *Chord* della v2 (0 e 1 come prima), diventato un tab a tre valori: set e istantanee della v2 non cambiano.
  - `to_output.js` (dal modello `templates/tideoutput.js`) manda all'allocatore `chord 0/1` e il set di rapporti, e alle voci `tphase` e `tshift`.
  - **Phase:** una voce per nota. La voce manda `outputs 4` all'oscillatore e un gen~ distribuisce le quattro copie in stereo, a −w, −w/3, +w/3 e +w (potenza costante; w = Width).
  - Con Shift 0 e Width 0 il livello è quello di una copia sola.
  - Shift dà 6° di distanza fra le copie per passo, fino a 60°. A 90° la fondamentale delle quattro copie sommate si annulla; già a 60° il livello cala di circa 7 dB, perché le copie in parte si cancellano. In Phase Detune è spento.
- **LFO:** uno solo per tutte le voci, nel patch principale (`phasor~` libero o a tempo con `to_lfosync.js`). Forme Sine, Tri, Saw, Sq e S&H; arriva alle voci con `send~ ---tolfo`.
  - Ogni voce lo moltiplica per **Shape**, **Slope** e **Smooth** (−1…+1) e lo somma agli ingressi a segnale dell'oscillatore, insieme all'inviluppo di modulazione.
  - **Shift**, in Phase, va all'ingresso dello sfasamento: a 1, fino a 60° in più o in meno. In Chord, l'LFO letto ogni 30 ms sposta il set di rapporti di 10 passi a 1: le note tenute cambiano accordo in legato.
  - Il disegnino della forma viene da `so_lfopic.js` di ShapeOsc v3. Con Sync acceso il dial Rate diventa grigio.
- **Id degli oggetti:** quelli nuovi della v3 hanno id da 2001, perché quelli della v1 e della v2 restano uguali (confrontati con la v2).
- **Snapshot:** LFO Rate, la forma e le quattro quantità sono in fondo. Quelli della v1 (20 valori) e della v2 (24) si caricano con l'LFO spento; Sync e Div non ci sono.
- **Launchpad:** il secondo tasto a destra passa da Off a Chord a Phase. Il quinto ha una terza pagina dei fader (LFO Rate, LFO > Shape, LFO > Shift) ed è arancione in quella pagina.
- **Roto-Control:** pagina *Output · LFO* (Output, Shift, Width, LFO Rate, LFO > Shape, LFO > Slope, LFO > Smooth, LFO > Shift).

## v4: Octave (stretch dell'ottava)

- Casella **Oct** (parametro *Octave*), da −20 a +20 cent per ottava, parte a 0. Sta in alto in Play · Out (A) e in Mod · Amp · Out (B).
- Altezza = 60 + (nota − 60) × (1 + Oct / 1200): C3 resta fermo, le altre note si allontanano in proporzione. Con +4, C5 sale di 8 cent. Si calcola prima di Transp, Fine e Bend, nello script `*_alloc.js`; le note tenute seguono la casella.
- Vale anche per le note del modo Chord; in Phase le quattro copie hanno la stessa altezza, quindi si sposta la nota intera.
- **Roto-Control:** pagina *Tuning*. **Snapshot:** quelli delle versioni precedenti si caricano con Oct a 0.
- **Prove:** in simulazione, con Oct a 0 i messaggi alle voci sono identici alla v3 (200 sequenze casuali). In Max, con +20, C5 sale di circa 40 cent e C1 scende di circa 40 (scarto massimo 1,2 cent).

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
| 21/12/2026 | v3 (Output Phase con `cex.tide4~` e LFO): mockup approvato, costruita. In Max: l'uscita 0 di `cex.tide4~` è identica a `vb.mi.tds.osc~`, le copie sono sfasate come previsto; Phase stereo (L−R −24 dB con Width 0,8), l'LFO su Shift fa girare le copie e in Chord cambia accordo a tempo; snapshot e Launchpad in simulazione; layout A e B. |
| 21/12/2026 | v3 provata in Live dall'utente: tutto ok. Completo. |
| 22/12/2026 | v4 (Octave, stretch dell'ottava): mockup approvato, costruita, provata in simulazione e in Max, poi in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il motore della voce si spegne (`mute~`, codice comune in `riposo.js`) quando la voce è muta e si riaccende prima della nota; inviluppi e LFO restano accesi. In Max, 24 voci ferme: indicatore di CPU da 15 a 7 (2 a vuoto). Vecchia e nuova voce registrate insieme: stesso attacco, stessi livelli, code intere. Provato in Live dall'utente: tutto ok. |
