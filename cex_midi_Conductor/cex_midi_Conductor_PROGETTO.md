# cex_midi_Conductor e cex_midi_Part v1 — progetto

Due MIDI effect per Max for Live. **`cex_midi_Conductor`** è un direttore generativo: compone cinque parti (melodia, basso, accordi, note fantasma, percussioni) su progressioni di accordi che cambiano tonalità e scala, con silenzi e movimenti lenti. **`cex_midi_Part`** è il suo aiutante: si mette su un'altra traccia e suona lì una delle cinque parti.

**Stato (20/12/2026): v1 completa, provata in Live e confermata dall'utente.** Non ancora provati: la scelta della cartella di Export da dentro Live, Launchpad e Roto-Control con l'hardware.

Nei set da salvare si usano le copie congelate di `dist/`: quelle di questa cartella hanno bisogno dei file `cd_*.js` accanto.

L'idea viene da AMBIENTWS, che non indica una licenza: il suo codice non è stato né letto né usato. Regole, progressioni e motore sono nostri.

## Come si usa

1. Metti `cex_midi_Conductor` su una traccia MIDI, davanti a uno strumento. **This track plays** dice quale parte suona lì (all'inizio Melody).
2. Su ogni altra traccia metti `cex_midi_Part` davanti al suo strumento e scegli la parte. Quando sente il direttore scrive "Conductor found".
3. Premi Play in Live. Le percussioni usano le note 36, 38, 42 e 46 (C1, D1, F#1, A#1): vanno bene per un Drum Rack.

Servono due device perché in Max for Live un device manda note a una sola altra traccia alla volta. Il collegamento passa dentro Max, quindi non c'è nulla da impostare nelle uscite MIDI di Live. Con **Link 1–4** si possono usare fino a quattro direttori insieme.

## Controlli

| Sezione | Controllo | Cosa fa |
|---|---|---|
| Harmony | Scale, Root | una di 16 scale e la tonica di partenza (elenco sotto); Live = scala del set |
| | Progression, Chord Type | come si seguono gli accordi e come sono fatti (elenco sotto) |
| | quattro accordi | la progressione; un clic salta a un accordo |
| | Chord | durata di un accordo, da 1/2 battuta a 16 battute |
| | Color | note in più negli accordi (da 0 a 2), con Chord Type Color |
| | Next chord | accordo successivo, subito |
| | Auto Key | tonica nuova ogni 20–40 s e scala nuova ogni 80–120 s, al primo cambio d'accordo. La scala cambia dentro il gruppo di quella scelta: prime quattro, giapponesi e Pelog, modi |
| | New key (B) | tonica e scala nuove, subito |
| Parts | tasto della parte | accesa o spenta |
| | Density, Velocity, Oct | quante note, intensità, ottava |
| Flow | Density | densità di tutto |
| | Evolve | densità, colore, lunghezza e dinamica vanno piano verso mete casuali |
| | Breath | silenzi di 5–8 s, più frequenti se è alto (a 0.40 uno ogni 35–65 s circa); a 0 non ce ne sono. Il titolo di Flow dice quanto manca ("Breath in") e quanto dura ("Breathing") |
| | Drift | percussioni meno regolari: colpi mancanti, deboli, in ritardo, rullate |
| | Length, Human | lunghezza delle note; spostamento casuale in ms |
| | Breathe (B) | un silenzio adesso; premuto di nuovo lo interrompe |
| | Melody | uno di 12 tipi (elenco sotto) |
| Time · Out | Run, Sync, Step, Tempo | acceso; segue Play e il tempo di Live; griglia 1/4, 1/8, 1/16; tempo proprio senza Sync |
| | Link, This track plays | numero del collegamento; parte suonata su questa traccia |
| Export MIDI | Bars, Take | lunghezza (4, 8, 16, 32, 64, 128 battute) e numero della versione |
| | Export, Folder | scrive i file; sceglie la cartella |
| | Drag to a track | cinque parti e All: si trascinano su una traccia di Live |

### Armonia

- **Scale:** Hirajoshi, Miyako, Ryukyu, Maj7, Live, Iwato, In Sen, Yo, Pelog (approssimata alle note temperate), Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Harm Minor, Whole Tone.
- **Progression:** Classic (quella della scala), Pedal (gli stessi accordi sul basso fermo alla tonica), Falling e Rising (gradi che scendono o salgono), Wander (tre accordi nuovi a ogni giro).
- **Chord Type:** Color (secondo il dial), Triad, Seventh, Sus, Quartal (per quarte), Open 5ths, Cluster (tre note vicine), Drone (tonica e quinta sempre). Se la scala non ha l'intervallo esatto si usa la nota più vicina.

### Melodia

- **Free:** cammino casuale nella scala. **Up, Down, Up·Dn:** arpeggi dell'accordo.
- **Converge:** dagli estremi al centro. **Random:** note dell'accordo a caso, mai due uguali di fila. **Pedal:** la nota bassa torna tra le altre.
- **Wave:** la scala su e giù in due battute. **Motif:** una battuta che torna, spostata sull'accordo e variata ogni tanto (di più con Evolve).
- **Answer:** una battuta chiede, la seguente risponde con lo stesso ritmo rovesciato e chiude sull'accordo.
- **Long:** una nota tenuta dell'accordo ogni una o due battute. **Canon:** una seconda voce ripete due quarti dopo, un'ottava sotto.

### Export MIDI

Export compone subito, senza Play, un file `.mid` per ogni parte accesa. Se Live sta suonando, la musica continua.

- La prima volta chiede la cartella, che poi resta salvata con il set. Mentre la finestra è aperta la generazione si ferma: conviene sceglierla prima di suonare.
- È una versione nuova fatta con i controlli del momento, non la registrazione di ciò che si sente. Parte dalla tonica e dalla scala dei menu.
- **Trascinare:** i riquadri con i nomi delle parti si trascinano su uno slot, su una traccia o nell'area vuota di Live. Non serve scegliere una cartella. Le note sono quelle di Export con la stessa Take, che però non avanza. Con **All** Live mette le clip una sotto l'altra (Session) o una dopo l'altra (Arrangement). Una parte spenta è grigia e non si trascina. Solo Windows.
- **Domanda di Live:** lasciando una clip in Arrangement, Live chiede se importare tempo e metro. Lo fa per qualsiasi file MIDI, anche senza quei dati: rispondere No.
- **Take:** con gli stessi controlli, lo stesso numero ridà le stesse note. Dopo ogni Export avanza di uno.
- Il nome dice tutto: `Conductor_C_Hirajoshi_16bars_120bpm_take1_1Melody.mid`. Un file che c'è già non viene sovrascritto: il nuovo prende `-2`, `-3`…
- I file hanno tempo e metro del set e la lunghezza esatta; le percussioni sono sul canale 10.
- Anche i silenzi di Breath finiscono nei file: per non averli, Breath a 0.

### cex_midi_Part

**Part**, **Link**, **Transp** (semitoni), **Velo** (moltiplica la velocity), poi:

| Sezione | Controllo | Cosa fa |
|---|---|---|
| LFO | Sine, Triangle, Ramp up, Ramp down, Square; Phase | onda e punto di partenza in gradi |
| Random | Walk, Steps, Lorenz; Smooth | cammino casuale, valori a caso, attrattore caotico; da gradini a curva |
| LFO e Random | Sync, Rate | con Sync il dial sceglie valori di nota (da 1/16 a 16 battute) e segue la posizione nel brano; senza, Hz |
| Envelope | On notes, Gate, On chords | parte a ogni nota; resta alto finché la nota è tenuta; parte a ogni accordo del Conductor |
| | Loop, Attack, Decay | ricomincia da solo; tempi |
| Map | numero 1–8 | clic, poi clic su un parametro di Live: mappato. Un altro clic lo libera |
| | sorgente, % | LFO, Random, Envelope, Velocity, Pitch, Evolve, Breath, Chord; profondità da −100 a 100 % |
| | Amount | profondità di tutti |

- I mapping si salvano con il set. Il numero prende il colore della sorgente.
- Evolve, Breath e Chord arrivano dal Conductor: un movimento lento, il silenzio (sale quando comincia) e il numero dell'accordo.
- Con Sync, LFO e Random si fermano quando Live è fermo.

## Come funziona

- **Orologio:** ogni 20 ms la patch legge il trasporto (`transport`) o l'orologio di Max (`cpuclock`) e chiama `cd_engine.js`. Lo script compone in anticipo i passi dei prossimi 150 ms e li manda a `pipe` con il ritardo giusto: le note non dipendono da quando gira lo script.
- **Sync:** la posizione viene dal brano. Loop e salti nella timeline si riallineano da soli.
- **Accordi:** fra i rivolti possibili si prende il più vicino all'accordo prima. Con la scala Live sono terze sovrapposte su quattro gradi della scala del set; Auto Key lì non ha effetto, la tonalità la decide Live.
- **Auto Key** non tocca i menu Scale e Root: il titolo del pannello dice la tonalità che suona. Spento, si torna a quella scelta al prossimo accordo.
- **Basso:** fondamentale al cambio d'accordo, poi note dell'accordo sui quarti. **Ghost:** note rare e deboli sull'accordo, a volte un'eco della melodia.
- **Percussioni:** quattro ritmi euclidei di lunghezza diversa, rifatti ogni tanto quando Evolve è alto.
- **Note:** ogni parte ha il suo `makenote` con `@repeatmode 1`, quindi una nota ripetuta chiude prima quella in corso. Stop, Breathe e cambio di Link o di parte chiudono tutto.
- **Collegamento:** `send cex_conductor1..4`, liste `parte nota velocity durata`; nota −1 = chiudi la parte; `hello` ogni secondo per la spia del Part.
- Il MIDI in ingresso passa attraverso entrambi i device.

- **Trascinamento:** Max non sa trascinare file verso altri programmi. `cex.dragfile` lo fa con le funzioni di Windows (`SHDoDragDrop`) in un thread suo, altrimenti la generazione si fermerebbe finché il tasto resta premuto. I file stanno in `%TEMP%\cex_conductor`.
- **Lunghezza delle clip:** Live taglia la clip all'ultimo evento e ignora la fine della traccia MIDI; ogni file finisce quindi con una nota-off senza nota.
- **Export:** la stessa funzione che compone i passi gira su un orologio finto con uno stato separato; quello di chi suona viene messo da parte e ripreso. 128 battute richiedono circa 60 ms, meno dell'anticipo di 150.
- **Modulatori del Part:** `other/partmod.genexpr` (gen~). La posizione nel brano è letta 50 volte al secondo e completata da `phasor~ 4n @lock 1`. I mapping usano `live.map` e `live.modulate~`, come `cex_mod_TideMod`.

## Launchpad Mini MK3

| Pad | Funzione |
|---|---|
| Riga 1 | quattro accordi; quattro tipi di Melody alla volta |
| Riga 2 | cinque parti on/off; Auto Key; pad 8 = altri quattro tipi di Melody |
| Righe 3–7 (layout A) | Density di Melody, Bass, Chords, Ghost, Perc |
| Riga 8 (layout A) | Density di tutto |
| Righe 3–6 (layout B) | Density, Evolve, Breath, Drift |
| Righe 7–8 (layout B) | 16 snapshot |
| Colonna destra | 1 = layout A/B; 2 = Run; 3 = Next chord; 4 = New key; 5 = Breathe; 7 = Clear; 8 = Save (B) |

## Roto-Control (Learn)

- **Flow:** Density, Evolve, Breath, Drift, Length, Human, Melody Mode, Color.
- **Parts:** Density delle cinque parti, Chord Time, Auto Key, Run.
- **Harmony:** Scale, Root, Progression, Chord Type, Color, Chord Time, Auto Key, Melody Mode.
- **Time · Export:** Sync, Step, Tempo, Run, Length, Human, Bars, Take.
- `cex_midi_Part`: pagine *Part*, *Modulators*, *Sync*, *Map Depth* (1–8), *Map Source* (1–8).

## File

- `cex_midi_Conductor.amxd`, `cex_midi_Part.amxd`: i device, scritti da `other/genera_device.js` (`node genera_device.js`), che scrive anche `cd_layout.js`, `cd_launchpad.js`, `cd_parts.js`, `cd_flow.js` e `cd_mods.js`.
- `cd_engine.js`: composizione ed export. `cd_chords.js`, `cd_roll.js`: accordi e note sul pannello. `cd_drag.js`: parti da trascinare. `cex.dragfile.mxe64`: external nostro che avvia il trascinamento (sorgente in `cex_externals`). `cd_part.js`: spia del Part. `cd_map.js`, `cd_modview.js`: mapping e curve dei modulatori.

## Prove

- **Simulazione:** scale e tonalità diverse, 40 partenze casuali di 4 minuti, densità minima e massima: nessuna nota melodica fuori scala, anche quando cambia la tonalità (corretta l'eco di Ghost, che poteva ripetere una nota della tonalità precedente), silenzi da circa 6 a 9 s fra una nota e l'altra, nessuna nota fuori griglia con Human a 0, posizione giusta dopo un loop.
- **Max:** 34 secondi registrati con due device collegati: nessuna nota appesa o doppia, passi a pochi ms dalla griglia (solo il primo, all'avvio, circa 20 ms dopo), Part e Conductor insieme; provati Next chord, Breathe, parte spenta, cambio di Link e di parte, stop, tempo proprio. Console senza errori.
- **Aggiunte, simulazione:** 112 combinazioni di scala, progressione, tipo d'accordo e melodia (32.373 note) e 48 export da 4 a 128 battute (21.919 note): nessuna nota fuori scala, file riletti uguali, stessa Take stesso file, niente cambia in chi suona.
- **Aggiunte, Max:** file scritti in una cartella con spazi nel nome e mai sovrascritti, anche durante Play; tutte le sorgenti del Part misurate (corretta Pitch, che restava fissa). Console senza errori.
- **Aggiunte, Live:** set della v1 riaperto con tutte le impostazioni, tre mapping su Analog attivi e ancora presenti dopo salvataggio e riapertura, melodia Motif, layout B. Trascinamento provato in Session e in Arrangement, a musica ferma e in riproduzione, con una parte, con All e annullandolo: clip giuste e lunghe quanto Bars. Scelta della cartella dell'export da provare a mano; Launchpad e Roto-Control da provare con l'hardware.

## Da fare

Non ancora iniziato (30/12/2026).

- [ ] **Percorsi armonici** (idea da J. Anthony Allen, *Advanced Music Theory*, 2026): oggi Auto Key e New key scelgono tonica e scala nuove a caso. Aggiungere cambi di tonalità preparati da un accordo, con regole riscritte da noi:
  - settima diminuita come perno: lo stesso accordo porta a 8 tonalità (cap. 8);
  - nota comune tenuta mentre cambia l'accordo sotto, per esempio da Do a Mi♭ (cap. 8);
  - medianti cromatiche e accordi presi in prestito, come IV–iv e ♭VII (cap. 6 e 7);
  - basso che scende per semitoni sotto l'accordo (cap. 7).
  - L'Appendice 2 applica 15 varianti allo stesso giro (Do, La m, Fa, Re m, Sol, Do): buon banco di prova.
  - Da decidere: voci nuove in Progression o un controllo a parte, e come trattare le scale senza questi accordi (giapponesi, Pelog, Live).

## Storia

| Data | Evento |
|---|---|
| 20/12/2026 | Mockup approvati. v1 dei due device costruita e provata in simulazione e in Max. |
| 20/12/2026 | In Live, riaperto un set salvato, il device era muto: Live aveva copiato nel progetto i due `.amxd` senza gli script. Sostituite le copie con quelle congelate, il set riaperto suona. Regola scritta nel README: nei set si usano i device di `dist/`. |
| 20/12/2026 | In Live tutte le parti ogni tanto tacevano: erano i silenzi di Breath, che nel layout A non si vedevano. Ora il titolo di Flow li annuncia. Misurato in Live: pause di circa 6 s; in simulazione con Breath a 0 nessuna. Accorciata la scritta di Auto Key, che andava a capo. |
| 20/12/2026 | Aggiunte chieste dall'utente dopo la prova in Live: export MIDI per parte, 12 melodie, 16 scale, progressioni e tipi d'accordo; nel Part tre modulatori e 8 mapping. |
| 20/12/2026 | Parti MIDI da trascinare sulle tracce di Live, con l'external `cex.dragfile`; corretta la lunghezza delle clip importate. |
| 20/12/2026 | Confermata dall'utente in Live: completa. |
