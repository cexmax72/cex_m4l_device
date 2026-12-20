# Proposte v2 per i 13 device che erano in v1

Data: 19/12/2026. **Stato: le v2 di tutti e 13 sono complete, provate in Live e pushate.** Le schede sono quelle scritte prima di costruire ("Oggi" vuol dire la v1): cosa è entrato e cosa no è nella tabella "Cosa è fatto e cosa resta". Una scheda per device, con le modifiche da scegliere. Per quelle scelte il giro è il solito: mockup A/B, costruzione, prova in Max, prova in Live.

## Come leggere le schede

- **Base:** la novità che giustifica la v2. **In più:** aggiunte che si possono togliere senza rovinare il resto.
- **Lavoro:** piccolo = solo patch e script del generatore; medio = un motore gen~ nuovo o modificato; grande = port di un algoritmo intero o external da ricompilare.
- I nomi dei controlli sono provvisori: si fissano nel mockup.
- **Verificato** = letto nel sorgente o nella documentazione. **Da provare** = plausibile, ma può cadere alla prova.

Regole valide per tutti:

- con i valori di partenza il suono è quello della v1, e gli snapshot vecchi si caricano;
- UI in inglese, comandi nuovi anche su Launchpad e Roto-Control (una pagina Roto in più; tasti liberi della colonna destra del Launchpad);
- versione nel titolo, README, scheda del progetto e screenshot aggiornati.

## Cosa è fatto e cosa resta

Le idee rimaste sono raccolte, insieme a tutte le altre, in [cex_M4L_IDEE.md](cex_M4L_IDEE.md).

| Device | Nella v2 | Resta come idea |
|---|---|---|
| `cex_audio_Reverb` | Space, Size, Pitch, Tone, Mod Amt, pre-delay | – |
| `cex_instr_TableOsc` | Unison, Detune, Width, Offset | Warp, Spectral (Stretch, Smear) |
| `cex_instr_Additive` | Damp, WAV → A/B, Width, Drift, numeri e valori | – |
| `cex_instr_Strings` | Pluck, Mallet, Bow, Blow, cassa, Strum | – |
| `cex_audio_Granular` | Save, Open e drop di un WAV, Peak Freeze, Rnd Pos, Rnd Pitch | Reverse, Rise/Fall |
| `cex_audio_ModalFx` | MIDI From, Transp, Glide | Material, Inharm, Custom da WAV |
| `cex_audio_Resonator` | MIDI From con accordi, Gate, Transp | Comb |
| `cex_audio_CrossMod` | Doppler, Cheby, Bits, Noise | – |
| `cex_instr_ShapeOsc` | Chord (14 tipi, anche nella scala), Detune, Width | LFO, Env>Pitch |
| `cex_instr_TideOsc` | Chord con Shift, Detune, Width | Phase, LFO |
| `cex_instr_ModalVoice` | WAV come colpo, LFO, nome dell'accordo, Freeze | – |
| `cex_instr_Wavetable` | Unison, Detune, Width, Offset | Path, Snap |
| `cex_instr_HarmOsc` | Width, Auto Shuffle, Unison, Walk | – |

## Riepilogo e ordine consigliato

| # | Device | Novità di base | Lavoro | Priorità |
|---|---|---|---|---|
| 1 | `cex_audio_Reverb` | Secondo modello con Size, Pre-delay e Pitch nella coda (shimmer vero) | grande | alta |
| 2 | `cex_instr_TableOsc` | Warp della forma e Unison | medio | alta |
| 3 | `cex_instr_Additive` | Decadimento diverso per ogni armonica; spettro preso da un WAV | medio | alta |
| 4 | `cex_instr_Strings` | Eccitatori a scelta e cassa a 3 risuonatori | medio | alta |
| 5 | `cex_audio_Granular` | Salvare e caricare il buffer, Freeze sul picco | piccolo | alta |
| 6 | `cex_audio_ModalFx` | Materiali: barra, piastra, membrana, campana, tubo | medio | media |
| 7 | `cex_audio_Resonator` | Note da un'altra traccia MIDI | piccolo | media |
| 8 | `cex_audio_CrossMod` | Doppler, Chebyshev, Bits | medio | media |
| 9 | `cex_instr_ShapeOsc` | Accordi da una nota | piccolo | media |
| 10 | `cex_instr_TideOsc` | Accordi a intonazione naturale | medio | media |
| 11 | `cex_instr_ModalVoice` | WAV come colpo, LFO su Geometry | piccolo | media |
| 12 | `cex_instr_Wavetable` | Percorsi sulla mappa e Unison | piccolo | bassa |
| 13 | `cex_instr_HarmOsc` | Stereo e Shuffle automatico | piccolo | bassa |

Tre pezzi servono a più device, quindi conviene farli una volta sola:

- **Note da un'altra traccia (MIDI From):** Resonator e ModalFx.
- **Accordi da una nota:** ShapeOsc e TideOsc.
- **Unison:** TableOsc e Wavetable.

**Stato al 19/12/2026:** accordi e Unison sono nei quattro instrument (v2 complete, provate in Live). MIDI From è in Resonator e ModalFx (v2 complete, provate in Live; Comb e i materiali restano proposte). `cex_audio_Granular` v2 è completa, provata in Live (Reverse e Rise/Fall restano fuori). Approvati i mockup degli ultimi sei device; `cex_instr_Strings`, `cex_instr_Additive`, `cex_audio_Reverb`, `cex_audio_CrossMod`, `cex_instr_ModalVoice` e `cex_instr_HarmOsc` v2 sono complete, provate in Live. Le altre idee delle schede (LFO, Warp, Path…) restano proposte.

| Pezzo | File | Verifica |
|---|---|---|
| MIDI From | `cex_audio_Filter/other/midifrom.js` | provato in Live il 19/12/2026: un audio effect riceve le note di un'altra traccia |
| Accordi e Unison a voci | `cex_instr_TideOsc/other/templates/chordalloc.js` (ShapeOsc, TideOsc, Wavetable) | spento manda gli stessi messaggi della v1; in Max i rapporti di TideOsc sono giusti |
| Unison di TableOsc | `cex_instr_TableOsc/other/tableosc.genexpr` | con 1 copia l'uscita è identica alla v1; in Max si compila e suona |

Scelte fatte costruendoli:
- **TideOsc:** gli accordi usano una voce per nota (16 in tutto, quelle in più spente con Chord spento). Non serve ricompilare l'oggetto; il modo **Phase** resta fuori.
- **Wavetable:** la seconda copia è una seconda voce, non un secondo oscillatore nella voce.
- **Unison** non ha un menu dei modi: **Detune**, **Width** e **Offset** (distanza fra le copie nella tabella) bastano per tutti i casi.
- **ShapeOsc:** con Scale accesa l'accordo si costruisce sui gradi della scala. Il quantizzatore però annulla Detune.
- **ShapeOsc** ha 8 voci in tutto: 2 accordi da 3 o 4 note, 4 accordi da 2.
- **Resonator:** ogni nota dell'accordo ha un Rings suo, perché Rings dà l'audio in ingresso a una voce sola per volta.

---

## 1. `cex_audio_Reverb` v2

**Oggi:** il riverbero di Clouds, con Time, Diffusion, Damping, Low Cut, Freeze, Duck. Le dimensioni della stanza sono fisse, non c'è pre-delay. Il dial **Shimmer** regola solo la velocità dei due LFO della coda: non traspone nulla, quindi il nome inganna.

**Base**
- **Model: Classic | Space.** Classic è quello di adesso. Space è il riverbero del firmware Parasites di Clouds, riscritto in gen~.
- **Size:** lunghezza di tutti i ritardi interni, da piccolo risonatore a sala enorme.
- **Pre-delay:** fino a circa mezzo secondo, libero o a tempo di Live (1/32…1/2).
- **Pitch:** −12…+12 semitoni a ogni giro nella coda. A +12 è lo shimmer classico.
- **Shimmer** di adesso cambia nome breve in **Mod Rate** (stesso parametro: automazioni e snapshot restano validi).

**In più**
- **Mod Amt:** quanto si muovono i ritardi (9 LFO casuali), da chorus leggero a stonature.
- **Tone** bipolare: a sinistra toglie gli acuti, a destra i bassi.

**Controller:** pagina Roto *Space* (Model, Size, Pre-delay, Sync, Pitch, Mod Rate, Mod Amt, Tone). Launchpad: tasto 2 a destra = Model; in Space il pad XY diventa Size × Pitch.

**Come:** `oliverb.h` è lungo 264 righe, licenza MIT (verificato). Motore nuovo in gen~, buffer a 32 bit. **Lavoro: grande.**

**Rischi:** con Decay oltre il massimo il riverbero si autoalimenta, quindi serve un limiter nell'anello. Lo shimmer è meno preciso con Size piccolo (lo dice anche l'autore).

**Fonti:** [Clouds Parasite](https://mqtthiqs.github.io/parasites/clouds.html) (sezione Miverb/Oliverb), [video dell'autore](https://www.youtube.com/watch?v=apgmvYbG_zQ), [Sound On Sound su ShimmerVerb](https://www.soundonsound.com/reviews/eventide-shimmerverb).

---

## 2. `cex_instr_TableOsc` v2

**Oggi:** banchi da 64 fotogrammi, Position, Sub, un oscillatore per voce, uscita mono.

**Base**
- **Warp:** menu Off, FM, PW, Sync, Fold, e un dial **Amount** con inviluppo (**Env>Warp**).
- **Unison:** 1, 2 o 4 copie, con **Detune** e **Width**. Modi: Classic (scordate e alternate a sinistra e destra) e Position (ogni copia legge un punto diverso della tabella).

**In più**
- **Spectral:** Stretch e Smear sui fotogrammi, calcolati dallo script con la FFT che ha già. Agiscono sul banco intero, con il crossfade di Fade: non sono modulabili nota per nota.

**Controller:** pagina Roto *Warp · Unison* (Warp, Amount, Env>Warp, Unison, Detune, Width, modo Unison, Level). Launchpad: tasto 2 a destra = Warp successivo.

**Come:** tutto nel nostro `tableosc.genexpr`. **Lavoro: medio.**

**Rischi:** Warp aggiunge armoniche oltre Nyquist. La mipmap va scelta più scura in base ad Amount, e l'aliasing va misurato come nella v1. Con Unison a 4 la CPU sale: da misurare con 4 voci.

**Fonti:** [manuale di Live, Wavetable](https://www.ableton.com/en/manual/live-instrument-reference/) (effetti FM, Classic, Modern; sei modi di Unison), Vital: [Harmonic Stretch](https://www.youtube.com/watch?v=exI9KvrGvSQ) e [Smear](https://www.youtube.com/watch?v=zW5oovtUAkE).

---

## 3. `cex_instr_Additive` v2

**Oggi:** 32 armoniche disegnabili in due spettri, Morph, Tilt, Stretch. Tutte le armoniche hanno lo stesso inviluppo e l'uscita è mono.

**Base**
- **Damp:** le armoniche alte si spengono prima di quelle basse, quanto lo decidi tu. A 0 è il suono di adesso; salendo si va verso corde pizzicate, piano, campane.
- **WAV → A/B:** trascini un suono, lo script ne misura le 32 armoniche e le scrive nello spettro in modifica. Poi si ritoccano a mano.

**In più**
- **Width:** armoniche dispari e pari verso lati opposti (la fondamentale resta al centro).
- **Drift:** piccola scordatura lenta e diversa per ogni armonica.
- **Numeri** sotto le barre (1, 2, 4, 8, 16, 32) e valore mentre disegni.

**Controller:** pagina Roto *Motion* (Damp, Width, Drift, Morph, Stretch, Env>Tilt, Attack, Release). Launchpad: con il tasto 2 a destra i tre fader diventano Damp, Width e Drift.

**Come:** nel nostro `additive.genexpr` c'è già uno smorzamento per armonica. La FFT in v8 esiste in TableOsc. **Lavoro: medio.**

**Rischi:** l'analisi vale per suoni armonici con una nota chiara. Va trovata la fondamentale, e con rumori o accordi il risultato sarà approssimato.

**Fonti:** campana di Risset nel [libro di Puckette](https://msp.ucsd.edu/techniques/latest/book-html/node71.html) (11 parziali, ognuna con la sua durata), richieste degli utenti su [KVR](https://www.kvraudio.com/forum/viewtopic.php?p=6934926) (controllo preciso delle parziali) e sul [forum di Vital](https://forum.vital.audio/t/various-suggestions-for-vital/6904) (numeri delle armoniche, parziali non armoniche).

---

## 4. `cex_instr_Strings` v2

**Oggi:** colpo interno di Rings, sempre uguale, più un burst di rumore. Il suono esce direttamente dal risonatore.

**Base**
- **Exciter: Pluck | Mallet | Bow | Blow.** Pluck è quello di adesso. Gli altri li fa un piccolo motore gen~ che entra nell'ingresso audio di Rings: Mallet = colpo morbido o duro, Bow e Blow = rumore continuo finché tieni la nota.
- **Exc Tone** e **Exc Time:** timbro e durata dell'eccitatore.
- **Body:** la "cassa" a 3 risuonatori fissi dopo la corda (idea già nel catalogo, da riscrivere noi). Tab Off, Guitar, Violin, Box, e un dial **Body** per la quantità.

**In più**
- **Strum:** tenendo un accordo le note partono in ritardo una dall'altra, in su o in giù.

**Controller:** pagina Roto *Exciter · Body* (Exciter, Exc Tone, Exc Time, Noise, Body type, Body, Strum, Velo). Launchpad: tasto 2 a destra = eccitatore successivo.

**Come:** un gen~ prima e uno dopo `vb.mi.rngs~`, che non si tocca. **Lavoro: medio.**

**Rischi:** con l'eccitatore esterno Rings cambia i propri filtri d'ingresso (verificato in `part.cc`), quindi i livelli dei quattro eccitatori vanno pareggiati. Con Poly a 2 o 4 l'eccitatore è condiviso: Bow e Blow seguono l'ultima nota.

**Fonti:** firmware alternativo [Mini-Elements per Rings](https://pichenettes.github.io/mutable-instruments-documentation/third_party_firmware/) (eccitatore interno configurabile preso da Elements), [video](https://www.youtube.com/watch?v=sL9mI7QlKo8).

---

## 5. `cex_audio_Granular` v2

**Oggi:** `vb.mi.clds~` con 4 modi. Quello che congeli si perde quando chiudi il set.

**Base**
- **Save / Load buffer:** il suono congelato si salva in un WAV e si ricarica; puoi anche trascinare un WAV e usarlo come sorgente dei grani.
- **Peak Freeze:** acceso, Freeze aspetta il prossimo attacco forte (fino a 1 s) e congela lì, così non prende un silenzio.

**In più**
- **Rnd Pos** e **Rnd Pitch:** a ogni grano a tempo (Sync) posizione e altezza cambiano a caso. L'altezza può seguire la scala del set.
- **Reverse** e finestre asimmetriche **Rise / Fall**, come in Parasites.

**Controller:** pagina Roto *Buffer* (Peak Freeze, Rnd Pos, Rnd Pitch, Scale, Freeze, Position, Size, Dry/Wet). Launchpad: tasto 2 a destra = Peak Freeze.

**Come:** l'oggetto ha già i messaggi `copyTo` e `copyFrom` verso un `buffer~` (verificato): la base è solo patch. **Lavoro: piccolo.** Reverse e Rise/Fall invece vogliono l'external ricompilato con il codice di Parasites: **grande**, meglio rimandarli.

**Rischi:** in Lo-fi né `copyTo` né `copyFrom` sono supportati dall'oggetto (verificato): lì i tasti vanno spenti. Il WAV caricato va portato alla frequenza di Live.

**Da non duplicare:** delay a nota, gliss e operazioni sul buffer sono già in `cex_audio_GrainDelay`.

**Fonti:** [Clouds Parasite](https://mqtthiqs.github.io/parasites/clouds.html) (Reverse, inviluppi a rampa), idee AMBIENTWS del catalogo (Freeze sul picco, Rise/Fall).

---

## 6. `cex_audio_ModalFx` v2

**Oggi:** i 64 modi seguono sempre la legge di Elements, regolata da Geometry.

**Base**
- **Material:** Elements (quello di adesso), Bar, Plate, Membrane, Bell, Tube. Ogni materiale ha la sua tabella di frequenze, durate e volumi.
- **Inharm:** stringe o allarga i modi rispetto alla tabella.

**In più**
- **MIDI From:** la nota arriva da un'altra traccia (vedi scheda 7).
- **Custom:** i modi presi da un WAV trascinato (i 32 picchi più forti).

**Controller:** pagina Roto *Material* (Material, Inharm, Damping, Bright, Position, Freq, Glide, Dry/Wet). Launchpad: tasto 2 a destra = materiale successivo.

**Come:** `vb.mi.reson~` ha i messaggi `setFreqs`, `setQs` e `setGains`, che oggi non usiamo (verificato). Le tabelle le calcola uno script. **Lavoro: medio.**

**Rischi:** con i materiali Geometry, Brightness e Damping non passano più dal motore: li deve rifare lo script, a ogni cambio di nota o di manopola. Da sentire se i cambi veloci fanno rumore. Le tabelle fisiche vanno prese da un testo di acustica e controllate.

**Fonti:** [manuale di Live, Corpus](https://www.ableton.com/en/manual/live-audio-effect-reference/) (tipi di risonatore, Inharm, Hit, MIDI in sidechain).

---

## 7. `cex_audio_Resonator` v2

**Oggi:** la nota si sceglie con Freq o dal Launchpad, perché gli audio effect non ricevono MIDI dalla propria traccia.

**Base**
- **MIDI From:** due menu, come il sidechain di Dynamics, per scegliere una traccia MIDI. Le sue note accordano il risonatore e fanno da Strum. Con Poly a 2 o 4 suona gli accordi.
- **Gate:** il risonatore suona solo mentre tieni le note, oppure sempre.
- **Transp** per la nota che arriva.

**In più**
- Modello **Comb**, dal Resonestor di Parasites: 4 corde accordate su 18 accordi che sfumano uno nell'altro, con Scatter (le corde partono sfasate).

**Controller:** pagina Roto *MIDI* (Gate, Transp, Strum, Poly, Structure, Damping, Dry/Wet, Level). Launchpad: tasto 2 a destra = Gate.

**Come:** `live.routing` sulla porta `midi_inputs` (c'è nell'esempio di Max; `midi_inputs` esiste da Live 11) più `midiin`. **Lavoro: piccolo** per la base, **grande** con Comb.

**Provato in Live il 19/12/2026:** con un piccolo device di prova (poi cancellato) le note di un'altra traccia arrivano all'audio effect. Non serve un MIDI effect compagno.

**Fonti:** [richiesta sul forum di Ableton](https://forum.ableton.com/viewtopic.php?p=1804003) (MIDI in ingresso per Resonators), [Spectral Resonator nel manuale](https://www.ableton.com/en/manual/live-audio-effect-reference/) (MIDI From, Mono/Poly, MIDI Gate), [live.routing](https://docs.cycling74.com/reference/live.routing/), [MaxDevice nel LOM](https://docs.cycling74.com/apiref/lom/maxdevice/), [Resonestor, video dell'autore](https://www.youtube.com/watch?v=VOd5zx_WDyA).

---

## 8. `cex_audio_CrossMod` v2

**Oggi:** X-Mod (6 algoritmi e vocoder) e Shift.

**Base:** tre modi nuovi dal firmware Parasites di Warps, riscritti in gen~, accanto a X-Mod e Shift:
- **Doppler:** la traccia gira intorno alla testa, con ritardo e altezza che cambiano. Algo e Timbre sono la posizione X e Y; LFO in cerchio con velocità e raggio; tre grandezze dello spazio.
- **Cheby:** distorsione con polinomi di Chebyshev, ordine da 1 a 16 e guadagno.
- **Bits:** riduzione dei bit, poi sfumatura tra suono pulito, AND e XOR con la portante.

**In più**
- **Noise** nel vocoder: rumore bianco aggiunto alla portante quando la voce ha consonanti, per capire meglio le parole.

**Controller:** pagina Roto *Doppler* (Mode, X, Y, Rate, Radius, Space, Noise, Dry/Wet). Launchpad: il pad X-Mod/Shift passa al modo successivo tra i cinque; il pad XY sposta la sorgente del Doppler.

**Come:** codice di Parasites con licenza MIT (verificato). **Lavoro: medio.**

**Rischi:** Cheby crea aliasing: una versione successiva del firmware (Symbiote) l'ha dovuto sovracampionare, quindi lo facciamo da subito.

**Da non fare:** il modo Delay di Parasites, perché c'è già `cex_audio_GrainDelay`.

**Fonti:** [Warps Parasite](https://mqtthiqs.github.io/parasites/warps.html), [Warps Symbiote](https://leandrob13.github.io/Electronic-Ruminations/warps-symbiote), [demo dei modi](https://www.youtube.com/watch?v=NxtyG2rTTRQ), [MusicRadar sui vocoder](https://www.musicradar.com/how-to/how-to-get-the-most-out-of-vocoders-a-complete-guide) e [Audacity](https://www.audacityteam.org/manual/effects/distortion-and-modulation/vocoder) (rumore per le consonanti).

---

## 9. `cex_instr_ShapeOsc` v2

**Oggi:** 48 modelli, fino a 8 voci, inviluppo su Timbre e Color. Nessun LFO, e per un accordo servono più note.

**Base**
- **Chord:** Off, Chord, Stack. Da una nota suonano 3 o 4 voci con qualunque modello. **Chord** usa accordi pronti; **Stack** impila note a distanza fissa.
- Con **Scale** accesa gli accordi restano nella scala, come in Braids Renaissance.
- **Spread:** distribuisce le voci dell'accordo in stereo.

**In più**
- **LFO** (con Sync e Div, come negli altri instrument) su Timbre, Color e altezza.
- **Env>Pitch**, utile per i modelli di percussione.

**Controller:** pagina Roto *Chord · LFO* (Chord, tipo, Spread, LFO Rate, LFO>T, LFO>C, LFO>P, Env>Pitch). Launchpad: tasto 2 a destra = Chord.

**Come:** l'accordo lo fa l'allocatore delle voci, il motore non cambia. **Lavoro: piccolo.**

**Rischi:** con 8 voci si tengono due accordi da 4 note; ogni voce gira a 96 kHz, quindi la CPU va misurata prima di salire a 16.

**Da non fare:** la voce SAM di Renaissance (altro motore, origine del codice da verificare).

**Fonti:** [panoramica di Renaissance](https://synthtopia.com/?p=107428) (5 algoritmi Chord e 5 Stack), [scheda riassuntiva](https://pichenettes.github.io/mutable-instruments-documentation/third_party_firmware/downloads/braids_renaissance_cheat_sheet.pdf) (accordi fino a 6 note, dentro la scala), [manuale di Braids](https://pichenettes.github.io/mutable-instruments-documentation/modules/braids/manual/) (inviluppo interno su FM, Timbre, Color, VCA), [video](https://www.youtube.com/watch?v=UCMGnVJSQq8).

---

## 10. `cex_instr_TideOsc` v2

**Oggi:** una sola delle quattro uscite di Tides 2, sempre in mono.

**Base**
- **Output: Single | Chord | Phase.** Single è quello di adesso.
- **Chord:** quattro oscillatori legati da rapporti di intonazione naturale. **Shift** sceglie tra i 21 rapporti del modulo (ottave, quinte, accordi; al centro quattro unisoni leggermente scordati).
- **Phase:** quattro copie sfasate, Shift regola lo sfasamento.
- **Width:** le quattro uscite distribuite in stereo.

**In più**
- **LFO** su Shape, Slope, Smooth e Shift (con Sync e Div): oggi c'è solo l'inviluppo.

**Controller:** pagina Roto *Output · LFO* (Output, Shift, Width, LFO Rate, LFO>Shape, LFO>Slope, LFO>Smooth, LFO>Shift). Launchpad: tasto 2 a destra = Output successivo.

**Come:** la tabella dei rapporti è nel sorgente di Tides 2 e nell'oggetto il codice delle quattro uscite c'è, ma è commentato (verificato). Due strade: quattro `vb.mi.tds.osc~` per voce (nessuna compilazione, più CPU) o l'oggetto ricompilato con le uscite attive. Proverei prima la prima. **Lavoro: medio.**

**Fonti:** [manuale di Tides 2018](https://pichenette.readthedocs.io/en/latest/modules/tides_2018/manual/) (a frequenza audio crea accordi a intonazione naturale), [video sull'uso come sorgente](https://www.youtube.com/watch?v=k5AuqaPHa6g), [modo accordi](https://www.youtube.com/watch?v=J_EAf1hWNuU).

---

## 11. `cex_instr_ModalVoice` v2

**Oggi:** i quattro modelli ci sono già tutti, compresi gli accordi di corde (Strings). Nessuna modulazione nel tempo oltre a Contour.

**Base**
- **Drop WAV:** un tuo suono breve fa da colpo al posto di Mallet (schiocchi, legni, sillabe).
- **LFO** (con Sync e Div) su Geometry, Position e Brightness. Su Strings Geometry sceglie l'accordo: con un LFO a gradini diventa una sequenza di accordi.
- **Nome dell'accordo** nel suggerimento quando il modello è Strings.

**In più**
- **Freeze:** tasto che congela il riverbero (oggi si ottiene solo con Space oltre 1).

**Controller:** pagina Roto *Motion* (LFO Rate, forma, LFO>Geo, LFO>Pos, LFO>Bright, Freeze, WAV level, Space). Launchpad: tasto 2 a destra = Freeze.

**Come:** `vb.mi.elmnts~` ha già un ingresso audio per il colpo (verificato). Il `live.drop` si riprende da TableOsc. **Lavoro: piccolo.**

**Rischi:** ogni voce ha il suo riverbero, quindi Freeze congela solo le voci accese in quel momento.

**Fonti:** [firmware 1.1 di Elements](https://pichenette.readthedocs.io/en/latest/modules/elements/firmware/) (Geometry sceglie l'accordo), [Chordal Elements](https://whirrings.substack.com/p/chordal-elements) (sequenze modulando Geometry), [video del modello a corde](https://www.youtube.com/watch?v=EP1CcqlzxQI).

---

## 12. `cex_instr_Wavetable` v2

**Oggi:** mappa 8×8 percorsa con X e Y, LFO solo in cerchio, uscita mono.

**Base**
- **Path:** la forma del giro sulla mappa: Circle (adesso), Line, Square, Eight, Walk (passeggiata casuale). Il percorso si vede sulla griglia.
- **Unison:** 1 o 2 copie per voce, con **Detune**, **Width** e **Offset** (le copie leggono punti vicini della mappa).

**In più**
- **Snap:** X e Y saltano di onda in onda invece di sfumare.

**Controller:** pagina Roto *Path · Unison* (Path, LFO Rate, Orbit, Snap, Unison, Detune, Width, Offset). Launchpad: tasto 2 a destra = Path successivo.

**Come:** il percorso lo fa la patch, l'unison è un secondo `vb.mi.sheep~` per voce. **Lavoro: piccolo.**

**Da non duplicare:** Warp e WAV dell'utente restano in TableOsc.

**Fonti:** [manuale di Live, Wavetable](https://www.ableton.com/en/manual/live-instrument-reference/) (Unison *Classic* e *Position spread*). Path e Snap sono idee nostre.

---

## 13. `cex_instr_HarmOsc` v2

**Oggi:** due uscite del motore (Main e Perm) sommate in mono, Shuffle solo a mano.

**Base**
- **Width:** Main da un lato e Perm dall'altro. Le due hanno le armoniche distribuite in modo diverso, quindi lo stereo è largo senza chorus.
- **Auto Shuffle:** Off, Note (a ogni nota), 1/1…1/16 a tempo di Live.

**In più**
- **Unison** a 2 copie scordate.
- **Walk:** i due dossi si spostano a caso, lentamente, invece di girare in cerchio.

**Controller:** pagina Roto *Stereo · Shuffle* (Width, Auto Shuffle, Unison, Detune, Walk, Orbit, LFO Rate, Shape). Launchpad: tasto 2 a destra = Auto Shuffle.

**Come:** solo patch. **Lavoro: piccolo.**

**Rischi:** lo Shuffle cambia di colpo: se a tempo fa clic serve una breve dissolvenza. Width ha senso solo con Main e Perm tutti e due alzati, quindi il pannello lo deve dire.

**Fonti:** [Tides Parasite, Two Bumps](https://mqtthiqs.github.io/parasites/tides.html). Width, Auto Shuffle e Walk sono idee nostre.

---

## Limiti di questa ricerca

- I forum hanno dato poche richieste dirette: KVR, Ableton, Cycling '74 e Vital. Su ModWiggler non è uscito nulla di utile per questi motori.
- Di YouTube ho usato titoli e descrizioni, non l'ascolto dei video: sono lì per sentire i suoni prima di scegliere.
- Non ho letto per intero quattro pagine, citate dagli estratti della ricerca: quella di Puckette (il sito non si apriva), ShimmerVerb su Sound On Sound, MusicRadar e Audacity.
- I tempi di CPU non sono misurati: si misurano in Max alla costruzione.
