# cex_instr_HarmOsc v3 — progetto

Instrument Max for Live costruito su Two Bumps, un modo del firmware alternativo "parasites" di Matthias Puech per Tides 1 (codice MIT di Émilie Gillet). È un oscillatore additivo di 16 armoniche: il volume delle armoniche segue due "dossi" sullo spettro, oppure due "buche". Nome proprio: non usa il marchio né il nome del modulo.

**Stato (22/12/2026): completo.** Ultima verifica: v3 provata in Max e in Live: funziona.

**v1 (13/12/2026): completa**, provata in Live dall'utente.

## Motore: vb.mi.twobumps~

- Compilato senza modifiche da `D:\Musica Elettronica\Strumenti\vb.mi-dev` (sorgente `source/parasites/tides`), installato in `Documenti\Max 9\Packages\vb.mi\externals` e in `vb.mi-win64/externals`.
- Ingressi (7):
  0. pitch in **note MIDI** (segnale, si somma al float dell'ingresso, che vale 60 all'avvio: il device lo mette a 0);
  1. centro del dosso 1 (−1…1);
  2. centro del dosso 2 (−1…1);
  3. Smoothness (−1…1): larghezza dei dossi e dossi/buche;
  4. freeze: a ogni fronte di salita rimescola le armoniche dell'uscita 2;
  5. trigger: azzera la fase;
  6. clock: senza sync sceglie a caso modo e qualità (il device non lo usa).
- Non ha messaggi `shape`/`slope`: i valori fissi sono float negli ingressi 1–3.
- Uscite (4): onda principale (−1…1), onda con le armoniche rimescolate (−1…1), 1 bit (segno dell'onda, 0/1), sub (quadra un'ottava sotto, 0/1).
- Attributi: `output_mode` 0–2 (armoniche dispari, tutte, ottave), `quality` 0–2 (sinusoide a 1024, 64 o 16 punti), `quant` (spento).
- Legge gli ingressi a segnale una volta ogni 16 campioni.

### Lo spettro

- 16 armoniche (12 in modo ottave), ciascuna con un livello da 0 a 32768.
- Due "picchi" triangolari, con il centro sui dossi 1 e 2; il secondo ha metà volume e larghezza doppia.
- Smoothness:
  - verso −1: i picchi diventano dossi, più larghi verso l'estremo;
  - verso +1: si invertono e diventano buche (le armoniche fuori dai dossi suonano, quelle dentro no).
- Il display (`ho_harmspec.js`) rifà lo stesso calcolo intero del motore.

## Controlli

| Sezione | Controlli |
|---|---|
| Harmonics | Harmonics (Odd, All, Oct), Quality (Hi, Mid, Lo), display dello spettro, Bump 1, Bump 2, Shape (−0,9…1, parte a −0,6), Fine, Shuffle |
| Mix | Main (0), Perm (1), 1-bit, Sub (valori iniziali di Main e Perm tra parentesi) |
| Mod | Env A, Env D, LFO Rate, Env>B1, Env>B2, Orbit |
| Amp | Attack, Decay, Sustain, Release |
| Play · Out | Transp, Glide, Bend, Velo, Voices (1–4), Level |

## Come funziona

- **Voci:** `poly~ ho_voice 4` con l'allocatore di cex_instr_MacroVoice (Voices 1–4, default 4).
- **Pitch:** nota MIDI + Transp + Fine + bend → `line~` (Glide) → ingresso 0. Ogni nota manda anche un fronte nell'ingresso del trigger, che azzera la fase.
- **Bump 1 e Bump 2:** dial 0–1, portati a −1…1 negli ingressi 1 e 2. Shape va così com'è nell'ingresso 3.
- **Mod:** come in cex_instr_Wavetable. Un `adsr~` con sustain 0 (Env A, Env D) moltiplicato per Env>B1 e Env>B2, più un LFO (seno sul dosso 1, coseno sul dosso 2) moltiplicato per Orbit/2.
- **Shuffle:** il tasto manda alle voci un impulso di 30 ms nell'ingresso freeze. Rimescola solo le armoniche dell'uscita **Perm**: con Perm a 0 non si sente nulla, e con Main alto si sente poco. Per questo il mix parte con Main a 0 e Perm a 1: il suono che senti è quello rimescolato, e Main aggiunge il suono originale. L'effetto è più forte con dossi stretti (Shape verso sinistra): con dossi larghi le armoniche hanno livelli simili e rimescolarle cambia poco. Per questo Shape parte a −0,6 e non va sotto −0,9, dove non resta nessuna armonica e la voce tace.
- **Mix:** Main e Perm come sono; 1-bit e Sub portati a −1…1 e a metà livello (sono più forti). Poi il VCA.
- **Amp:** `adsr~` (Attack, Decay, Sustain, Release); la velocity fissa il livello del trigger, scalata da Velo.
- **Pad Bump 1 × Bump 2:** con il cerchio dell'orbita (raggio = Orbit).

## Novità della v2

- **Width** (0–1, parte a 0): guadagni √(1 ± Width) uguali e opposti per Main e Perm, 1-bit e Sub al centro. A 0 i due canali sono identici e il suono è quello della v1.
- **Unison e Detune** (0–50 ct, parte a 12): l'allocatore `chordalloc.js` (`8 4 uni`) dà due voci per nota. La seconda copia ha i lati scambiati. Le voci in più sono mute quando Unison è spento.
- **Walk** (`other/voice.genexpr`): a ogni ciclo dell'LFO (Hz o Sync) ogni dosso prende un punto a caso e ci arriva con una curva a coseno. A 1 lo spostamento è ±0.5, e il dosso non esce mai da 0–1. È diverso per ogni voce e si somma a Orbit.
- **Shuffle senza clic** (stesso gen~): Perm scende a 0 in 3 ms, le armoniche si rimescolano, Perm risale in 3 ms. Vale anche per il tasto a mano.
- **Auto Shuffle:** Note parte dallo script della voce; da 1/1 a 1/16 un `phasor~ @lock 1` nella patch principale manda un impulso di 5 ms a ogni giro (`other/auto.genexpr`). A tempo lavora solo con il transport in marcia.
- **LFO in Hz, difetto corretto:** dal 15/12 (Sync e Div) `phasor~ @lock 1` riceveva anche i valori in Hz. In Max con il lock acceso e un valore in Hz il phasor resta fermo: Orbit non girava senza Sync. Ora `lfosync.js` accende il lock solo con Sync.

## Layout

- **A · Panel:** Harmonics (Harmonics, Quality, spettro, Bump 1, Bump 2, Shape, Fine, Shuffle), Mix (Main, Perm, 1-bit, Sub), Mod, Amp (con il pulsante Launchpad), Play · Out.
- **B · Performance:** Harmonics e pad Bump 1 × Bump 2 con l'orbita, quattro fader di mix, poi Shape, Orbit, LFO Rate, Env>B1, Env>B2, Attack, Release, Transp, Velo, Level, Quality e Shuffle.
- **Stereo** (colonna a destra, v2, uguale in A e B): Width con il suggerimento "raise Main" / "raise Perm", Walk, Unison, Detune, Auto Shuffle.
- Rispetto al mockup: nel layout B non ci sono gli 8 snapshot sullo schermo, come in cex_instr_Wavetable. Gli snapshot (32) sono sul Launchpad.

## Launchpad Mini MK3

- **Riga 1:** pad 1–3 Odd, All, Oct; pad 4 Shuffle (tenuto, rosso); pad 5–8 Voices 1–4.
- **Righe 2–4:** fader orizzontali (8 passi) per Bump 1, Bump 2 e Shape (−0,9…1).
- **Righe 5–8:** tastiera nella scala del Live set, in tutti e due i layout; con il tasto scena 6 diventano i 32 snapshot.
- Tasti scena: 1 = layout, 2 = Auto Shuffle (scelta successiva, v2), 3–4 = ottava (tastiera), 5 = fader su Width, Walk e Detune (v2), 6 = tastiera/snapshot, 7 = Clear, 8 = Save (snapshot).

## Roto-Control (Learn)

- **Pagina Harm · Mix:** Bump 1, Bump 2, Shape, Harmonics, Main, Perm, 1-bit, Sub.
- **Pagina Mod · Amp:** Env A, Env D, Env>B1, Env>B2, LFO Rate, Attack, Release, Level.
- **Pagina Stereo · Shuffle** (v2): Width, Auto Shuffle, Unison, Detune, Walk, Orbit, LFO Rate, Shape.

## Note di costruzione

- Il generatore è condiviso con cex_instr_TideOsc e cex_instr_Wavetable: `cex_instr_TideOsc/other/genera_device.js` (`node genera_device.js harm` per questo solo). Scrive `cex_instr_HarmOsc.amxd`, `ho_voice.maxpat`, gli script `ho_*.js` dai modelli in `cex_instr_TideOsc/other/templates/` e la tabella dei layout.
- Modelli nuovi o estesi: `harmspec.js` (display dello spettro); `launchpad.js` accetta un pad momentaneo nella riga 1 (`CFG.top.mom`); `xy.js` disegna l'orbita anche senza la griglia (`CFG.orbit`). cex_instr_Wavetable rigenerato: il device è identico.
- I parametri si chiamano `Bump1` e `Bump2` (nome breve "Bump 1", "Bump 2"): i nomi con lo spazio non passano nei messaggi del Launchpad.

## v3: Octave (stretch dell'ottava)

- Casella **Oct** (parametro *Octave*), da −20 a +20 cent per ottava, parte a 0. Sta in alto in Play (A) e in Mod · Amp · Out (B).
- Altezza = 60 + (nota − 60) × (1 + Oct / 1200): C3 resta fermo, le altre note si allontanano in proporzione. Con +4, C5 sale di 8 cent. Si calcola prima di Transp, Fine e Bend, nello script `*_alloc.js`; le note tenute seguono la casella.
- Si spostano le note, non le armoniche: i loro rapporti sono fissi in `vb.mi.twobumps~`.
- **Roto-Control:** pagina *Tuning*. **Snapshot:** quelli delle versioni precedenti si caricano con Oct a 0.
- **Prove:** in simulazione, con Oct a 0 i messaggi alle voci sono identici alla v2 (200 sequenze casuali). In Max, con +20, C5 sale di circa 40 cent e C1 scende di circa 40 (scarto massimo 1,2 cent).

## Storia

| Data | Cosa |
|---|---|
| 13/12/2026 | Compilato `vb.mi.twobumps~` (insieme a Two Drunks per cex_mod_RandomMod); studio del motore; mockup A/B approvati, con il layout A corretto. |
| 13/12/2026 | v1 costruita e provata in Max: suona, lo spettro e il pad seguono i controlli, layout A e B come nei mockup. |
| 13/12/2026 | Prova in Live: Shuffle sembrava non funzionare. In Max il tasto arriva alle voci e il timbro di Perm cambia a ogni pressione (brillantezza ±10 %), ma Perm partiva a 0. Ora Perm parte a 0,5. |
| 13/12/2026 | Shuffle ancora debole in Live. Con Shape −0,4 i dossi sono larghi e rimescolare cambia poco; con Shape −0,6 la brillantezza di Perm varia da 0,09 a 0,20 tra una pressione e l'altra. Shape ora parte a −0,6 e il suo minimo è −0,9 (sotto la voce tace). |
| 13/12/2026 | Prova in Live con una copia di prova che mostra clic ricevuti e brillantezza sul pannello: i clic arrivano tutti e il timbro di Perm cambia (0,087 → 0,127 → 0,120). Shuffle funziona, ma con Main alto era coperto. Il mix ora parte con Main 0 e Perm 1. |
| 13/12/2026 | Riprovato in Live dall'utente: tutto ok. Screenshot del README rifatti con i nuovi valori iniziali. |
| 15/12/2026 | LFO a tempo: pulsante **Sync** e menu **Div** (1/1 … 1/32, terzine T, puntate D) nell'intestazione di Mod (layout A) e in basso nel layout B; nelle voci l'LFO è una fase `phasor~ @lock 1` che riceve Hz o il valore di nota (`r ---lfor`, script `*_lfosync.js`). Provato in Live dall'utente: ok. |
| 19/12/2026 | v2 costruita dal mockup approvato. In Max: con i valori iniziali e Main i canali sono identici e il livello è quello della v1 (entro 0.2 dB); lo Shuffle passa da un salto di 0.51 a 0.008 (come il suono senza Shuffle, misura sulla quarta differenza); Width con Main e Perm, Unison e Walk danno due canali diversi a pari livello. CPU 3–5 % (v1: 3–4 %), 5–8 % con 4 note in Unison. Trovato e corretto l'LFO fermo in Hz. Provata in Live dall'utente: funziona. Completo. |
| 22/12/2026 | v3 (Octave, stretch dell'ottava): mockup approvato, costruita, provata in simulazione e in Max, poi in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il motore della voce si spegne (`mute~`, codice comune in `riposo.js`) quando la voce è muta e si riaccende prima della nota; inviluppi e LFO restano accesi. Uno Shuffle premuto a riposo riaccende il motore per un attimo e non va perso. In Max, 24 voci ferme: indicatore di CPU da 27 a 14 (2 a vuoto). Vecchia e nuova voce registrate insieme: stesso attacco, stessi livelli, code intere. Provato in Live dall'utente: tutto ok. |
