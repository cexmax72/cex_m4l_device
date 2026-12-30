# cex_instr_Gendy v2 — progetto

Instrument Max for Live con la **sintesi stocastica dinamica** di Iannis Xenakis (GENDYN, *Formalized Music*, cap. XIII–XIV). Non viene da Mutable Instruments: il motore è scritto da noi in gen~, con lo stesso stile e gli stessi controller degli altri device. Idea dal capitolo 13 di Eric Lyon (*Designing Audio Objects*), dettagli dall'originale di Xenakis.

**Stato (19/12/2026): v2 completa, provata in Max e in Live dall'utente.**

**Stato (14/12/2026): v1 completa, provata in Live dall'utente: funziona.**

## Motore: gendy.genexpr (gen~)

Il codice è in `other/gendy.genexpr` e il generatore lo incorpora nel `gen~` di ogni voce.

- Un periodo d'onda è un **poligono di N vertici** (Points, 2–32) uniti da segmenti.
- A ogni segmento che inizia, il vertice alla sua fine cambia altezza e il segmento cambia durata con un **random walk**:
  - il passo casuale viene dalla distribuzione scelta (**Dist**): uniforme, Cauchy, logistica, iperbolica, arcoseno, esponenziale;
  - Amp Step e Dur Step regolano quanto è grande il passo;
  - le **barriere elastiche** (specchi) tengono altezze tra −1 e 1 e durate tra −1 e 1.
- **2nd order** (come l'originale): il passo casuale muove una "velocità", anch'essa tra due specchi (±Amp Step, ±Dur Step), e la velocità muove il valore. Il suono deriva in modo più organico. **1st order**: il passo muove direttamente il valore.
- **Frequenza:** la lunghezza di un segmento è (periodo della nota) / N × 2^(durata × Spread / 12). Con Spread a 0 è sempre intonato; più alto, più la frequenza si allontana dalla nota.
- **Nuovo poligono** a ogni nota e con Reset: altezze casuali, durate e velocità a zero.
- **Uscite:**
  1. **Line**: interpolazione lineare tra i vertici (l'originale);
  2. **Curve**: interpolazione a coseno, più scura;
  3. **Step**: il vertice tenuto fino al successivo, più aspro;
  4. **Sub**: una quadra che cambia segno a ogni periodo, cioè un'ottava sotto.
  Line, Curve e Step passano da un `dcblock` (consiglio di Lyon) e sono scalati a 0,6; Sub a 0,4.
- Ingressi: frequenza (Hz, segnale), trigger, modulazione di Amp Step, modulazione di Dur Step. Parametri come messaggi: `points`, `dist`, `astep`, `dstep`, `spread`, `order`.
- Trappole di gen~ incontrate: le funzioni devono stare prima di ogni altra dichiarazione; niente `noise()` dentro un `for` (il poligono nuovo usa un hash dell'indice e un solo valore casuale).

### Novità della v2

- **Leggi separate:** `dist` per le altezze, `ddist` per le durate (0 = la stessa delle altezze, valore di partenza: i set della v1 suonano come prima).
- **Poisson** (media 2): il passo è (numero di eventi − 2) × 0,25, quindi va a gradini fissi.
- **Mirror** (`wall`, 0,1–1): distanza degli specchi. Nel motore i valori restano tra −1 e 1 e sono i passi a essere divisi per Mirror, così il livello non cala e non ci sono salti quando si muove il dial. Per le durate riduce anche l'escursione. Con 1 è la v1.
- **Low 3 Hz** (`low`): le durate positive arrivano fino a un ciclo di 3 Hz (la frequenza minima di Xenakis) invece di fermarsi a Spread. Le durate negative seguono ancora Spread.
- **Saw:** dente di sega con correzione polyBLEP dei soli campioni attorno al salto (Wakefield e Taylor, cap. 10), in ritardo di un campione. Con **Sync** riparte a ogni ciclo del poligono, calcolato alla frazione di campione, e la sua frequenza è 2^(1 + primo vertice) volte la nota (1–4 volte). Senza Sync è alla frequenza della nota.
- **Verifica in JavaScript:** con i valori di partenza le uscite 1–4 sono identiche alla v1 campione per campione (4 regolazioni, stessi numeri casuali). Aliasing del Saw circa 22 dB sotto quello non corretto, con e senza Sync. Con Low il ciclo non scende mai sotto 3 Hz.
- **Compatibilità:** gli snapshot della v1 (27 valori) si leggono e prendono i valori di partenza dei controlli nuovi; gli oggetti della v1 tengono il loro id, quelli nuovi partono da 1001.

## Controlli

| Sezione | Controlli |
|---|---|
| Gendyn | Amp law (parametro Dist: Uni, Cau, Log, Hyp, Asn, Exp, Poi; parte da Cau), Dur law (same o una delle sette), display del poligono, Points (12), Amp Step (0,15), Dur Step (0,1), Spread (0–24 st, parte a 2), Mirror (1), Fine, Low 3 Hz, Order (1st, 2nd; parte da 2nd), Reset |
| Mix | Line (1), Curve, Step, Saw, Sub (0), Sync del Saw (acceso) |
| Mod | Env A, Env D, LFO Rate, Env>Amp, Env>Dur, Orbit |
| Amp | Attack, Decay, Sustain, Release |
| Play · Out | Transp, Glide, Bend, Velo, Voices (1–4), Level |

## Come funziona

- **Voci:** `poly~ gy_voice 4` con l'allocatore di cex_instr_MacroVoice.
- **Pitch:** nota MIDI → `line~` (Glide) → `mtof~` → ingresso 1 del gen~.
- **Trigger:** il gate della nota e l'impulso di Reset (30 ms) entrano nell'ingresso 2.
- **Mod:** un `adsr~` con sustain 0 (Env A, Env D) moltiplicato per Env>Amp e Env>Dur, più un LFO (seno su Amp Step, coseno su Dur Step) moltiplicato per Orbit/2. Si somma ad Amp Step e Dur Step.
- **Display** (`gy_gendyview.js`): una simulazione del poligono con gli stessi parametri, aggiornata ogni 50 ms. Non è il segnale vero di una voce.
- **Pad XY** (layout B): Amp Step × Dur Step, con il cerchio dell'orbita.

## Layout

- **A · Panel:** Gendyn (Dist, display, Points, Amp Step, Dur Step, Spread, Fine, Order, Reset), Mix, Mod, Amp (con il pulsante Launchpad), Play · Out.
- **B · Performance:** Dist e pad Amp Step × Dur Step con l'orbita, cinque fader di mix e Sync del Saw, poi Spread, Orbit, LFO Rate, Env>Amp, Env>Dur, Order, Reset, Points, Attack, Release, Transp, Velo, Level, Mirror, Low 3 Hz.
- Rispetto al mockup della v2: c'è ancora Spread (nel disegno mancava, ma toglierlo avrebbe cambiato i set salvati), con i dial più stretti. Nel layout B Sync del Saw è sotto i fader del Mix.
- Rispetto al mockup: Order ha le etichette corte "1st" e "2nd" (nel layout B "2nd order" non ci stava).

## Launchpad Mini MK3

- **Riga 1:** pad 1–6 le distribuzioni delle altezze (pad 6 premuto di nuovo: da Exp a Poi, ambra); pad 7 Order (acceso = 2nd); pad 8 Reset (tenuto, rosso). Le voci non sono sul Launchpad.
- **Righe 2–4:** fader orizzontali per Amp Step, Dur Step e Spread.
- **Righe 5–8:** tastiera nella scala del Live set, in tutti e due i layout; con il tasto scena 6 diventano i 32 snapshot. Una nota tenuta si chiude quando alzi il dito, anche se nel frattempo cambi layout o apri gli snapshot.
- Tasti scena: 1 = layout, 2 = Sync del Saw, 5 = Low 3 Hz, 3–4 = ottava (tastiera), 6 = tastiera/snapshot, 7 = Clear, 8 = Save (snapshot).

## Roto-Control (Learn)

- **Pagina Gendyn · Mix:** Points, Amp Step, Dur Step, Spread, Dist, Line, Curve, Step.
- **Pagina Mod · Amp:** Env A, Env D, Env>Amp, Env>Dur, LFO Rate, Attack, Release, Level.
- **Pagina Laws · Saw:** Amp law, Dur law, Mirror, Low, Saw, Sync, Sub, Order.

## Note di costruzione

- Generatore condiviso con cex_instr_TideOsc, cex_instr_Wavetable e cex_instr_HarmOsc: `cex_instr_TideOsc/other/genera_device.js` (`node genera_device.js gendy` per questo solo). Scrive `cex_instr_Gendy.amxd`, `gy_voice.maxpat`, gli script `gy_*.js` e la tabella dei layout.
- Aggiunte al generatore: `genBox` (gen~ con codebox, come nel generatore degli effect) e il modello `gendyview.js`.
- `launchpad.js` accetta `CFG.top.width` (pad usati dalla riga 1, default 4; sopra 4 niente pad Voices) e `CFG.top.toggle` (un pad acceso/spento). Con i valori di default TideOsc, Wavetable e HarmOsc si comportano come prima; i loro script del Launchpad sono rigenerati.

## Storia

| Data | Cosa |
|---|---|
| 14/12/2026 | Mockup A/B approvati. v1 costruita: motore gen~, display, configurazione nel generatore degli instrument. |
| 14/12/2026 | Prova in Max: gen~ non compilava (funzioni dopo le dichiarazioni, `noise()` nel `for`), corretto. Suona, picchi 0,55–0,8 con passi grandi; display e pad seguono i controlli; layout A e B come nei mockup. Max è andato in crash una volta mentre chiudevo le patch di prova con uno script; dopo il riavvio nessun problema. |
| 14/12/2026 | Provato in Live dall'utente (suono, distribuzioni, Order, Spread, Reset, Mod, Launchpad, Roto-Control): tutto ok. Completo. |
| 15/12/2026 | LFO a tempo: pulsante **Sync** e menu **Div** (1/1 … 1/32, terzine T, puntate D) nell'intestazione di Mod (layout A) e in basso nel layout B; nelle voci l'LFO è una fase `phasor~ @lock 1` che riceve Hz o il valore di nota (`r ---lfor`, script `*_lfosync.js`). Provato in Live dall'utente: ok. |
| 19/12/2026 | Launchpad: segnalato dall'utente che nel layout B la tastiera spariva (al suo posto gli snapshot, e le note tenute si spegnevano). Ora la tastiera resta nei due layout e il tasto scena 6 apre gli snapshot. Provato in Live dall'utente: ok. |
| 19/12/2026 | v2 (mockup approvato): leggi separate, Poisson, Mirror, Low 3 Hz, Saw con hard sync. Simulata e provata in Max; corretti nella prova il display (errore di sintassi) e le etichette dei dial. Provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretto l'LFO libero: in Max `phasor~` con `@lock 1` resta fermo quando riceve Hz, quindi l'LFO girava solo con Sync. Ora `gy_lfosync.js` accende il lock solo con Sync. In Max l'LFO gira alla frequenza giusta in Hz e a tempo. Provato in Live dall'utente: funziona. |
| 24/12/2026 | Meno CPU: le voci mute spengono il motore (`riposo.js`, esteso ai motori `gen~`); ogni nota disegna comunque un poligono nuovo. In Max stessi livelli e stessi attacchi. Quattro copie a riposo: indicatore di Max da circa 10 a 7. Provato in Live dall'utente: tutto ok. |
| 30/12/2026 | Corretto l'attacco: le prime altezze del poligono uscivano dagli specchi (`fract` di un numero negativo resta negativo; ora `wrap`), quindi alcune note partivano più forti. In Max, 79 note: picco dell'attacco al massimo 0,69 invece di 1,47. Il resto del suono non cambia. Provato in Live dall'utente: funziona. |
