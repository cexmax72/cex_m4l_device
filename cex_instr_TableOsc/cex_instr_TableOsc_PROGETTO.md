# cex_instr_TableOsc v3 — progetto

Instrument Max for Live con un **oscillatore a tabella d'onda** a banda limitata: banchi di 64 fotogrammi da 2048 campioni, Position per passare da un fotogramma all'altro, banchi pronti e file WAV dell'utente. Non viene da Mutable Instruments: il motore è scritto da noi in gen~, con lo stesso stile e gli stessi controller degli altri instrument. Idee dal capitolo 9 di Wakefield e Taylor (*Generating Sound & Organizing Time*: wavetable, morphing, mipmap) e dal capitolo 5 di Eric Lyon (*Designing Audio Objects for Max/MSP and Pd*: tabella nuova costruita mentre suona la vecchia, poi crossfade).

**Stato (21/12/2026): completo.** Ultima verifica: v3 provata in Max e in Live: funziona.

## Motore: tableosc.genexpr (gen~)

Il codice è in `other/tableosc.genexpr` e il generatore lo incorpora nel `gen~` di ogni voce.

- **Tabelle:** un solo `buffer~ ---totab` mono con 2 set × 11 livelli di mipmap × 64 fotogrammi × 2048 campioni (2,9 milioni di campioni, circa 11 MB). Le voci lo leggono come `Buffer tab`, rinominato con `tab ---totab` al caricamento e quando lo script l'ha dimensionato.
- **Mipmap:** il livello L tiene le armoniche 1 … 1024 / 2^L. Per ogni nota il motore sceglie il primo livello la cui armonica più alta resta sotto Nyquist; nell'ultimo quarto d'ottava prima del cambio sfuma verso il livello più scuro, così salendo con il glide non c'è un gradino.
- **Lettura lineare:** ogni livello conserva 2048 campioni, quindi è sempre sovracampionato almeno 2 volte e l'interpolazione lineare basta. Misurato in simulazione: aliasing intorno a −90 dB su un saw da 261 Hz a 6,3 kHz, come un saw additivo ideale (−90 dB) e contro −10/−15 dB di un saw ingenuo.
- **Niente sinc:** il mockup prevedeva una sinc a 8 punti con finestra di Kaiser e un tasto Interp. Il libro la usa per livelli decimati (meno campioni), dove serve; con le nostre tabelle misurava −75 dB (peggio della lineare, per l'ondulazione della finestra) a un costo 8 volte più alto, quindi l'ho tolta insieme al tasto.
- **Position:** fotogramma = Position × (fotogrammi − 1), interpolato tra i due vicini. Modulazione dall'ingresso 2 (inviluppo e LFO).
- **Cambio di banco (Lyon, cap. 5):** lo script scrive il banco nuovo nel set che non suona, poi manda `sel`; il motore passa dal vecchio al nuovo in **Fade** ms. Alla prima costruzione non c'è crossfade.
- **Crossfade lineare, non a potenza costante:** i due set sono letti alla stessa fase, quindi i segnali sono correlati e una dissolvenza a potenza costante saliva fino a +3 dB a metà (misurato: picco da 0,9 a 1,2). Con quella lineare il picco resta 0,86.
- **Sub:** sinusoide un'ottava sotto. Wave, Sub e Position sono smussati in circa 10 ms.
- Ingressi: frequenza (Hz), modulazione di Position. Parametri come messaggi: `pos`, `nf`, `sel`, `fade`, `wlev`, `slev` (`wave` e `sub` sono nomi di operatori gen~).

## Banchi: to_tables.js (v8)

- Costruisce i banchi con una FFT a 2048 punti: per ogni fotogramma calcola lo spettro, poi per ogni livello azzera le armoniche oltre il limite e torna al tempo con la FFT inversa. Ogni fotogramma è normalizzato a 0,9 di picco (lo stesso guadagno per tutti i livelli). Un banco intero si scrive in circa 0,1 s.
- **Basic:** sinusoide → triangolo → dente di sega → quadra, mescolando le ampiezze delle armoniche.
- **Harmonic:** da 1 a 64 armoniche, ampiezza 1/√n.
- **Formant:** una risonanza che va dall'armonica 2 alla 60, più un po' di corpo (1/n).
- **PWM:** impulso dal 50 % al 2 %, calcolato con la serie di Fourier esatta.
- **User:** un WAV trascinato nel riquadro **Drop WAV**: fotogrammi da 2048 campioni (il formato più diffuso per le wavetable), al massimo 64 (se sono di più ne prende 64 distribuiti); un file più corto di due fotogrammi è un ciclo solo, ricampionato a 2048. Il file lo legge la patch (`buffer~ ---touser`, messaggio `replace`), il cui bang di fine lettura fa partire la costruzione.
- Il riquadro **Drop WAV** è un `live.drop` con parametro di tipo file (nascosto): in Live riceve i file solo così, come negli esempi di Cycling '74. Il parametro salva il percorso con il set e lo rimanda all'apertura; il banco resta quello salvato. Lo script legge il file un fotogramma alla volta (una wavetable da 256 fotogrammi sono 524.288 campioni); se il `buffer~` non avvisa a fine lettura, riprova da solo dopo 1,5 s.
- In alto a sinistra il display scrive cosa succede al file: "reading the file...", "N frames from M samples" o un errore in arancione. Senza file il banco User è una sinusoide e il display scrive "Drop a WAV file".

## Display: to_tableview.js (v8ui)

- Legge dal `buffer~` i fotogrammi del set che suona (livello 0).
- Layout A: il fotogramma a Position, con "frame n / totale".
- Layout B: la pila dei fotogrammi (fino a 16), quello a Position evidenziato davanti, e un fader di Position in basso; trascinando nel display si muove Position (il parametro vero resta il dial).

## Controlli

| Sezione | Controlli |
|---|---|
| Table | Bank (Basic, Harmonic, Formant, PWM, User), display, Drop WAV, Position, Fade (0–2000 ms), Fine |
| Mix | Wave, Sub |
| Mod | Env A, Env D, LFO Rate (con Sync e Div), Env>Pos, LFO>Pos (±0,5) |
| Amp | Attack, Decay, Sustain, Release |
| Play · Out | Transp, Glide, Bend, Velo, Voices (1–4), Level |

Layout B: display grande con pila e fader di Position, Bank, e Env>Pos, LFO>Pos, LFO Rate, Sub, Wave, Attack, Release, Transp, Velo, Level.

## Controller

- **Launchpad Mini MK3:**
  - riga 1: pad 1–5 i banchi (Voices non c'è: la riga è occupata dai banchi);
  - righe 2–4: fader Position, Env>Pos e LFO>Pos;
  - righe 5–8: tastiera nella scala del set, in tutti e due i layout; il tasto scena 6 la scambia con i 32 snapshot.
- **Roto-Control:** pagina *Table* (Position, Bank, Fade, Env>Pos, LFO>Pos, LFO Rate, Sub, Level) e pagina *Amp* (Attack, Decay, Sustain, Release, Env A, Env D, Glide, Velo).

## Generatore

Configurazione `TOSC` in `cex_instr_TideOsc/other/genera_device.js` (`node genera_device.js table`), modelli degli script in `templates/tables.js` e `templates/tableview.js`. Le modifiche si fanno lì, non a mano in Max.

## v2: Unison a 2 o 4 copie con Detune, Width e Offset

Il device è largo 784 pixel: il pannello nuovo è a destra, uguale nei due layout, e il resto non si è spostato.

- Le copie sono dentro il motore `tableosc.genexpr`: fase, guadagno sinistro e destro di ogni copia in `Data cp`; ogni copia sceglie il suo livello di mipmap. Parametri `uni`, `det`, `wid`, `uoff`; due uscite.
- Con 1 copia l'uscita è identica alla v1, campione per campione (12 casi simulati, differenza 0).
- I guadagni si muovono in circa 10 ms: cambiando il numero di copie non c'è salto. Il livello resta entro 0,5 dB. Sub resta al centro.
- Parametri nuovi: Unison, Detune, Width, Offset. Negli snapshot sono in fondo: quelli della v1 si caricano con 1 copia.
- **Launchpad:** secondo tasto della colonna destra 1, 2 o 4 copie, quinto tasto seconda pagina dei fader (Detune, Width, Offset).
- **Roto-Control:** pagina *Unison* (Unison, Detune, Width, Offset, Position, Env>Pos, LFO>Pos, Level).

## v3: Warp e Spectral

Il device è largo 936 pixel: il pannello nuovo *Warp · Spectral* è a destra della v2, uguale nei due layout, e il resto non si è spostato.

### Warp (nel motore, per nota)

- Menu **Off, FM, PW, Sync, Fold** e i dial **Amount**, **Ratio** (×1–×8, solo per FM: negli altri modi è grigio), **Env** (Env>Warp, bipolare) e **LFO** (LFO>Warp). Inviluppo e LFO sono quelli di Position. Nel motore: parametri `wmod`, `wamt`, `wrat` e un terzo ingresso per la modulazione.
- **FM:** la fase è spostata da una sinusoide a Ratio volte la frequenza. **PW:** la tabella si legge in una parte del ciclo (fino al 10 %) e il resto è fermo. **Sync:** la tabella si legge fino a 8 volte più veloce e riparte a ogni ciclo. **Fold:** l'onda è amplificata fino a 6 volte e ripiegata a ±1.
- **Contro l'aliasing:**
  - il livello di mipmap segue la velocità di lettura (FM, PW e Sync leggono la tabella più in fretta, quindi serve una tabella più scura);
  - in PW e Sync gli spigoli e il salto di fine ciclo sono arrotondati su 4 campioni (integrale di una B-spline cubica);
  - Fold è calcolato a frequenza quadrupla con la differenza degli integrali (antiderivata del primo ordine), poi filtrato e riportato alla frequenza normale.
- **Misurato in simulazione** (energia fuori dalle armoniche, Amount 1, note da 55 Hz a 1,8 kHz):
  - FM: da −98 a −69 dB;
  - PW: da −84 a −44 dB;
  - Sync: sotto −110 dB;
  - Fold: da −80 a −35 dB, il caso peggiore sulle note più acute.
- **Senza scatti:** il cambio di modo scende a 0 e risale in circa 10 ms. Un filtro a circa 5 Hz toglie la componente continua, solo con Warp acceso.
- **Warp Off = v2:** con Warp spento l'uscita è identica alla v2, campione per campione (12 casi simulati, differenza 0).

### Spectral (nello script dei banchi, banco intero)

- **Stretch** (±1) allarga o stringe le armoniche: l'armonica n va a 1 + (n − 1) × 4^Stretch, divisa tra le due armoniche vicine.
- **Smear** (0–1) spande ogni armonica sulle vicine. Un'armonica vuota prende la fase di una sinusoide.
- Il banco intero si ricalcola (circa 60 ms in simulazione) e si passa al nuovo con il crossfade di **Fade**. Mentre la dissolvenza suona, lo script aspetta prima di riscrivere. Non si modula nota per nota.
- **Reset** riporta Stretch e Smear a 0. A 0 il banco è identico a quello della v2.

### Display

- Disegna l'onda come la deforma il Warp.
- Nel layout A mostra anche l'onda originale in trasparenza; nei due layout scrive il modo e il valore ("Fold 0.45"): in basso a destra nel layout A, in alto a destra nel layout B.

### Controller

- **Launchpad:** il pad 6 della riga 1 passa al Warp successivo (colore per modo). Il quinto tasto della colonna destra ha una terza pagina di fader: Amount, Stretch, Smear.
- **Roto-Control:** pagina *Warp · Spectral* (Warp, Amount, Ratio, Env, LFO, Stretch, Smear, Position).
- **Snapshot:** quelli della v1 (21 valori) e della v2 (25 valori) si caricano; i valori nuovi prendono quelli di partenza.

## Errore iffalse_32: risolto nella v3

- **Causa:** il compilatore di gen~ traduce male in C++ alcuni operatori `? :` dentro i cicli e gli `if`, quando un ramo contiene `min`, `max` o un altro `? :`.
- Nella v2 era `fc = sd == 0 ? f : min(...)`: la console scriveva `use of undeclared identifier 'iffalse_32'` e `gen~: failed to compile patcher`.
- Con il codice nuovo della v3 non compilava niente (`max_50`, `iffalse_54`) e Max si è anche chiuso da solo due volte.
- **Correzione:** nel motore non c'è più nessun `? :`. Al loro posto c'è la funzione `pick(c, a, b)`, che sceglie in modo aritmetico e dà esattamente a o esattamente b.
- In Max ora la console non scrive errori.

## Storia

| Data | Cosa |
|---|---|
| 18/12/2026 | Mockup A/B approvati; v1 costruita. In simulazione: aliasing a −90 dB, crossfade senza salti; tolta la sinc (peggiore della lineare con le nostre tabelle) e passato il crossfade a lineare. In Max: suono, cambio di banco, Position, file WAV dell'utente (8 fotogrammi), layout A e B. |
| 18/12/2026 | Provato in Live dall'utente (banchi e Fade, WAV dell'utente, salvataggio nel set, note acute e glide, Launchpad, Roto-Control): tutto ok. Completo. |
| 18/12/2026 | Drop del WAV corretto: in Live non funzionava perché `live.drop` non era un parametro; ora è un parametro di tipo file, che salva anche il percorso (tolto il pattr). Lettura a un fotogramma per volta, seconda lettura se il `buffer~` non avvisa, stato della lettura nel display. Provato in Live dall'utente: funziona. |
| 19/12/2026 | v2 (Unison a 2 o 4 copie con Detune, Width e Offset): mockup approvato, costruita. In Max: spento/1 copia i due canali sono uguali, acceso le altezze e i livelli sono quelli attesi; snapshot della v1 caricati correttamente; Launchpad provato in simulazione. Poi provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretto l'LFO libero: in Max `phasor~` con `@lock 1` resta fermo quando riceve Hz, quindi l'LFO girava solo con Sync. Ora `to_lfosync.js` accende il lock solo con Sync. In Max l'LFO gira alla frequenza giusta in Hz e a tempo. Provato in Live dall'utente: funziona. |
| 21/12/2026 | v3 (Warp e Spectral): mockup approvato, costruita. In simulazione: Warp Off identico alla v2, aliasing misurato per ogni modo, Stretch e Smear sul banco intero, snapshot di v1 e v2. In Max: il motore non compilava (errore dei `? :`, lo stesso dell'`iffalse_32` della v2), corretto con `pick`; poi suono, tutti i modi, Stretch, Smear, Reset e Unison senza errori in console, CPU 3–10 %, layout A e B. |
| 21/12/2026 | v3 provata in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: una voce riposa quando il suo inviluppo è a 0 (nuovo ingresso 4 del motore), avanzano solo le fasi. Una voce ferma passa da 0,27% (Unison 1) o 0,81% (Unison 4) a 0,06-0,08% di un core (motore tradotto in C++). In Max, vecchia e nuova voce fianco a fianco: identiche senza Warp; con Warp cambia solo una componente lentissima (sotto i 5 Hz) all'attacco. Provato in Live dall'utente: tutto ok. |
