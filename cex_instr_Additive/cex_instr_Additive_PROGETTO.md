# cex_instr_Additive v1 — progetto

Instrument Max for Live con **sintesi additiva**: 32 armoniche il cui volume si disegna col mouse, in due spettri (A e B) tra cui si passa con Morph. Non viene da Mutable Instruments: il motore è scritto da noi in gen~, con lo stesso stile e gli stessi controller degli altri instrument. Idea dal capitolo 5 di Eric Lyon (*Designing Audio Objects for Max/MSP and Pd*, `oscil~`), con l'anti-aliasing del capitolo 9 di Wakefield e Taylor (*Generating Sound & Organizing Time*).

**Stato (15/12/2026): v1 completa, provata in Live dall'utente: funziona.**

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

Layout B: editor grande, fader Morph, Tilt e Odd/Even, e LFO Rate, LFO>Mor, Env>Mor, Env>Tilt, Stretch, Attack, Release, Transp, Velo, Level.

## Controller

- **Launchpad Mini MK3:**
  - riga 1: pad 1–6 le forme Saw … Rand (sullo spettro in modifica), pad 7 Edit (acceso = B), pad 8 A → B;
  - righe 2–4: fader Morph, Tilt e Odd/Even;
  - righe 5–8: tastiera nella scala del set, in tutti e due i layout; il tasto scena 6 la scambia con i 32 snapshot.
- **Roto-Control:** pagina *Shape* (Morph, Tilt, Odd/Even, Stretch, Partials, Env>Mor, LFO>Mor, Level) e pagina *Mod · Amp* (Env A, Env D, Env>Tilt, LFO Rate, Attack, Decay, Release, Transp).

## Generatore

Configurazione `ADD` in `cex_instr_TideOsc/other/genera_device.js` (`node genera_device.js additive`), modello dell'editor in `templates/adedit.js`. Le modifiche si fanno lì, non a mano in Max.

## Storia

| Data | Cosa |
|---|---|
| 15/12/2026 | Mockup A/B approvati; v1 costruita e provata in Max (suono, preset, Partials e Stretch, layout A e B). |
| 15/12/2026 | Provato in Live dall'utente (editor, A/B e Morph, note acute, salvataggio nel set, Launchpad, Roto-Control): tutto ok. Completo. |
| 15/12/2026 | LFO a tempo: pulsante **Sync** e menu **Div** (1/1 … 1/32, terzine T, puntate D) nell'intestazione di Mod (layout A) e in basso nel layout B; nelle voci l'LFO è una fase `phasor~ @lock 1` che riceve Hz o il valore di nota (`r ---lfor`, script `*_lfosync.js`). Provato in Live dall'utente: ok. |
