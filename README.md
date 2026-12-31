# cex_m4l_device

Device **Max for Live** per **Ableton Live 12 Suite** (Max 9): synth, effetti, sequencer e modulatori. Molti nascono dai moduli Eurorack open source di Émilie Gillet ([pichenettes/eurorack](https://github.com/pichenettes/eurorack)), altri hanno motori scritti da noi.

- **Da suonare con le mani:** Launchpad Mini MK3 (modi, tastiera in scala, snapshot) e Roto-Control (pagine da 8 manopole).
- **Due layout, A e B:** **A "Panel"** mostra tutti i controlli, **B "Performance"** mette davanti i gesti da live.

> Questo non è un prodotto Mutable Instruments. "Mutable Instruments" è un marchio registrato: i device hanno nomi propri con prefisso `cex_`, e i nomi dei moduli originali compaiono solo come riferimento.

**Vai a:** [Indice dei device](#indice-dei-device) · [Installazione](#installazione) · [Set salvati e distribuzione](#set-salvati-e-distribuzione) · [Sviluppo](#sviluppo) · [Idee](#idee) · [Storia](#storia) · [Crediti e licenze](#crediti-e-licenze)

## Indice dei device

Il nome porta alla scheda del device. Tutti i device sono completi e provati in Live.

### Instrument

| Device | Cosa fa | Ispirato a | Versione |
|---|---|---|---|
| [cex_instr_MacroVoice](#cex_instr_macrovoice) | Macro-oscillatore a 24 motori, dal virtual analog alla batteria | Plaits | v2 |
| [cex_instr_ShapeOsc](#cex_instr_shapeosc) | Macro-oscillatore con 48 modelli, accordi da una nota | Braids | v4 |
| [cex_instr_ModalVoice](#cex_instr_modalvoice) | Arco, soffio o colpo su un risonatore modale o a corda | Elements | v3 |
| [cex_instr_Strings](#cex_instr_strings) | Corde e modi risonanti, con eccitatori e cassa | Rings | v2 |
| [cex_instr_TideOsc](#cex_instr_tideosc) | Una forma d'onda da scolpire, con accordi e fasi | Tides 2 | v4 |
| [cex_instr_Wavetable](#cex_instr_wavetable) | Mappa di 8×8 onde da percorrere | Tides 1 (firmware wavetable) | v4 |
| [cex_instr_HarmOsc](#cex_instr_harmosc) | 16 armoniche modellate da due "dossi" | Tides 1 Parasites (Two Bumps) | v3 |
| [cex_instr_TableOsc](#cex_instr_tableosc) | Tabelle d'onda senza aliasing, WAV, Warp e Spectral | motore nostro | v3 |
| [cex_instr_Additive](#cex_instr_additive) | 32 armoniche disegnabili in due spettri | motore nostro | v3 |
| [cex_instr_Gendy](#cex_instr_gendy) | Sintesi stocastica: onde che cambiano a ogni ciclo | GENDYN di Xenakis | v2 |
| [cex_instr_Terrain](#cex_instr_terrain) | Wave terrain: orbite su una mappa di altezze | Wakefield e Taylor | v2 |
| [cex_instr_Pulsar](#cex_instr_pulsar) | Treni di impulsi con tre formanti, fra nota e ritmo | Curtis Roads | v1 |
| [cex_instr_Ambient](#cex_instr_ambient) | Grani, corde e percussioni euclidee per ambient | un'idea di AMBIENTWS | v1 |
| [cex_instr_OrbitDrum](#cex_instr_orbitdrum) | Drum machine circolare a 8 anelli, con campionatore | un'idea di Patterning 3 | v3 |
| [cex_instr_MorphDrum](#cex_instr_morphdrum) | Drum machine a sintesi: due pattern, un passaggio graduale e mutazioni | motore nostro | v2 |
| [cex_instr_amenbreak](#cex_instr_amenbreak) | Crea e suona ritmi amen break | motore nostro | v1 |
| [cex_instr_Glisson](#cex_instr_glisson) | Nuvole di grani che scivolano di altezza | glisson di Curtis Roads | v1 |
| [cex_instr_Trainlet](#cex_instr_trainlet) | Particelle fatte di brevi treni di impulsi | trainlet di Curtis Roads | v1 |
| [cex_instr_MeshDrum](#cex_instr_meshdrum) | Pelle di tamburo simulata con una rete di punti | waveguide mesh | v1 |
| [cex_instr_Banded](#cex_instr_banded) | Barre, bicchieri e ciotole, colpiti o ad arco | banded waveguides | v1 |
| [cex_instr_CrossFM](#cex_instr_crossfm) | Due sinusoidi che si modulano a vicenda | cross FM con feedback | v1 |
| [cex_instr_ModFM](#cex_instr_modfm) | Tre formanti che si muovono, fatte in FM | Modified FM | v1 |
| [cex_instr_Transient](#cex_instr_transient) | Un clic disegnato a mano e clonato fino a diventare nota | transient drawing e particle cloning | v1 |

### Audio effect

| Device | Cosa fa | Ispirato a | Versione |
|---|---|---|---|
| [cex_audio_Granular](#cex_audio_granular) | Granulare, stretch, looping e spettrale | Clouds, Parasites | v3 |
| [cex_audio_GrainDelay](#cex_audio_graindelay) | Delay granulare e multitap | Beads | v4 |
| [cex_audio_Spectral](#cex_audio_spectral) | Phase vocoder con Freeze e Scrub | Clouds | v2 |
| [cex_audio_Reverb](#cex_audio_reverb) | Due riverberi, Classic e Space | Clouds, Parasites (Oliverb) | v2 |
| [cex_audio_Resonator](#cex_audio_resonator) | La traccia fa suonare corde, modi e pettini | Rings, Parasites (Resonestor) | v4 |
| [cex_audio_ModalFx](#cex_audio_modalfx) | La traccia eccita 64 modi, con materiali | Elements | v3 |
| [cex_audio_CrossMod](#cex_audio_crossmod) | Cross-modulazione, vocoder, Doppler, Cheby e Bits | Warps, Parasites | v2 |
| [cex_audio_Filter](#cex_audio_filter) | Filtro analogico, anche scala Moog | Ripples | v2 |
| [cex_audio_Dynamics](#cex_audio_dynamics) | VCA, filtro, inviluppi e compressore, con sidechain | Streams | v3 |
| [cex_audio_Shatter](#cex_audio_shatter) | Dieci effetti glitch su una griglia a tempo, con scene e Punch | un'idea di Glitch² | v1 |
| [cex_audio_SpecDyn](#cex_audio_specdyn) | Gate e compressore su ogni banda dello spettro | spectral dynamics | v1 |
| [cex_audio_StableTrans](#cex_audio_stabletrans) | Separa ciò che resta fermo da ciò che cambia | estrazione stabile/transitoria | v1 |
| [cex_audio_CloudConv](#cex_audio_cloudconv) | La traccia convoluta con una nuvola di grani | convoluzione con nuvole di grani | v1 |
| [cex_audio_Mutation](#cex_audio_mutation) | Dallo spettro di una traccia a quello di un'altra | mutazioni spettrali di Larry Polansky | v1 |
| [cex_audio_ChaosIn](#cex_audio_chaosin) | La traccia spinge un attrattore di Lorenz, che la modifica | attrattore di Lorenz | v1 |

### MIDI effect

| Device | Cosa fa | Ispirato a | Versione |
|---|---|---|---|
| [cex_midi_RandomSeq](#cex_midi_randomseq) | Ritmi e note casuali in scala, con memoria | Marbles | v4 |
| [cex_midi_DrumMap](#cex_midi_drummap) | Batteria da una mappa di ritmi, Euclid e Sieve | Grids | v3 |
| [cex_midi_Conductor e cex_midi_Part](#cex_midi_conductor-e-cex_midi_part) | Direttore generativo a cinque parti (due device) | un'idea di AMBIENTWS | v3, v2 |
| [cex_midi_Cycles e cex_midi_CyclePart](#cex_midi_cycles-e-cex_midi_cyclepart) | Quattro anelli di numeri: melodia, ritmo, modulazione, eco (due device) | successioni di Fibonacci con modulo | v1, v1 |
| [cex_midi_Permute](#cex_midi_permute) | Melodie numerate: tutti gli ordini di 8 note | permutazioni di Mersenne | v2 |
| [cex_midi_Groove](#cex_midi_groove) | Misura la sincope di un ritmo e la porta dove vuoi | misura di Longuet-Higgins e Lee | v1 |
| [cex_midi_Density](#cex_midi_density) | Matrice voci × tempo con densità a caso | Achorripsis di Xenakis | v1 |
| [cex_midi_Screens](#cex_midi_screens) | Catene di Markov fra otto "schermi" di suono | gli schermi di Xenakis | v1 |
| [cex_midi_Duel](#cex_midi_duel) | Due giocatori che si rispondono con una tabella di punti | Duel e Stratégie di Xenakis | v1 |
| [cex_midi_Row](#cex_midi_row) | Serie di dodici note e le sue 48 forme | dodecafonia e serialismo | v1 |
| [cex_midi_Windows](#cex_midi_windows) | Note libere dentro finestre di secondi, per ambient | time brackets | v1 |
| [cex_midi_TetraNet](#cex_midi_tetranet) | Accordi di quattro note, una voce alla volta | reti di tetracordi | v1 |

### Modulatori

| Device | Cosa fa | Ispirato a | Versione |
|---|---|---|---|
| [cex_mod_TideMod](#cex_mod_tidemod) | LFO e inviluppi su 4 uscite | Tides 2 | v2 |
| [cex_mod_RandomMod](#cex_mod_randommod) | Random walk e clock casuali | Tides 1 Parasites (Two Drunks) | v3 |
| [cex_mod_Segments](#cex_mod_segments) | Fino a 6 segmenti: inviluppi e sequencer | Stages | v2 |
| [cex_mod_Keyframer](#cex_mod_keyframer) | Fotogrammi di 4 valori da interpolare | Frames | v3 |
| [cex_mod_Euclid](#cex_mod_euclid) | Quattro ritmi euclidei che diventano movimenti | motore nostro | v1 |

I modulatori hanno due versioni nella stessa cartella: `cex_midi_…`, che parte dalle note, e `cex_audio_…`, che parte dai transienti dell'audio.

<!-- conteggio:inizio -->
**Device creati: 57** (62 file `.amxd`)

| Tipo | Quanti |
|---|---|
| Instrument | 23 |
| Audio effect | 15 |
| MIDI effect | 14 |
| Modulatori (versione MIDI e audio) | 5 |
| **Totale** | **57** |
<!-- conteggio:fine -->

## Installazione

**Serve:** Windows, Ableton Live 12 Suite (o Live 12 con Max for Live) e Max 9.

1. Clona il repository o scarica lo zip.
2. Chiudi Live e Max e installa gli oggetti vb.mi: in PowerShell, dalla cartella `vb.mi-win64`, `powershell -ExecutionPolicy Bypass -File install.ps1` ([dettagli](vb.mi-win64/README.md)). Usa queste build anche se vb.mi è già installato: alcune hanno correzioni che il package originale non ha.
3. Crea le copie congelate con `node congela_device.js` (serve Node.js).
4. Nel browser di Live aggiungi la cartella `dist/` ai **Places** e trascina il device su una traccia: gli instrument su una traccia MIDI, gli audio effect dopo uno strumento o su una traccia audio, i MIDI effect prima di uno strumento.
5. **Launchpad:** in *Preferenze → Link, Tempo & MIDI* il Launchpad Mini MK3 deve essere attivo come Control Surface; poi accendi **Launchpad** sul device. Lo schema dei pad e la tabella dei tasti sono nella parte che si apre di ogni device. Le righe si contano dall'alto, i tasti a destra dall'alto in basso; i tasti in alto non sono usati. I colori sono quelli veri, in uno stato di esempio.
6. **Roto-Control:** in modalità Plugin fai il **Learn** dei parametri secondo le pagine scritte nella scheda. Basta una volta per device.

Usano gli oggetti vb.mi: `cex_instr_MacroVoice`, `cex_instr_ShapeOsc`, `cex_instr_Strings`, `cex_instr_Wavetable`, `cex_instr_HarmOsc`, `cex_audio_Spectral`, `cex_audio_Reverb`, `cex_audio_ModalFx`, `cex_audio_CrossMod`, `cex_midi_RandomSeq`, `cex_midi_DrumMap`, `cex_mod_TideMod`, `cex_mod_RandomMod`. Se mancano, il device si carica ma non suona e la console di Max scrive `vb.mi.…~: No such object`. Gli altri device non ne hanno bisogno.

## Set salvati e distribuzione

Per salvare un set, o per dare un device a qualcuno, usa le copie **congelate** in `dist/`: ogni `.amxd` contiene voci, script ed external, quindi non serve installare altro. Funzionano solo su Windows.

- **Crearle:** `node congela_device.js` per tutti i device, `node congela_device.js Spectral` per quelli con quel nome. La cartella `dist/` è esclusa da git.
- **I device nelle cartelle di sviluppo servono solo per le prove:** Live copia nel progetto l'`.amxd` ma non gli script, e alla riapertura il device non funziona.
- **Un set salvato ha un device muto o con riquadri vuoti:** a set chiuso, sostituisci l'`.amxd` nella cartella del progetto (`Presets/…/Imported/`) con quello di `dist/`. I valori dei controlli restano.
- **Versione nel titolo:** Live mostra per esempio `cex_instr_Gendy v2`, ma il file non cambia nome, quindi i set vecchi si aprono. Un device rinominato da te tiene il tuo nome.
- **Set salvati prima del 13/12/2026:** cercano i nomi vecchi, senza il tipo (`instr_`, `audio_`, `midi_`). Lì i device vanno ricaricati.

## Schede: Instrument

### cex_instr_MacroVoice

Synth polifonico (da 1 a 8 voci) basato sul macro-oscillatore di Plaits: **24 motori** in tre gruppi (Pitched, Noise·Drum, Bank 2), dal virtual analog alla FM a 6 operatori, dalle corde ai modelli di batteria.

![cex_instr_MacroVoice, layout A](docs/img/cex_instr_MacroVoice_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_MacroVoice, layout B](docs/img/cex_instr_MacroVoice_B.png)

- **Voice:** Freq, Harmonics, Timbre, Morph; per ogni motore l'interfaccia spiega cosa fanno i tre controlli.
- **Env mod:** quanto l'inviluppo interno modula FM, Timbre e Morph; Velo per la sensibilità alla dinamica.
- **Gate:** low pass gate con Decay e Colour; modo **Ping** (colpo, come sul modulo) o **Hold** (suona finché tieni la nota).
- **Output:** uscita principale/ausiliaria, livello, numero di voci, **Poly/Mono** (Mono con legato e Glide), estensione del pitch bend.
- **Roto-Control:** pagina *Voice* (Engine, Freq, Harmonics, Timbre, Morph, FM amt, Tim amt, Mor amt) e pagina *Gate/Out* (Decay, Colour, Out/Aux, Level, Glide, Velo, Voices, Bend).

<!-- launchpad:cex_instr_MacroVoice -->
**Launchpad Mini MK3**

![cex_instr_MacroVoice, mappa del Launchpad](docs/img/cex_instr_MacroVoice_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–3 | i 24 motori, un gruppo per riga (bianco = in uso) |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.plts~` · [Cartella](cex_instr_MacroVoice/) · [Scheda tecnica](cex_instr_MacroVoice/cex_instr_MacroVoice_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_ShapeOsc

Macro-oscillatore polifonico con 48 modelli: analogici, sync, triple, filtri digitali, formanti, FM, modelli fisici, percussioni, wavetable e rumori. Il modulo non ha inviluppo né VCA: il device li aggiunge.

![cex_instr_ShapeOsc, layout A](docs/img/cex_instr_ShapeOsc_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_ShapeOsc, layout B](docs/img/cex_instr_ShapeOsc_B.png)

- **Model:** 48 modelli in 9 famiglie; ◀ ▶ scorrono i modelli. Per ogni modello un suggerimento dice cosa fanno **Timbre** e **Color**.
- **Envelope:** Attack, Decay, Sustain, Release, con tre modi: **ADSR** (inviluppo classico), **Strike** (il suono lo decide il modello, adatto a plucked e percussioni; Release chiude alla fine) e **Drone** (VCA sempre aperto).
- **Env›T / Env›C:** quanto l'inviluppo modula Timbre e Color.
- **Pitch:** Coarse (±24 st), Fine (±100 ct), Drift (instabilità del VCO), Glide; quantizzatore di Braids con 49 scale (comprese quelle indiane) e tonica (**Root**).
- **Lo-fi:** Rate (frequenza di campionamento) e Bits.
- **Play:** Velo (quanto la velocity agisce sul volume), Bend (range del pitch bend), Voices (1–8).
- Il layout B mostra le famiglie in colonna e i modelli della famiglia scelta in tasti grandi, con il pad XY Timbre/Color.
- **Chord** (v2, pannello a destra): con **On** ogni nota suona un accordo con il modello scelto.
  - **Tipo:** Unison, Octaves, 4ths, 5ths, Major, Minor, Sus4, Maj7, Min7, Dom7, Maj9, Min9, 6/9, Min11. **Notes:** 2, 3 o 4 note.
  - Con **Scale** accesa l'accordo si costruisce sui gradi della scala: la stessa manopola dà accordi maggiori e minori secondo la nota. In quel caso **Detune** non ha effetto, perché il quantizzatore di Braids riporta ogni nota sulla scala.
  - **Detune** (0–50 ct) scorda le note, **Width** le distribuisce in stereo.
  - Le voci sono 8 in tutto: con 2 note suonano 4 accordi insieme, con 3 o 4 note 2 accordi.
- **LFO** (v3, pannello a destra): uno per tutte le voci.
  - Va libero con **Rate** oppure a tempo di Live con **Sync** e la divisione accanto.
  - **Forme:** Sine, Tri, Saw, Sq, S&H.
  - Tre quantità: **Timbre**, **Color** e **Pitch** (±12 st, per vibrato e trilli).
- **Pitch Env** (v3): a ogni nota l'altezza parte da **Amount** semitoni sopra o sotto (±48) e torna alla nota in **Decay**, con una caduta prima veloce e poi più lenta. Serve per cassa e tom con i modelli percussivi, anche nel modo Strike.
- **Oct** (v4): allarga o stringe le ottave della tastiera, da −20 a +20 cent per ottava, con C3 fermo. Vale anche per gli accordi; con Scale accesa è spento. Sul Roto-Control è nella pagina *Tuning*.
- **Roto-Control:** pagina *Tone* (Model, Timbre, Color, Env›T, Env›C, Coarse, Fine, Drift) e pagina *Env/Out* (Attack, Decay, Sustain, Release, Rate, Bits, Level, Glide); pagina *Chord* (Chord, Chord Type, Chord Notes, Detune, Width, Timbre, Color, Level); pagina *LFO · Pitch* (LFO Rate, LFO Shape, LFO Timbre, LFO Color, LFO Pitch, PEnv Amount, PEnv Decay, LFO Sync).

<!-- launchpad:cex_instr_ShapeOsc -->
**Launchpad Mini MK3**

![cex_instr_ShapeOsc, mappa del Launchpad](docs/img/cex_instr_ShapeOsc_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–6 | i 48 modelli, colorati per famiglia (bianco = in uso) |
| 7, fader | **Timbre**; pagina 2: **Chord Type**; pagina 3: **LFO Rate** |
| 8, fader | **Color**; pagina 2: **Width**; pagina 3: **Pitch Env Amount** |
| 7–8, snapshot | 16 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | **Chord** acceso o spento |
| 5 | pagina seguente dei fader (tre pagine) |
| 6 | scambia fader e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.brds~` · [Cartella](cex_instr_ShapeOsc/) · [Scheda tecnica](cex_instr_ShapeOsc/cex_instr_ShapeOsc_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_ModalVoice

Voce modale polifonica: un eccitatore (arco, soffio, colpo) fa suonare un risonatore modale o a corda, con riverbero stereo. Il motore ha una voce sola: il device ne mette fino a 4 in parallelo. La v2 aggiunge un WAV come colpo, un LFO, il nome dell'accordo e Freeze. La v3 aggiunge **Material**.

![cex_instr_ModalVoice, layout A](docs/img/cex_instr_ModalVoice_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_ModalVoice, layout B](docs/img/cex_instr_ModalVoice_B.png)

- **Model:** Modal, String, Strings e Ominous (il modo nascosto del modulo: un drone FM scuro). Sotto i tab, cosa fa Geometry nel modello scelto.
- **Exciter:** tre sorgenti da mescolare. **Bow** (arco, suona finché la nota è tenuta) con Bow T; **Blow** (soffio) con **Flow** e Blow T; **Strike** (colpo) con **Mallet** e Strike T. **Contour** è la forma dell'inviluppo dell'eccitatore, da percussivo a lento.
- **Resonator:** Geometry, Brightness, Damping (durata della coda), Position (punto di eccitazione), Space (stereo e riverbero), Fine.
- **Play · Out:** Transp (±24 st), Glide, Bend, Velo (quanto la velocity rende il colpo più forte), Voices (1–4), Level.
- **Motion** (in tutti e due i layout):
  - **Drop WAV / Open** caricano un suono breve (al massimo 4 secondi) che ogni nota usa come colpo, al livello **WAV**. Si somma a Strike: per sentire solo il WAV, Strike va a 0.
  - **LFO** con sei forme (Sine, Tri, Saw, Square, Step, Random), in Hz o con **Sync** e un valore di nota. **>Geo**, **>Pos** e **>Bright** dicono quanto muove Geometry, Position e Brightness.
  - **Freeze** tiene la coda del riverbero delle voci che stanno suonando; le note nuove suonano sopra.
- **Material** (v3, pannello a destra, con il modello Modal): il risonatore prende i modi di un materiale: Hand bell, Lead bell, Church bell, Singing bowl, Glass, Wood block, Cedar plate, Trumpet marine. Con Off suona come prima.
  - **Inharm** stringe o allarga i modi e prende il posto di Geometry, che diventa grigia; la seguono anche >Geo e il pad del layout B.
  - **Buzz** è il ronzio del ponticello e vale solo con Trumpet marine: si sente bene con Bow e Blow.
- Con il modello **Strings** Geometry sceglie uno fra 11 accordi, e il nome si legge sotto i modelli (nel layout B, sul pad). Con l'LFO su **Step** e >Geo a 0.4 esce una sequenza di quattro accordi a tempo.
- Il layout B ha i tasti grandi dei modelli, tre fader per mescolare Bow, Blow e Strike, **Timbre** (muove insieme i tre timbri) e il pad XY Geometry/Brightness.
- **Roto-Control:** pagina *Exciter* (Bow, Blow, Strike, Contour, Flow, Mallet, Bow T, Strike T), pagina *Resonator* (Geometry, Brightness, Damping, Position, Space, Blow T, Transp, Level), pagina *Motion* (LFO Rate, LFO Shape, >Geo, >Pos, >Bright, Freeze, WAV, Space) e pagina *Material* (Material, Inharm, Buzz, Damping, Brightness, Position, Space, Level).

<!-- launchpad:cex_instr_ModalVoice -->
**Launchpad Mini MK3**

![cex_instr_ModalVoice, mappa del Launchpad](docs/img/cex_instr_ModalVoice_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | modello e numero di voci. **Modal**, premuto quando è già in uso, passa al materiale seguente (ambra) |
| 2 | **Bow** (arco) |
| 3 | **Blow** (soffio) |
| 4 | **Strike** (colpo) |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | **Freeze** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `cex.elmnts~`, gen~ · [Cartella](cex_instr_ModalVoice/) · [Scheda tecnica](cex_instr_ModalVoice/cex_instr_ModalVoice_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Strings

Synth basato sul risonatore di Rings: ogni nota MIDI "pizzica" il risonatore con l'eccitatore interno. **6 modelli** (Modal, Sympathetic strings, Inharmonic string, FM voice, Chords, String + reverb) più il modo **Synth** (string synth con 6 effetti). Polifonia interna di Rings: 1, 2 o 4 voci.

![cex_instr_Strings, layout A](docs/img/cex_instr_Strings_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Strings, layout B](docs/img/cex_instr_Strings_B.png)

- **Resonator:** Structure, Brightness, Damping, Position; Transp (±24 st), Fine (±50 cent), Voices 1/2/4. Per ogni modello l'interfaccia spiega cosa fanno Structure, Brightness e Position.
- **Play:** Velo (quanto la velocity apre Brightness), Bend (estensione del pitch bend), Noise (burst di rumore aggiunto al colpo).
- **Output:** Width (stereo dalle uscite Out/Aux di Rings) e Level.
- **Exciter · Body (v2):** quattro modi di suonare la corda: **Pluck** (quello della v1), **Mallet** (colpo di martelletto), **Bow** (archetto) e **Blow** (soffio), gli ultimi due continui finché tieni la nota. **Exc Tone** e **Exc Time** ne cambiano timbro e durata (per Bow e Blow l'attacco), e insieme la durata e il colore di Noise. La cassa (**Guitar, Violin, Box**) aggiunge tre risonanze fisse dopo la corda, **Body** ne regola la quantità. **Strum** suona le note di un accordo una dopo l'altra, verso l'acuto (+) o verso il grave (−), fino a 120 ms tra una e l'altra: funziona meglio con Voices 2 o 4.
- **Layout B:** pad XY Brightness/Damping, LED delle voci, oscilloscopio.
- **Roto-Control:** pagina *Resonator* (Structure, Brightness, Damping, Position, Transp, Fine, Velo, Width), pagina *Play/Out* (Model, Synth, Poly, Noise, Bend, Level) e pagina *Exciter/Body* (Exciter, Exc Tone, Exc Time, Noise, Body Type, Body, Strum, Velo).

<!-- launchpad:cex_instr_Strings -->
**Launchpad Mini MK3**

![cex_instr_Strings, mappa del Launchpad](docs/img/cex_instr_Strings_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i sei modelli, **Synth** acceso o spento, **Poly** (1, 2 o 4 voci) |
| 2–3 | **Structure** in 16 passi; con il modello Chords sono gli accordi |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | eccitatore seguente: Pluck, Mallet, Bow, Blow |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `cex.rngs~`, gen~ · [Cartella](cex_instr_Strings/) · [Scheda tecnica](cex_instr_Strings/cex_instr_Strings_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_TideOsc

Synth polifonico costruito sull'oscillatore di Tides 2: una forma d'onda sola, scolpita da tre controlli, con un inviluppo che la muove. Il motore non ha inviluppo né VCA: li aggiunge il device, fino a 4 voci.

![cex_instr_TideOsc, layout A](docs/img/cex_instr_TideOsc_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_TideOsc, layout B](docs/img/cex_instr_TideOsc_B.png)

- **Wave:** **Shape** (curvatura dell'onda, da esponenziale a sinusoide a quasi quadra), **Slope** (rapporto salita/discesa: dente di sega, triangolo, rampa), **Smooth** (sotto metà filtra, sopra metà ripiega l'onda), Fine. Il display disegna la forma in modo approssimato.
- **Preset rapidi:** Saw, Tri, Pulse e Fold impostano insieme Shape, Slope e Smooth.
- **Mod env:** un inviluppo Attack/Decay che muove Shape, Slope e Smooth (> Shape, > Slope, > Smooth, bipolari); **Mod Amt** li scala tutti insieme.
- **Amp:** ADSR con display. **Play · Out:** Transp, Glide, Bend, Velo, Voices (1–4), Level.
- Il layout B ha il display grande, il pad XY Shape × Slope con il fader di Smooth, l'ADSR e Mod Amt.
- **Chord** (v2, pannello a destra): con **On** ogni nota suona quattro oscillatori legati da rapporti di intonazione naturale, quelli di Tides 2.
  - **Shift** (−10…+10) sceglie tra i 21 rapporti; sopra c'è scritto l'accordo riferito a un Do. Sopra 0 le altre note sono più alte, sotto 0 più basse; a −1, 0 e +1 sono quattro unisoni, scordati o uguali.
  - L'accordo cambia anche mentre tieni la nota.
  - **Detune** (0–50 ct) scorda le quattro voci, **Width** le distribuisce in stereo.
- **Output** (v3): il tasto On della v2 diventa **Off | Chord | Phase**.
  - **Phase:** ogni nota suona quattro copie della stessa onda, sfasate fra loro; **Shift** regola la distanza (6° per passo, fino a 60°) e **Width** apre le copie in stereo. Più sono lontane, più il suono si assottiglia, perché le copie in parte si cancellano.
  - Le istantanee e i set salvati con la v2 restano uguali: On diventa Chord.
- **LFO** (v3, pannello a destra): uno per tutte le voci, libero con **Rate** o a tempo di Live con **Sync** e la divisione; forme Sine, Tri, Saw, Sq, S&H.
  - Quattro quantità bipolari: **Shape**, **Slope**, **Smooth** e **Shift**. In Chord, Shift fa passare da un accordo all'altro; in Phase fa ruotare le copie.
- **Oct** (v4): allarga o stringe le ottave della tastiera, da −20 a +20 cent per ottava, con C3 fermo. Vale anche per gli accordi. Sul Roto-Control è nella pagina *Tuning*.
- **Roto-Control:** pagina *Wave · Mod* (Shape, Slope, Smooth, Mod Amt, Mod Attack, Mod Decay, Shape Mod, Smooth Mod) e pagina *Amp · Out* (Attack, Decay, Sustain, Release, Slope Mod, Transp, Glide, Level); pagina *Chord* (Chord, Shift, Detune, Width, Shape, Slope, Smooth, Level); pagina *Output · LFO* (Output, Shift, Width, LFO Rate, LFO > Shape, LFO > Slope, LFO > Smooth, LFO > Shift).

<!-- launchpad:cex_instr_TideOsc -->
**Launchpad Mini MK3**

![cex_instr_TideOsc, mappa del Launchpad](docs/img/cex_instr_TideOsc_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | le quattro onde di partenza e il numero di voci |
| 2 | **Shape**; pagina 2: **Shift**; pagina 3: **LFO Rate** |
| 3 | **Slope**; pagina 2: **Detune**; pagina 3: **LFO > Shape** |
| 4 | **Smooth**; pagina 2: **Width**; pagina 3: **LFO > Shift** |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | passa da Off a Chord a Phase |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | pagina seguente dei fader (tre pagine) |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `cex.tide4~`, gen~ · [Cartella](cex_instr_TideOsc/) · [Scheda tecnica](cex_instr_TideOsc/cex_instr_TideOsc_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Wavetable

Synth wavetable polifonico costruito sul firmware non ufficiale "sheep" di Tides 1: una mappa di 8×8 onde da percorrere con X e Y, in tre banchi. Inviluppi e VCA li aggiunge il device, fino a 4 voci.

![cex_instr_Wavetable, layout A](docs/img/cex_instr_Wavetable_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Wavetable, layout B](docs/img/cex_instr_Wavetable_B.png)

- **Bank:** Harmonic, PWM e Wave map.
- **Wave:** **X** e **Y** (posizione nella mappa, con la griglia che la mostra), **Smooth** bipolare (a sinistra filtra, a destra ripiega l'onda), Fine.
- **Mix:** le tre uscite del motore, mescolabili: **Wave** (l'onda), **Square** (quadra alla stessa altezza) e **1-bit** (l'onda ridotta a un bit).
- **Mod:** inviluppo Env A/Env D che sposta X e Y (Env>X, Env>Y) e un LFO con **Orbit**, che fa girare il punto in cerchio nella mappa (il cerchio si vede sulla griglia). L'LFO va libero con **LFO Rate** (Hz) oppure, con **Sync** acceso, a tempo di Live con la divisione scelta in **Div** (1/1 … 1/32, terzine T e puntate D); con Sync LFO Rate si spegne. Sync e Div non entrano negli snapshot né nelle pagine del Roto-Control.
- **Amp:** ADSR. **Play · Out:** Transp, Glide, Bend, Velo, Voices (1–4), Level.
- Il layout B ha i banchi grandi, il pad X × Y con l'orbita, tre fader per il mix e i controlli principali di modulazione e uscita.
- **Unison** (v2, pannello a destra): 1 o 2 copie per nota.
  - **Detune** (0–50 ct) le scorda, **Width** le allarga in stereo, **Offset** fa leggere alle due copie punti diversi della mappa, a sinistra e a destra di X.
- **Path** (v3, pannello a destra): la forma del giro dell'LFO sulla mappa: **Circle** (quello di prima), **Line**, **Square**, **Eight** o **Walk** (una passeggiata casuale che a ogni giro va verso un punto nuovo vicino). LFO Rate dà la velocità, Orbit l'ampiezza; il percorso si vede sulla griglia e nel riquadro del pannello.
- **Snap** (v3): X e Y saltano da un'onda all'altra della griglia 8×8 invece di sfumare, anche con gli inviluppi e con l'Offset dell'Unison. Con l'LFO a tempo il timbro cambia a gradini.
- **Oct** (v4): allarga o stringe le ottave della tastiera, da −20 a +20 cent per ottava, con C3 fermo. Sul Roto-Control è nella pagina *Tuning*.
- **Roto-Control:** pagina *Wave · Mix* (X, Y, Smooth, Bank, Wave, Square, Bit, Orbit) e pagina *Mod · Amp* (Env Attack, Env Decay, Env X, Env Y, LFO Rate, Attack, Release, Level); pagina *Unison* (Unison, Detune, Width, Offset, X, Y, Orbit, Level); pagina *Path* (Path, Snap, LFO Rate, Orbit, Env X, Env Y, X, Y).

<!-- launchpad:cex_instr_Wavetable -->
**Launchpad Mini MK3**

![cex_instr_Wavetable, mappa del Launchpad](docs/img/cex_instr_Wavetable_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i tre banchi; **Path** passa al percorso seguente (Circle, Line, Square, Eight, Walk: il colore dice quale); numero di voci |
| 2 | **X**; pagina 2: **Detune**; pagina 3: **LFO Rate** |
| 3 | **Y**; pagina 2: **Width**; pagina 3: **Orbit** |
| 4 | **Smooth**; pagina 2: **Offset**; pagina 3: **Env > X** |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | 1 o 2 copie |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | pagina seguente dei fader (tre pagine) |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.sheep~`, gen~ · [Cartella](cex_instr_Wavetable/) · [Scheda tecnica](cex_instr_Wavetable/cex_instr_Wavetable_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_HarmOsc

Synth additivo polifonico costruito su Two Bumps (firmware "parasites" di Tides 1): 16 armoniche il cui volume segue due "dossi" sullo spettro, oppure due "buche". Inviluppi e VCA li aggiunge il device, fino a 4 voci. La v2 aggiunge lo stereo, Unison, Walk e lo Shuffle automatico.

![cex_instr_HarmOsc, layout A](docs/img/cex_instr_HarmOsc_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_HarmOsc, layout B](docs/img/cex_instr_HarmOsc_B.png)

- **Harmonics:**
  - **Odd** (solo dispari, suono vuoto), **All** (tutte), **Oct** (solo ottave, suono da organo).
  - **Quality** Hi, Mid, Lo: sinusoide sempre più grezza, suono più lo-fi.
  - Il display mostra il volume di ogni armonica, calcolato come nel motore.
  - **Bump 1** e **Bump 2**: dove stanno i due dossi (il secondo a metà volume).
  - **Shape** bipolare: a sinistra dossi più stretti e marcati, verso il centro più larghi, a destra si invertono in buche.
  - **Fine** e **Shuffle**, che rimescola le armoniche dell'uscita Perm (per questo il mix parte con Main a 0 e Perm a 1).
- **Mix:** **Main** (l'onda), **Perm** (le stesse armoniche con i volumi rimescolati), **1-bit** (l'onda ridotta a quadra) e **Sub** (quadra un'ottava sotto).
- **Mod:** inviluppo Env A/Env D che sposta i due dossi (Env>B1, Env>B2) e un LFO con **Orbit**, che fa girare il punto in cerchio sul pad. L'LFO va libero con **LFO Rate** (Hz) oppure, con **Sync** acceso, a tempo di Live con la divisione scelta in **Div** (1/1 … 1/32, terzine T e puntate D); con Sync LFO Rate si spegne. Sync e Div non entrano negli snapshot né nelle pagine del Roto-Control.
- **Amp:** ADSR. **Play · Out:** Transp, Glide, Bend, Velo, Voices (1–4), Level.
- **Stereo** (in tutti e due i layout):
  - **Width** mette Main da un lato e Perm dall'altro: servono tutti e due, e se uno è a 0 compare "raise Main" o "raise Perm".
  - **Unison** suona ogni nota due volte, scordata di **Detune**; la seconda copia ha i lati scambiati, quindi con Unison lo stereo c'è anche con Perm da solo.
  - **Walk** sposta a caso i due dossi: a ogni ciclo dell'LFO ognuno va verso un punto nuovo, diverso per ogni voce.
  - **Auto Shuffle** rimescola da solo: a ogni nota (Note) o a tempo di Live (da 1/1 a 1/16). Lo Shuffle ora non fa più clic.
- Il layout B ha il pad Bump 1 × Bump 2 con l'orbita, quattro fader per il mix e i controlli principali di modulazione e uscita.
- **Oct** (v3): allarga o stringe le ottave della tastiera, da −20 a +20 cent per ottava, con C3 fermo. Sul Roto-Control è nella pagina *Tuning*.
- **Roto-Control:** pagina *Harm · Mix* (Bump 1, Bump 2, Shape, Harmonics, Main, Perm, 1-bit, Sub), pagina *Mod · Amp* (Env A, Env D, Env>B1, Env>B2, LFO Rate, Attack, Release, Level) e pagina *Stereo · Shuffle* (Width, Auto Shuffle, Unison, Detune, Walk, Orbit, LFO Rate, Shape).

<!-- launchpad:cex_instr_HarmOsc -->
**Launchpad Mini MK3**

![cex_instr_HarmOsc, mappa del Launchpad](docs/img/cex_instr_HarmOsc_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | serie delle armoniche, **Shuffle** (le rimescola) e numero di voci |
| 2 | **Bump 1**; pagina 2: **Width** |
| 3 | **Bump 2**; pagina 2: **Walk** |
| 4 | **Shape**; pagina 2: **Detune** |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | scelta seguente di **Auto Shuffle**: Off, Note, 1/1 … 1/16 |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | altra pagina dei fader (due pagine) |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.twobumps~`, gen~ · [Cartella](cex_instr_HarmOsc/) · [Scheda tecnica](cex_instr_HarmOsc/cex_instr_HarmOsc_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_TableOsc

Synth polifonico a tabella d'onda: scegli un banco di 64 forme d'onda e ti muovi tra l'una e l'altra con Position. Le tabelle sono a banda limitata (mipmap), quindi anche le note acute restano senza aliasing. Si può caricare un proprio file WAV. Motore gen~ nostro, fino a 4 voci.

![cex_instr_TableOsc, layout A](docs/img/cex_instr_TableOsc_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_TableOsc, layout B](docs/img/cex_instr_TableOsc_B.png)

- **Table:**
  - **Bank:** Basic (sinusoide → triangolo → dente di sega → quadra), Harmonic (da 1 a 64 armoniche), Formant (una risonanza che si sposta), PWM (impulso dal 50 % al 2 %), User.
  - **Drop WAV:** trascina un file di wavetable (fotogrammi da 2048 campioni, fino a 64) o un ciclo singolo; il banco passa a User e il percorso si salva con il set.
  - **Display:** la forma d'onda a Position e il numero del fotogramma.
  - **Position** sceglie il fotogramma (con dissolvenza tra i vicini), **Fade** è la durata del crossfade quando cambi banco (0–2000 ms), Fine.
- **Mix:** Wave (livello della tabella) e Sub (sinusoide un'ottava sotto).
- **Mod:** inviluppo Env A/Env D e LFO su Position (Env>Pos, LFO>Pos). L'LFO va libero con **LFO Rate** oppure, con **Sync**, a tempo di Live con la divisione in **Div**.
- **Amp:** ADSR. **Play · Out:** Transp, Glide, Bend, Velo, Voices (1–4), Level.
- Il layout B ha la pila dei fotogrammi con un fader di Position (trascina nel display), i banchi grandi e i controlli principali.
- **Unison** (v2, pannello a destra): 1, 2 o 4 copie per nota.
  - **Detune** (0–50 ct) le scorda, **Width** le allarga in stereo, **Offset** fa leggere a ogni copia un fotogramma diverso intorno a Position.
- **Warp** (v3, pannello a destra): deforma la lettura della tabella nota per nota.
  - **Off, FM, PW, Sync, Fold**, con **Amount**, **Ratio** (solo FM, ×1–×8), **Env** (inviluppo, ±) e **LFO**.
  - Il display mostra l'onda deformata; nel layout A anche quella originale in trasparenza.
  - Le note acute restano pulite: la tabella diventa più scura quando il Warp la legge più in fretta. Con Warp spento il suono è quello della v2.
- **Spectral** (v3): **Stretch** allarga o stringe le armoniche, **Smear** le spande sulle vicine. Agiscono sul banco intero, con il crossfade di Fade; **Reset** le riporta a 0.
- **Roto-Control:** pagina *Table* (Position, Bank, Fade, Env>Pos, LFO>Pos, LFO Rate, Sub, Level) e pagina *Amp* (Attack, Decay, Sustain, Release, Env A, Env D, Glide, Velo); pagina *Unison* (Unison, Detune, Width, Offset, Position, Env>Pos, LFO>Pos, Level); pagina *Warp · Spectral* (Warp, Amount, Ratio, Env, LFO, Stretch, Smear, Position).

<!-- launchpad:cex_instr_TableOsc -->
**Launchpad Mini MK3**

![cex_instr_TableOsc, mappa del Launchpad](docs/img/cex_instr_TableOsc_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i cinque banchi; **Warp** passa al tipo seguente (Off, FM, PW, Sync, Fold: il colore dice quale) |
| 2 | **Position**; pagina 2: **Detune**; pagina 3: **Warp Amount** |
| 3 | **Env > Pos**; pagina 2: **Width**; pagina 3: **Stretch** |
| 4 | **LFO > Pos**; pagina 2: **Offset**; pagina 3: **Smear** |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | 1, 2 o 4 copie |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | pagina seguente dei fader (tre pagine) |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_TableOsc/) · [Scheda tecnica](cex_instr_TableOsc/cex_instr_TableOsc_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Additive

Synth polifonico additivo: disegni col mouse il volume di 32 armoniche in due spettri, A e B, e passi dall'uno all'altro con Morph. Motore gen~ nostro, senza aliasing e senza clic, fino a 4 voci.

![cex_instr_Additive, layout A](docs/img/cex_instr_Additive_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Additive, layout B](docs/img/cex_instr_Additive_B.png)

- **Harmonics:**
  - **Editor:** clicca o trascina per disegnare. Barre verdi = lo spettro che modifichi; grigie = armoniche che non suonano (oltre Partials, o oltre Nyquist per l'ultima nota); lineette viola = l'altro spettro.
  - **Wave:** forme pronte (Saw, Sqr, Tri, Organ, Bell, Rand, Clear) scritte nello spettro in modifica.
  - **Edit A/B** sceglie quale spettro disegni; **A → B** copia A in B.
  - **Numeri** delle armoniche sotto le barre; mentre disegni leggi armonica, livello e frequenza.
  - Gli spettri si salvano con il set di Live.
- **Motion (v2):**
  - **Damp:** le armoniche alte si spengono prima delle basse, verso corde pizzicate e campane. A 0 è il suono della v1.
  - **Width:** armoniche dispari a sinistra e pari a destra, la fondamentale al centro. Con spettri di sole dispari (Sqr, Tri) il suono si sposta a sinistra.
  - **Drift:** scordatura lenta e diversa per ogni armonica, fino a 20 centesimi.
  - **Drop WAV / Open:** lo script trova la nota del suono (**Root**), misura le 32 armoniche e le scrive nello spettro in modifica; poi si ritoccano a mano. Funziona con una nota sola e chiara: con rumori o accordi il risultato è approssimato (a volte con "~" davanti alla nota).
- **Shape:** **Morph** (da A a B), **Tilt** (più scuro o più brillante), **Odd/Even** (peso tra armoniche dispari e pari), **Stretch** (armoniche allargate o strette, verso campane e corde rigide; a 0 è armonico), **Partials** (quante armoniche, 1–32), Fine.
- **Volume:** gli spettri sono normalizzati, quindi una sinusoide e uno spettro pieno suonano a un livello simile.
- **Mod:** inviluppo Env A/Env D su Morph e Tilt (Env>Mor, Env>Tilt) e un LFO su Morph (LFO>Mor). L'LFO va libero con **LFO Rate** (Hz) oppure, con **Sync** acceso, a tempo di Live con la divisione scelta in **Div** (1/1 … 1/32, terzine T e puntate D); con Sync LFO Rate si spegne. Sync e Div non entrano negli snapshot né nelle pagine del Roto-Control.
- **Amp:** ADSR. **Play · Out:** Transp, Glide, Bend, Velo, Voices (1–4), Level.
- Il layout B ha l'editor grande, i fader Morph, Tilt e Odd/Even e i controlli principali.
- **Oct** (v3): allarga o stringe le ottave della tastiera, da −20 a +20 cent per ottava, con C3 fermo. Stretch invece allarga le armoniche. Sul Roto-Control è nella pagina *Tuning*.
- **Roto-Control:** pagina *Shape* (Morph, Tilt, Odd/Even, Stretch, Partials, Env>Mor, LFO>Mor, Level) e pagina *Mod · Amp* (Env A, Env D, Env>Tilt, LFO Rate, Attack, Decay, Release, Transp), pagina *Motion* (Damp, Width, Drift, Morph, Stretch, Env>Tilt, Attack, Release).

<!-- launchpad:cex_instr_Additive -->
**Launchpad Mini MK3**

![cex_instr_Additive, mappa del Launchpad](docs/img/cex_instr_Additive_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | le sei forme per lo spettro che stai modificando; **Edit B** sceglie quale dei due (acceso = B); **A > B** copia A in B |
| 2 | **Morph**; pagina 2: **Damp** |
| 3 | **Tilt**; pagina 2: **Width** |
| 4 | **Odd/Even**; pagina 2: **Drift** |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | altra pagina dei fader (due pagine) |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_Additive/) · [Scheda tecnica](cex_instr_Additive/cex_instr_Additive_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Gendy

Synth polifonico con la sintesi stocastica dinamica di Iannis Xenakis (GENDYN). Ogni periodo d'onda è un poligono i cui vertici cambiano altezza e durata a caso a ogni ciclo: da un suono quasi intonato a un rumore che deriva. Motore gen~ nostro, fino a 4 voci.

![cex_instr_Gendy, layout A](docs/img/cex_instr_Gendy_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Gendy, layout B](docs/img/cex_instr_Gendy_B.png)

- **Gendyn:**
  - **Amp: …** e **Dur: …** (v2): da quale distribuzione vengono i passi casuali delle altezze e quelli delle durate (uniforme, Cauchy, logistica, iperbolica, arcoseno, esponenziale, Poisson). *Dur: same* usa la stessa delle altezze.
  - Il display mostra il poligono che si muove (una simulazione con gli stessi parametri).
  - **Points:** quanti vertici ha il poligono (2–32).
  - **Amp Step** e **Dur Step:** quanto cambiano a ogni ciclo l'altezza dei vertici e la durata dei segmenti. A zero il suono è fermo; al massimo diventa rumore.
  - **Spread:** quanto la frequenza può allontanarsi dalla nota (in semitoni). A 0 è sempre intonato.
  - **Mirror (v2):** quanto sono distanti le pareti su cui rimbalzano i valori. Più è basso, più la forma si agita e meno la nota si allontana.
  - **Low 3 Hz (v2):** le durate possono allungarsi fino a 3 cicli al secondo, come nel programma di Xenakis: il suono scende sotto l'udibile e diventa ritmo.
  - **Order:** 1st, il caso muove i valori; 2nd (come Xenakis), il caso muove la loro velocità e il suono deriva in modo più organico.
  - **Reset:** riparte da un poligono nuovo, come fa ogni nota.
- **Mix:** quattro letture dello stesso poligono: **Line** (l'originale), **Curve** (più morbida e scura), **Step** (a gradini, più aspra), **Sub** (quadra un'ottava sotto, nella v2 un numero da trascinare). **Saw (v2)** aggiunge un dente di sega a banda limitata: con **Sync** riparte a ogni ciclo del poligono e il suo timbro segue il primo vertice; senza Sync resta fermo sulla nota.
- **Mod:** inviluppo Env A/Env D su Amp Step e Dur Step (Env>Amp, Env>Dur) e un LFO con **Orbit**, che fa girare il punto in cerchio sul pad. L'LFO va libero con **LFO Rate** (Hz) oppure, con **Sync** acceso, a tempo di Live con la divisione scelta in **Div** (1/1 … 1/32, terzine T e puntate D); con Sync LFO Rate si spegne. Sync e Div non entrano negli snapshot né nelle pagine del Roto-Control.
- **Amp:** ADSR. **Play · Out:** Transp, Glide, Bend, Velo, Voices (1–4), Level.
- Il layout B ha il pad Amp Step × Dur Step con l'orbita, cinque fader per il mix e i controlli principali.
- **Roto-Control:** pagina *Gendyn · Mix* (Points, Amp Step, Dur Step, Spread, Dist, Line, Curve, Step) e pagina *Mod · Amp* (Env A, Env D, Env>Amp, Env>Dur, LFO Rate, Attack, Release, Level), pagina *Laws · Saw* (Amp law, Dur law, Mirror, Low, Saw, Sync, Sub, Order).

<!-- launchpad:cex_instr_Gendy -->
**Launchpad Mini MK3**

![cex_instr_Gendy, mappa del Launchpad](docs/img/cex_instr_Gendy_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | distribuzione delle altezze (**Exp**, premuto di nuovo, diventa Poisson: ambra); **Order**; **Reset**, tenuto |
| 2 | **Amp Step** |
| 3 | **Dur Step** |
| 4 | **Spread** |
| 5–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 5–8, snapshot | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | **Sync** del Saw acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Low 3 Hz** acceso o spento |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_Gendy/) · [Scheda tecnica](cex_instr_Gendy/cex_instr_Gendy_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Terrain

Sintesi "wave terrain": a ogni nota un punto percorre un'orbita chiusa su una mappa di colline e valli, e l'altezza del terreno è la forma d'onda. Spostare, allargare o deformare l'orbita cambia il timbro.

![cex_instr_Terrain, layout A](docs/img/cex_instr_Terrain_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Terrain, layout B](docs/img/cex_instr_Terrain_B.png)

- **Terrain:** sette superfici pronte e User, ricavata da un file audio trascinato sul device; Morph fra due superfici, Detail, Warp, Smooth.
- **Orbit:** da triangolo a cerchio, stella, petali; posizione da trascinare sulla mappa, Radius, Rotate, Width stereo.
- **Motion:** movimento in cerchio, a caso o a passi, in Hz o a tempo, e un inviluppo su Radius e Morph.
- **Filter · Amp:** LP, BP, HP, ADSR, fino a 8 voci.
- **Eco:** meno CPU (circa il 40% in meno con 8 note), con un suono un po' più scuro.
- **Roto-Control:** pagine *Terrain*, *Orbit*, *Motion*, *Envelope*, *Filter · Out*.

<!-- launchpad:cex_instr_Terrain -->
**Launchpad Mini MK3**

![cex_instr_Terrain, mappa del Launchpad](docs/img/cex_instr_Terrain_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | le otto superfici |
| 2, layout A | **Morph** |
| 3, layout A | **Radius** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **X**, il centro dell'orbita |
| 3, layout B | **Y**, il centro dell'orbita |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Freeze** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Scatter**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_Terrain/) · [Scheda tecnica](cex_instr_Terrain/cex_instr_Terrain_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Pulsar

Pulsar synthesis, dal modello di Curtis Roads: il suono è un treno di impulsi brevissimi. La velocità del treno dà la nota, la frequenza dentro gli impulsi dà il timbro; rallentando, la nota diventa un ritmo.

![cex_instr_Pulsar, layout A](docs/img/cex_instr_Pulsar_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Pulsar, layout B](docs/img/cex_instr_Pulsar_B.png)

- **Pulsaret:** sette onde pronte e User, ricavata da un file audio trascinato sul device; sei inviluppi, Cycles, Skew, Bend, Overlap.
- **Formants:** tre formanti con frequenza, livello e pan, da trascinare nel layout B; Shift, Spread, Track, Detune, Vowel, Tone.
- **Train:** Tone (la nota) o Rhythm (in Hz o a tempo con Live), Sweep fra ritmo e suono, Jitter.
- **Mask:** Burst e Rest, Random, Channel (impulsi alternati fra sinistra e destra).
- **Motion · Amp:** LFO e inviluppo sulle formanti, ADSR, fino a 8 voci.
- **Roto-Control:** pagine *Pulsaret*, *Formants*, *Pan · Track*, *Train*, *Mask · Motion*, *Amp · Out*.

<!-- launchpad:cex_instr_Pulsar -->
**Launchpad Mini MK3**

![cex_instr_Pulsar, mappa del Launchpad](docs/img/cex_instr_Pulsar_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | le otto onde |
| 2, layout A | **Shift**, in semitoni |
| 3, layout A | **Cycles** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Burst** |
| 3, layout B | **Rest** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Freeze** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Scatter**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_Pulsar/) · [Scheda tecnica](cex_instr_Pulsar/cex_instr_Pulsar_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Ambient

Tre motori ambient in un solo instrument: una nuvola di grani lunghi, corde pizzicate o barre modali, quattro percussioni euclidee, con un delay stereo incrociato in uscita. Suona le note della sua traccia e, con Link, le parti di `cex_midi_Conductor`.

![cex_instr_Ambient, layout A](docs/img/cex_instr_Ambient_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Ambient, layout B](docs/img/cex_instr_Ambient_B.png)

- **Play from:** This track e Link 1–4, anche insieme; per ogni motore il menu From sceglie le parti del Conductor. In partenza un solo device le suona tutte.
- **Grains:** cinque banchi di onde, grani da 50 ms a 8 s, Glide, Attack, Release, **Freeze** nel punto più forte.
- **Strings:** Pluck (Karplus-Strong) o Modal, con una cassa a tre risonanze.
- **Rhythm:** quattro ritmi euclidei di lunghezza diversa, Drift; in modo Notes si suonano con le note 36, 38, 42 e 46.
- **Delay · Out:** tempi L e R a valori di nota, Cross, Evolve (movimenti lenti dei timbri), Width.
- **Roto-Control:** pagine *Grains*, *Strings*, *Rhythm*, *Steps*, *Delay · Out*, *Play*.

<!-- launchpad:cex_instr_Ambient -->
**Launchpad Mini MK3**

![cex_instr_Ambient, mappa del Launchpad](docs/img/cex_instr_Ambient_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Grains**, **Strings** e **Rhythm** accesi o spenti; **Freeze**; modo di Strings (Pluck o Modal) e di Rhythm (Euclid o Notes); **Scatter**; **New rhythm** |
| 2, layout A | **Wave** |
| 3, layout A | **Size** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Evolve** |
| 3, layout B | **Mix** del delay |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_Ambient/) · [Scheda tecnica](cex_instr_Ambient/cex_instr_Ambient_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_OrbitDrum

Drum machine con 8 tracce ad anello: ogni anello ha la sua lunghezza, velocità e rotazione, quindi polimetrie e poliritmi sono immediati. Ogni traccia suona un campione; un kit di partenza è già dentro. Motore gen~ nostro, agganciato al trasporto di Live.

![cex_instr_OrbitDrum, layout A](docs/img/cex_instr_OrbitDrum_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_OrbitDrum, layout B](docs/img/cex_instr_OrbitDrum_B.png)

**Layout C – Modulation, effects, outputs (v2)**

![cex_instr_OrbitDrum, layout C](docs/img/cex_instr_OrbitDrum_C.png)

- **Anello:** un clic accende o spegne un passo. La grandezza del punto è la velocity, la trasparenza è la probabilità.
- **Corsia dei passi:** scegli Vel, Prob, Time, Rat, Pitch, Cut, Pan o Cond e disegna i valori trascinando. **Cond** (v2) decide in quali giri suona il passo: 1st, !1st, Pre, !Pre, oppure 1:2 … 8:8 (per esempio 3:4 = il terzo giro di ogni quattro).
- **Traccia:** Steps (1–64), Rate, Rotate, Auto Rot (rotazione a ogni giro), Swing.
- **Suono:** trascina un WAV o AIFF in **Drop sample**, poi Tune, Start, Decay, Cutoff, Reso, Drive, Pan, Level.
- **Meter / Divide:** passi tutti uguali con giri di durata diversa, oppure giri tutti uguali divisi in passi diversi.
- **Pattern:** 16, il cambio avviene alla battuta successiva. **Fill** suona una seconda versione del pattern. Copy, Paste, Random, Clear.
- **Macro:** Swing, Chance, Rotate, Cutoff, Decay su tutte le tracce, e Out.
- **Modulazioni (v2), per traccia:** due LFO a tempo, un valore casuale per colpo e la velocity, ognuno verso un parametro a scelta con la sua quantità (da −100 a +100%).
- **Effetti (v2):** delay a tempo e riverbero su un bus comune; **Send** è la mandata della traccia, **Duck** abbassa gli effetti sotto i colpi.
- **Automazione per traccia (v3):** nella lista dei parametri di Live ogni traccia ha i suoi, per esempio `Snare Cutoff` o `Hat Steps`: l'automazione resta su quella traccia, qualunque sia la traccia scelta sul device.
- **Suono (v3):** i campioni brillanti restano puliti anche con Tune molto alto, e un primo passo con Time negativo suona anche quando Play parte da lì.
- **Uscite separate (v2):** la griglia Outputs manda ogni traccia a 1/2, 3/4, 5/6 o 7/8. Per sentire le coppie da 3 a 8 serve una traccia audio di Live con **Audio From** sulla traccia di OrbitDrum e poi sulla coppia.
- **Rec (v2):** con Live in Play scrive nel pattern le note suonate da MIDI o dal Launchpad, sul passo più vicino.
- **To Clip (v2):** scrive il pattern in una clip MIDI nel primo slot vuoto della traccia (note da C1 a G1). Serve per portarlo su un Drum Rack: lanciata sulla stessa traccia raddoppia i colpi.
- **Window:** finestra separata con le otto orbite concentriche.
- **Note MIDI** da C1 a G1: suonano le tracce a mano.
- **Roto-Control:** pagine *Track*, *Sound*, *Play* e *FX*.

<!-- launchpad:cex_instr_OrbitDrum -->
**Launchpad Mini MK3**

![cex_instr_OrbitDrum, mappa del Launchpad](docs/img/cex_instr_OrbitDrum_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | sceglie la traccia (bianco = scelta) |
| 2–5 | passi della traccia scelta, 32 per pagina: premi per accendere o spegnere (bianco = passo che suona) |
| 6–7 | i 16 pattern (ambra = in uso) |
| 8, Pads su Mute | mute delle otto tracce (rosso scuro = in mute) |
| 8, Pads su Play | suona le otto tracce; con Rec acceso vengono registrate |

| Tasto a destra | Funzione |
|---|---|
| 1 | passa da A a B a C, solo sul device |
| 2 | passi 1–32 o 33–64, solo se la traccia ha più di 32 passi |
| 3 | **Fill**, finché tieni premuto |
| 4 | passa da **Meter** a **Divide** |
| 5 | la riga 8 passa da Mute a Play |
| 6 | **Rec** acceso o spento |
| 7 | svuota la traccia scelta |
| 8 | pattern a caso per la traccia scelta |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_OrbitDrum/) · [Scheda tecnica](cex_instr_OrbitDrum/cex_instr_OrbitDrum_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_MorphDrum

Drum machine a sintesi con 8 voci e due pattern, **A** e **B**, fino a 64 passi. **Morph** porta dall'uno all'altro un passo alla volta, **Mutate** cambia i colpi poco a poco. Nessun campione. Motore gen~ nostro, agganciato al trasporto di Live.

![cex_instr_MorphDrum, layout A](docs/img/cex_instr_MorphDrum_A.png)

<details>
<summary>Layout B, controlli e Launchpad</summary>

**Layout B – Performance**

![cex_instr_MorphDrum, layout B](docs/img/cex_instr_MorphDrum_B.png)

- **Groups (v2):** metro additivo, per esempio 3+2+2. Sposta gli accenti sull'inizio di ogni gruppo; se il ciclo ha un'altra lunghezza gli accenti si spostano da soli. Off = come la v1. Non entra negli snapshot.
- **Colori:** viola = passo di A, verde = passo di B, rosa = passo cambiato da Mutate.
- **A | B | Live:** scegli quale pattern scrivere, oppure guarda quello che suona. In Live i passi non si modificano.
- **Griglia:** un clic accende o spegne un passo; un clic sul nome sceglie la voce, sul pallino la mette in mute.
- **Valori per passo:** Vel, Pitch, Decay, FM, Noise, Cut, Gate, Rat (1–8 colpi), Prob. Da Pitch a Gate il valore è la differenza dalla voce, quindi le manopole valgono sempre. Doppio clic = valore della voce.
- **Steps** (1–64) e **Rate** valgono per tutte le voci. **Copy A>B**, **Rand**, **Clear** e **Rotate** (un passo più tardi); gli ultimi tre lavorano sulla voce scelta.
- **Voce:** Pitch, Sweep e Time (da quanto lontano parte l'altezza e in quanto tempo arriva), Decay, FM e Ratio, Noise, Cutoff, Gate (tronca il suono; a 2 s è spento), Drive, Pan, Level.
- **Evolution:** **Morph**; **Bars**, le battute che servono a **Run** per andare da A a B; **Mutate**; **Slack**, quanto i colpi escono dalla griglia; **Gate** accorcia tutte le voci e la stanza; **Room**; **Width** (0 = mono).
- **Hold | Run | Back:** Morph fermo, verso B o verso A. **A <> B** lo fa andare avanti e indietro. **Smooth / Cycle:** cambia a ogni passo, oppure solo quando ricomincia il ciclo.
- **Seed:** stesso numero e stesso punto del brano = stesse mutazioni. **New seed** ne estrae un altro. Ogni passo cambia mutazione ogni 8 cicli, in momenti diversi.
- **Burst:** tieni premuta una voce e parte una raffica; con **Accel** accelera. Funziona anche a trasporto fermo.
- **Snapshot (16):** **Save** e poi il numero. Tengono suoni, mute e controlli, non i pattern.
- **To Clip:** scrive quello che suona adesso in una clip MIDI, nel primo slot vuoto della traccia (note da C1 a G1). Lanciata sulla stessa traccia raddoppia i colpi.
- **Automazione:** nella lista dei parametri di Live ogni voce ha i suoi, per esempio `Kick Decay`.
- **Note MIDI** da C1 a G1: suonano le voci a mano.
- Questo device non ha pagine per il Roto-Control.

<!-- launchpad:cex_instr_MorphDrum -->
**Launchpad Mini MK3**

Bianco = posizione attuale: passo che suona, Morph, snapshot in uso, Burst premuto.

**Per cambiare il numero di step** premi le frecce gialle **◄** e **►** in alto: uno step per volta. Per un secondo la griglia mostra la lunghezza in verde, con l'ultimo step bianco; in quel momento, o finché tieni premuto uno dei due tasti gialli, puoi anche premere direttamente il pad dell'ultimo step. Finché **Launchpad** è acceso nel device, le due frecce non spostano la griglia delle clip di Live.

**Altro modo:** nel layout A tieni premuto **Length**, il tasto rotondo giallo nella colonna a destra (il terzo dall'alto), e premi il pad dell'ultimo step.

![cex_instr_MorphDrum, mappa del Launchpad](docs/img/cex_instr_MorphDrum_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–6, layout A | passi della voce scelta, 48 per pagina: premi per accendere o spegnere. In Live si guardano soltanto |
| 7, layout A | sceglie la voce. Con i tasti 4 e 5 a destra diventa la riga dei mute o dei Burst |
| 8, layout A | **Morph** da A a B, in 8 posizioni |
| 1–2, layout B | **Morph** da A a B, in 16 posizioni |
| 3, layout B | **Mutate** |
| 4, layout B | **Slack** |
| 5, layout B | mute delle otto voci (rosso scuro = in mute) |
| 6, layout B | **Burst** delle otto voci, finché tieni premuto |
| 7–8, layout B | 16 snapshot: richiama, oppure salva se **Save** è acceso |
| 1–8, layout A tenendo premuto **Length** | numero di step, da 1 a 64, uguale per tutte le voci: il pad che premi è l'ultimo (bianco). Se accorci, gli step oltre la fine restano in memoria |

| Tasto in alto | Funzione |
|---|---|
| 3 | freccia ◄, gialla: **Steps -**, uno step in meno; di continuo se tieni premuto |
| 4 | freccia ►, gialla: **Steps +**, uno step in più; di continuo se tieni premuto |

| Tasto a destra | Layout A | Layout B |
|---|---|---|
| 1 | cambia layout, anche sul device | cambia layout, anche sul device |
| 2 | **A / B / Live** (viola = A, verde = B, bianco = Live) | **Hold**: ferma Morph |
| 3 | **Length** (giallo; bianco mentre lo tieni). Tenuto: la griglia sceglie il numero di step. Tocco breve: altra pagina, solo se gli step sono più di 48 (blu = seconda pagina) | **Back**: Morph torna verso A |
| 4 | riga 7 = mute; di nuovo = voci | **Bars**: valore seguente |
| 5 | riga 7 = Burst, finché tieni premuto; di nuovo = voci | **Accel** dei Burst |
| 6 | **New seed** | **New seed** |
| 7 | **Run** / **Hold** | **Run**: Morph va verso B |
| 8 | svuota la voce scelta in A o B | **Save**: il prossimo snapshot premuto viene salvato |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_instr_MorphDrum/) · [Scheda tecnica](cex_instr_MorphDrum/cex_instr_MorphDrum_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_amenbreak

Instrument che crea e suona ritmi amen break a tempo con Live. Parte con la trascrizione dell'Amen e altri cinque ritmi, che si modificano sulla griglia e si salvano in 8 pattern.

![cex_instr_amenbreak, layout A](docs/img/cex_instr_amenbreak_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B (Performance):** le 4 battute insieme, mute, pattern grandi, Fill, Stutter e fader.

![cex_instr_amenbreak, layout B](docs/img/cex_instr_amenbreak_B.png)

- **Griglia:** un clic mette un colpo, il secondo lo fa leggero, il terzo lo toglie.
- **Chop** rimescola i pezzi del break; Ghost, Roll e Drop aggiungono o tolgono colpi. New cambia le variazioni, Repeat dice ogni quanto cambiano. Lo stesso punto del brano suona sempre uguale.
- **Note MIDI:** i cinque suoni (C1–E1) o i 16 quarti del break (C1–D#2).
- **Drag 4 bars to a track:** trascina in Live quello che si sente, come clip MIDI (solo Windows).
- **Kit:** Internal, tre banchi di campioni Splice e User (WAV propri trascinati sul nome del suono). I campioni Splice hanno una licenza personale e non sono nel repository: senza, quei banchi usano i suoni interni.

<!-- launchpad:cex_instr_amenbreak -->
**Launchpad Mini MK3**

![cex_instr_amenbreak, mappa del Launchpad](docs/img/cex_instr_amenbreak_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–2, layout A | passi di **Crash** nella battuta scelta: colpo, colpo leggero, vuoto |
| 3–4, layout A | passi di **Ride** nella battuta scelta: colpo, colpo leggero, vuoto |
| 5–6, layout A | passi di **Snare** nella battuta scelta: colpo, colpo leggero, vuoto |
| 7–8, layout A | passi di **Kick** nella battuta scelta: colpo, colpo leggero, vuoto |
| 1, layout B | gli otto pattern (ambra = in uso) |
| 2, layout B | i cinque kit |
| 3–4, layout B | i 16 quarti del break, finché tieni premuto |
| 5, layout B | suona i cinque suoni |
| 6, layout B | mute dei quattro strumenti (rosso scuro = in mute) |
| 7, layout B | **Chop** |
| 8, layout B | **Roll** |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | battuta seguente, da 1 a 4 (il colore dice quale) |
| 3 | **Chop** acceso o spento |
| 4 | **New**: altre variazioni |
| 5 | **Fill**, finché tieni premuto |
| 6 | pattern seguente |
| 7 | svuota il pattern |
| 8 | salva quello che senti nel primo pattern vuoto |
<!-- /launchpad -->

</details>

**Motore:** gen~, `cex.dragfile` · [Cartella](cex_instr_amenbreak/) · [Scheda tecnica](cex_instr_amenbreak/cex_instr_amenbreak_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Glisson

Nuvole di grani in cui ogni grano scivola di altezza: tutti in su, tutti in giù, a caso, verso la nota suonata o via dalla nota.

![cex_instr_Glisson, layout A](docs/img/cex_instr_Glisson_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Glisson, layout B](docs/img/cex_instr_Glisson_B.png)

- **Way:** Up, Down, Random, In (i grani arrivano alla nota) e Out (partono dalla nota).
- **Cloud:** Density da 0,5 a 400 grani al secondo, Duration, Jitter, forma del grano (Bell, Strike, Swell).
- **Slide:** Depth è quanto scivola ogni grano, fino a 4 ottave; Scatter sparge le partenze, **Octaves** le porta su ottave intere; Bright aggiunge armoniche.
- **Envelope:** muove Density e Depth durante la nota.
- **Roto-Control:** pagine *Cloud*, *Env · Amp*, *Out*.

<!-- launchpad:cex_instr_Glisson -->
**Launchpad Mini MK3**

![cex_instr_Glisson, mappa del Launchpad](docs/img/cex_instr_Glisson_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Way** (ambra = in uso) |
| 2, layout A | **Density** |
| 3, layout A | **Depth** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Duration** |
| 3, layout B | **Scatter** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Octaves** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Roads, *Microsound*, cap. 4 · [Cartella](cex_instr_Glisson/) · [Scheda tecnica](cex_instr_Glisson/cex_instr_Glisson_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Trainlet

Ogni particella è un breve treno di impulsi con un numero di armoniche scelto: da ticchettii radi a nuvole metalliche.

![cex_instr_Trainlet, layout A](docs/img/cex_instr_Trainlet_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Trainlet, layout B](docs/img/cex_instr_Trainlet_B.png)

- **Trainlet:** Harmonics e Low scelgono quali armoniche ci sono; Chroma dice se pesano di più quelle basse o quelle alte.
- **Cloud:** Rate in Hz o a tempo (**Sync**), Duration, Jitter, inviluppo che muove Chroma e Rate.
- **Link:** lega durata e posizione stereo di ogni particella alla sua frequenza.
- **Roto-Control:** pagine *Trainlet*, *Link*, *Amp · Out*.

<!-- launchpad:cex_instr_Trainlet -->
**Launchpad Mini MK3**

![cex_instr_Trainlet, mappa del Launchpad](docs/img/cex_instr_Trainlet_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Shape** (ambra = in uso) |
| 2, layout A | **Harmonics** |
| 3, layout A | **Chroma** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Rate** |
| 3, layout B | **Scatter** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Sync** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Roads, *Microsound*, cap. 4 · [Cartella](cex_instr_Trainlet/) · [Scheda tecnica](cex_instr_Trainlet/cex_instr_Trainlet_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_MeshDrum

Un tamburo a modello fisico: la pelle è una rete di 15 × 15 punti che si tirano a vicenda. Il punto in cui la colpisci cambia il suono. La pelle è una sola: una nota nuova la colpisce mentre sta ancora vibrando.

![cex_instr_MeshDrum, layout A](docs/img/cex_instr_MeshDrum_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_MeshDrum, layout B](docs/img/cex_instr_MeshDrum_B.png)

- **Shape:** Square, Round o Long.
- **Hit:** Pos X e Pos Y, anche con un clic sulla pelle disegnata; Hard, Random.
- **Skin:** Decay, Damp e Tension (un colpo forte parte più acuto e scende); **Choke** ferma la pelle al rilascio.
- **Noise:** rumore del colpo e Wires, la cordiera.
- **Roto-Control:** pagine *Hit*, *Noise · Out*, *Pitch*.

<!-- launchpad:cex_instr_MeshDrum -->
**Launchpad Mini MK3**

![cex_instr_MeshDrum, mappa del Launchpad](docs/img/cex_instr_MeshDrum_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Shape** (ambra = in uso) |
| 2, layout A | **Position X** |
| 3, layout A | **Hard** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Decay** |
| 3, layout B | **Tension** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Choke** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Creasey, *Audio Processes*, 21.3.2 · [Cartella](cex_instr_MeshDrum/) · [Scheda tecnica](cex_instr_MeshDrum/cex_instr_MeshDrum_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Banded

Barre, marimbe, bicchieri, ciotole e corde come risonatori separati, uno per modo. Si possono colpire o suonare con un arco che non finisce mai.

![cex_instr_Banded, layout A](docs/img/cex_instr_Banded_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Banded, layout B](docs/img/cex_instr_Banded_B.png)

- **Material** e **To:** i due materiali fra cui passa Morph; Inharm allarga o stringe i modi.
- **Strike:** colpo, durezza e punto. **Bow:** arco, pressione e velocità.
- **Choke** smorza al rilascio; Decay, Damp e fino a 8 voci.
- **Roto-Control:** pagine *Modes*, *Exciter*, *Out*.

<!-- launchpad:cex_instr_Banded -->
**Launchpad Mini MK3**

![cex_instr_Banded, mappa del Launchpad](docs/img/cex_instr_Banded_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Material** (ambra = in uso) |
| 2, layout A | **Strike** |
| 3, layout A | **Hard** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Bow** |
| 3, layout B | **Morph** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Choke** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Creasey, *Audio Processes*, 21.3.1; modello di Essl e Cook · [Cartella](cex_instr_Banded/) · [Scheda tecnica](cex_instr_Banded/cex_instr_Banded_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_CrossFM

Due oscillatori, ognuno modula l'altro e sé stesso. Da suoni FM puliti si arriva al rumore senza perdere la nota.

![cex_instr_CrossFM, layout A](docs/img/cex_instr_CrossFM_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_CrossFM, layout B](docs/img/cex_instr_CrossFM_B.png)

- **Arrows:** A>B e B>A fra i due, A>A e B>B su sé stessi. Si trascinano anche sul disegno.
- **Ratio A e B:** con **Whole** restano su numeri interi; Detune, Smooth e Key Track addolciscono gli acuti.
- **Motion:** inviluppo e LFO sull'indice.
- Il motore lavora a quattro volte la frequenza di campionamento.
- **Roto-Control:** pagine *Arrows*, *Motion*, *Amp · Out*.

<!-- launchpad:cex_instr_CrossFM -->
**Launchpad Mini MK3**

![cex_instr_CrossFM, mappa del Launchpad](docs/img/cex_instr_CrossFM_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | non usata |
| 2, layout A | **A>B** |
| 3, layout A | **B>A** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **A>A** |
| 3, layout B | **B>B** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Wakefield e Taylor, *Generating Sound and Organizing Time*, cap. 8 · [Cartella](cex_instr_CrossFM/) · [Scheda tecnica](cex_instr_CrossFM/cex_instr_CrossFM_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_ModFM

Tre formanti, colline di armoniche che si spostano senza scalini: voci, ottoni e bassi vocali.

![cex_instr_ModFM, layout A](docs/img/cex_instr_ModFM_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_ModFM, layout B](docs/img/cex_instr_ModFM_B.png)

- **Formants:** frequenza e livello delle tre, da trascinare sul disegno; Wide 1 e Wide 2 le allargano.
- **Shift** le sposta insieme, Track le lega alla nota.
- **Motion:** inviluppo su frequenza e larghezza, LFO, Detune. Sub e Breath aggiungono corpo e soffio.
- **Roto-Control:** pagine *Formants*, *Shape*, *Motion · Out*, *Amp*.

<!-- launchpad:cex_instr_ModFM -->
**Launchpad Mini MK3**

![cex_instr_ModFM, mappa del Launchpad](docs/img/cex_instr_ModFM_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | non usata |
| 2, layout A | **Shift** |
| 3, layout A | **Wide 1** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **E Freq** |
| 3, layout B | **L Freq** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Wakefield e Taylor, *Generating Sound and Organizing Time*, cap. 8; tecnica di Lazzarini e Timoney · [Cartella](cex_instr_ModFM/) · [Scheda tecnica](cex_instr_ModFM/cex_instr_ModFM_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_instr_Transient

Disegni un clic e il device lo ripete sempre più in fretta, finché le ripetizioni diventano una nota. Con Tone spento resta un ritmo.

![cex_instr_Transient, layout A](docs/img/cex_instr_Transient_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_instr_Transient, layout B](docs/img/cex_instr_Transient_B.png)

- **Click:** si disegna con il mouse o si parte da otto forme: click, thud, spike, chirp, glass, noise, double, saw.
- **Clones:** Rate di partenza (in Hz o a tempo), Rise per arrivare alla nota, Curve, numero di cloni, Jitter e Step, che traspone ogni clone.
- **Vary** cambia un po' ogni clic, **Flip** ne capovolge uno su due.
- **Roto-Control:** pagine *Click*, *Clones*, *Amp · Out*.

<!-- launchpad:cex_instr_Transient -->
**Launchpad Mini MK3**

![cex_instr_Transient, mappa del Launchpad](docs/img/cex_instr_Transient_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | non usata |
| 2, layout A | **Rate** |
| 3, layout A | **Rise** |
| 4–8, tastiera | tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 2, layout B | **Duration** |
| 3, layout B | **Vary** |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device: cambiano i due fader |
| 2 | **Tone** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Shuffle**: valori a caso |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Roads, *Microsound*, cap. 4 · [Cartella](cex_instr_Transient/) · [Scheda tecnica](cex_instr_Transient/cex_instr_Transient_PROGETTO.md) · [↑ Indice](#indice-dei-device)

## Schede: Audio effect

### cex_audio_Granular

Effetto granulare stereo basato su Clouds, con un buffer di 4 secondi e i **4 modi** del modulo: Granular, Stretch, Looping delay, Spectral. Dalla v3 i grani possono andare al contrario e avere le finestre asimmetriche di Parasites.

![cex_audio_Granular, layout A](docs/img/cex_audio_Granular_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_Granular, layout B](docs/img/cex_audio_Granular_B.png)

- **Grains:** Position, Size, Pitch (±24 semitoni), Density, Texture; il significato di Size, Density e Texture cambia con il modo, e l'interfaccia lo indica.
- **Freeze** congela il buffer, **Trig** lancia un grano, **Lo-fi** attiva la qualità ridotta del modulo.
- **Sync:** grani a tempo con Live (1/4, 1/8, 1/16, 1/32), con il trasporto in Play.
- **Buffer (v2):** il suono congelato si salva in un WAV (**Save**) e si ricarica (**Open** o trascinando il file); il set ricorda il file. **Peak Frz** fa aspettare a Freeze il prossimo attacco (1 s al massimo). **Rnd Pos** e **Rnd Pitch** cambiano posizione e altezza a ogni grano di Sync o Trig; con **Scale** le altezze restano nella scala del set. Save e Open non funzionano in Lo-fi e in Spectral.
- **Grain (v3, pannello a destra, solo nel modo Granular):** **Window** sceglie le finestre dei grani: *Clouds* come prima, *Ramps* quelle di Parasites, che Texture porta da rettangolo a rampa che sale (Rise), rampa che scende (Fall) e triangolo; sopra 0,75 Texture aggiunge la diffusione come sempre. **Reverse** (0–100 %) è la probabilità che un grano sia letto al contrario. Il disegno mostra la finestra del momento.
- **Blend:** Dry/Wet, Spread, Feedback, Reverb. **I/O:** guadagno d'ingresso (±18 dB) e livello d'uscita.
- **Layout B:** pad XY Position/Size con il suono del buffer sullo sfondo, grande pulsante Freeze, oscilloscopio.
- **Roto-Control:** pagina *Grains* (Position, Size, Pitch, Density, Texture, Dry/Wet, Spread, Feedback) pagina *Blend/IO* (Reverb, In, Out, Mode, Freeze, Trig, Sync, Lo-fi) pagina *Buffer* (Peak Freeze, Rnd Pos, Rnd Pitch, Scale, Freeze, Position, Size, Dry/Wet) e pagina *Grain* (Window, Reverse, Texture, Size, Density, Position, Pitch, Dry/Wet).

<!-- launchpad:cex_audio_Granular -->
**Launchpad Mini MK3**

![cex_audio_Granular, mappa del Launchpad](docs/img/cex_audio_Granular_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i quattro modi; **Freeze**; **Trig**; **Lo-fi**; **Sync** passa al valore seguente (Off, 1/4, 1/8, 1/16, 1/32) |
| 2–3 | **Position** in 16 punti |
| 4–8 | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | **Peak Freeze** acceso o spento |
| 3 | finestra dei grani: Clouds o Ramps |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `cex.clds~`, gen~ · [Cartella](cex_audio_Granular/) · [Scheda tecnica](cex_audio_Granular/cex_audio_Granular_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_GrainDelay

Il delay granulare di Beads: l'ingresso è registrato di continuo in un buffer stereo di 4 secondi, da cui escono fino a 32 grani (modo **Grain**) oppure 8 teste di un delay multitap (modo **Delay**). È il primo device con il motore in **gen~** (port fatto da noi del codice di Beads), quindi non ha bisogno degli oggetti vb.mi. La v2 ha aggiunto il modo Delay, Gliss e le operazioni sul buffer congelato; la v3 fa agire T Rnd e Sh Rnd anche in Delay e cambia i nomi delle manopole secondo il modo.

![cex_audio_GrainDelay, layout A](docs/img/cex_audio_GrainDelay_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout A in modo Delay** (le manopole cambiano nome; Gliss, S Rnd e P Rnd sono spente)

![cex_audio_GrainDelay, modo Delay](docs/img/cex_audio_GrainDelay_Delay_A.png)

**Layout B – Performance**

![cex_audio_GrainDelay, layout B](docs/img/cex_audio_GrainDelay_B.png)

- **Grain BP (v4):** ogni grano ha il suo passa-banda. Filter lo fa entrare e poi lo stringe, Freq è il centro, F Rnd dà a ogni grano una frequenza diversa. Con Filter a 0 è spento; solo nel modo Grain, fuori dagli snapshot.
- **Grains:** **Time** (da quanto indietro parte il grano), **Size** (durata; nel primo terzo i grani vanno al contrario), **Shape** (inviluppo, da clic secco a dissolvenza), **Pitch** (±24 semitoni), **Gliss** (±24 semitoni: il pitch scorre dentro ogni grano, da Pitch a Pitch + Gliss). **T/S/Sh/P Rnd:** quanto ogni parametro cambia a caso da un grano all'altro; il caso allarga anche i grani nello stereo.
- **Grain / Delay:** con **Delay** (passaggio morbido di 1,5 s, come sul modulo) i controlli cambiano significato: **Density** diventa **Time**, il tempo del delay (al centro 4 s, verso i lati più corto; sopra il centro una seconda testa a ×0,77 che pulsa), **Time** diventa **Taps**, il moltiplicatore delle teste (×1…×16), **Shape** diventa **Env**, l'inviluppo delle ripetizioni (da piatto a rampe a triangolo), **Pitch** = trasposizione delle ripetizioni, **Size** diventa **Tone** (a sinistra passa-basso, al centro neutro, a destra passa-alto). Con **Sync** il tempo è il battito di Live e Density sceglie la divisione; con **Latch** spento Seed è il tap tempo; con **Freeze** le teste suonano fette del buffer e Time sceglie la fetta. **T Rnd** e **Sh Rnd** fanno vagare lentamente a caso Taps ed Env (un nuovo punto ogni 2,5 s); Gliss, S Rnd e P Rnd valgono solo in Grain. In Live, nell'automazione e nella mappatura, i parametri tengono i nomi di Grain.
- **Seed:** **Density** (da 0 al centro grani regolari sempre più radi, dal centro verso destra grani casuali sempre più fitti, al centro solo a mano), **Ratio** (con Sync, un grano ogni valore di nota: 1/4, 1/8T, 1/16…), **Seed** (un grano), **Freeze** (blocca il buffer), **Latch** (i grani partono da soli), **Sync** (grani a tempo con Live, a trasporto in Play).
- **Media:** Dirty tape (mu-law 8 bit, scuro, con wow e flutter), Clean tape, Vintage (12 bit), Digital. **Output:** Feedback, Dry/Wet, Reverb (il riverbero di Beads), Level.
- **Buffer** (sul buffer congelato; se Freeze è spento lo accendono prima): **Reverse** (rovescia i 4 secondi), **Normalize** (picco a −1 dB), **Fade** (il suono più vecchio sfuma), **Shuffle** (16 fette in ordine casuale, con dissolvenze di 5 ms), **Undo** (torna a prima dell'ultima operazione; premuto di nuovo la rifà).
- Il layout B ha il pad XY Time × Size, i fader Density, Pitch, Gliss, Feedback, Mix e Reverb, Seed, Freeze, Grain/Delay e 8 snapshot sullo schermo.
- **Roto-Control:** pagina *Grains* (Time, Size, Shape, Pitch, Density, Feedback, Dry/Wet, Reverb), pagina *Random* (T Rnd, S Rnd, Sh Rnd, P Rnd, Media, Freeze, Seed, Level) e pagina *Delay · Buffer* (Mode, Gliss, Ratio, Sync, Latch, Media, Feedback, Level).
- Mode e Gliss non entrano negli snapshot, così quelli salvati con la v1 si caricano ancora.

<!-- launchpad:cex_audio_GrainDelay -->
**Launchpad Mini MK3**

![cex_audio_GrainDelay, mappa del Launchpad](docs/img/cex_audio_GrainDelay_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Seed**, tenuto; **Freeze**, **Latch** e **Sync** accesi o spenti; i quattro **Media** |
| 2–3 | **Density** in 16 passi |
| 4 | modo **Delay** acceso o spento; **Reverse**, **Normalize**, **Fade**, **Shuffle** e **Undo** sul buffer |
| 5–8, layout A | pad XY: **Time** in orizzontale, **Size** in verticale |
| 5–8, layout B | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_audio_GrainDelay/) · [Scheda tecnica](cex_audio_GrainDelay/cex_audio_GrainDelay_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Spectral

Il phase vocoder di Clouds come effetto stereo: lo spettro dell'ingresso viene memorizzato, deformato, trasposto, quantizzato e risintetizzato, con Freeze e i glitch spettrali del modulo. La v2 aggiunge lo **Scrub**: scorrere avanti e indietro, a qualsiasi velocità, gli ultimi 4 secondi di spettro.

![cex_audio_Spectral, layout A](docs/img/cex_audio_Spectral_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_Spectral, layout B](docs/img/cex_audio_Spectral_B.png)

- **Spectral:** **Position** (quale memoria spettrale si scrive e si rilegge), **Warp** (deforma l'asse delle frequenze, 0.5 = neutro), **Pitch** (±24 semitoni), **Refresh** (sotto metà aggiorna a caso solo alcune bande, sopra metà sbava lo spettro), **Quant** (sotto metà quantizza le ampiezze, sopra metà le satura, 0.5 = neutro), **Input** (±18 dB). Sotto i dial c'è lo spettro dell'uscita.
- **Freeze · Glitch:** **Freeze** congela lo spettro; **Glitch** sceglie a caso uno dei quattro glitch del modulo (scie, spostamento con aliasing, scambio delle armoniche, passa-alto aspro). **Latch/Mom** decide come si comportano i tasti del Launchpad.
- **Scrub (v2):** il device registra di continuo lo spettro degli ultimi 4 secondi circa; con **Scrub** acceso la registrazione si ferma e si rilegge lo spettro registrato. **Speed** (−2…+2) è velocità e verso (1 = normale, ½ = due volte più lento senza cambiare intonazione, 0 = fotogramma fermo, negativo = all'indietro); **Scan** sceglie il punto (0 = il più vecchio, 1 = il più recente) e muoverlo fa saltare lì. La barra mostra dove si è. Le fasi sono ricostruite come nello `scrubber~` di Eric Lyon, quindi i suoni allungati restano puliti. Il suono dello Scrub entra nel phase vocoder di Clouds: Pitch, Warp, Quant, Refresh e Glitch lavorano anche su di lui. **Output:** Dry/Wet e Level.
- Il layout B ha il pad XY Warp × Quant, i fader Mix, Pitch, Position e Refresh, Freeze, Glitch, Scrub con Speed e Scan e 8 snapshot sullo schermo.
- **Roto-Control:** pagina *Spectral* (Position, Warp, Pitch, Refresh, Quant, Input, Dry/Wet, Level) e pagina *Freeze* (Freeze, Glitch, Freeze Mode, Glitch Mode); pagina *Scrub* (Scrub, Scrub Mode, Speed, Scan).

<!-- launchpad:cex_audio_Spectral -->
**Launchpad Mini MK3**

![cex_audio_Spectral, mappa del Launchpad](docs/img/cex_audio_Spectral_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Freeze** e il suo modo (Latch o Momentary); **Glitch**; cinque valori di **Pitch** |
| 2–3 | **Dry/Wet** in 16 passi |
| 4 | **Scrub** e sette valori di **Speed** |
| 5–8, layout A | pad XY: **Warp** in orizzontale, **Quant** in verticale |
| 5–8, layout B | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.pvoc~`, gen~ · [Cartella](cex_audio_Spectral/) · [Scheda tecnica](cex_audio_Spectral/cex_audio_Spectral_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Reverb

Due riverberi in un effetto stereo: **Classic** (quello di Clouds, topologia Griesinger/Dattorro) e **Space** (gen~, dall'Oliverb del firmware Parasites), con stanza di grandezza variabile e trasposizione nella coda. Pre-delay, Freeze, ducking e larghezza valgono per tutti e due.

![cex_audio_Reverb, layout A](docs/img/cex_audio_Reverb_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_Reverb, layout B](docs/img/cex_audio_Reverb_B.png)

- **Reverb:** **Time** (fino a 1.25: sopra 1 la coda cresce e distorce, è voluto), **Diffusion**, **Damping**, **Low Cut**, **Input** (guadagno verso il riverbero), **Mod Rate** (velocità della modulazione della coda; nella v1 si chiamava Shimmer), **Width** (0 = mono, 1 = normale, 2 = più largo).
- **Model:** **Classic** o **Space**. In Space: **Size** (da piccolo risonatore a sala enorme), **Pitch** (±12 semitoni a ogni giro nella coda: +12 è lo shimmer), **Tone** (a sinistra meno acuti, a destra meno bassi), **Mod Amt** (da chorus leggero a stonature). In Classic questi quattro dial sono grigi. **Pre-Dly** (0–500 ms, oppure con **Sync** da 1/32 a 1/2 a tempo di Live) vale per tutti e due.
- **Freeze:** il tasto grande congela la coda. Latch o Momentary decidono come lo usa il Launchpad (tieni premuto o accendi/spegni). **Duck** abbassa la coda quando entra segnale; **Tail Mix** è il livello della coda mentre è congelata.
- **Output:** Dry/Wet e Level.
- Il layout B ha il pad XY Time × Damping (in Space: Size × Pitch), i fader Mix, Time, Diffusion e Low Cut, Freeze, Level, Duck e 8 snapshot sullo schermo.
- **Roto-Control:** pagina *Reverb* (Time, Diffusion, Damping, Low Cut, Input, Mod Rate, Dry/Wet, Level), pagina *Freeze · Out* (Freeze, Freeze Mode, Duck, Tail Mix, Width) e pagina *Space* (Model, Size, Pre-Dly, Sync, Pitch, Mod Rate, Mod Amt, Tone).

<!-- launchpad:cex_audio_Reverb -->
**Launchpad Mini MK3**

![cex_audio_Reverb, mappa del Launchpad](docs/img/cex_audio_Reverb_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Freeze** e il suo modo (Latch o Momentary); quattro valori di **Time** |
| 2–3 | **Dry/Wet** in 16 passi |
| 4–8, layout A | pad XY: **Time** in orizzontale, **Damping** in verticale; con il modello Space, **Size** e **Pitch** |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | modello **Classic** o **Space** |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.verb~`, gen~ · [Cartella](cex_audio_Reverb/) · [Scheda tecnica](cex_audio_Reverb/cex_audio_Reverb_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Resonator

Lo stesso risonatore come effetto: l'audio della traccia eccita le corde, il modale o la voce FM, che risuonano sulla nota scelta con **Freq** o, dalla v2, sulle note di un'altra traccia. La v3 aggiunge **Comb**, un settimo modello con 4 corde a pettine accordate su un accordo. La v4 aggiunge **Material** al modello Modal.

![cex_audio_Resonator, layout A](docs/img/cex_audio_Resonator_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_Resonator, layout B](docs/img/cex_audio_Resonator_B.png)

- **Resonator:** come cex_instr_Strings, con **Freq** (nota, C0–C6) e Fine al posto di Transp.
- **Exciter:** In (±18 dB), Dry/Wet, **Strum**: Auto (Rings rileva gli attacchi), 1/4, 1/8, 1/16 (a tempo con Live), Off (risonanza continua).
- **MIDI From** (v2, pannello a destra): con **On** le note di un'altra traccia accordano il risonatore e fanno da strum; i due menu scelgono la traccia e il punto da cui prenderle.
  - Con **Voices** a 2 o 4 suona gli accordi: ogni nota ha un risonatore suo.
  - **Gate:** l'audio entra nel risonatore solo mentre tieni le note, poi la risonanza si spegne da sola. Senza Gate l'ultimo accordo resta, finché non ne suoni un altro.
  - **Transp** (±24 st) traspone le note; **Fine** vale ancora, **Freq** no. Accanto c'è il nome dell'ultima nota.
- **Material** (v4, pannello a destra con il modello Modal): il risonatore prende i modi di un materiale: Hand bell, Lead bell, Church bell, Singing bowl, Glass, Wood block, Cedar plate, Trumpet marine. Con Off suona come prima.
  - **Inharm** stringe o allarga i modi e prende il posto di Structure, che diventa grigia. **Buzz** è il ronzio del ponticello e vale solo con Trumpet marine.
  - Brightness, Damping e Position lavorano sopra il materiale. Con Voices a 2 o 4 il motore ha meno modi per nota: i materiali più ricchi perdono i più acuti.
- **Comb** (v3, settimo modello e pannello a destra al posto di Material): due voci di 4 filtri a pettine che si alternano a ogni attacco, dal Resonestor di Parasites (licenza MIT).
  - Structure sceglie l'accordo (17, con le note scritte nel pannello), Brightness il timbro, Damping la durata (0,05–20 s), Position il colpo di rumore iniziale.
  - **Scatter** sfasa l'ingresso delle corde, **Harm** sposta la seconda presa, **Drive** fa tremare la lunghezza delle corde, **Stereo** le apre a destra e sinistra (sotto la metà: le due voci sui due lati), **Freeze** tiene il suono all'infinito.

  ![cex_audio_Resonator, pannello Comb](docs/img/cex_audio_Resonator_Comb.png)

- **Roto-Control:** pagina *Resonator* (Structure, Brightness, Damping, Position, Freq, Fine, Dry/Wet, Width) e pagina *Exciter/Out* (Model, Synth, Poly, In, Strum, Level); pagina *MIDI* (MIDI, Gate, Transp, Poly, Structure, Damping, Dry/Wet, Level); pagina *Comb* (Structure, Damping, Position, Scatter, Harm, Drive, Stereo, Dry/Wet); pagina *Material* (Material, Inharm, Buzz, Damping, Brightness, Position, Dry/Wet, Level).

<!-- launchpad:cex_audio_Resonator -->
**Launchpad Mini MK3**

![cex_audio_Resonator, mappa del Launchpad](docs/img/cex_audio_Resonator_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i modelli; **Modal**, premuto quando è già in uso, passa al materiale seguente (ambra); **Verb**, premuto di nuovo, diventa Comb (ambra); **Synth** acceso o spento; **Poly** (1, 2 o 4 voci) |
| 2–3 | **Structure** in 16 passi; con il modello Chords sono gli accordi, con un materiale regolano **Inharm** (0 al centro) |
| 4–8, tastiera | imposta **Freq** e fa uno strum; con **MIDI From** acceso suona le note, anche accordi. Tastiera nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi |
| 4–8, snapshot | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | **MIDI From** acceso o spento |
| 3 | tastiera un'ottava più su |
| 4 | tastiera un'ottava più giù |
| 5 | **Gate** acceso o spento |
| 6 | scambia tastiera e snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `cex.rngs~`, gen~ · [Cartella](cex_audio_Resonator/) · [Scheda tecnica](cex_audio_Resonator/cex_audio_Resonator_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_ModalFx

Il risonatore di Elements come effetto: la traccia eccita 64 modi risonanti e un banco di guide d'onda "ad arco", accordati su una nota.

![cex_audio_ModalFx, layout A](docs/img/cex_audio_ModalFx_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_ModalFx, layout B](docs/img/cex_audio_ModalFx_B.png)

- **Resonator:** **Mode** (Both, Modal, Bowed) e **Blend** tra le due parti; **Geometry**, **Bright**, **Damping**, **Position** come sul modulo; **Freq** (nota) e **Fine** (cent) accordano il risonatore; **Width** apre lo stereo.
- **Motion:** un LFO sinusoidale muove Position (**Rate** in Hz o, con **Sync**, **Div** a tempo con Live; **Amount**).
- **Input:** **In** (guadagno) e **Env>Damp**: il volume in ingresso allunga (positivo) o accorcia (negativo) la coda. **Output:** Dry/Wet e Level.
- Il layout B ha il pad XY Geometry × Position (il cerchio mostra la profondità dell'LFO), i fader Bright, Damp, Blend e Mix, Mode, Freq, Width, Level, Amount e 8 snapshot sullo schermo.
- **MIDI From** (v2, pannello a destra): con **On** le note di un'altra traccia accordano il risonatore, una alla volta (l'ultima suonata; quando la lasci torna quella ancora tenuta). I due menu scelgono la traccia e il punto da cui prenderle, **Transp** (±24 st) traspone, **Glide** (0–2000 ms) è il tempo per passare da una nota all'altra. Finché non arriva una nota vale Freq.
- **Material** (v3, pannello a destra): **Elem.** è il risonatore di prima; **Bar** (barra, tipo xilofono), **Plate** (piastra circolare), **Memb.** (pelle di tamburo), **Bell** (campana) e **Tube** (tubo chiuso da un lato) prendono le frequenze dei modi da tabelle di acustica; **Cust.** dai picchi di un WAV trascinato su *Drop WAV* (fino a 32; il numero trovato si legge sotto, e i modi restano salvati nel set). Il riquadro mostra i modi sulla scala delle ottave.
  - Con un materiale Geometry non serve e diventa grigia; Bright, Damping, Position, Freq e MIDI From funzionano come prima. Il volume resta vicino a quello di Elements.
  - **Inharm** (±1) allontana (positivo) o avvicina (negativo) i modi alti.
- **Roto-Control:** pagina *Resonator* (Geometry, Bright, Damping, Position, Freq, Fine, Mode, Blend) e pagina *Motion · Out* (Rate, Div, Amount, In, Env>Damp, Width, Dry/Wet, Level); pagina *MIDI* (MIDI, Transp, Glide, Geometry, Damping, Position, Dry/Wet, Level); pagina *Material* (Material, Inharm, Damping, Bright, Position, Freq, Glide, Dry/Wet).

<!-- launchpad:cex_audio_ModalFx -->
**Launchpad Mini MK3**

![cex_audio_ModalFx, mappa del Launchpad](docs/img/cex_audio_ModalFx_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i tre modi; **Sync** acceso o spento; quattro note per **Freq** |
| 2–3 | **Dry/Wet** in 16 passi |
| 4–8, layout A | pad XY: **Geometry** in orizzontale, **Position** in verticale |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **MIDI From** acceso o spento |
| 3 | materiale seguente (bianco quando non è Elements) |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.reson~` · [Cartella](cex_audio_ModalFx/) · [Scheda tecnica](cex_audio_ModalFx/cex_audio_ModalFx_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_CrossMod

Warps come effetto: cross-modulazione e vocoder tra la traccia e una portante che arriva da un'altra traccia (sidechain) o dall'oscillatore interno, più il frequency shifter nascosto del modulo. La v2 aggiunge tre modi in gen~ (Doppler, Cheby, Bits) e il rumore per le consonanti del vocoder.

![cex_audio_CrossMod, layout A](docs/img/cex_audio_CrossMod_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_CrossMod, layout B](docs/img/cex_audio_CrossMod_B.png)

- **Algorithm:** **Algo** sfuma tra crossfade, fold, ring a diodo, ring digitale, XOR, comparatore e vocoder (in fondo il vocoder congela le bande); il nome della zona è accanto al dial. **Timbre** cambia il carattere di ciascuno. **Mode**: X-Mod, **Shift** (frequency shifter) o uno dei tre modi nuovi; i due dial cambiano nome secondo il modo.
- **Doppler:** la traccia gira intorno alla testa, con ritardo, altezza e volume che cambiano. **X** e **Y** sono il centro del cerchio (si trascina anche nel disegno), **Rate** e **Radius** la velocità e il raggio, **Space** la grandezza dello spazio. Con Source su Side, il sidechain sta dal lato opposto.
- **Cheby:** distorsione a polinomi di Chebyshev. **Order** (1–16) dice quale armonica esce, **Drive** il guadagno (±12 dB). **Bits:** da 16 bit a 1 bit, poi **Logic** sfuma tra suono pulito, AND e XOR con la portante.
- **Noise** (solo in X-Mod, con Algo sul vocoder): aggiunge rumore alla portante quando la voce ha consonanti, così le parole si capiscono meglio.
- **Carrier:** **Source** Side (la traccia scelta nei due menu, come il sidechain dei device di Live) oppure Sine, Tri, Saw (oscillatore interno, accordato con **Freq** e **Fine**). **Swap** scambia i ruoli di traccia e sidechain.
- **Levels:** **Carrier** e **Modulator** sono il guadagno in dB dei due ingressi (−24…+12); con segnali deboli alcuni algoritmi (il ring a diodo) tacciono, e basta alzarli. In Shift diventano feedback e dry/wet del frequency shifter. Il vocoder si capisce meglio con Algo tra 0.73 e 0.8. **Output:** Dry/Wet e Level.
- Il layout B ha il pad XY Algo × Timbre (in Doppler: posizione X × Y), i fader Carrier, Modulator, Mix e Level, Source, Freq, Fine, Mode e 8 snapshot sullo schermo.
- **Roto-Control:** pagina *CrossMod* (Algo, Timbre, Mode, Source, Freq, Fine, Carrier, Modulator), pagina *Out* (Swap, Dry/Wet, Level) e pagina *Doppler* (Mode, X, Y, Rate, Radius, Space, Noise, Dry/Wet).

<!-- launchpad:cex_audio_CrossMod -->
**Launchpad Mini MK3**

![cex_audio_CrossMod, mappa del Launchpad](docs/img/cex_audio_CrossMod_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | le quattro sorgenti; **Mode** passa al modo seguente (X-Mod, Shift, Doppler, Cheby, Bits: il colore dice quale); **Swap** acceso o spento; due valori di **Algo** (0.76 = vocoder) |
| 2–3 | **Dry/Wet** in 16 passi |
| 4–8, layout A | pad XY: **Algo** in orizzontale, **Timbre** in verticale |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.wrps~`, gen~ · [Cartella](cex_audio_CrossMod/) · [Scheda tecnica](cex_audio_CrossMod/cex_audio_CrossMod_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Filter

Filtro stereo costruito sul modello analogico di Ripples (un `cex.rppls~` per canale): passa-banda a 2 poli, passa-basso a 2 o 4 poli e, dalla v2, una scala Moog a 4 poli in gen~, con un LFO e un inseguitore d'inviluppo che muovono il cutoff.

![cex_audio_Filter, layout A](docs/img/cex_audio_Filter_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_Filter, layout B](docs/img/cex_audio_Filter_B.png)

- **Filter:** **Mode** (BP2, LP2, LP4 di Ripples; **Moog**, la scala a transistor a 24 dB/ottava, più calda e satura), **Cutoff** (20 Hz–20 kHz), **Res** (in alto il filtro va in autooscillazione), **Drive** (guadagno in ingresso, con l'uscita compensata di metà), **Spread** (cutoff diverso tra sinistra e destra, in semitoni).
- **LFO:** Sine, Tri o S&H; **Rate** in Hz oppure, con **Sync**, **Div** a tempo con Live (1/1…1/32, terzine e puntate); **Phase** sfasa il canale destro; **LFO>Cut** è la profondità in ottave. Il display mostra le due fasi.
- **Envelope:** inseguitore d'inviluppo del segnale in ingresso con Attack e Release; **Env>Cut** (ottave, bipolare) e **Env>Res**.
- **Response:** curva di risposta approssimata del modo scelto, al Cutoff e alla Res dei dial (senza modulazione). **Output:** Dry/Wet e Level.
- Il layout B ha il pad XY Cutoff × Res (il cerchio mostra la profondità dell'LFO), i fader Drive, LFO, Env e Mix, l'LFO e 8 snapshot sullo schermo.
- **Roto-Control:** pagina *Filter · Out* (Cutoff, Res, Mode, Drive, Spread, Env Amt, Dry/Wet, Level) e pagina *Mod* (Rate, Div, LFO Amt, Shape, Phase, Attack, Release, Res Mod).

<!-- launchpad:cex_audio_Filter -->
**Launchpad Mini MK3**

![cex_audio_Filter, mappa del Launchpad](docs/img/cex_audio_Filter_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i modi **BP2**, **LP2**, **LP4** e **Moog** (pad 8); **Sync** acceso o spento; le tre forme dell'LFO |
| 2–3 | **Dry/Wet** in 16 passi |
| 4–8, layout A | pad XY: **Cutoff** in orizzontale, **Res** in verticale |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `cex.rppls~`, gen~ · [Cartella](cex_audio_Filter/) · [Scheda tecnica](cex_audio_Filter/cex_audio_Filter_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Dynamics

Streams, il "dual dynamics gate": un VCA e un filtro passa-basso comandati insieme da una di sei funzioni. Dalla v2 ha i due canali del modulo (Single, Linked, L/R, Series) e un sidechain da un'altra traccia. La v3 aggiunge il carattere **Half-life** del Vactrol e le curve del canale 2 nel monitor. Come `cex_audio_GrainDelay`, ha il motore in **gen~** (port fatto da noi del codice di Streams) e non usa gli oggetti vb.mi.

![cex_audio_Dynamics, layout A](docs/img/cex_audio_Dynamics_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout A, Vactrol con carattere Half-life** (modo L/R, nel monitor i due canali)

![cex_audio_Dynamics, Half-life](docs/img/cex_audio_Dynamics_Half_A.png)

**Layout B – Performance**

![cex_audio_Dynamics, layout B](docs/img/cex_audio_Dynamics_B.png)

- **Function:**
  - **Env:** inviluppo AD (con Alt: AR, aperto finché il gate è tenuto);
  - **Vactrol:** la risposta lenta di un low pass gate a vactrol (con Alt: plucked);
  - **Follow:** envelope follower, il filtro segue la brillantezza (con Alt: solo filtro);
  - **Comp:** compressore, Shape è la soglia e Mod il rapporto o il makeup (con Alt: knee morbido);
  - **Filter:** il comando muove solo il filtro;
  - **Lorenz:** un attrattore caotico muove VCA e filtro da solo.
- **Streams | Half-life (v3):** il carattere del Vactrol sul canale 1 (con le altre funzioni non ha effetto). **Streams** è quello del modulo. **Half-life** è un low pass gate con tempi precisi: **Attack** (0,5–500 ms) è il tempo per arrivare al 90 %, **Half** (5 ms–5 s) il tempo in cui il livello si dimezza: ogni Half toglie 6 dB e, con Mod al centro, chiude il filtro di un'ottava. **Mod** è quanto si muove il filtro. Con Alt il colpo scende anche se il gate resta aperto.
- **Shape** e **Mod:** le due manopole del modulo; il monitor dice cosa fanno con la funzione scelta.
- **Source:** cosa fa da comando. Input (l'audio stesso, con **Sense**), Trig (solo il tasto), Sync (a tempo di Live, con **Ratio**) o **Side** (l'audio di un'altra traccia, scelta con i due menu sotto, come nel Compressor di Live). Il tasto **Trig** funziona sempre.
- **Channel 2** (Mode):
  - **Single:** solo il canale 1, sui due lati (come la v1);
  - **Linked:** il modo "linked" del modulo, il canale 1 con quattro manopole: per Env, Vactrol e Follow Shape è l'attacco e **Shape 2** il decadimento; per Comp Shape è l'attacco, Mod la soglia, Shape 2 il rilascio e **Mod 2** la quantità;
  - **L/R:** canale 1 a sinistra, canale 2 a destra, ognuno con la sua funzione (**Function 2**, **Alt 2**, Shape 2, Mod 2);
  - **Series:** il canale 1 e poi il canale 2 sul segnale stereo (per esempio Env e poi Comp).
- **Monitor:** Gain, Freq e riduzione del compressore negli ultimi 4 secondi; canale 1 in ambra e, in L/R e Series, canale 2 in verde. **Output:** Dry/Wet e Level.
- Il layout B ha il pad XY Shape × Mod, i fader Shape, Mod, Sense, Shape 2, Mod 2 e Mix, Trig, Alt, il carattere, le 6 funzioni, i 4 Mode e 8 snapshot sullo schermo. Con Half-life il pad diventa Attack × Half e i primi fader Attack, Half e Mod.
- **Roto-Control:** pagina *Dynamics* (Shape, Mod, Function, Alt, Sense, Source, Dry/Wet, Level), pagina *Trig · Half-life* (Trig, Ratio, Source, Sense, Character, Attack, Half, Mod) e pagina *Channel 2* (Mode, Function 2, Alt 2, Shape 2, Mod 2, Source, Sense, Level).
- Gli snapshot non salvano i controlli del canale 2 (Mode, Function 2, Alt 2, Shape 2, Mod 2): così quelli salvati con la v1 restano validi. Character, Attack e Half invece ci entrano; gli snapshot vecchi partono con Streams.

<!-- launchpad:cex_audio_Dynamics -->
**Launchpad Mini MK3**

![cex_audio_Dynamics, mappa del Launchpad](docs/img/cex_audio_Dynamics_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | le sei funzioni; **Alt** acceso o spento; **Trig**, tenuto |
| 2–3 | **Shape** in 16 passi; con il carattere Half-life e la funzione Vactrol, **Half** |
| 4 | uso del canale 2; **Alt 2** acceso o spento; sorgente **Side**; **Function 2** su Env o su Comp |
| 5–8, layout A | pad XY: **Shape** in orizzontale, **Mod** in verticale; con Half-life e Vactrol, **Attack** e **Half** |
| 5–8, layout B | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | carattere **Streams** o **Half-life** |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_audio_Dynamics/) · [Scheda tecnica](cex_audio_Dynamics/cex_audio_Dynamics_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Shatter

Spezza e trasforma il suono a tempo: dieci effetti disposti su una griglia di 16 passi, anche più di uno insieme. Ha 16 scene, una corsia che sceglie gli effetti a caso e dieci tasti **Punch** da tenere premuti mentre suoni. Motore gen~ nostro: non servono oggetti da installare.

![cex_audio_Shatter, layout A](docs/img/cex_audio_Shatter_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Wave**

![cex_audio_Shatter, layout B](docs/img/cex_audio_Shatter_B.png)

- **Griglia (A):** clic = aggiunge o toglie un passo; clic e trascina verso destra = blocco lungo. L'effetto riparte all'inizio di ogni blocco. **Steps** (1–16) e **Rate** (durata di un passo) valgono per tutte le scene.
- **Effetti sul tempo:** **Retrig** (ripete), **Shuffle** (rimescola le fette già passate), **Stretch** (allunga), **Reverse** (al contrario), **Tape** (nastro che si ferma o riparte). **Ritmo ed eco:** **Gate**, **Delay**. **Timbro:** **Drive**, **Crush**, **Ring**.
- **Random:** nei suoi passi suona un effetto scelto a caso; i valori sono i pesi dei dieci effetti.
- **Pagina Effect:** quattro valori dell'effetto scelto, poi Filter (a sinistra passa-basso, a destra passa-alto), Pan, Volume e Mix. Trascina le barre; doppio clic = valore iniziale. **S** = si sente solo questo effetto, **R** = valori a caso, **M** = piccole variazioni.
- **Pagina Setup:** **MIDI From** e **Channel** (le note di un'altra traccia scelgono la scena: C1 = 1 … D#2 = 16), **Trigger** (Latch; Gate = suona solo a nota tenuta), **Quantize** (quando parte la scena nuova), **Loop** (spento = la scena suona una volta sola), **Seed**, **Level**.
- **Rand**, **Mutate** e **Clear** agiscono su tutta la scena; non c'è annulla.
- **Layout B:** onda dell'uscita colorata dagli effetti, dieci **Punch** (funzionano anche a trasporto fermo), 16 scene (chiare = piene), macro **Chance** (probabilità dei blocchi), **Chaos** (quanto variano i valori a ogni blocco), **Filter** e **Mix**. **Pattern** spento = solo i Punch.
- **Roto-Control:** pagina *Effect* (gli otto valori dell'effetto scelto), pagina *Play* (Scene, Chance, Chaos, Filter, Mix, Steps, Rate, Level), pagine *Punch 1* e *Punch 2*.
- Reverse, Shuffle e Stretch usano il suono già passato: all'avvio serve un attimo di audio.

<!-- launchpad:cex_audio_Shatter -->
**Launchpad Mini MK3**

![cex_audio_Shatter, mappa del Launchpad](docs/img/cex_audio_Shatter_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–5, griglia | cinque corsie per otto passi: premi per accendere o spegnere. Il tasto 3 a destra cambia le corsie |
| 1–2, pagina Scenes | le 16 scene (bianco = in uso, chiare = piene) |
| 6–7 | i dieci **Punch**, finché tieni premuto |
| 8 | scene 1–8 |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia il layout del device; sul Launchpad i pad restano uguali |
| 2 | passi 1–8 o 9–16 |
| 3 | corsie: Retrig–Tape (ambra), Gate–Ring (azzurro), Delay–Random (viola) |
| 4 | pagina **Scenes** aperta o chiusa |
| 5 | **Pattern** acceso o spento; spento = solo i Punch |
| 6 | **Rand** su tutta la scena |
| 7 | **Mutate** su tutta la scena |
| 8 | svuota la scena |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_audio_Shatter/) · [Scheda tecnica](cex_audio_Shatter/cex_audio_Shatter_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_SpecDyn

Gate, compressore ed expander che lavorano separatamente su ognuna delle 1024 bande dello spettro: pulisce, scava, tira fuori i dettagli.

![cex_audio_SpecDyn, layout A](docs/img/cex_audio_SpecDyn_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_SpecDyn, layout B](docs/img/cex_audio_SpecDyn_B.png)

- **Mode:** Gate, Comp, Lift (alza il debole) e Under (lascia solo ciò che sta sotto la soglia).
- **Threshold:** una linea con pendenza (Tilt), la media lenta della traccia (**Average**) o un'altra traccia (**Side**).
- **Hold** congela la soglia; **Delta** fa sentire solo ciò che viene tolto.
- **Side in:** la traccia di controllo si sceglie nei due menu.
- **Roto-Control:** pagine *Dynamics*, *Time · Out*.

<!-- launchpad:cex_audio_SpecDyn -->
**Launchpad Mini MK3**

![cex_audio_SpecDyn, mappa del Launchpad](docs/img/cex_audio_SpecDyn_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Mode** (ambra = in uso) |
| 2, layout A | **Threshold** |
| 3, layout A | **Ratio** |
| 2, layout B | **Release** |
| 3, layout B | **Mix** |
| 4–8 | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Hold** acceso o spento |
| 3 | **Delta** acceso o spento |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ in pfft~ · **Fonte:** Roads, *Microsound*, cap. 6 · [Cartella](cex_audio_SpecDyn/) · [Scheda tecnica](cex_audio_SpecDyn/cex_audio_SpecDyn_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_StableTrans

Divide la traccia in due: i suoni tenuti e gli attacchi, ognuno con il suo volume. Toglie la batteria da un loop, o ne lascia solo i colpi.

![cex_audio_StableTrans, layout A](docs/img/cex_audio_StableTrans_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_StableTrans, layout B](docs/img/cex_audio_StableTrans_B.png)

- **Stable** e **Transient:** i due volumi, da -70 a +12 dB, con un tasto acceso/spento ciascuno.
- **Time**, **Bands** e **Sharp:** come viene deciso che cosa è stabile.
- **Swell** e **Tail:** fanno entrare piano la parte stabile e allungano gli attacchi.
- **Roto-Control:** pagine *Split*, *Out*.

<!-- launchpad:cex_audio_StableTrans -->
**Launchpad Mini MK3**

![cex_audio_StableTrans, mappa del Launchpad](docs/img/cex_audio_StableTrans_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | non usata |
| 2, layout A | **Stable** |
| 3, layout A | **Transient** |
| 2, layout B | **Balance** |
| 3, layout B | **Mix** |
| 4–8 | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Stable On** acceso o spento |
| 3 | **Transient On** acceso o spento |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ in pfft~ · **Fonte:** Roads, *Microsound*, cap. 6 · [Cartella](cex_audio_StableTrans/) · [Scheda tecnica](cex_audio_StableTrans/cex_audio_StableTrans_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_CloudConv

La traccia passa dentro una nuvola di grani: pochi grani danno echi intonati, molti grani un riverbero liquido.

![cex_audio_CloudConv, layout A](docs/img/cex_audio_CloudConv_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_CloudConv, layout B](docs/img/cex_audio_CloudConv_B.png)

- **Cloud:** Size, Grains (da 2 a 64), Pre Delay, forma nel tempo (Flat, Fall, Rise, Arch) ed Evolve, che rinnova la nuvola.
- **Grains:** durata, frequenza centrale e Spread in ottave; **Harmonic** li mette su una serie armonica.
- **Loop:** Feedback, Dark e **Stop In**, che chiude l'ingresso e lascia girare la coda.
- **Roto-Control:** pagine *Cloud*, *Loop · Out*.

<!-- launchpad:cex_audio_CloudConv -->
**Launchpad Mini MK3**

![cex_audio_CloudConv, mappa del Launchpad](docs/img/cex_audio_CloudConv_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Envelope** (ambra = in uso) |
| 2, layout A | **Size** |
| 3, layout A | **Grains** |
| 2, layout B | **Grain** |
| 3, layout B | **Mix** |
| 4–8 | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Harmonic** acceso o spento |
| 3 | **Freeze** acceso o spento |
| 5 | **Shuffle**: valori a caso |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Roads, *Microsound*, cap. 5 · [Cartella](cex_audio_CloudConv/) · [Scheda tecnica](cex_audio_CloudConv/cex_audio_CloudConv_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_Mutation

Trasforma lo spettro della traccia in quello di un'altra, scelta nel menu Other track. Serve quindi una seconda traccia.

![cex_audio_Mutation, layout A](docs/img/cex_audio_Mutation_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_Mutation, layout B](docs/img/cex_audio_Mutation_B.png)

- **Mode:** Blend, Signed, Unsign, Irreg, Irr Uns, Swap, Max e Min: otto modi di mescolare le bande.
- **Mutate** va da questa traccia all'altra; **Tilt** lo fa prima sui bassi o sugli acuti; Phase sceglie di chi è la fase.
- **Clump**, **Change** e **Hold:** quante bande insieme, ogni quanto e per quanto tempo.
- **Match** porta le due tracce allo stesso livello.
- **Roto-Control:** pagine *Mutation*, *Out*.

<!-- launchpad:cex_audio_Mutation -->
**Launchpad Mini MK3**

![cex_audio_Mutation, mappa del Launchpad](docs/img/cex_audio_Mutation_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Mode** (ambra = in uso) |
| 2, layout A | **Mutate** |
| 3, layout A | **Tilt** |
| 2, layout B | **Clump** |
| 3, layout B | **Mix** |
| 4–8 | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Match** acceso o spento |
| 5 | **Shuffle**: valori a caso |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ in pfft~ · **Fonte:** Roads, *Microsound*, cap. 6, e Creasey · [Cartella](cex_audio_Mutation/) · [Scheda tecnica](cex_audio_Mutation/cex_audio_Mutation_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_audio_ChaosIn

Il suono entra nelle equazioni di Lorenz e l'orbita che ne esce torna sul suono. Reagisce a come suoni e non si ripete.

![cex_audio_ChaosIn, layout A](docs/img/cex_audio_ChaosIn_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_audio_ChaosIn, layout B](docs/img/cex_audio_ChaosIn_B.png)

- **Mode:** Ring, Voice (si sente l'orbita), Filter e Delay.
- **Attractor:** Speed, Push (quanto il suono spinge, verso X, Y o Z), Follow, Rho, Sigma, Beta.
- **Filter · Delay:** Freq, Reso, Time e Feedback; Smooth ammorbidisce l'orbita.
- **Roto-Control:** pagine *Attractor*, *Filter · Delay*.

<!-- launchpad:cex_audio_ChaosIn -->
**Launchpad Mini MK3**

![cex_audio_ChaosIn, mappa del Launchpad](docs/img/cex_audio_ChaosIn_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | **Mode** (ambra = in uso) |
| 2, layout A | **Speed** |
| 3, layout A | **Push** |
| 2, layout B | **Rho** |
| 3, layout B | **Depth** |
| 4–8 | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 5 | **Shuffle**: valori a caso |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · **Fonte:** Wakefield e Taylor, *Generating Sound and Organizing Time*, cap. 4 · [Cartella](cex_audio_ChaosIn/) · [Scheda tecnica](cex_audio_ChaosIn/cex_audio_ChaosIn_PROGETTO.md) · [↑ Indice](#indice-dei-device)

## Schede: MIDI effect

### cex_midi_RandomSeq

Sequencer generativo: tre voci di ritmi e note casuali quantizzate in scala, con la memoria **Déjà vu** che trasforma il caso in loop ripetibili. È un MIDI effect: va davanti a uno strumento (per esempio cex_instr_MacroVoice o cex_instr_Strings) o a un Drum Rack.

![cex_midi_RandomSeq, layout A](docs/img/cex_midi_RandomSeq_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_RandomSeq, layout B](docs/img/cex_midi_RandomSeq_B.png)

**Modelli a pattern (v2), layout A e B**

![cex_midi_RandomSeq, pattern, layout A](docs/img/cex_midi_RandomSeq_Pattern_A.png)

![cex_midi_RandomSeq, pattern, layout B](docs/img/cex_midi_RandomSeq_Pattern_B.png)

**Composition (v3), layout A e B**

![cex_midi_RandomSeq, Composition, layout A](docs/img/cex_midi_RandomSeq_Composition_A.png)

![cex_midi_RandomSeq, Composition, layout B](docs/img/cex_midi_RandomSeq_Composition_B.png)

- **Sieve (v4):** in fondo al menu delle scale ci sono sette crivelli, anche senza ottava.
- **T · rhythm:** modello (Coin, Divide, Pattern), range (/4, x1, x4), **Sync** al tempo di Live con divisione 1/4–1/32 (senza Sync, Rate in BPM), T Bias, Jitter, **Gate** (durata delle note in % del passo).
- **Modelli a pattern (v2):** gli altri sei del menu. Un colpo suona la voce 1, una pausa la voce 3; la voce 2 suona a ogni passo. Per sentire solo il ritmo, spegni 2 e 3.
  - **Euclid:** colpi distribuiti in modo uniforme.
  - **Sieve:** due griglie scelte a caso, con una densità vicina a Fill.
  - **Necklace:** colpi messi a caso.
  - **De Bruijn:** un ciclo che contiene una volta ogni combinazione di colpi e pause; completo con Length 2, 4, 8, 16, 32. Fill non ha effetto.
  - **Partition:** durate dalla più lunga alla più corta (per esempio 6+3+1+1+1).
  - **Markov:** colpi e pause a gruppi, diversi a ogni giro; **Lock** tiene il giro in corso.
- **Composition (v3):** l'ultimo modello del menu, con un pannello suo a destra. Scrive il ciclo come somma di durate in ordine: 3+3+2 e 3+2+3 sono due ritmi diversi (Partition li conta come uno solo). Ogni durata comincia con un colpo.
  - **Parts allowed:** le durate permesse, da 1 a 8 (in partenza 2 e 3). I blocchi mostrano l'ordine in corso e quale durata sta suonando.
  - **Hits:** **Fill** usa il numero di colpi della manopola Fill, o il più vicino possibile; **Free** lascia libero il numero di colpi.
  - **Walk:** a ogni giro **Hold** tiene lo stesso ordine, **Next** passa al successivo fino a percorrerli tutti, **Rnd** ne sceglie uno. **Lock** ferma quello in corso.
  - Se con le durate scelte la somma non torna, l'ultima viene accorciata e il pannello lo scrive.
- **Fill, Length, Rotate, New (v2):** quantità di colpi, passi del ciclo (2–32), spostamento, altro pattern dello stesso tipo. Il numero del pattern (Seed) si salva col set.
- **Déjà vu:** T e X attivano la memoria per ritmo e note, Amount la dosa (a metà ripete il loop), Length 1–16 passi, **Lock** congela il loop.
- **X · pitch:** scala del Live set (**Live**) o una delle 6 scale di Marbles, sempre nella tonalità del Live set; estensione 2 o 5 ottave; Spread, X Bias, Steps (sopra metà quantizza alla scala); modo Ident/Bump/Tilt.
- **Output:** **Melody** (le tre voci suonano note) o **Drums** (C1, D1, F#1 per il Drum Rack, X diventa la velocity); Octave; Y>Vel (quanto la tensione lenta Y muove la velocity); voci 1-2-3 on/off.
- Le note escono solo con Live in Play; il MIDI in ingresso passa attraverso.
- **Roto-Control:** pagina *T* (Rate, T Bias, Jitter, Déjà vu, Length, Gate, T Model, T Range) e pagina *X* (Spread, X Bias, Steps, Scale, X Range, X Mode, Octave, Y>Vel); poi *Play* (Sync, Clock, Output, Lock, Déjà T, Déjà X), *Voices* (V1, V2, V3) e, dalla v2, *Pattern* (Fill, Length, Rotate, Seed, Gate, T Model, T Range, Clock); dalla v3 *Compose* (Fill, Length, Rotate, Seed, Hits, Walk, Gate, Lock) e *Parts* (le otto durate).

<!-- launchpad:cex_midi_RandomSeq -->
**Launchpad Mini MK3**

![cex_midi_RandomSeq, mappa del Launchpad](docs/img/cex_midi_RandomSeq_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | modello di T; **T Range**; Déjà vu su T e su X, accesi o spenti |
| 2 | lunghezza del loop; con Composition le durate permesse, da 1 a 8 |
| 3, layout A | **Déjà vu** |
| 4, layout A | **T Bias**; con i modelli a pattern, **Fill** |
| 5, layout A | **Spread** |
| 6, layout A | **X Bias** |
| 7, layout A | **Steps** |
| 8, layout A | le tre voci accese o spente; **Lock**; **Melody** o **Drums**; **Sync**; un'ottava giù o su |
| 3, layout B | **Déjà vu** |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | modello a pattern seguente, da Euclid a Composition |
| 3 | **New**: altro pattern dello stesso tipo |
| 4 | **Rotate** indietro di un passo |
| 5 | **Rotate** avanti di un passo |
| 6 | **Walk** seguente (Hold, Next, Rnd), solo con Composition |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.mrbls~`, script · [Cartella](cex_midi_RandomSeq/) · [Scheda tecnica](cex_midi_RandomSeq/cex_midi_RandomSeq_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_DrumMap

Sequencer di batteria: cassa, rullante e charleston letti da una mappa di ritmi (X/Y), in modo euclideo oppure con un crivello (Sieve). È un MIDI effect: va davanti a un Drum Rack.

![cex_midi_DrumMap, layout A](docs/img/cex_midi_DrumMap_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_DrumMap, layout B](docs/img/cex_midi_DrumMap_B.png)

**Modo Sieve (v2), layout A e B**

![cex_midi_DrumMap, Sieve, layout A](docs/img/cex_midi_DrumMap_Sieve_A.png)

![cex_midi_DrumMap, Sieve, layout B](docs/img/cex_midi_DrumMap_Sieve_B.png)

- **Map:** X e Y scelgono il ritmo sulla mappa di Grids, Chaos lo varia in modo casuale; BD, SD, HH sono le densità.
- **Euclid:** BD, SD, HH diventano il Fill, e Length (1–32) la lunghezza di ogni pattern.
- **Sieve (v2):** ogni parte ha due griglie "ogni n passi, a partire dal passo s" (per esempio 3 · 0 = passi 0, 3, 6…). **∪** suona i passi di una o dell'altra, **∩** solo quelli comuni. Length decide dopo quanti passi si ricomincia. BD, SD, HH a 0.50 suonano il crivello com'è scritto; sotto tolgono colpi, sopra riempiono i vuoti.
- **Rotate (v2):** sposta il pattern di ogni parte, in Euclid e in Sieve (positivo = più tardi).
- **Drift (v3):** irregolarità casuali sopra il ritmo, in tutti e tre i modi. **Drift** è la quantità generale (0 % = il ritmo com'è scritto); **Drop** toglie colpi (quelli accentati la metà delle volte), **Ghost** aggiunge colpi fantasma piano nei vuoti, sui sedicesimi, **Late** ritarda i colpi al massimo di mezzo sedicesimo, **Roll** li trasforma in rulli di 2–4 note. **BD, SD, HH** scelgono le parti (in partenza SD e HH).
- **Repeat e New (v3):** con Repeat a 1, 2 o 4 battute le stesse irregolarità tornano a ogni giro, anche dopo aver riaperto il set; con Off cambiano sempre. **New** ne estrae di nuove. In Map serve Chaos a 0 perché il giro sia davvero uguale: Chaos varia il ritmo di partenza.
- **Clock:** con **Sync** segue il trasporto di Live e **Div** sceglie la durata del passo (1/32: una battuta = 32 passi; 1/16; 1/8); senza Sync, Rate in BPM (Div diventa grigio, e Rate quando Sync è acceso). **Swing** sposta il 2° e il 4° trentaduesimo di ogni ottavo. **Reset** riporta il pattern al passo 1 (succede anche quando Live parte).
- **Output:** mute di BD, SD, HH; **Acc** usa gli accenti di Grids, o quelli del crivello (passi comuni alle due griglie) (velocity **Acc Vel**, altrimenti **Vel**); note del Drum Rack (default C1, D1, F#1).
- Il layout B mostra l'ultima battuta suonata (colpi in arancione, accenti più chiari) con il passo corrente. In v3 mostra anche cosa ha fatto Drift: contorno vuoto = colpo tolto, blu basso = fantasma, mezza cella = in ritardo, strisce = rullo.
- Le note escono solo con Live in Play; il MIDI in ingresso passa attraverso.
- **Roto-Control:** pagina *Map* (X, Y, Chaos, BD, SD, HH, Swing, Mode) e pagina *Out* (BD Len, SD Len, HH Len, Vel, Acc Vel, Rate, Sync, Accents) e pagina *Notes* (BD Note, SD Note, HH Note, BD On, SD On, HH On, Div); in v2 anche *Cycle* (Length e Rotate), *Sieve 1* e *Sieve 2*; in v3 *Drift* (Drift, Drop, Ghost, Late, Roll e i tre tasti BD, SD, HH).

<!-- launchpad:cex_midi_DrumMap -->
**Launchpad Mini MK3**

![cex_midi_DrumMap, mappa del Launchpad](docs/img/cex_midi_DrumMap_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | modo **Map** o **Euclid**; **Sync**; **Reset**; BD, SD e HH accesi o spenti; **Accents** |
| 2, layout A | **BD**: densità, o Fill in Euclid |
| 3, layout A | **SD**: densità, o Fill in Euclid |
| 4, layout A | **HH**: densità, o Fill in Euclid |
| 5, layout A | **X**; in Euclid e Sieve, **Rotate** di BD |
| 6, layout A | **Y**; in Euclid e Sieve, **Rotate** di SD |
| 7, layout A | **Chaos**; in Euclid e Sieve, **Rotate** di HH |
| 8, layout A | **Swing** |
| 2, layout B | **X**; in Euclid e Sieve, **Rotate** di BD |
| 3, layout B | **Y**; in Euclid e Sieve, **Rotate** di SD |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | modo **Sieve** acceso o spento |
| 3 | **Drift** acceso o spento |
| 4 | **New**: un Drift nuovo |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.grds~`, script · [Cartella](cex_midi_DrumMap/) · [Scheda tecnica](cex_midi_DrumMap/cex_midi_DrumMap_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Conductor e cex_midi_Part

Un direttore generativo per musica ambient: compone cinque parti (melodia, basso, accordi, note fantasma, percussioni) su progressioni di accordi che cambiano tonalità e scala, con silenzi e movimenti lenti. Il Conductor suona una parte sulla sua traccia; il piccolo cex_midi_Part suona le altre, uno per traccia, senza collegamenti da impostare in Live.

![cex_midi_Conductor, layout A](docs/img/cex_midi_Conductor_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Conductor, layout B](docs/img/cex_midi_Conductor_B.png)

**cex_midi_Part**

![cex_midi_Part](docs/img/cex_midi_Part.png)

- **Cadence (v3):** come si chiude un giro di quattro accordi. *Noise*: la batteria cresce in una rullata mentre melodia e ghost tacciono, poi un colpo. *Side*: la nuova sorgente **Side** di Part salta da un lato all'altro; mappala sul Pan della traccia. Off = come la v2.
- **Harmony:** scale Hirajoshi, Miyako, Ryukyu, Maj7 o quella del set di Live, quattro accordi cliccabili, durata dell'accordo da 1/2 a 16 battute, Color (note in più), Next chord. **Auto Key** cambia tonica ogni 20–40 s e scala ogni 80–120 s.
- **Key Path (v2):** come si prepara il cambio di tonalità: settima diminuita, nota comune, medianti, accordi presi in prestito, basso che scende per semitoni, o Direct (a caso, come nella v1). La tastiera mostra dove si può andare e un clic ci porta; **Bridge** è la durata del passaggio.
- **Parts:** per ogni parte on/off, Density, Velocity e ottava. Le percussioni usano le note 36, 38, 42, 46 di un Drum Rack.
- **Flow:** Density di tutto, **Evolve** (movimenti lenti), **Breath** (silenzi di 5–8 s in cui tacciono tutte le parti, annunciati nel titolo del pannello; a 0 non ce ne sono), **Drift** (percussioni irregolari), Length, Human, melodia libera o ad arpeggio.
- **Time · Out:** Sync a Live o tempo proprio, griglia 1/4–1/16, Link 1–4 (fino a quattro direttori insieme), parte suonata su questa traccia.
- **cex_midi_Part:** parte, Link, Transp, Velo; la spia dice se il direttore c'è.
- **Roto-Control:** pagine *Flow*, *Parts*, *Harmony*, *Time · Export*, *Key Path*; *Part* nel device piccolo.

- **Armonia:** 16 scale, 5 progressioni, 8 tipi d'accordo. **Melodia:** 12 tipi, dagli arpeggi a Motif, Answer e Canon.
- **Export MIDI:** un file `.mid` per ogni parte accesa, da 4 a 128 battute, senza premere Play. **Take** numera le versioni. Le stesse parti si trascinano dal device su una traccia di Live, una alla volta o tutte con **All** (solo Windows).
- **Modulatori del Part:** LFO, Random ed Envelope, più Velocity, Pitch e i movimenti del Conductor (Evolve, Breath, Chord), su **8 mapping** verso qualsiasi parametro di Live, salvati con il set.

<!-- launchpad:cex_midi_Conductor -->
**Launchpad Mini MK3**

Vale per `cex_midi_Conductor`: `cex_midi_Part` non usa il Launchpad.

![cex_midi_Conductor, mappa del Launchpad](docs/img/cex_midi_Conductor_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i quattro accordi; quattro dei 12 tipi di **Melody** |
| 2 | le cinque parti accese o spente; **Auto Key**; **Key Path** seguente (il colore dice quale, spento = Direct); altri quattro tipi di Melody |
| 3, layout A | densità di **Melody** |
| 4, layout A | densità di **Bass** |
| 5, layout A | densità di **Chords** |
| 6, layout A | densità di **Ghost** |
| 7, layout A | densità di **Perc** |
| 8, layout A | **Density** di tutto |
| 3, layout B | **Density** |
| 4, layout B | **Evolve** |
| 5, layout B | **Breath** |
| 6, layout B | **Drift** |
| 7–8, layout B | 16 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Run** acceso o spento |
| 3 | accordo seguente |
| 4 | tonalità nuova, con il Key Path scelto |
| 5 | **Breathe**: una pausa |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script, gen~, `cex.dragfile` · [Cartella](cex_midi_Conductor/) · [Scheda tecnica](cex_midi_Conductor/cex_midi_Conductor_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Cycles e cex_midi_CyclePart

Quattro anelli di numeri che girano insieme: ognuno può essere una melodia, un ritmo, una modulazione o un'eco che cambia nota. La griglia 8×8 è quella del Launchpad: premi un pad e parte l'anello che passa di lì. Le lunghezze diverse creano sfasamenti da sole.

![cex_midi_Cycles, layout A](docs/img/cex_midi_Cycles_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Cycles, layout B](docs/img/cex_midi_Cycles_B.png)

**cex_midi_CyclePart**

![cex_midi_CyclePart](docs/img/cex_midi_CyclePart.png)

- **Rings:** quattro anelli di numeri, ognuno con il suo ruolo. Il numero dopo è A × il penultimo + B × l'ultimo, e arrivato a **Size** riparte da zero: la sequenza torna sempre su se stessa, dopo al massimo 48 passi.
- **Cycle:** la griglia mostra tutti gli anelli della regola, un colore per ciascuno; un clic fa ripartire da lì. **Size** 3–8, **A**, **B**, **Rate** da 1/1 a 1/32. **New rule** passa a un'altra regola. Certe regole hanno una o due note di introduzione prima dell'anello.
- **Notes:** i numeri sono gradi della scala (quella di Live o un'altra). Octave, Gate, Velocity, **Accent** (sul numero più alto), **Rests** (quanti numeri tacciono), Chance.
- **Drums:** per ogni numero scegli Kick, Snare, Hat, Open o silenzio (note 36, 38, 42, 46 di un Drum Rack); **Repeats** ripete il colpo sul numero più alto.
- **Mod:** ogni numero è un valore fra **Min** e **Max**; con **Map** muove un parametro di Live, **Smooth** ammorbidisce i passaggi.
- **Echo:** ogni nota che suoni fa partire l'anello, sempre più piano: **Echoes** quante ripetizioni, **Fade** quanto calano, **Shift** di quante ottave si spostano. Funziona anche con Live fermo.
- **This track** suona l'anello sulla traccia del device; il piccolo **cex_midi_CyclePart** lo porta su un'altra traccia, con lo stesso **Link** (1–4), Transp e Velo.
- **Align** fa ripartire tutti gli anelli insieme; **Sync** segue il trasporto di Live, altrimenti il device va da solo; 32 snapshot nel layout B.
- **Roto-Control:** pagine *Ring 1–4* (regola e tempo) e *Ring 1–4 role* (comandi del ruolo).

<!-- launchpad:cex_midi_Cycles -->
**Launchpad Mini MK3**

Vale per `cex_midi_Cycles`: `cex_midi_CyclePart` non usa il Launchpad. Nel layout A le luci mostrano la griglia dell'anello scelto: colore acceso = anello in uso, spento = gli altri anelli, bianco = numero che suona. Con **Size** sotto 8 la griglia è più piccola, in basso a sinistra.

![cex_midi_Cycles, mappa del Launchpad](docs/img/cex_midi_Cycles_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–8, layout A | la griglia dell'anello scelto: colonna = primo numero, riga = secondo (0 in basso). Un pad fa ripartire l'anello da lì |
| 1, layout B | anello 1: acceso o spento; i quattro ruoli; **Rate** più lento o più veloce; **New rule** |
| 2, layout B | anello 2: acceso o spento; i quattro ruoli; **Rate** più lento o più veloce; **New rule** |
| 3, layout B | anello 3: acceso o spento; i quattro ruoli; **Rate** più lento o più veloce; **New rule** |
| 4, layout B | anello 4: acceso o spento; i quattro ruoli; **Rate** più lento o più veloce; **New rule** |
| 5–8, layout B | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Layout A | Layout B |
|---|---|---|
| 1 | cambia layout, anche sul device | cambia layout, anche sul device |
| 2 | sceglie l'anello 1 | sceglie l'anello 1 |
| 3 | sceglie l'anello 2 | sceglie l'anello 2 |
| 4 | sceglie l'anello 3 | sceglie l'anello 3 |
| 5 | sceglie l'anello 4 | sceglie l'anello 4 |
| 6 | **Run** acceso o spento | **Run** acceso o spento |
| 7 | regola precedente | tenuto: il pad premuto cancella lo snapshot |
| 8 | regola seguente | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** l'idea di [Fibonacci Music Box](https://marcthespark.github.io/FibonacciMusicBox/), codice nostro · [Cartella](cex_midi_Cycles/) · [Scheda tecnica](cex_midi_Cycles/cex_midi_Cycles_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Permute

Suona fino a 8 note scelte, una volta ciascuna, in un ordine che ha un numero: con 8 note gli ordini sono 40 320, e lo stesso numero ridà sempre la stessa melodia. Va messo davanti a uno strumento.

![cex_midi_Permute, layout A](docs/img/cex_midi_Permute_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B**

![cex_midi_Permute, layout B](docs/img/cex_midi_Permute_B.png)

- **Note:** gradi della scala (di Live o dal menu) oppure le note tenute sulla tastiera, con Latch.
- **Sieve (v2):** in fondo al menu delle scale ci sono sette crivelli, cioè scale ricavate dai resti di due numeri. Alcuni, come 5·7, non si ripetono a ogni ottava.
- **Griglia:** un clic porta una nota su un passo, scambiandola con quella che c'era.
- **Walk:** Hold, Next, Swap (due note vicine si scambiano, come nelle campane inglesi) e Rnd; Change dice quante note alla fine possono cambiare, Every ogni quanti cicli.
- **Ritmo:** valore di nota, Sync, Gate, Rests, Velocity e Accent.
- **Trascinamento:** la melodia in corso o le prossime 8 diventano clip MIDI in Live (solo Windows).

<!-- launchpad:cex_midi_Permute -->
**Launchpad Mini MK3**

![cex_midi_Permute, mappa del Launchpad](docs/img/cex_midi_Permute_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–8, layout A | la melodia: le colonne sono i passi, le righe le note (grave in basso). Un pad porta la sua nota su quel passo, scambiandola con quella che c'era; blu = passi che possono cambiare, ambra = passo che suona |
| 1, layout B | le otto note accese o spente |
| 2–3, layout B | **Index** in 16 parti |
| 4, layout B | **Walk**; **Every**, ogni quanti cicli |
| 5–8, layout B | 32 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | permutazione seguente |
| 3 | permutazione precedente |
| 4 | **Walk** seguente (il colore dice quale) |
| 5 | **New**: una permutazione a caso |
| 6 | **Latch** acceso o spento |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script, `cex.dragfile` · [Cartella](cex_midi_Permute/) · [Scheda tecnica](cex_midi_Permute/cex_midi_Permute_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Groove

Dice quanto è sincopato un ritmo a quattro corsie e lo trasforma in uno simile con la sincope che vuoi, spostando pochi colpi.

![cex_midi_Groove, layout A](docs/img/cex_midi_Groove_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Groove, layout B](docs/img/cex_midi_Groove_B.png)

- **Target** è la sincope voluta, **Reach** quanto il ritmo si può allontanare da quello dato.
- **Learn:** scrive il ritmo dalle note che suoni; **Rhythm** passa ai ritmi pronti; **Take** tiene quello trovato.
- **Lanes** protegge la prima corsia (di solito la cassa); **Listen** fa sentire il ritmo trovato o quello dato.
- Swing, Accent, Human; quattro note a scelta.
- **Roto-Control:** pagine *Groove*, *Lanes*.

<!-- launchpad:cex_midi_Groove -->
**Launchpad Mini MK3**

![cex_midi_Groove, mappa del Launchpad](docs/img/cex_midi_Groove_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–2, griglia | corsia 1: i 16 passi, accesi o spenti |
| 3–4, griglia | corsia 2: i 16 passi, accesi o spenti |
| 5–6, griglia | corsia 3: i 16 passi, accesi o spenti |
| 7–8, griglia | corsia 4: i 16 passi, accesi o spenti |
| 1, fader | non usata |
| 2, fader | **Target**; nel layout B **Swing** |
| 3, fader | **Reach**; nel layout B **Accent** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Shape** acceso o spento |
| 3 | **Learn** acceso o spento |
| 4 | **Rhythm**: ritmo pronto seguente |
| 5 | **Shuffle**: un altro Seed |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Zatorre, p. 248; misura della sincope di Longuet-Higgins e Lee · [Cartella](cex_midi_Groove/) · [Scheda tecnica](cex_midi_Groove/cex_midi_Groove_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Density

Otto voci per otto celle di tempo. Ogni cella dice in media quanti eventi contiene; dove cadono lo decide il caso.

![cex_midi_Density, layout A](docs/img/cex_midi_Density_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Density, layout B](docs/img/cex_midi_Density_B.png)

- **Fill** riempie la matrice con la legge di Poisson intorno a **Mean**; un clic su una cella ne cambia il livello.
- **Events** è il numero medio di eventi per livello, **Evolve** rinnova un po' la matrice a ogni giro.
- **Pitch:** scala di Live, cromatico o batteria; Overlap mescola i registri delle voci; **Grid** mette gli eventi a tempo.
- **Roto-Control:** pagine *Density*, *Pitch*.

<!-- launchpad:cex_midi_Density -->
**Launchpad Mini MK3**

![cex_midi_Density, mappa del Launchpad](docs/img/cex_midi_Density_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–8, griglia | la matrice: righe = voci, colonne = celle di tempo. Ogni pressione aggiunge un livello di densità, da 0 a 4 |
| 1, fader | **Pitch** (ambra = in uso) |
| 2, fader | **Mean**; nel layout B **Length** |
| 3, fader | **Events**; nel layout B **Evolve** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Sync** acceso o spento |
| 3 | **Grid** acceso o spento |
| 4 | **Fill**: riempie la matrice a caso |
| 5 | **Shuffle**: un altro Seed |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Xenakis, *Formalized Music*, cap. I · [Cartella](cex_midi_Density/) · [Scheda tecnica](cex_midi_Density/cex_midi_Density_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Screens

Otto schermi, ognuno con i suoi registri, intensità e densità. Una tabella dice da quale schermo si può passare a quale altro.

![cex_midi_Screens, layout A](docs/img/cex_midi_Screens_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Screens, layout B](docs/img/cex_midi_Screens_B.png)

- **Time** è la durata di uno schermo; **Inertia** lo fa restare, **Return** lo riporta al primo.
- **Tabella:** righe = da, colonne = a; ogni clic rende il passaggio più probabile. **Table** ne inventa una nuova.
- **Contrast** e **Spread:** quanto gli schermi sono diversi e larghi. Seed li ricrea uguali.
- **Roto-Control:** pagine *Screens*, *Pitch*.

<!-- launchpad:cex_midi_Screens -->
**Launchpad Mini MK3**

![cex_midi_Screens, mappa del Launchpad](docs/img/cex_midi_Screens_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–8, griglia | la tabella: riga = schermo di partenza, colonna = schermo di arrivo. Ogni pressione rende il passaggio più probabile, da 0 a 3 |
| 1, fader | non usata |
| 2, fader | **Density**; nel layout B **Length** |
| 3, fader | **Inertia**; nel layout B **Return** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Sync** acceso o spento |
| 3 | **Chromatic** acceso o spento |
| 4 | **Table**: una tabella nuova |
| 5 | **Shuffle**: un altro Seed |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Xenakis, *Formalized Music*, cap. III · [Cartella](cex_midi_Screens/) · [Scheda tecnica](cex_midi_Screens/cex_midi_Screens_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Duel

Due giocatori, A e B, scelgono a turno una di sei tattiche musicali; una tabella dà punti a ogni coppia di scelte. Più Skill, meno mosse a caso.

![cex_midi_Duel, layout A](docs/img/cex_midi_Duel_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Duel, layout B](docs/img/cex_midi_Duel_B.png)

- **Tabella 6 × 6:** clic per cambiare i punti, verde per A e rosso per B.
- **Skill**, **Overlap** (quanto si sovrappongono) e **Contrast**.
- **Su due tracce:** metti due copie con gli stessi valori, una su Only A e una su Only B: giocano la stessa partita.
- **Roto-Control:** pagine *Duel*, *Players*.

<!-- launchpad:cex_midi_Duel -->
**Launchpad Mini MK3**

![cex_midi_Duel, mappa del Launchpad](docs/img/cex_midi_Duel_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–6, griglia | le prime sei colonne sono la tabella dei punti (righe = tattiche di A, colonne = di B): ogni pressione aggiunge un punto, da -3 a +3. L'ultimo pad delle righe 1, 2 e 3 sceglie **Play**: A + B, Only A, Only B |
| 7, griglia | la prossima tattica di B |
| 8, griglia | la prossima tattica di A |
| 1, fader | **Play** (ambra = in uso) |
| 2, fader | **Skill**; nel layout B **Gate** |
| 3, fader | **Overlap**; nel layout B **Contrast** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Sync** acceso o spento |
| 5 | **Shuffle**: un altro Seed |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Xenakis, *Formalized Music*, cap. IV · [Cartella](cex_midi_Duel/) · [Scheda tecnica](cex_midi_Duel/cex_midi_Duel_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Row

Una serie di dodici note e le sue 48 forme. La stessa serie può comandare anche durate, intensità e ottave.

![cex_midi_Row, layout A](docs/img/cex_midi_Row_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Row, layout B](docs/img/cex_midi_Row_B.png)

- **Order:** Hold, Chain (l'ultima nota è la prima della forma dopo), P I R RI, Fifths, Random.
- **Kind:** serie libera, a specchio o con tutti gli intervalli; **Learn** la prende da dodici note suonate.
- **Rhythm:** Even, Series, Notes o Random; **Oct ser** e Dyn legano ottave e intensità alla serie.
- Chord raccoglie fino a 6 note in un accordo, con Strum.
- **Roto-Control:** pagine *Row*, *Pitch*.

<!-- launchpad:cex_midi_Row -->
**Launchpad Mini MK3**

![cex_midi_Row, mappa del Launchpad](docs/img/cex_midi_Row_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–2, griglia | forma **P** (originale) nelle 12 trasposizioni; colonna 7 = **Order**, colonna 8 = **Rhythm** |
| 3–4, griglia | forma **I** (inversa) nelle 12 trasposizioni; colonna 7 = **Order**, colonna 8 = **Rhythm** |
| 5–6, griglia | forma **R** (retrograda) nelle 12 trasposizioni; colonna 7, riga 5 = **Order** Random |
| 7–8, griglia | forma **RI** (retrograda inversa) nelle 12 trasposizioni |
| 1, fader | **Order** (ambra = in uso) |
| 2, fader | **Gate**; nel layout B **Dynamics** |
| 3, fader | **Rests**; nel layout B **Strum** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Sync** acceso o spento |
| 3 | **Learn** acceso o spento |
| 4 | **Register** acceso o spento |
| 5 | **Shuffle**: un altro Seed |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Allen, *Advanced Music Theory*, cap. 11 · [Cartella](cex_midi_Row/) · [Scheda tecnica](cex_midi_Row/cex_midi_Row_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_Windows

Fino a otto voci: ognuna suona una nota per ciclo, che comincia e finisce in un momento libero dentro la sua finestra. Il tempo è in secondi, non in battute.

![cex_midi_Windows, layout A](docs/img/cex_midi_Windows_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_Windows, layout B](docs/img/cex_midi_Windows_B.png)

- **Cycle** da 4 secondi a 10 minuti; Window è quanto sono larghe le finestre, Length quanto dura la nota.
- **Change:** quanto spesso cambia nota una voce; **Rests:** quanto spesso tace.
- **Notes:** scala di Live, quinte, armonici o cromatico. Le finestre si spostano con il mouse.
- **Play** acceso segue Play e Stop di Live, spento suona sempre.
- **Roto-Control:** pagine *Windows*, *Pitch*.

<!-- launchpad:cex_midi_Windows -->
**Launchpad Mini MK3**

![cex_midi_Windows, mappa del Launchpad](docs/img/cex_midi_Windows_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–8, griglia | righe = voci, colonne = il ciclo diviso in otto: un pad sposta lì la finestra della voce |
| 1, fader | **Notes** (ambra = in uso) |
| 2, fader | **Cycle**; nel layout B **Window** |
| 3, fader | **Hold**; nel layout B **Rests** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Sync** acceso o spento |
| 5 | **Shuffle**: un altro Seed |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Allen, *Advanced Music Theory*, p. 215 · [Cartella](cex_midi_Windows/) · [Scheda tecnica](cex_midi_Windows/cex_midi_Windows_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_midi_TetraNet

Accordi di quattro note legati fra loro: a ogni passo tre voci restano ferme e una si muove di uno o due semitoni.

![cex_midi_TetraNet, layout A](docs/img/cex_midi_TetraNet_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance**

![cex_midi_TetraNet, layout B](docs/img/cex_midi_TetraNet_B.png)

- **Net:** al centro l'accordo, intorno quelli a un passo; un clic ci va. Verde = dentro la scala di Live.
- **Colour** lascia uscire dalla scala, **New** evita gli accordi già sentiti, **Way** manda le voci in giù, in su o verso casa; **Lock** resta sull'accordo.
- **Play:** Chord, Arp, Moved (solo la voce che si muove) e Bass+.
- **Roto-Control:** pagine *Net*, *Voices*.

<!-- launchpad:cex_midi_TetraNet -->
**Launchpad Mini MK3**

![cex_midi_TetraNet, mappa del Launchpad](docs/img/cex_midi_TetraNet_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1–4, griglia | gli accordi a un passo: premi per andarci. Verde = tutto nella scala, poi sempre più fuori |
| 5, griglia | non usata |
| 6, griglia | quanti accordi sono passati (solo luci) |
| 7, griglia | non usata |
| 8, griglia | **Play** (ambra = in uso) |
| 1, fader | **Play** (ambra = in uso) |
| 2, fader | **Colour**; nel layout B **Gate** |
| 3, fader | **New**; nel layout B **Strum** |
| 4–8, fader | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Sync** acceso o spento |
| 3 | **Lock** acceso o spento |
| 4 | **Home**: torna all'accordo di partenza |
| 5 | accordo seguente, scelto dal device |
| 6 | scambia griglia e fader con snapshot |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** script v8 · **Fonte:** Cubarsi, cap. 5 e 8 · [Cartella](cex_midi_TetraNet/) · [Scheda tecnica](cex_midi_TetraNet/cex_midi_TetraNet_PROGETTO.md) · [↑ Indice](#indice-dei-device)

## Schede: Modulatori

### cex_mod_TideMod

Tides 2 come modulatore: 4 uscite che modulano 4 parametri qualsiasi di Live (tasti **Map**, come il device LFO di Live). Due versioni con gli stessi controlli: `cex_midi_TideMod` (MIDI effect, le note fanno partire gli inviluppi) e `cex_audio_TideMod` (audio effect, li fanno partire i transienti dell'audio). L'interfaccia dice quale delle due è.

![cex_mod_TideMod, layout A](docs/img/cex_mod_TideMod_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance** (versione Audio)

![cex_mod_TideMod, layout B](docs/img/cex_mod_TideMod_B.png)

- **Tides:**
  - **Ramp**: AD (inviluppo che parte e finisce), Loop (LFO), AR (sale finché tieni la nota, poi scende).
  - **Sync**: segue il tempo di Live; **Ratio** sceglie il valore di nota di un ciclo (1/4, 1/8T, 1/8D, 2 Bars…; i rapporti senza nome musicale, come ×4/5, sono le poliritmie del modulo).
  - **Trig**: gate a mano.
  - **Rate** (0.02–40 Hz), **Shape**, **Slope**, **Smooth**, **Shift**.
  - **Output** decide cosa fanno le 4 uscite:
    - Gates: forma, rampa e due gate;
    - Ampl: 4 ampiezze;
    - Phase: 4 fasi;
    - Freq: 4 rapporti di frequenza.
- **Outputs:** le 4 uscite in tempo reale, **Amount** (su tutte e 4) e, nella versione Audio, **Thresh** (soglia dei transienti).
- **Map:** clicca un tasto colorato, poi il parametro di Live da modulare; il nome compare accanto. Un altro clic toglie la mappatura. **Depth** (−100…+100 %) per ciascuna uscita. Le mappature si salvano con il set.
- **Quantize (v2), per ogni uscita:** il tasto **Q** accanto al nome porta la modulazione sulle note di una scala.
  - **Menu della scala:** Live scale (segue la scala del set), Chromatic, Major, Minor, Dorian, Harm Minor, Penta Maj, Penta Min, Blues, Whole Tone, Triad Maj, Triad Min, Fifths, Octaves.
  - **Soft:** 0 = solo note esatte; salendo, il passaggio da una nota all'altra diventa un glissato; 1 = nessuna quantizzazione.
  - **oct:** quante ottave copre la modulazione sopra e sotto il valore del parametro, con Depth al 100 %.
  - La tonica è il valore a cui sta il parametro mappato. Gli intervalli sono giusti per i parametri in semitoni, a note o in Hz logaritmici; sugli altri le ottave si distribuiscono su tutto il parametro.
- Il layout B ha il pad XY Shape × Slope, i fader Rate, Smooth, Shift e Amount, il tasto Trig grande, Ramp, Sync e 8 snapshot sullo schermo.
- **Roto-Control:** pagina *Tides* (Rate, Shape, Slope, Smooth, Shift, Ramp, Output, Sync) e pagina *Map* (Depth 1–4, Amount, Ratio, Trig, Thresh), pagina *Quantize* (Q 1–4, Scale, Soft, Oct).

<!-- launchpad:cex_mod_TideMod -->
**Launchpad Mini MK3**

![cex_mod_TideMod, mappa del Launchpad](docs/img/cex_mod_TideMod_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i tre modi di **Ramp**, i quattro di **Output** e **Trig**, tenuto |
| 2–3 | **Rate** in 16 passi |
| 4–8, layout A | pad XY: **Shape** in orizzontale, **Slope** in verticale |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Quantize** dell'uscita 1 acceso o spento |
| 3 | **Quantize** dell'uscita 2 acceso o spento |
| 4 | **Quantize** dell'uscita 3 acceso o spento |
| 5 | **Quantize** dell'uscita 4 acceso o spento |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.tds~`, gen~ · [Cartella](cex_mod_TideMod/) · [Scheda tecnica](cex_mod_TideMod/cex_mod_TideMod_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_mod_RandomMod

Two Drunks (firmware "parasites" di Tides 1) come modulatore casuale: due random walk e due clock casuali su 4 uscite, che modulano 4 parametri qualsiasi di Live con i tasti **Map**, come `cex_mod_TideMod`. Due versioni con gli stessi controlli: `cex_midi_RandomMod` (MIDI effect, le note fanno da Trig) e `cex_audio_RandomMod` (audio effect, i transienti fanno da Trig).

![cex_mod_RandomMod, layout A](docs/img/cex_mod_RandomMod_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance** (versione Audio)

![cex_mod_RandomMod, layout B](docs/img/cex_mod_RandomMod_B.png)

- **Modello (v2)**, scelto con il tab in alto; i dial restano gli stessi:
  - **Drunks**: i due random walk della v1 (di partenza).
  - **Bernoulli**: a ogni clock una moneta decide chi fa il passo, Walk 1 o Walk 2. **Random** è la probabilità del secondo, **Step** la grandezza dei passi.
  - **Urn**: Walk 1 pesca livelli da un'urna senza rimetterli, quindi nessun valore si ripete finché l'urna non è vuota. **Step** sceglie quanti livelli (2–16), **Random** la probabilità di rimettere il valore nell'urna. Walk 2 cambia a ogni urna nuova, segnata dal Clock 2.
  - **Lorenz**: due assi dell'attrattore caotico. **Random** "umanizza" il clock con ritardi decisi dall'attrattore, **Interp** va da gradini a curva continua, **Step** è l'ampiezza. Il Clock 2 dice in quale lobo si trova l'orbita.
- **Macro (v2):** con il tasto acceso, **Complex** guida insieme Random e Step, da ordine a caos; i due dial diventano grigi e ritrovano il loro valore quando lo spegni.
- **Uscite:** 1 Walk 1, 2 Walk 2, 3 Clock 1, 4 Clock 2.
  - Con il modello Drunks: Walk 1 fa un passo a ogni impulso di un clock ritardato a caso.
  - Walk 2 fa un passo a ogni impulso di un clock diviso, che salta battiti a caso.
- **Drunks:**
  - **Ramp**: AD (un ciclo dopo il Trig), Loop (sempre), AR (finché il gate è aperto).
  - **Sync**: segue il tempo di Live; **Ratio** sceglie il valore di nota di un ciclo (1/4, 1/8T, 1/8D, 2 Bars…; i rapporti senza nome musicale, come ×4/5, sono le poliritmie del modulo).
  - **Trig** riparte e rilancia la moneta; **Freeze** ferma i clock.
  - **Rate** (0.02–40 Hz), **Interp** (da gradini a curve), **Random** (quanto sono casuali i clock), **Step** (grandezza dei passi), **Width** (durata dei gate).
- **Outputs** e **Map:** come in `cex_mod_TideMod` (display, Amount, Thresh nella versione Audio; Map e Depth per ogni uscita, mappature salvate con il set).
- **Quantize (v2), come in `cex_mod_TideMod`, per ogni uscita:** il tasto **Q** accanto al nome porta la modulazione sulle note di una scala.
  - **Menu della scala:** Live scale (segue la scala del set), Chromatic, Major, Minor, Dorian, Harm Minor, Penta Maj, Penta Min, Blues, Whole Tone, Triad Maj, Triad Min, Fifths, Octaves.
  - **Soft:** 0 = solo note esatte; salendo, il passaggio da una nota all'altra diventa un glissato; 1 = nessuna quantizzazione.
  - **oct:** quante ottave copre la modulazione sopra e sotto il valore del parametro, con Depth al 100 %.
  - La tonica è il valore a cui sta il parametro mappato. Gli intervalli sono giusti per i parametri in semitoni, a note o in Hz logaritmici; sugli altri le ottave si distribuiscono su tutto il parametro.
- **Flow (v3)**, pannello a destra uguale nei due layout, per tutti i modelli. Con Evolve e Breath a 0 il device è quello della v2.
  - **Evolve:** i comandi scelti (**Rate, Intp, Rnd, Step, Wid**) vanno piano verso mete casuali, fino a questa distanza dalla loro manopola. **Time** è il tempo medio di un viaggio. Le manopole non girano; la barretta sotto ogni tasto mostra lo spostamento. Con Sync acceso Rate non si muove.
  - **Breath:** quanto spesso arrivano i silenzi (al 40 % uno ogni 50 s circa). **Length** è la durata, **Fade** l'entrata e l'uscita. **Zero** porta le uscite a zero, **Hold** le ferma dove sono.
  - **Breathe:** un silenzio subito; premuto di nuovo lo interrompe. In alto a destra c'è quanto manca al prossimo o quanto dura ancora.
- Il layout B ha il pad XY Interp × Random, i fader Rate, Step, Width e Amount, i tasti Trig e Freeze, Ramp, Sync e 8 snapshot sullo schermo. Il cerchietto vuoto sul pad (v3) è il punto dove Evolve ha portato Interp e Random.
- **Roto-Control:** pagina *Drunks* (Rate, Interp, Random, Step, Width, Ramp, Sync, Freeze) e pagina *Map* (Depth 1–4, Amount, Ratio, Trig, Thresh), pagine *Quantize* (Q 1–4, Scale, Soft, Oct) e *Model* (Model, Macro, Complex); dalla v3 *Flow* (Evolve, Time, Breath, Length, Fade, Zero/Hold) e *Evolve* (i cinque tasti).

<!-- launchpad:cex_mod_RandomMod -->
**Launchpad Mini MK3**

![cex_mod_RandomMod, mappa del Launchpad](docs/img/cex_mod_RandomMod_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i tre modi di **Ramp**; **Model** passa al modello seguente (Drunks, Bernoulli, Urn, Lorenz: il colore dice quale); **Sync** e **Macro** accesi o spenti; **Freeze** e **Trig**, tenuti |
| 2–3 | **Rate** in 16 passi |
| 4–8, layout A | pad XY: **Interp** in orizzontale, **Random** in verticale |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | **Quantize** dell'uscita 1 acceso o spento |
| 3 | **Quantize** dell'uscita 2 acceso o spento |
| 4 | **Quantize** dell'uscita 3 acceso o spento |
| 5 | **Quantize** dell'uscita 4 acceso o spento |
| 6 | **Breathe**: un silenzio subito; di nuovo lo interrompe |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** `vb.mi.twodrunks~`, gen~ · [Cartella](cex_mod_RandomMod/) · [Scheda tecnica](cex_mod_RandomMod/cex_mod_RandomMod_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_mod_Segments

Il generatore di segmenti di Stages come modulatore: fino a 6 segmenti (Ramp, Step, Hold, con Loop) incatenati in un inviluppo o in un sequencer, su 4 uscite che modulano 4 parametri qualsiasi di Live con i tasti **Map**. Motore in **gen~** (port fatto da noi del codice di Stages). Due versioni con gli stessi controlli: `cex_midi_Segments` (le note fanno da gate) e `cex_audio_Segments` (i transienti fanno da gate).

![cex_mod_Segments, layout A](docs/img/cex_mod_Segments_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance** (versione MIDI)

![cex_mod_Segments, layout B](docs/img/cex_mod_Segments_B.png)

- **Segmenti 1–6:** **Type** (Ramp, Step, Hold), **Loop**, **Main** (tempo per Ramp, livello per Step e Hold) e **Aux** (curva per Ramp, portamento per Step, durata per Hold).
  - I segmenti con Loop fanno da sustain (uno solo) o da ciclo (più di uno); il gate che si chiude porta al segmento dopo il loop.
  - Di partenza: Ramp, Ramp, Hold con Loop, Ramp, cioè un ADSR.
  - **Sequencer:** se il primo segmento è un Ramp o un Hold senza Loop e gli altri sono tutti Step, ogni gate avanza di un passo. **Aux 1** sceglie la direzione (Up, Down, Up/Down, Alternating, Random, Random senza ripetizioni, Address); **Main 1** è il reset (va tenuto basso) o, in Address, sceglie il passo.
- **Chain:** **Length** (quanti segmenti usare), **Amount**, **Sync** e **Ratio** (gate a tempo di Live), **Trig** (gate a mano), Thresh nella versione Audio.
- **Length 1 (v2):** il segmento fa una funzione speciale di Stages, scelta da Type 1, Loop 1 e dal tasto **Free** (= nessun gate): Decay, Tap LFO / LFO libero, Sample & Hold / Slew, Impulso, Gate casuale, Delay. **Source** sceglie cosa campionano S&H, Slew e Delay: Main 1, un valore casuale (Rnd) o l'ingresso (In: ultima nota o livello dell'audio). La riga sotto Ratio dice quale funzione è attiva.
- **Uscite:** 1 inviluppo, 2 inviluppo rovesciato, 3 fase del segmento attivo, 4 segmento attivo a gradini. **Map** e **Depth** come in `cex_mod_TideMod`.
- Il layout B ha il disegno dell'inviluppo con il segmento attivo (con Length 1 la traccia dell'uscita), i 6 fader Main, Trig, Sync, Free e Source, il display delle uscite e 8 snapshot.
- **Roto-Control:** pagine *Main* (Main 1–6, Length, Amount), *Aux* (Aux 1–6, Ratio, Trig) e *Map* (Depth 1–4, Sync, Thresh, Free, Source).

<!-- launchpad:cex_mod_Segments -->
**Launchpad Mini MK3**

![cex_mod_Segments, mappa del Launchpad](docs/img/cex_mod_Segments_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | numero di segmenti; **Sync** acceso o spento; **Trig**, tenuto |
| 2–3 | **Amount** in 16 passi |
| 4–8, layout A | pad XY: **Main 1** in orizzontale, **Main 2** in verticale |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_mod_Segments/) · [Scheda tecnica](cex_mod_Segments/cex_mod_Segments_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_mod_Keyframer

Il keyframer di Frames come modulatore: salvi dei fotogrammi di 4 valori in punti diversi di **Frame** e il device li interpola, a mano, in un ciclo o un passo alla volta. Le 4 uscite (i 4 canali) modulano 4 parametri qualsiasi di Live con i tasti **Map**. Motore in **gen~** (port fatto da noi del codice di Frames). Due versioni: `cex_midi_Keyframer` e `cex_audio_Keyframer`.

![cex_mod_Keyframer, layout A](docs/img/cex_mod_Keyframer_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance** (versione MIDI)

![cex_mod_Keyframer, layout B](docs/img/cex_mod_Keyframer_B.png)

**Modo Poly (v2), layout A e B**

![cex_mod_Keyframer, Poly LFO, layout A](docs/img/cex_mod_Keyframer_Poly_A.png)

![cex_mod_Keyframer, Poly LFO, layout B](docs/img/cex_mod_Keyframer_Poly_B.png)

- **Frames | Poly (v2):** il tab in alto sceglie tra i fotogrammi e il Poly LFO, il secondo modo di Frames: quattro LFO collegati, uno per uscita.
  - **Rate** (o **Sync** con **Ratio**): velocità del canale 1. **Trig** fa ripartire le fasi, **Freeze** le ferma. Note e transienti non le toccano.
  - **Shape:** scorre le 17 onde del modulo (rampe, triangolo, impulsi, seni, onde ripiegate, casuale).
  - **Sh Spr:** sposta l'onda da un canale all'altro; 0 = tutti uguali.
  - **Ph Spr:** sopra 0 sfasa i canali, fino a un quarto di ciclo l'uno dall'altro; sotto 0 ogni canale corre più del precedente.
  - **Couple:** ogni LFO piega la fase del vicino: del successivo sopra 0, del precedente sotto.
- **Fotogrammi (modo Frames):**
  - **Add** salva Ch 1–4 nel punto di Frame (o aggiorna il fotogramma che c'è già); **Delete** cancella il più vicino; **Clear** tutti;
  - se Frame è su un fotogramma, i dial Ch 1–4 lo mostrano e lo modificano, come sul modulo;
  - fino a 64 fotogrammi, salvati con il set di Live.
- **Ease 1–4:** la curva tra un fotogramma e l'altro per ogni canale: Step, Linear, In 4, Out 4, Sine, Bounce.
- **Response 1–4 (v3):** la risposta di ogni canale, da Lin a Exp: Exp parte piano e finisce in fretta. Vale anche in Poly.
- **Trigger (v3):** un impulso ogni volta che si raggiunge un fotogramma (in Poly a ogni ciclo del canale 1). Lo slot **T** lo collega a un parametro di Live, con durata e Depth T; nella versione MIDI può anche suonare una nota.
- **Drive:** **Manual** (solo il dial Frame), **Loop** (Frame scorre con **Rate**, o a tempo di Live con **Sync** e **Ratio**), **Step** (ogni gate, nota, transiente o **Trig**, salta al fotogramma successivo).
- **Display:** fotogrammi, le 4 curve, Frame (tratteggiato) e posizione; nel layout B è grande e un clic sposta Frame.
- **Map** e **Depth** come in `cex_mod_TideMod`; **Amount** per tutte le uscite, Thresh nella versione Audio.
- **Roto-Control:** pagina *Frames* (Frame, Ch 1–4, Rate, Drive, Amount) e pagina *Map* (Depth 1–4, Ratio, Sync, Trig, Add o Thresh), pagina *Poly* (Mode, Shape, Sh Spr, Ph Spr, Couple, Rate, Freeze, Sync), pagina *Response* (Resp 1–4, Trig Len, Trig Note, Depth T).

<!-- launchpad:cex_mod_Keyframer -->
**Launchpad Mini MK3**

![cex_mod_Keyframer, mappa del Launchpad](docs/img/cex_mod_Keyframer_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i tre modi di **Drive**; **Sync** acceso o spento; **Add** e **Delete** per i fotogrammi; **Trig**, tenuto |
| 2–3 | **Frame** in 16 passi; in Poly, **Rate** |
| 4–8, layout A | pad XY: **Ch 1** in orizzontale, **Ch 2** in verticale; in Poly, **Shape** e **Ph Spr** |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 2 | modo **Frames** o **Poly** |
| 3 | **Freeze** acceso o spento |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_mod_Keyframer/) · [Scheda tecnica](cex_mod_Keyframer/cex_mod_Keyframer_PROGETTO.md) · [↑ Indice](#indice-dei-device)

---

### cex_mod_Euclid

Quattro ritmi euclidei indipendenti, a tempo con Live: ogni colpo diventa un movimento che modula un parametro qualsiasi con i tasti **Map**. Motore nostro in **gen~**. Due versioni: `cex_midi_Euclid` e `cex_audio_Euclid`.

![cex_mod_Euclid, layout A](docs/img/cex_mod_Euclid_A.png)

<details>
<summary>Layout B, controlli, Launchpad e Roto-Control</summary>

**Layout B – Performance** (versione Audio)

![cex_mod_Euclid, layout B](docs/img/cex_mod_Euclid_B.png)

- **Per ogni ritmo:** Rate, Steps (1–32), Fill, Rotate, Chance, Shape (Gate, Decay, Ramp, Random, Stairs), Attack, Length.
- **Restart:** a ogni battuta, a ogni nota (o transiente), mai.
- **Link:** il ritmo 4 nasce dai colpi dei ritmi 1 e 2.
- **Swing, Amount, Smooth, Freeze, Reset** per tutti; **Scatter** crea ritmi a caso.
- **Roto-Control:** pagine *Fill · Rotate*, *Steps · Rate*, *Shape · Chance*, *Attack · Length*, *Map · Clock*, *Mute · Link*.

<!-- launchpad:cex_mod_Euclid -->
**Launchpad Mini MK3**

![cex_mod_Euclid, mappa del Launchpad](docs/img/cex_mod_Euclid_launchpad.svg)

| Riga | Funzione |
|---|---|
| 1 | i quattro ritmi accesi o spenti; **Freeze**; **Reset**; **Scatter** (ritmi a caso); **Restart** passa da Bar a Note a Off |
| 2, layout A | **Fill** del ritmo 1: da pochi colpi a tutti i passi |
| 3, layout A | **Fill** del ritmo 2: da pochi colpi a tutti i passi |
| 4, layout A | **Fill** del ritmo 3: da pochi colpi a tutti i passi |
| 5, layout A | **Fill** del ritmo 4: da pochi colpi a tutti i passi |
| 6, layout A | **Rotate** un passo giù o su, due pad per ogni ritmo |
| 7, layout A | **Steps** un passo giù o su, due pad per ogni ritmo |
| 8, layout A | **Rate** un passo giù o su, due pad per ogni ritmo |
| 2–3, layout B | **Amount** in 16 passi |
| 4–8, layout B | 40 snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella |

| Tasto a destra | Funzione |
|---|---|
| 1 | cambia layout, anche sul device |
| 7 | tenuto: il pad premuto cancella lo snapshot |
| 8 | tenuto: il pad premuto salva lo snapshot |
<!-- /launchpad -->

</details>

**Motore:** gen~ · [Cartella](cex_mod_Euclid/) · [Scheda tecnica](cex_mod_Euclid/cex_mod_Euclid_PROGETTO.md) · [↑ Indice](#indice-dei-device)

## Sviluppo

### Convenzioni

- **Nomi:** `cex_` più il tipo (`instr_`, `audio_`, `midi_`) e il nome. Le cartelle dei modulatori usano `cex_mod_`.
- **Lingua e stile:** interfaccia in inglese, documentazione in italiano. Pannelli scuri nello stile di Live, manopole ad arco, selezione in ambra.
- **Giro di lavoro:** mockup A/B da approvare, costruzione, prova in Max, prova in Live, copia congelata, commit.
- **Controller:** ogni comando nuovo va pensato anche per Launchpad e Roto-Control. Se cambia uno script `*_launchpad.js`, aggiorna `launchpad_mappe.js` e lancia `node launchpad_schemi.js`: rifà schemi e tabelle, e segnala i pad senza descrizione. Le tabelle non si correggono a mano nel README.
- **Compatibilità:** con i valori di partenza una versione nuova suona come la precedente, e gli snapshot vecchi si caricano.

### File e cartelle

| Percorso | Contenuto |
|---|---|
| `cex_<tipo>_<Nome>/` | il device `.amxd`, i suoi script e la scheda tecnica `_PROGETTO.md` |
| `cex_<tipo>_<Nome>/other/` | generatore, motori `.genexpr` e modelli degli script |
| `cex_externals/` | sorgenti degli external in C++ `cex.*` ([come si compilano](cex_externals/README.md)) |
| `vb.mi-win64/` | oggetti vb.mi per Windows, con `install.ps1` |
| `docs/img/` | schermate |
| `versioni.js` | versione di ogni device, mostrata nel titolo in Live |
| `riposo.js` | spegne le voci mute e i motori non scelti, per usare meno CPU |
| `congela_device.js` | scrive le copie congelate in `dist/` |
| `conta_device.js` | aggiorna il conteggio dei device in questo file |

### Generatori

I device si modificano **nel generatore**, mai a mano in Max: `node genera_device.js` riscrive l'`.amxd` e gli script. Alcuni generatori servono più device:

| Generatore | Device |
|---|---|
| `cex_instr_Strings/other/` | Strings, Resonator |
| `cex_instr_TideOsc/other/` | TideOsc, Wavetable, HarmOsc, Gendy, Additive, TableOsc |
| `cex_audio_Filter/other/` | Filter, Reverb, ModalFx, CrossMod, Spectral, GrainDelay, Dynamics e i cinque modulatori |
| `kit/kit.js`, con una descrizione in `other/genera_device.js` del device | i 19 device del 30/12/2026, da Glisson a TetraNet |
| `other/` del device | tutti gli altri |

### Note tecniche

- **`phasor~` e trasporto:** con `@lock 1` e una velocità in Hz `phasor~` resta fermo. Gli LFO con Sync mandano `lock 0` prima degli Hz e `lock 1` prima di un valore di nota. Provare sempre i due casi.
- **gen~:** niente `? :` dentro cicli e `if`, perché causa l'errore `iffalse_32`: usare `if` o `pick()`. Niente funzioni dentro la condizione di un `if` (errore `gen2.dsp.Model:1455`): calcolarle prima.
- **Tasti `live.text`:** un clic in modo pulsante manda un `bang`, non 1.
- **`live.drop`:** riceve i file in Live solo se è un parametro di tipo file.
- **FM scritte da noi:** mettere un passa-alto prima dell'indice di modulazione, per non stonare con il feedback (Wakefield e Taylor, cap. 8).

## Idee

### Da realizzare

**Versioni VST3 e CLAP**, per usare i device anche in Bitwig. Il lavoro e la roadmap sono nel repository [cex_vst3_device](https://github.com/cexmax72/cex_vst3_device).

- Max esporta solo il motore audio: pannello, voci e script si rifanno con JUCE.
- I modulatori non diventano plug-in, perché un VST3 non muove i parametri di altri device: i loro motori diventano modulazioni interne degli instrument.
- Il Roto-Control funziona con i parametri del plug-in; l'integrazione del Launchpad si perde, perché usa le API di Live.

### Scartate

- **Device congelati per Mac.**
- **Synth a wavetable in GrainDelay.**
- **Modo Delay di Parasites in CrossMod, e delay a nota, gliss e operazioni sul buffer in Granular:** ci sono già in GrainDelay.
- **Warp e WAV dell'utente in Wavetable:** il loro posto è TableOsc.
- **Voce SAM di Braids Renaissance in ShapeOsc:** è un altro motore e l'origine del codice è da verificare.

## Storia

La storia di ogni device è nella sua scheda tecnica.

| Periodo | Cosa è successo |
|---|---|
| 10–12/12/2026 | Convenzioni e primi device: MacroVoice, Granular, Strings, Resonator, RandomSeq, DrumMap, ShapeOsc, ModalVoice, TideOsc, Wavetable, Filter, Reverb, ModalFx, CrossMod |
| 13/12/2026 | Spectral, TideMod, RandomMod, HarmOsc e i primi motori gen~: GrainDelay, Dynamics, Segments, Keyframer. I nomi prendono il tipo |
| 14–19/12/2026 | Gendy, Additive, TableOsc, OrbitDrum. Versioni 2 dei device, copie congelate, versione nel titolo |
| 20–22/12/2026 | Conductor e Part, Ambient, Terrain, Pulsar, Euclid, Permute, amenbreak. Versioni 3 e 4, primi external nostri |
| 23–24/12/2026 | OrbitDrum e Keyframer v3. Meno CPU in quasi tutti i device, Terrain v2 con il tasto Eco |
| 27/12/2026 | Shatter |
| 29/12/2026 | MorphDrum |
| 30/12/2026 | Conductor v2: Key Path |
| 30/12/2026 | Ventiquattro idee dai libri della biblioteca: 19 device nuovi fatti con `kit/`, metro additivo in MorphDrum v2, filtro per grano in GrainDelay v4, crivelli in Permute v2 e RandomSeq v4, Cadence in Conductor v3 e Part v2 |
| 31/12/2026 | Cycles e CyclePart |

## Crediti e licenze

- DSP: codice di Émilie Gillet / Mutable Instruments (licenza MIT per i moduli STM32; GPL 3 per Grids), portato in Max da Volker Böhm (vb.mi). I motori gen~ di `cex_audio_GrainDelay`, `cex_audio_Dynamics`, `cex_mod_Segments` e `cex_mod_Keyframer` sono port nostri del codice di Beads, Streams, Stages e Frames (MIT). Il motore di `cex_instr_Gendy` è scritto da noi a partire dalla GENDYN di Iannis Xenakis (*Formalized Music*) e dal capitolo 13 di Eric Lyon (*Designing Audio Objects for Max/MSP and Pd*). Lo Scrub di `cex_audio_Spectral` è nostro, in gen~ dentro `pfft~`, sull'algoritmo di `scrubber~` del capitolo 8 di Lyon. Il modo Moog di `cex_audio_Filter` è nostro: scala a quattro one-pole trapezoidali (capitolo 6 di Wakefield e Taylor) con la retroazione e la saturazione del `moogvcf` di Stilson e Smith (CCRMA), dal port di Csound del capitolo 12 di Lyon. Il motore di `cex_instr_Additive` è nostro, con idee dal capitolo 5 dello stesso libro e dal capitolo 9 di *Generating Sound & Organizing Time* (Wakefield e Taylor). Il motore di `cex_instr_TableOsc` è nostro, con idee dallo stesso capitolo 9 e dal capitolo 5 di Lyon. `cex_instr_OrbitDrum` è nostro: codice e grafica originali, idea da Patterning 3 di Olympia Noise Co.
- Il modello Space di `cex_audio_Reverb` e i modi Doppler, Cheby e Bits di `cex_audio_CrossMod` sono scritti da noi in gen~ a partire dal firmware Parasites di Matthias Puech (MIT).
- `vb.mi.rppls~` e `cex.rppls~` usano l'emulazione di Ripples per VCV Rack di Tyler Coy / Alright Devices (GPL 3).
- `cex_audio_Shatter` prende l'idea da [Glitch²](https://illformed.com/glitch/) di Illformed; codice, grafica e parametri sono nostri.
- Device, interfacce, script e integrazione con i controller: cexmax72.

### Fonti

- Wakefield e Taylor, *Generating Sound & Organizing Time*.
- Eric Lyon, *Designing Audio Objects for Max/MSP and Pd*.
- Curtis Roads, *Microsound*; Hollos, *Creating Rhythms*; van der Miesen, *Marin Mersenne and the Study of Harmony*; Xenakis, *Formalized Music*.
- Firmware [Parasites](https://mqtthiqs.github.io/parasites/) di Matthias Puech e [AMBIENTWS](https://plantssystem.github.io/AMBIENTWS/AMBIENTWS.html).
