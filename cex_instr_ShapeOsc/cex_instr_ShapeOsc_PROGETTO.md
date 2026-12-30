# cex_instr_ShapeOsc v4 — progetto

Instrument Max for Live ispirato a Braids (macro-oscillatore di Émilie Gillet, codice MIT). Nome proprio: non usa il marchio né il nome del modulo.

**Stato (22/12/2026): completo.** Ultima verifica: v4 provata in Max e in Live: funziona.

## Motore: vb.mi.brds~

- Compilato da `D:\Musica Elettronica\Strumenti\vb.mi-dev` (MSBuild, Release x64) e installato in `Documenti\Max 9\Packages\vb.mi\externals`.
- Gira internamente a 96 kHz, a blocchi di 32 campioni, e ricampiona alla frequenza di Live (`resamp 1`).
- Ingressi (5, signal o float):
  0. V/oct, `bang` = trigger, float = nota MIDI;
  1. Timbre (float 0–1, più CV);
  2. Color (float 0–1, più CV);
  3. Model CV (si somma all'attributo `model`);
  4. trigger.
- Uscita: 1 segnale mono.
- Messaggi: `timbre`, `color`, `note`, `coarse` (±4 ottave), `bang`.
- Attributi: `model` (0–47), `scale` (49 scale, comprese quelle indiane), `root` (0–11), `drift` (0–15), `auto_trig` (strike a ogni nota), `resamp`.
- Limiti trovati nel sorgente:
  - **nessun inviluppo né VCA**: l'oscillatore suona sempre; i modelli percussivi (PLUK, BELL, DRUM, KICK, SNAR…) decadono da soli dopo uno strike;
  - decimazione, riduzione dei bit e "signature" sono commentate nel wrapper: le rifaccio nel device con `degrade~`;
  - il modello si cambia solo con l'attributo (`model N`), non con un messaggio.

## Come funziona

- **Polifonia**: `poly~` da 1 a 8 voci, con lo stesso allocatore di cex_instr_MacroVoice (`*_alloc.js`).
- **Model**: 48 modelli raggruppati in 9 famiglie (Analog 0–8, Triple 9–13, Digital 14–20, Formant 21–23, FM 24–27, Physical 28–33, Drum 34–36, Wave 37–40, Noise 41–47). Per ogni modello un suggerimento dice cosa fanno Timbre e Color.
- **Envelope**: ADSR più VCA nel device, con tre modi:
  - **ADSR**: inviluppo classico su gate;
  - **Strike**: solo trigger, il suono lo decide il modello (adatto alle percussioni), con Release come taglio finale;
  - **Drone**: VCA aperto, la nota cambia solo l'altezza.
- **Env›T / Env›C**: quanto l'inviluppo modula Timbre e Color (come la modulazione interna dei firmware successivi di Braids).
- **Pitch**: Coarse ±24 st, Fine ±100 ct, Drift (jitter del VCO), Glide, quantizzatore Scale + Root.
- **Lo-fi**: Rate (96k → 4k) e Bits (16 → 2) con `degrade~`.
- **Out**: Level, Velo (velocity sul VCA), Voices, Bend.

## Layout

- **A**: Model (famiglie, ◀ ▶, nome e suggerimento), Tone, Envelope, Pitch, Lo-fi, Out.
- **B** (v2, 12/12/2026): colonna delle 9 famiglie; i modelli della famiglia scelta in tasti grandi (al massimo 3×3) con il nome completo e il suggerimento Timbre/Color; pad XY Timbre/Color con Env›T ed Env›C; Attack, Decay, Level. La griglia completa dei 48 modelli resta solo sul Launchpad.
- Selettore A/B e pulsante Launchpad nella barra in alto, come negli altri device.

## Launchpad Mini MK3

- **Righe 1–6**: i 48 modelli, uno per pad, colorati per famiglia; il modello attivo è acceso pieno.
- **Righe 7–8**:
  - fader orizzontali per Timbre e Color, in tutti e due i layout;
  - con il tasto scena 6: 16 snapshot.
- Tasti scena: 1 = layout, 6 = fader/snapshot, 7 = Clear, 8 = Save (come negli altri device).

## Roto-Control (Learn)

- **Pagina Tone**: Model, Timbre, Color, Env›T, Env›C, Coarse, Fine, Drift.
- **Pagina Env/Out**: Attack, Decay, Sustain, Release, Rate, Bits, Level, Glide.

## v2: Chord: accordi da una nota (14 tipi, 2–4 note, nella scala)

Il device è largo 784 pixel: il pannello nuovo è a destra, uguale nei due layout, e il resto non si è spostato.

- `so_alloc.js` viene dal modello comune `cex_instr_TideOsc/other/templates/chordalloc.js` (argomenti `8 8 et`): gruppi fissi di voci consecutive, un gruppo per nota.
- Con Chord spento i messaggi alle voci sono identici alla v1 (20 sequenze casuali confrontate).
- L'allocatore riceve anche Scale, Root e Coarse, per scegliere le note sui gradi della scala: le tabelle sono quelle di `braids/quantizer_scales.h` (MIT).
- Ogni voce ha due uscite: `place <pan> <guadagno>` regola sinistra e destra; con N note il livello è 1/√N. `degrade~` è doppio (stereo).
- Parametri nuovi: Chord, Chord Type, Chord Notes, Detune, Width. Negli snapshot sono in fondo: quelli della v1 si caricano con Chord spento.
- **Launchpad:** secondo tasto della colonna destra Chord acceso/spento, quinto tasto seconda pagina dei fader (tipo di accordo e Width).
- **Roto-Control:** pagina *Chord* (Chord, Chord Type, Chord Notes, Detune, Width, Timbre, Color, Level).

## v3: LFO e Pitch Env

Il device è largo 936 pixel: il pannello nuovo *LFO · Pitch Env* è a destra del Chord, uguale nei due layout, e il resto non si è spostato.

- **LFO:** uno solo per tutte le voci, nel patch principale. Con Sync resta allineato al tempo e le note di un accordo si muovono insieme.
  - Gira con `phasor~` in Hz (**Rate**, 0,01–40 Hz), oppure a tempo di Live con **Sync** e **Div**. `so_lfosync.js` viene dal modello comune `lfosync.js` e accende il lock solo con Sync.
  - Con Sync acceso il dial Rate diventa grigio.
  - **Forme:** Sine, Tri, Saw, Sq, S&H (`noise~` campionato a ogni giro). Un disegnino (`so_lfopic.js`) mostra la forma scelta.
  - Arriva alle voci come segnale (`send~ ---solfo`). Ogni voce lo moltiplica per **Timbre** e **Color** (0–1) e lo somma agli ingressi CV di Braids, insieme a Env›T ed Env›C. Con **Pitch** (±12 st) va all'altezza.
- **Pitch Env:** in ogni voce, a ogni nota (non in legato). `so_voice.js` porta un `line~` da 1 a 0 in **Decay** (1–2000 ms); la voce lo eleva al cubo (prima una caduta veloce, poi più lenta) e lo moltiplica per **Amount** (±48 st).
  - Il Decay è suo e non dipende dall'ADSR, perché nei modelli percussivi la caduta d'altezza è molto più corta dell'inviluppo del volume.
  - Funziona anche nel modo Strike.
- **Altezza in V/ottava:** LFO>Pitch e Pitch Env si sommano e arrivano al primo ingresso di `vb.mi.brds~` come segnale (1 = 12 st). Il motore lo somma alla nota prima del quantizzatore: con Scale accesa anche il vibrato viene quantizzato.
  - Nel sorgente di vb.mi un segnale su quell'ingresso fa credere al motore che sia collegato quello del trigger. Il colpo mandato con il bang resta: in Max il Kick in Strike suona a ogni nota.
- **A 0 è la v2:** con le tre quantità dell'LFO e Amount a 0 il suono resta quello della v2.
- **Snapshot:** i parametri nuovi (Rate, forma, Timbre, Color, Pitch, Amount, Decay) sono in fondo. Quelli della v1 (22 valori) e della v2 (27) si caricano con tutto spento. Sync e Div non sono negli snapshot, come negli altri instrument.
- **Launchpad:** il quinto tasto della colonna destra ha una terza pagina dei due fader, con LFO Rate (curva come il dial) e Pitch Env Amount (da −48 a +48); il tasto è arancione in questa pagina.
- **Roto-Control:** pagina *LFO · Pitch* (LFO Rate, LFO Shape, LFO Timbre, LFO Color, LFO Pitch, PEnv Amount, PEnv Decay, LFO Sync).

## v4: Octave (stretch dell'ottava)

- Casella **Oct** (parametro *Octave*), da −20 a +20 cent per ottava, parte a 0. Sta accanto a Pitch (A) e in alto in Envelope (B).
- Altezza = 60 + (nota − 60) × (1 + Oct / 1200): C3 resta fermo, le altre note si allontanano in proporzione. Con +4, C5 sale di 8 cent. Si calcola prima di Transp (Coarse), Fine e Bend, nello script `*_alloc.js`; le note tenute seguono la casella.
- Vale anche per le note di Chord.
- **Con Scale accesa non agisce** e la casella è grigia: il quantizzatore di `vb.mi.brds~` riporterebbe ogni nota sulla scala.
- **Roto-Control:** pagina *Tuning*. **Snapshot:** quelli delle versioni precedenti si caricano con Oct a 0.
- **Prove:** in simulazione, con Oct a 0 i messaggi alle voci sono identici alla v3 (200 sequenze casuali). In Max, con +20, C5 sale di circa 40 cent e C1 scende di circa 40 (scarto massimo 1,2 cent).

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.brds~`, studio del motore, mockup A/B. |
| 12/12/2026 | Mockup B rifatto: famiglie in colonna e modelli della famiglia scelta in tasti grandi, al posto della griglia da 48. |
| 12/12/2026 | Mockup approvati; v1 costruita e provata in Max. |
| 12/12/2026 | Provata in Live: funziona. |
| 12/12/2026 | Segnato come completo. |
| 19/12/2026 | v2 (Chord: accordi da una nota (14 tipi, 2–4 note, nella scala)): mockup approvato, costruita. In Max: spento/1 copia i due canali sono uguali, acceso le altezze e i livelli sono quelli attesi; snapshot della v1 caricati correttamente; Launchpad provato in simulazione. Poi provata in Live dall'utente: funziona. Completo. |

## Note di costruzione

- Il generatore è `other/genera_device.js` (stesso builder di cex_instr_MacroVoice); scrive `cex_instr_ShapeOsc.amxd`, `so_voice.maxpat` e la tabella dei layout in `so_layout.js`.
- Voce (`so_voice.maxpat`, dentro `poly~ so_voice 8`): `so_voice.js` → `line` → `note` di `vb.mi.brds~`, con `auto_trig 0` e uno strike (bang) a ogni nota; due `line~`, "env" (modula Timbre e Color negli ingressi signal 1 e 2) e "vca" (guadagno d'uscita).
- Lo-fi nel patch principale: `degrade~`, con Rate diviso per la frequenza di campionamento di Live (`dspstate~`).
- Il selettore dei modelli è un solo `v8ui` (`so_modsel.js`) che si disegna in due modi: `so_layout.js` gli manda `tall 0/1` a ogni cambio di layout, e lui usa `mgraphics.size` (in presentazione la dimensione non è quella del patching rect).
- I suggerimenti di Timbre e Color sono brevi e presi dal manuale di Braids a memoria: alcuni sono approssimativi.
- Nelle prove in Max, più patch di prova aperte insieme si disturbano: fuori da Live i nomi `---` delle send/receive non sono unici. In Live ogni device ha i suoi.
| 21/12/2026 | v3 (LFO con Sync e Div su Timbre, Color e altezza; Pitch Env per nota): mockup approvato, costruita. Launchpad in simulazione (snapshot di v1 e v2, terza pagina dei fader). In Max: vibrato di ±2 st a 5 Hz, Pitch Env +24 st che torna alla nota in circa 120 ms, Kick in Strike a ogni nota, LFO S&H a tempo su Timbre, CPU 5–10 %, layout A e B. |
| 21/12/2026 | v3 provata in Live dall'utente: tutto ok. Completo. |
| 22/12/2026 | v4 (Octave, stretch dell'ottava): mockup approvato, costruita, provata in simulazione e in Max, poi in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il motore della voce si spegne (`mute~`, codice comune in `riposo.js`) quando la voce è muta e si riaccende prima della nota; inviluppi e LFO restano accesi. In Drone la voce resta accesa. In Max, 24 voci ferme: indicatore di CPU da 25 a 6 (2 a vuoto). Vecchia e nuova voce registrate insieme: stesso attacco, stessi livelli, code intere. Provato in Live dall'utente: tutto ok. |
