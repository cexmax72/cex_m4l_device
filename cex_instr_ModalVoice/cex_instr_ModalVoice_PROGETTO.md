# cex_instr_ModalVoice v3 — progetto

Instrument Max for Live ispirato a Elements (voce modale di Émilie Gillet, codice MIT): un eccitatore (arco, soffio, colpo) che fa suonare un risonatore modale o a corda, con riverbero. Nome proprio: non usa il marchio né il nome del modulo.

**Stato (22/12/2026): v3 completa, provata in Live.** Novità: Material.

**v2 (19/12/2026): completa**, provata in Live: WAV come colpo, LFO, nome dell'accordo, Freeze.

**v1 (12/12/2026): completa**, provata in Max e in Live.

## Motore: cex.elmnts~

Dalla v3 il device usa `cex.elmnts~`, la nostra copia di `vb.mi.elmnts~` con la tabella dei modi (sorgente in `cex_externals`). Il `.mxe64` sta nella cartella del device. Quello che segue vale per tutti e due.

- Compilato da `D:\Musica Elettronica\Strumenti\vb.mi-dev` (MSBuild, Release x64) e installato in `Documenti\Max 9\Packages\vb.mi\externals`.
- Gira alla frequenza di Live (si reinizializza quando cambia), a blocchi interni piccoli; uscita con soft limiter.
- **Monofonico**: nel sorgente `kNumVoices = 1`. La polifonia la fa il device con `poly~` (ogni voce ha il suo riverbero).
- Ingressi (16):
  0. audio Blow (ingresso esterno del soffio);
  1. audio Strike (ingresso esterno del colpo);
  2. V/oct (segnale, si somma alla nota);
  3. FM;
  4. Strength (segnale −1…1 → 0…1; a 0 vale 0,5): la uso per la velocity;
  5–14. CV di Bow timbre, Flow, Blow timbre, Mallet, Strike timbre, Damping, Geometry, Position, Brightness, Space (un float imposta l'attenuverter);
  15. Gate (segnale).
- Uscite: Out e Aux (stereo, allargato da Space) e un'uscita info.
- Messaggi:
  - eccitatore: `contour`, `bow`, `blow`, `strike` (livelli), `flow`, `mallet`, `bow_timbre`, `blow_timbre`, `strike_timbre` (0–1);
  - risonatore: `geometry`, `brightness`, `damping`, `position`, `space` (0–1; oltre 1 Space congela il riverbero), `fine`, `fm` (±1);
  - `note <midi>` (altezza diretta), `play 0/1` (gate), `model 0–2` (Modal, String, Strings), `easteregg 0/1` (Ominous voice), `bypass`, `info`.

## Come funziona

- **Model**: 4 scelte. Modal, String e Strings sono i tre risonatori (`model 0–2`); Ominous è l'easter egg del modulo (`easteregg 1`), un drone scuro a due oscillatori FM.
- **Exciter**: tre sorgenti mescolabili:
  - **Bow** (arco: rumore continuo finché la nota è tenuta) con Bow T;
  - **Blow** (soffio: rumore filtrato con Flow) con Blow T;
  - **Strike** (colpo: martelletto e campioni, scelti con Mallet) con Strike T;
  - **Contour**: forma dell'inviluppo dell'eccitatore, da percussivo a lento.
- **Resonator**: Geometry (da piastra a campana, o forma della corda), Brightness, Damping (durata della coda), Position (punto di eccitazione), Space (stereo e riverbero).
- **Note e gate**: ogni nota MIDI manda `note` e `play 1` a una voce di `poly~`; il note off manda `play 0`. Bow e Blow suonano finché la nota è tenuta; Strike è un colpo.
- **Velocity**: va sull'ingresso Strength, scalata da Velo.
- **Pitch**: Transp ±24 st, Fine ±1 (circa ±0,6 st, come la manopola del modulo), Glide, Bend.
- **Voices**: da 1 a 4 (default 2), con l'allocatore di cex_instr_MacroVoice.
- Nessun inviluppo aggiunto: lo fanno Contour e Damping.

## Novità della v2

- **WAV come colpo** (`mo_wav.js`): il file va in `buffer~ ---mowav`, poi lo script lo prepara: mono, senza il silenzio iniziale, picco a 1, 4 secondi al massimo. In ogni voce un `play~` lo suona a ogni nota nell'ingresso Strike esterno di Elements (inlet 1), che non passa dal livello Strike. Il volume è WAV × strength² (la velocity). Suona sempre alla sua altezza: l'intonazione la dà il risonatore. Il percorso si salva con il set (`pattr mo_file`) e il file si rilegge all'apertura; se il file manca, lo riporta il riquadro ("Cannot read").
- **LFO** (`other/motion.genexpr`, uno per tutte le voci): `phasor~` (agganciato al transport con `lock 1` solo con Sync) fa un giro ogni **quattro** cicli, così i quattro gradini di Step restano agganciati al transport. Forme: Sine, Tri, Saw, Square, Step (0, +1, −1, +0.5: un gradino per ciclo), Random (un valore nuovo per ciclo). >Geo, >Pos e >Bright a ±1 spostano il controllo di ±0.5. Con Sync l'LFO si muove solo se il transport è in marcia.
- **Ingressi CV:** l'oggetto somma 0.5 × attenuverter × segnale, e l'attenuverter a 1 vale 3.3. Per uno spostamento *d* il segnale è *d* / 1.65.
- **Accordi del modello Strings** (Geometry da 0 a 1, undici posizioni): octaves, min 7, minor, min add9, min add11, fifths, maj add11, maj add9, major, maj 7, sus 4. Il nome (`mo_motion.js`) usa lo stesso arrotondamento dell'oggetto e segue l'LFO.
- **Freeze:** manda Space oltre la soglia di 1.1 dell'oggetto; si aggancia in circa 0.2 secondi, quindi va premuto mentre il suono c'è ancora. Ogni voce ha il suo riverbero: si congelano le code di quelle che stanno suonando. Freeze non è negli snapshot, così si può cambiare suono sopra una coda congelata.

## Novità della v3: Material

Pannello a destra (device largo 936 pixel), uguale nei due layout; agisce solo con il modello Modal.

- **Dati** (`cex_instr_ModalVoice/other/materials.js`, comune ai due device): per ogni modo il rapporto con la nota, il livello e la durata. I rapporti vengono dalla [tabella dei modi di Csound](https://csound.com/manual/misc/modalfreq/); Church bell da Fletcher 1993 come in cex_audio_ModalFx; Trumpet marine è la serie armonica. Livelli e durate sono nostri, non misurati.
- **Motore:** l'external riceve `modes <rapporto livello durata …>` e `buzz <0–1>`. Senza numeri usa la formula di prima: 27 confronti fuori da Max con il codice originale danno uscite identiche.
- **Inharm:** ogni rapporto è elevato a 1 + 0,15 × Inharm. Passa dall'ingresso di Geometry, dove 0,5 = rapporti della tabella; per questo con un materiale Geometry è grigia.
- **Buzz:** solo Trumpet marine, un ponticello che batte: aggiunge armoniche acute quando la corda vibra forte.
- **`mo_material.js`** decide che cosa mandare alle voci (dial Geometry o Inharm) e aggiorna testi, disegno dei modi e pad XY. **>Geo** e il pad muovono Inharm.
- **Snapshot:** Material, Inharm e Buzz sono in fondo; quelli della v1 e della v2 si caricano con Material su Off.

## Layout

- **A · Panel**:
  - Model: 4 tab con un suggerimento su cosa fa Geometry;
  - Exciter (verde acqua), griglia 3×3: livelli Bow, Blow, Strike; Contour, Flow, Mallet; Bow T, Blow T, Strike T;
  - Resonator (viola): Geometry, Brightness, Damping, Position, Space, Fine;
  - Play · Out (grigio): Transp, Glide, Bend, Velo, Voices, Level.
- **B · Performance**:
  - Model: 4 tasti grandi;
  - Exciter mix: 3 fader verticali Bow, Blow, Strike, più Contour e **Timbre** (una macro che muove insieme Bow T, Blow T e Strike T);
  - pad XY Geometry (x) × Brightness (y);
  - Damping, Position, Space, Transp, Velo, Level.
- **Motion** (colonna a destra, v2, uguale in A e B): riquadro Drop WAV con la forma d'onda, Open, WAV, LFO, forma, Sync, divisione, >Geo, >Pos, >Bright, Freeze.
- Il selettore A/B è in alto nella colonna Motion; il pulsante Launchpad è in basso a destra del pannello Play · Out.

## Launchpad Mini MK3

- **Riga 1**: i 4 modelli (Modal premuto di nuovo = materiale dopo, ambra con un materiale); pad 5–8 = Voices 1–4.
- **Righe 2–4**: fader orizzontali (8 passi) per Bow, Blow e Strike.
- **Righe 5–8**:
  - tastiera nella scala del Live set, in tutti e due i layout, come in cex_instr_Strings;
  - con il tasto scena 6: 32 snapshot.
- Tasti scena: 1 = layout, 2 = Freeze (v2), 3–4 = ottava (tastiera), 6 = tastiera/snapshot, 7 = Clear, 8 = Save (snapshot).
- Gli snapshot della v1 si caricano ancora: i controlli nuovi prendono il valore iniziale.

## Roto-Control (Learn)

- **Pagina Exciter**: Bow, Blow, Strike, Contour, Flow, Mallet, Bow T, Strike T.
- **Pagina Resonator**: Geometry, Brightness, Damping, Position, Space, Blow T, Transp, Level.
- **Pagina Motion** (v2): LFO Rate, LFO Shape, LFO Geo, LFO Pos, LFO Bright, Freeze, WAV, Space.
- **Pagina Material** (v3): Material, Inharm, Buzz, Damping, Brightness, Position, Space, Level.

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.elmnts~`, studio del motore, mockup A/B. |
| 12/12/2026 | Mockup approvati; v1 costruita e provata in Max: picchi 0,4–0,5 con Modal e String, layout A e B come nei mockup. |
| 12/12/2026 | Provata in Live: funziona. |
| 12/12/2026 | Segnato come completo. |
| 19/12/2026 | v2 costruita dal mockup approvato. In Max: con i valori iniziali i quattro modelli hanno gli stessi livelli della v1 (entro 0.2 dB, salvo le code); il WAV a 0.8 suona circa come Strike a 0.8; Step a tempo ripete la stessa sequenza di accordi; Freeze tiene la coda. CPU 7–8 %, come la v1. Provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretto l'LFO libero: in Max `phasor~` con `@lock 1` resta fermo quando riceve Hz, quindi l'LFO girava solo con Sync. Ora `mo_motion.js` accende il lock solo con Sync. In Max l'LFO gira alla frequenza giusta in Hz e a tempo. Provato in Live dall'utente: funziona. |
| 22/12/2026 | v3 (Material): mockup approvato, costruita. In Max: rapporti dei modi giusti (campanella 1, 1.80, 2.99; campana 0.5, 1, 1.2, 1.5, 2), Buzz solo con Trumpet marine, accordi di tre note con il materiale su ogni voce, Off e gli altri modelli come prima. Provata in Live dall'utente: funziona. Completo. |

## Note di costruzione

- Generatore: `other/genera_device.js` (dal generatore di cex_instr_ShapeOsc). Scrive `cex_instr_ModalVoice.amxd`, `mo_voice.maxpat`, la tabella dei layout in `mo_layout.js` e, da `other/material.js` e `other/templates`, `mo_material.js` e `mo_modes.js`.
- **Gate**: Elements riconosce una nota nuova solo da un fronte di salita del gate tra due blocchi. Quando una voce già suonata viene riassegnata, `mo_voice.js` manda `play 0` e dopo 4 ms `play 1`.
- **Model**: `live.tab` a 4 righe; il valore va alle voci come `model 0–2` (con `minimum 2`) e `easteregg 0/1` (con `>= 3`).
- **Space**: nell'oggetto il valore è moltiplicato per 1,11 e da 1,1 in su congela il riverbero; il device lo scala per 0,98, così il dial al massimo non congela.
- **Timbre** (layout B) passa da un `gate` che si apre 1 s dopo il caricamento: il valore salvato non sovrascrive i tre timbri all'apertura del set.
- **Fader di Bow, Blow e Strike** (layout B): un `v8ui` (`mo_mix.js`) che muove i dial, come il pad XY.
- Le voci sono sempre 4 in `poly~` (Voices limita solo l'allocazione): ognuna calcola anche quando tace.
| 24/12/2026 | Meno CPU, stesso suono: il motore della voce si spegne (`mute~`, codice comune in `riposo.js`) quando la voce è muta e si riaccende prima della nota; inviluppi e LFO restano accesi. Il motore si spegne dopo 1 s di silenzio all'uscita, così risonanza e riverbero non vengono tagliati. In Max, 24 voci ferme: indicatore di CPU da 39 a 5 (2 a vuoto). Vecchia e nuova voce registrate insieme: stesso attacco, stessi livelli, code intere. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU, stesso suono: il risonatore di `cex.elmnts~` calcola quattro modi per volta (AVX, se c'è) e non ricalcola i filtri a controlli fermi. In C++ da 1,04% a 0,73% di un core per voce, uscita identica anche con le tabelle di Material; in Max uguale a `vb.mi.elmnts~`. Provato in Live dall'utente: tutto ok. |
