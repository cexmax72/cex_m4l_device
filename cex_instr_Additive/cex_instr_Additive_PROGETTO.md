# cex_instr_Additive v3 — progetto

Instrument Max for Live con **sintesi additiva**: 32 armoniche il cui volume si disegna col mouse, in due spettri (A e B) tra cui si passa con Morph. Non viene da Mutable Instruments: il motore è scritto da noi in gen~, con lo stesso stile e gli stessi controller degli altri instrument. Idea dal capitolo 5 di Eric Lyon (*Designing Audio Objects for Max/MSP and Pd*, `oscil~`), con l'anti-aliasing del capitolo 9 di Wakefield e Taylor (*Generating Sound & Organizing Time*).

**Stato (22/12/2026): completo.** Ultima verifica: v3 provata in Max e in Live: funziona.

## Motore: additive.genexpr (gen~)

Il codice è in `other/additive.genexpr` e il generatore lo incorpora nel `gen~` di ogni voce.

- **Sintesi diretta:** 32 sinusoidi per voce, una per armonica, sommate campione per campione. Non c'è una tabella d'onda: per questo non servono la tabella di riserva e il crossfade di `oscil~`.
- **Senza clic:** ogni armonica ha un volume che si avvicina al valore richiesto con uno smorzamento proprio, quindi disegnare, cambiare forma o muovere Morph non fa clic.
- **Senza aliasing:** ogni armonica viene spenta quando la sua frequenza supera 0,45 × la frequenza di campionamento, con una dissolvenza nell'ultimo 5 %. È il limite "numero di armoniche = Nyquist / frequenza" proposto per il libro di Lyon, calcolato armonica per armonica (vale anche con Stretch).
- **Volume costante:** i pesi sono normalizzati per max(RMS, metà della somma), con un limite: una sinusoide e uno spettro pieno suonano a un livello simile, e uno spettro vuoto (Clear) non dà un salto di volume quando si ridisegna.
- **Calcolo dei pesi** ogni 32 campioni: A e B mescolati da Morph, poi Tilt (peso × k^(1,5 × Tilt)), Odd/Even (la fondamentale resta intatta), Partials (con dissolvenza dell'ultima) e il limite di Nyquist.
- **Stretch:** la frequenza dell'armonica k è f × k^(1 + 0,12 × Stretch). A 0 è armonico, positivo allarga (verso campane e corde rigide), negativo stringe.
- **Fasi:** ogni nota le riporta a zero, così l'attacco è sempre uguale.
- Ingressi: frequenza (Hz), gate, modulazione di Morph, modulazione di Tilt. Parametri come messaggi: `morph`, `tilt`, `oe`, `stretch`, `partials`. Uscita scalata a 0,4.

### Novità della v2 nel motore

- **Damp:** ogni armonica dopo la prima ha un decadimento esponenziale, con velocità proporzionale a (k − 1)^0,8. La seconda scende di 60 dB in 12 s con Damp vicino a 0 e in 0,36 s con Damp a 1; le note acute decadono un po' più in fretta, (f / 261,6)^0,35. La normalizzazione del volume non tiene conto di Damp, altrimenti la fondamentale salirebbe mentre le altre si spengono. Riparte a ogni nota, anche quando la voce viene rubata: il quinto ingresso è un contatore di note.
- **Width:** dispari a sinistra, pari a destra, a potenza costante; la fondamentale resta al centro.
- **Drift:** ogni armonica oscilla lentamente (0,06–0,36 Hz) fino a ±20 centesimi, con fasi diverse per voce.
- Con i tre comandi a 0 le due uscite danno gli stessi campioni della v1 (confronto fuori da Max: differenza 0).

## Dal WAV allo spettro: ad_adwav.js (v8)

- Il file entra in `buffer~ ---adwav` (drop o Open); si usano al massimo 20 secondi, in mono.
- **Nota:** autocorrelazione normalizzata (McLeod e Wyvill) su finestre da 8192 campioni nei primi 0,6 s dopo l'attacco. Se la nota non è chiara si prende la parziale più forte; sotto 0,8 di chiarezza davanti a Root compare "~".
- **Livelli:** FFT da 16384 punti con finestra di Hann, picco più alto vicino a ogni armonica, media delle finestre, il massimo portato a 1.
- Controllato con suoni sintetici da 27,5 a 2093 Hz: nota giusta in tutti, errore sui livelli entro 0,013 (0,08 con parziali allargate e smorzate come in un piano). Un accordo può ingannarlo.
- Il percorso del file non si salva: si salva lo spettro. Riaprendo il set la forma d'onda è vuota ma il suono è quello.
- `ad_adpeaks.js` disegna il profilo del file.

## Spettri: ad_adedit.js (v8ui)

- Tiene i 32 pesi di A e di B e li scrive nel `buffer~ ---ad` (campioni 0–31 A, 32–63 B), letto dal `gen~` di ogni voce (`Buffer w`, rinominato con il messaggio `w ---ad` al caricamento e quando il device è pronto).
- Disegno con clic e trascinamento (riempie i buchi se il mouse va veloce). Le barre dello spettro che stai modificando sono verdi; quelle che non suonano (oltre Partials, o oltre Nyquist per l'ultima nota suonata) grigie; lo spettro non modificato è una lineetta viola.
- **Wave:** Saw, Sqr, Tri, Organ (registri da organo), Bell, Rand (casuale, più debole sulle armoniche alte), Clear; agisce sullo spettro in modifica.
- **Edit A/B** (parametro salvato, anche sul Launchpad) e **A → B** (copia).
- Gli spettri si salvano con il set di Live (pattr `adstore`, parametro nascosto di tipo blob), come i fotogrammi di `cex_mod_Keyframer`.

## Controlli

| Sezione | Controlli |
|---|---|
| Harmonics | editor a 32 barre, Wave, Edit A/B, A → B |
| Shape | Morph, Tilt, Odd/Even, Stretch, Partials (1–32), Fine |
| Mod | Env A, Env D, LFO Rate, Env>Mor (inviluppo su Morph), Env>Tilt, LFO>Mor (LFO su Morph, ±0,5) |
| Amp | Attack, Decay, Sustain, Release |
| Play · Out | Transp, Glide, Bend, Velo, Voices (1–4), Level |
| Motion (v2) | Drop WAV, Open, Root, Damp, Width, Drift |

Layout B: editor grande, fader Morph, Tilt e Odd/Even, e LFO Rate, LFO>Mor, Env>Mor, Env>Tilt, Stretch, Attack, Release, Transp, Velo, Level.

## Controller

- **Launchpad Mini MK3:**
  - riga 1: pad 1–6 le forme Saw … Rand (sullo spettro in modifica), pad 7 Edit (acceso = B), pad 8 A → B;
  - righe 2–4: fader Morph, Tilt e Odd/Even; il tasto scena 2 li cambia in Damp, Width e Drift;
  - righe 5–8: tastiera nella scala del set, in tutti e due i layout; il tasto scena 6 la scambia con i 32 snapshot.
- **Roto-Control:** pagina *Shape* (Morph, Tilt, Odd/Even, Stretch, Partials, Env>Mor, LFO>Mor, Level) e pagina *Mod · Amp* (Env A, Env D, Env>Tilt, LFO Rate, Attack, Decay, Release, Transp) e pagina *Motion* (Damp, Width, Drift, Morph, Stretch, Env>Tilt, Attack, Release).
- Gli snapshot salvati con la v1 si caricano, con Damp, Width e Drift a 0.

## Generatore

Configurazione `ADD` in `cex_instr_TideOsc/other/genera_device.js` (`node genera_device.js additive`), modello dell'editor in `templates/adedit.js`. Le modifiche si fanno lì, non a mano in Max.

## v3: Octave (stretch dell'ottava)

- Casella **Oct** (parametro *Octave*), da −20 a +20 cent per ottava, parte a 0. Sta in alto in Play (A) e in Mod · Amp · Out (B).
- Altezza = 60 + (nota − 60) × (1 + Oct / 1200): C3 resta fermo, le altre note si allontanano in proporzione. Con +4, C5 sale di 8 cent. Si calcola prima di Transp, Fine e Bend, nello script `*_alloc.js`; le note tenute seguono la casella.
- È un'altra cosa da **Stretch**, che allarga le armoniche dentro il suono.
- **Roto-Control:** pagina *Tuning*. **Snapshot:** quelli delle versioni precedenti si caricano con Oct a 0.
- **Prove:** in simulazione, con Oct a 0 i messaggi alle voci sono identici alla v2 (200 sequenze casuali). In Max, con +20, C5 sale di circa 40 cent e C1 scende di circa 40 (scarto massimo 1,2 cent).

## Storia

| Data | Cosa |
|---|---|
| 15/12/2026 | Mockup A/B approvati; v1 costruita e provata in Max (suono, preset, Partials e Stretch, layout A e B). |
| 15/12/2026 | Provato in Live dall'utente (editor, A/B e Morph, note acute, salvataggio nel set, Launchpad, Roto-Control): tutto ok. Completo. |
| 15/12/2026 | LFO a tempo: pulsante **Sync** e menu **Div** (1/1 … 1/32, terzine T, puntate D) nell'intestazione di Mod (layout A) e in basso nel layout B; nelle voci l'LFO è una fase `phasor~ @lock 1` che riceve Hz o il valore di nota (`r ---lfor`, script `*_lfosync.js`). Provato in Live dall'utente: ok. |
| 19/12/2026 | Mockup v2 approvati; v2 costruita: Damp, Width, Drift, spettro da WAV, numeri e valori nell'editor. Motore e analisi controllati fuori da Max, poi device provato in Max: stessi livelli della v1 con i tre comandi a 0, Damp che riparte a ogni nota, Width, WAV nello spettro A o B, file mancante e rumore, layout A e B. CPU con 4 voci: 37 % di un core (34 % la v1), compresa la grafica di Max. Provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretto l'LFO libero: in Max `phasor~` con `@lock 1` resta fermo quando riceve Hz, quindi l'LFO girava solo con Sync. Ora `ad_lfosync.js` accende il lock solo con Sync. In Max l'LFO gira alla frequenza giusta in Hz e a tempo. Provato in Live dall'utente: funziona. |
| 22/12/2026 | v3 (Octave, stretch dell'ottava): mockup approvato, costruita, provata in simulazione e in Max, poi in Live dall'utente: tutto ok. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: una voce riposa quando il suo inviluppo è a 0 (nuovo ingresso 6 del motore); i livelli delle armoniche si aggiornano ogni 512 campioni, così la nota dopo parte come prima. Una voce ferma passa da 1,46% a circa 0,03% di un core (motore tradotto in C++). In Max, vecchia e nuova voce fianco a fianco: stesso attacco, differenza massima −46 dB. Trovato un difetto di prima, non corretto: in Max `snap` non agisce, quindi con Damp la nota non parte a livello pieno ma sale in circa 20 ms. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU, stesso suono: il seno di ogni armonica è un polinomio. In C++ una voce passa da 1,5% a 0,79% di un core, differenza −152 dB; in Max vecchio e nuovo registrati insieme sono uguali. Provato in Live dall'utente: tutto ok. |
