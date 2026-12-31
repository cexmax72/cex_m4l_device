# cex_audio_GrainDelay v4 — progetto

Audio effect Max for Live con il delay granulare di Beads (il successore di Clouds): l'ingresso viene registrato di continuo in un buffer stereo di 4 secondi, da cui escono fino a 32 grani insieme. È il primo device del progetto con il motore in **gen~**: non usa oggetti vb.mi, quindi non dipende da Windows.

**v4 (filtro per grano, 30/12/2026): completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026).**

**Stato (19/12/2026): completo (v3: T Rnd e Sh Rnd in Delay, nomi delle manopole secondo il modo), provato in Max e in Live.** La v2 (15/12/2026) è completa (v2: modo Delay, Gliss, operazioni sul buffer), provata in Max e in Live. La v1 (13/12/2026, solo granulare) era completa e provata in Live. In Live funzionano tutti i controlli: le zone di Density (regolare, casuale, Seed a mano al centro), Freeze, Sync e Ratio, i quattro Media, Feedback e Reverb alti, Launchpad e Roto-Control. In Max, con un dente di sega in ingresso, i grani escono su tutti e due i canali (picchi intorno a 0,25–0,4 con ingresso a 0,21).

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_Spectral](../cex_audio_Spectral/cex_audio_Spectral_PROGETTO.md) e gli altri effect. Il generatore è in `cex_audio_Filter/other/`.

## Motore: gen~ (port di Beads)

Il codice è in [`other/graindelay.genexpr`](other/graindelay.genexpr): il generatore lo legge e lo mette in un codebox dentro il `gen~` del device. Parte da `beads/dsp/` del repository `pichenettes/eurorack` (licenza MIT), scaricato in `D:\Musica Elettronica\Strumenti\eurorack`.

- Ingressi: L, R e un `phasor~ 4n @lock 1` (il battito di Live, per Sync). Uscite: L e R già mixate (dry/wet, riverbero e livello sono dentro il gen~).
- I parametri arrivano come messaggi `<nome> <valore>` all'ingresso sinistro del gen~: `time size shape pitch gliss trnd srnd shrnd prnd density ratioi seed latch freeze sync media mode feedback drywet reverb level`.
- Il buffer è un `buffer~ ---gd` del device (8,2 s alla frequenza con cui viene creato, usati 4 s), collegato al gen~ con il messaggio `buf ---gd`. Le uscite 3 e 4 danno posizione di scrittura e lunghezza utile allo script del buffer.

Cosa è portato fedelmente:
- **Grani** (`DelayGranularPlayer`, `DelayGrain`): 32 grani, lettura con interpolazione cubica, durata da Size (il primo terzo al contrario), inviluppo di `GrainEnvelope` (attacco, sustain, release e smoothness da Shape), ampiezza 1/√(grani attivi), pan casuale che si allarga con i Rnd e con la densità casuale.
- **Rnd** (`RandomizedParameter` senza CV): Time, Size e Shape si avvicinano a un valore casuale (a 1 sono del tutto casuali), Pitch riceve ±24 semitoni casuali.
- **Generatore di trigger** (`TriggerGenerator`, clock interno): Density sotto 0,48 grani regolari (da 130 Hz a circa 0,6 Hz), sopra 0,52 grani casuali, al centro solo Seed. I grani partono solo con il "gate" acceso: Latch acceso, oppure Seed tenuto.
- **Feedback** con soft clip e limiter d'ingresso, filtro DC e passa-basso della risoluzione, come in `GranularProcessor`.
- **Dry/wet** con le curve di Beads; il dry passa anche per il supporto (12 bit o mu-law).
- **Riverbero** (`fx/reverb.h`) con la stessa rete di all-pass e ritardi; più chiaro in Digital, più scuro negli altri supporti.
- **Wow e flutter** del nastro sporco, limiter prima del riverbero e in uscita.

Cosa è approssimato o tolto:
- **Media:** il modulo cambia frequenza di campionamento del codec (24 o 32 kHz). Qui il motore gira alla frequenza di Live; le frequenze più basse sono imitate con passa-basso (Dirty 7 kHz, Clean 9 kHz, Vintage 14 kHz) e la profondità in bit è conservata (Dirty: mu-law 8 bit, Clean e Vintage: 12 bit). Il buffer dura sempre 4 secondi.
- **Furto dei grani:** semplificato. Si prende il grano libero o quello che ha meno da suonare; quando i grani attivi sono più di 28, il prossimo candidato sfuma in 5 ms.
- **Tolti:** il synth a wavetable senza ingresso (tolto su richiesta dell'utente: da non riproporre), la modalità mono, il guadagno automatico d'ingresso, il CV.
- Il riverbero ha i ritardi in campioni come il modulo a 48 kHz: a 44,1 o 96 kHz il suo carattere cambia un po'.

## Modo Delay (v2)

Port di `DelayController`, `DelayClock`, `MultitapDelay` e `Tap` di Beads. Sul modulo si entra con Size al massimo; qui c'è il selettore **Grain / Delay**, con lo stesso passaggio: il wet sfuma in 0,75 s, il modo cambia, il wet torna in 0,75 s.

- **Clock:** libero (Latch acceso, Sync spento), il tempo viene da Density: `4 s × 2^(−|Density − 0,5| × 18)`, con il passa-basso di `DelayClock::Update`. Sopra il centro si aggiunge la seconda testa a ×0,77, che pulsa con un LFO a 0,17 Hz. Con **Sync** il clock è il battito di Live; con **Latch** spento i tocchi su Seed fanno da tap tempo (`DelayClock::Process`, con la stessa tolleranza al jitter). In questi due casi Density sceglie due rapporti vicini della tabella di Beads (1/16 … 1, poi i divisori 1/2 … 1/16) e li dissolve. Quando il tempo cambia, le teste dei due intervalli si dissolvono (fino a 250 ms), quindi niente clic né glissato.
- **Teste:** 8 (2 intervalli × 2 rapporti × 2 multipli), ritardo = intervallo × rapporto × (moltiplicatore o moltiplicatore + 1); **Time** sceglie il moltiplicatore ×1…×16 e dissolve tra un intero e il successivo. **Shape** è l'inviluppo di ogni ripetizione (`TapEnvelope`).
- **Pitch:** sopra ±0,01 di rapporto le teste passano alla lettura con due puntatori in una finestra di 2048 campioni (`Tap<2048>`), con dissolvenza triangolare.
- **Tone** (Size): il "bandwidth" di Beads, SVF passa-basso (a sinistra) o passa-alto (a destra), da −7 a −2 ottave sotto Nyquist, risonanza crescente verso gli estremi; al centro neutro.
- **Freeze:** le teste diventano 4 + 4 (master e "slave" a metà) che suonano fette del buffer congelato: la durata viene dal clock, la fetta da Time.
- Il feedback ha guadagno massimo 1,5 invece di 3, come sul modulo.

- **T Rnd e Sh Rnd (v3):** `RandomWalkModulation` di Beads. Un punto casuale nuovo ogni 2,5 s, con passaggio morbido (smoothstep), sommato a Time (moltiplicatore, o fetta con Freeze) e a Shape. A 0 il modo Delay è identico a prima. S Rnd e P Rnd non agiscono, come sul modulo.
- **Nomi (v3):** in Delay le manopole Time, Size, Shape e Density si chiamano Taps, Tone, Env e Time (messaggio `_parameter_shortname`); Gliss, S Rnd e P Rnd sono disattivate. I nomi lunghi dei parametri, quelli di automazione e Roto-Control, non cambiano.

## Gliss e grani sub-sample (v2)

- **Gliss** (Roads, *Microsound*): ogni grano scorre da Pitch a Pitch + Gliss durante la sua durata. La durata massima e il ritardo d'inizio tengono conto della velocità più alta.
- **Sub-sample:** l'inizio di un grano cade tra due campioni (la frazione di campione persa dal clock, regolare o Sync): il grano parte già avanzato di quella frazione, in posizione e inviluppo. Serve con Density alta e con Sync.

## Filtro per grano (v4)

Ogni grano nasce con il suo passa-banda (SVF TPT, due canali), con stato e coefficienti nei canali 18–24 di `gr`. **Filter** lo fa entrare fino a 0,25 e poi alza il Q da 2,2 a circa 25, con il livello compensato (1,5 / √Q). **F Freq** è il centro, **F Rnd** lo sposta a caso fino a 3 ottave. Con Filter a 0 il codice non tocca il suono né i numeri casuali: uscita identica alla v3 in sei prove su sei. Solo nel modo Grain; i tre controlli non entrano negli snapshot, così quelli vecchi si caricano. L'idea viene da Roads, *Microsound*, p. 203.

**Trappola:** `flt` era già una variabile del motore (il flutter del nastro): il parametro si chiama `gfl`.

## Buffer (v2)

Le operazioni di `bed` di Eric Lyon (*Designing Audio Objects for Max/MSP and Pd*, cap. 7), fatte dallo script `gd_bufops.js` (oggetto `Buffer` di v8) sui 4 s utili del `buffer~ ---gd`, contati all'indietro dalla posizione di scrittura:

- **Reverse**, **Normalize** (picco a 0,891 = −1 dB, guadagno massimo ×32), **Fade** (guadagno lineare da 1 sul campione più nuovo a 0 sul più vecchio), **Shuffle** (16 fette in ordine casuale, dissolvenze a coseno di 5 ms a ogni giunta).
- **Undo:** prima di ogni operazione lo script copia i due canali; Undo scambia la copia con il buffer, quindi un secondo Undo rifà l'operazione.
- Le operazioni hanno senso sul buffer fermo: se Freeze è spento lo accendono e aspettano 80 ms. Togliendo Freeze il buffer torna a riempirsi.
- I pulsanti agiscono alla pressione e tornano spenti dopo 150 ms (come Add/Delete/Clear di Keyframer).

**Aggiunto in v1:** **Sync**. Con i grani regolari, un grano ogni 1/Ratio di battito di Live (Ratio: 1/4, 1/2, 1, 2, 3, 4, 6, 8, 12, 16 grani per battito), agganciato alla fase. Con i grani casuali, Ratio fissa la frequenza media. Con il trasporto fermo non partono grani.

## Controlli

| Sezione | Controlli |
|---|---|
| Grains · Beads | Grain / Delay; Time, Size, Shape, Pitch (−24…+24 st), Gliss (−24…+24 st); T Rnd, S Rnd, Sh Rnd, P Rnd |
| Seed | Density, Ratio; Seed (un tocco = un grano), Freeze; Latch, Sync |
| Media | Dirty tape, Clean tape, Vintage, Digital |
| Buffer | Reverse, Normalize, Fade, Shuffle, Undo |
| Output | Feedback, Dry/Wet, Reverb, Level (−24…+6 dB) |

- **Seed** sullo schermo è un pulsante: dà un tocco di 60 ms al parametro nascosto *Seed*, quindi fa partire un grano (e al centro di Density è il tocco a mano). Dal Launchpad Seed è tenuto: finché è premuto i grani partono alla densità impostata.
- **Latch** acceso (default) = il Seed di Beads bloccato: i grani partono da soli.
- **Freeze** smette di scrivere nel buffer: i grani continuano a leggere quello che c'è. Freeze e Seed non vengono salvati negli snapshot.

- Mode e Gliss non sono negli snapshot (né i pulsanti del Buffer, Freeze e Seed): così gli snapshot salvati con la v1 si caricano ancora.

Layout B: pad XY Time × Size, fader Density, Pitch, Gliss, Feedback, Mix e Reverb, Seed, Freeze, Grain/Delay e 8 snapshot.

## Launchpad

- **Riga 1:** Seed (tenuto), Freeze, Latch, Sync, Dirty tape, Clean tape, Vintage, Digital.
- **Righe 2–3:** Density in 16 passi.
- **Riga 4:** Delay (Grain/Delay), Reverse, Normalize, Fade, Shuffle, Undo (pad 7–8 liberi).
- **Righe 5–8:** pad XY Time × Size 8×4 (layout A) oppure 32 snapshot (layout B). Gli snapshot 33–40 della v1 restano salvati ma non si richiamano più dal Launchpad.

## Roto-Control

- Pagina *Grains*: Time, Size, Shape, Pitch, Density, Feedback, Dry/Wet, Reverb.
- Pagina *Random*: T Rnd, S Rnd, Sh Rnd, P Rnd, Media, Freeze, Seed, Level.
- Pagina *Delay · Buffer*: Mode, Gliss, Ratio, Sync, Latch, Media, Feedback, Level.

## File

| File | Cosa contiene |
|---|---|
| `cex_audio_GrainDelay.amxd` | il device (generato) |
| `other/graindelay.genexpr` | il motore gen~ (GenExpr), da modificare qui e non in Max |
| `gd_*.js` | script di layout, pad XY, fader, snapshot, Launchpad e operazioni sul buffer (`gd_bufops.js`), generati dai modelli in `cex_audio_Filter/other/templates` |

Per rigenerare: `node genera_device.js graindelay` in `cex_audio_Filter/other/`.

## Storia

| Data | Evento |
|---|---|
| 13/12/2026 | Mockup A/B approvati (v1 solo granulare). Motore gen~ scritto dal codice di Beads; il generatore degli effect ora sa incorporare un gen~. v1 provata in Max. |
| 13/12/2026 | Provata in Live: tutto ok. Completo. |
| 15/12/2026 | v2: mockup approvati; modo Delay (multitap di Beads con clock, Tone e slicer), Gliss, grani sub-sample, sezione Buffer (Reverse, Normalize, Fade, Shuffle, Undo; script v8 su `buffer~ ---gd`), riga 4 del Launchpad e terza pagina del Roto-Control. Logica verificata con una simulazione in JavaScript del motore e dello script. |
| 15/12/2026 | Provata in Max: gen~ compila (dopo aver tolto un `peek` da una condizione `else if`, che gen~ non genera bene), suono in Grain e in Delay, slicer con Freeze; le operazioni del Buffer controllate sui file del buffer prima e dopo (Reverse sposta senza cambiare campioni, Undo torna identico, Normalize porta il picco a 0,891). Riga d'aiuto divisa in due, screenshot rifatti. |
| 15/12/2026 | v2 provata in Live dall'utente (Grain/Delay, Sync, Freeze, Buffer, Gliss, Launchpad, Roto-Control): tutto ok. Completo. |
| 19/12/2026 | v3: T Rnd e Sh Rnd nel modo Delay, nomi delle manopole secondo il modo. Con i Rnd a 0 il motore dà campioni identici alla v2 (simulazione, sei impostazioni). Il synth a wavetable del mockup è stato costruito, provato in Max e poi tolto su richiesta dell'utente. |
| 19/12/2026 | v3 provata in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: il riverbero si ferma 6 s dopo che Reverb è andato a 0, a coda finita. Confronto in C++ con Reverb aperto, chiuso e riaperto: differenze sotto 0,00000003; con Reverb a 0 il motore passa da 0,59% a 0,46% di un core. In Max il motore compila e dà la stessa uscita di quello vecchio, fianco a fianco con i valori di partenza. Provato in Live dall'utente: tutto ok. |
| 30/12/2026 | v4: pannello Grain BP con Filter, Freq e F Rnd (804 → 862 px), quarta pagina del Roto-Control. Provata in simulazione e in Max. |
