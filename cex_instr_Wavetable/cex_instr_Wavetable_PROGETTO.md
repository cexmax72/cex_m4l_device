# cex_instr_Wavetable v4 — progetto

Instrument Max for Live costruito sul firmware non ufficiale "sheep" di Tides 1 (codice MIT di Émilie Gillet): un oscillatore wavetable con una mappa di 8×8 onde da percorrere con X e Y, in tre banchi. Nome proprio: non usa il marchio né il nome del modulo.

**Stato (22/12/2026): completo.** Ultima verifica: v4 provata in Max e in Live: funziona.

## Motore: vb.mi.sheep~

- Compilato da `D:\Musica Elettronica\Strumenti\vb.mi-dev` (MSBuild Release x64) e installato in `Documenti\Max 9\Packages\vb.mi\externals`. Il modo wavetable è il `ProcessWavetable` di `tides/generator.h`, attivato da `WAVETABLE_HACK` nel sorgente dell'oggetto.
- Ingressi (7):
  0. pitch in **note MIDI** (segnale, si somma a `freq`; l'oggetto corregge da solo la frequenza di campionamento);
  1. "shape" = **Y** della mappa (−1…1);
  2. "slope" = **X** della mappa (−1…1);
  3. Smooth (−1…1: negativo filtra, positivo ripiega l'onda);
  4. freeze; 5. trigger (reset di fase); 6. clock (cambia banco a ogni fronte, o sync).
- Uscite (4): onda bipolare, onda unipolare, 1 bit (segno dell'onda, 0/1), quadra (fase, 0/1, alla stessa altezza della nota).
- Attributi: `wt_banks` 0–2 (Harmonics, PWMish, Braids wave map), `range` (0 = high, default).
- Legge gli ingressi a segnale una volta ogni 16 campioni.

## Come funziona

- **Voci**: `poly~ wt_voice 4` con l'allocatore di cex_instr_MacroVoice (Voices 1–4, default 4).
- **Pitch**: nota MIDI + Transp + Fine + bend → `line~` (Glide) → ingresso 0. Il valore fisso `freq` è messo a 0 al caricamento.
- **X e Y**: dial 0–1, convertiti in −1…1 e mandati come `slope` (X) e `shape` (Y).
- **Mod**: un `adsr~` con sustain 0 (Env A, Env D) moltiplicato per Env>X e Env>Y; un LFO (due `cycle~` sfasati di un quarto: seno su X, coseno su Y) moltiplicato per Orbit/2. Le due somme, ×2 (unità del dial), vanno sugli ingressi X e Y.
- **Mix**: Wave sull'uscita bipolare; Square e 1-bit dalle uscite 0/1 portate a −1…1 e a metà livello (sono più forti). Poi il VCA.
- **Amp**: `adsr~` (Attack, Decay, Sustain, Release); la velocity fissa il livello del trigger, scalata da Velo.
- **Pad X × Y**: disegna la griglia 8×8 e il cerchio dell'orbita (raggio = Orbit).

## Layout

- **A · Panel**: Wave (Bank, griglia, X, Y, Smooth, Fine), Mix (Wave, Square, 1-bit), Mod (Env A, Env D, LFO Rate, Env>X, Env>Y, Orbit), Amp (A, D, S, R, pulsante Launchpad), Play · Out (Transp, Glide, Bend, Velo, Voices, Level).
- **B · Performance**: banchi grandi, pad X × Y con l'orbita, tre fader di mix, poi Smooth, Orbit, LFO Rate, Env>X, Env>Y, Attack, Release, Transp, Velo, Level.
- Rispetto al mockup: tolto il dial "Sub oct" (la quadra del motore è alla stessa altezza della nota) e il piccolo display dell'onda nel layout A (le onde sono tabelle del motore, che lo script non può leggere).

## Launchpad Mini MK3

- **Riga 1**: pad 1–3 i banchi; pad 5–8 Voices 1–4.
- **Righe 2–4**: fader orizzontali (8 passi) per X, Y e Smooth (−1…1).
- **Righe 5–8**: tastiera nella scala del Live set, in tutti e due i layout; con il tasto scena 6 diventano i 32 snapshot.
- Tasti scena: 1 = layout, 3–4 = ottava (tastiera), 6 = tastiera/snapshot, 7 = Clear, 8 = Save (snapshot).

## Roto-Control (Learn)

- **Pagina Wave · Mix**: X, Y, Smooth, Bank, Wave, Square, Bit, Orbit.
- **Pagina Mod · Amp**: Env Attack, Env Decay, Env X, Env Y, LFO Rate, Attack, Release, Level.

## v2: Unison a 2 copie con Detune, Width e Offset

Il device è largo 784 pixel: il pannello nuovo è a destra, uguale nei due layout, e il resto non si è spostato.

- La seconda copia è una seconda voce: `wt_alloc.js` viene dal modello comune `cex_instr_TideOsc/other/templates/chordalloc.js` (argomenti `8 4 uni`), `poly~` ha 8 voci e con 1 copia le 4 in più sono spente.
- Con 1 copia i messaggi alle voci sono identici alla v1 (20 sequenze casuali confrontate).
- Ogni voce ha due uscite (`place <pan> <guadagno> <offset>`); l'offset si somma all'ingresso di X (±Offset/2 in unità del dial). Con 2 copie il livello è 1/√2 per copia.
- Parametri nuovi: Unison, Detune, Width, Offset. Negli snapshot sono in fondo: quelli della v1 si caricano con 1 copia.
- **Launchpad:** secondo tasto della colonna destra 1 o 2 copie, quinto tasto seconda pagina dei fader (Detune, Width, Offset).
- **Roto-Control:** pagina *Unison* (Unison, Detune, Width, Offset, X, Y, Orbit, Level).

## v3: Path e Snap

Il device è largo 936 pixel: il pannello *Path* è a destra, uguale nei due layout.

- **gen~ nella voce** (`WT_PATH` nel generatore): fa tutta la modulazione di X e Y al posto dei `cycle~` della v2.
  - Ingressi: la fase dell'LFO (`phasor~ @lock 1`, da `r ---lfor`), inviluppo × Env>X, inviluppo × Env>Y, Offset dell'Unison. Parametri: path, orbit, snap, bx e by (X e Y dei dial in −1…1).
  - Uscite: la modulazione di X (ingresso 2 di `vb.mi.sheep~`) e di Y (ingresso 1).
- **Forme** (fase *p*, *t* = 2π*p*):
  - **Circle:** cos *t* su X, cos(*t* + π/2) su Y, cioè l'orbita della v2;
  - **Line:** cos *t* e 0,4 · cos *t*, una diagonale;
  - **Square:** i quattro lati, dall'angolo in alto a destra;
  - **Eight:** sin *t* e 0,6 · sin 2*t*;
  - **Walk:** a ogni giro un punto nuovo, a ±0,4 dal precedente e dentro la mappa, raggiunto con una curva a coseno.
  - Il percorso è moltiplicato per Orbit e sommato a 2 × inviluppi e all'Offset, come nella v2.
- **Snap:** la posizione totale (dial + modulazione) va alla più vicina delle 8 onde della riga e della colonna (k/7). L'uscita è la differenza dal dial, perché `vb.mi.sheep~` somma il valore del messaggio e il segnale.
- **Codice:** niente `? :`; le forme si scelgono con `(path == n)`.
- **Disegno:** il pad X × Y disegna il percorso al posto del cerchio (`xyPath` nel generatore aggiunge al modello `xy.js` i messaggi `path` e `snap`). Il riquadro `wt_pathview.js` lo mostra in grande. Le forme per il disegno sono in `templates/pathshape.js`; Walk vi è un esempio fisso.
- **Provato in Max:**
  - il gen~ da solo dà le forme previste (Circle uguale alla v2) e, con Snap, X prende solo i valori della griglia;
  - nel device, con Snap il 28 % dei periodi è identico a quello di due periodi dopo (il timbro resta fermo su un'onda), senza Snap nessuno.
- **Id degli oggetti:** quelli nuovi hanno id da 2001; quelli della v1 e della v2 restano uguali.
- **Snapshot:** Path e Snap in fondo; quelli della v1 (24 valori) e della v2 (28) si caricano con Circle e Snap spento.
- **Launchpad:** il quarto pad della riga 1 passa al percorso successivo; il colore dice quale. Il quinto tasto della colonna destra ha una terza pagina dei fader (LFO Rate, Orbit, Env>X). La scheda della v2 prevedeva il terzo tasto, ma è quello dell'ottava.
- **Roto-Control:** pagina *Path* (Path, Snap, LFO Rate, Orbit, Env X, Env Y, X, Y).

## v4: Octave (stretch dell'ottava)

- Casella **Oct** (parametro *Octave*), da −20 a +20 cent per ottava, parte a 0. Sta in alto in Wave (A) e in Mod · Amp · Out (B).
- Altezza = 60 + (nota − 60) × (1 + Oct / 1200): C3 resta fermo, le altre note si allontanano in proporzione. Con +4, C5 sale di 8 cent. Si calcola prima di Transp, Fine e Bend, nello script `*_alloc.js`; le note tenute seguono la casella.
- Le due copie di Unison si spostano insieme.
- **Roto-Control:** pagina *Tuning*. **Snapshot:** quelli delle versioni precedenti si caricano con Oct a 0.
- **Prove:** in simulazione, con Oct a 0 i messaggi alle voci sono identici alla v3 (200 sequenze casuali). In Max, con +20, C5 sale di circa 40 cent e C1 scende di circa 40 (scarto massimo 1,2 cent).

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.sheep~`, studio del motore, mockup A/B approvati (senza Sub oct). |
| 12/12/2026 | v1 costruita e provata in Max: suona (picchi circa 1 per voce), pitch giusto (Do centrale ≈ 262 Hz allo scope), banco Wave map, orbita, Square e Smooth funzionano; layout A e B come nei mockup. |
| 12/12/2026 | Provata in Live: funziona. |
| 12/12/2026 | Segnato come completo. |
| 15/12/2026 | LFO a tempo: pulsante **Sync** e menu **Div** (1/1 … 1/32, terzine T, puntate D) nell'intestazione di Mod (layout A) e in basso nel layout B; nelle voci l'LFO è una fase `phasor~ @lock 1` che riceve Hz o il valore di nota (`r ---lfor`, script `*_lfosync.js`). Provato in Live dall'utente: ok. |
| 19/12/2026 | v2 (Unison a 2 copie con Detune, Width e Offset): mockup approvato, costruita. In Max: spento/1 copia i due canali sono uguali, acceso le altezze e i livelli sono quelli attesi; snapshot della v1 caricati correttamente; Launchpad provato in simulazione. Poi provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretto l'LFO libero: in Max `phasor~` con `@lock 1` resta fermo quando riceve Hz, quindi l'LFO girava solo con Sync. Ora `wt_lfosync.js` accende il lock solo con Sync. In Max l'LFO gira alla frequenza giusta in Hz e a tempo. Provato in Live dall'utente: funziona. |

## Note di costruzione

- Il generatore è condiviso con cex_instr_TideOsc e cex_instr_HarmOsc: `cex_instr_TideOsc/other/genera_device.js` (`node genera_device.js wt` per questo solo). Scrive `cex_instr_Wavetable.amxd`, `wt_voice.maxpat`, gli script `wt_*.js` dai modelli in `cex_instr_TideOsc/other/templates/` e la tabella dei layout.
- Il parametro del mix 1-bit si chiama `Bit` (nome breve "1-bit"), per evitare il trattino nei nomi dei messaggi.
- Provata in Live dall'utente: funziona.
| 21/12/2026 | v3 (Path e Snap): mockup approvato, costruita. In Max il gen~ dà le forme previste e lo Snap a gradini; il device suona senza NaN, CPU 5–7 %, layout A e B; Launchpad e snapshot in simulazione. |
| 21/12/2026 | v3 provata in Live dall'utente: tutto ok. Completo. |
| 22/12/2026 | v4 (Octave, stretch dell'ottava): mockup approvato, costruita, provata in simulazione e in Max, poi in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il motore della voce si spegne (`mute~`, codice comune in `riposo.js`) quando la voce è muta e si riaccende prima della nota; inviluppi e LFO restano accesi. In Max, 24 voci ferme: indicatore di CPU da 20 a 8 (2 a vuoto). Vecchia e nuova voce registrate insieme: stesso attacco, stessi livelli, code intere. Provato in Live dall'utente: tutto ok. |
