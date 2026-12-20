# cex_instr_Pulsar — progetto

Instrument a "pulsar synthesis" per Ableton Live 12 Suite (Max 9), versione 1. Il suono è un treno di impulsi brevissimi, i *pulsaret*: la velocità del treno dà la nota, la frequenza dentro ogni impulso dà il timbro. Se il treno rallenta, la nota diventa un ritmo.

Il modello è quello di Curtis Roads, *Microsound*, cap. 4. Motore, forme d'onda e grafica sono scritti da noi.

**Stato:** completo, confermato dall'utente in Live.

## Layout

**A – Panel**

![Layout A](../docs/img/cex_instr_Pulsar_A.png)

**B – Performance**

![Layout B](../docs/img/cex_instr_Pulsar_B.png)

## Pulsaret

- **Onda:** Sine, Triangle, Saw, Square, Sinc, Fold, Noise e User. User è un ciclo preso dal punto più forte di un file trascinato su **Drop WAV**; il file resta salvato con il set.
- **Inviluppo dell'impulso:** Rect, Gauss, Decay, Attack, Triangle, FOF.
- **Cycles:** quanti cicli contiene ogni impulso (0,5–64). Pochi cicli danno una formante larga, molti cicli una formante stretta.
- **Skew** sposta il centro dell'inviluppo. **Bend** fa scendere o salire la frequenza dentro l'impulso.
- **Overlap:** a 0 un impulso finisce prima del successivo, a 1 può durare fino a 3,5 periodi. L'inviluppo si accorcia, non viene tagliato.

## Formants

- Tre formanti con **Freq**, **Level** e **Pan**, ognuna con il suo treno.
- **Shift** le sposta insieme, **Spread** le allontana o le avvicina, **Track** decide quanto seguono la nota.
- **Detune** scorda i tre treni fra loro, fino a circa 50 centesimi.
- **Vowel:** 0 = le frequenze dei dial; da 1 a 5 le vocali A, E, I, O, U, con i passaggi intermedi.
- **Tone:** più scuro o più chiaro.

## Train e Mask

- **Tone:** la nota dà la velocità del treno. **Rhythm:** la dà **Rate** (0,1–60 Hz) o, con **Sync**, un valore da 1/64 a 1 battuta agganciato alla posizione di Live; la nota traspone le formanti.
- **Sweep** e **Time:** il treno parte fino a 6 ottave sopra o sotto e arriva alla sua velocità nel tempo scelto.
- **Jitter:** periodi irregolari.
- **Burst** e **Rest:** quanti impulsi suonano e quanti tacciono. **Random** ne toglie a caso. **Channel** li alterna fra sinistra e destra.

## Motion · Amp e Out

- **LFO** (in Hz o a tempo) e **Env** muovono le formanti in ottave; ADSR del volume. Non c'è un filtro: il timbro lo fanno le formanti.
- Fino a 8 voci, Glide, Coarse, Fine, Level. Pitch bend ±2 semitoni.

## Layout B

Le tre formanti si trascinano: in orizzontale la frequenza, in verticale il livello. Con Vowel a 1 o più la frequenza la decide la vocale. Il cursore Rate, con Sync acceso, sceglie il valore di nota. **Freeze** ferma l'LFO e ripete gli ultimi 16 valori casuali; **Scatter** crea un timbro a caso.

## Launchpad Mini MK3

| Pad | Funzione |
|---|---|
| Riga 1 | le otto forme d'onda |
| Righe 2–3 | layout A: Shift (un'ottava per pad) e Cycles; layout B: Burst (1–8) e Rest (0–7) |
| Righe 4–8 | tastiera nella scala di Live, o 40 snapshot |
| Colonna destra | 1 layout A/B, 2 Freeze, 3–4 ottava, 5 Scatter, 6 tastiera/snapshot, 7 Clear, 8 Save |

Gli snapshot non contengono Level.

## Roto-Control (Learn)

- **Pulsaret:** Wave, Envelope, Cycles, Skew, Bend, Overlap, Vowel, Tone.
- **Formants:** Freq 1–3, Shift, Level 1–3, Spread.
- **Pan · Track:** Pan 1–3, Track, Detune, Sync e Div dell'LFO, Glide.
- **Train:** Train, Rate, Sync, Div, Sweep, Time, Jitter, Freeze.
- **Mask · Motion:** Burst, Rest, Random, Channel, Rate dell'LFO, LFO, Decay, Env.
- **Amp · Out:** ADSR, Voices, Coarse, Fine, Level.

## Come evita clic e aliasing

- Ogni impulso parte nel punto esatto chiesto dal treno, anche a metà fra due campioni, e i suoi bordi durano almeno 6 campioni.
- Ogni onda è scritta in 17 livelli, mezza ottava di armoniche l'uno dall'altro: l'impulso legge quello adatto alla sua frequenza.
- I controlli del timbro si leggono quando nasce un impulso, quindi non fanno rumore quando si muovono.

## File

- `cex_instr_Pulsar.amxd`: il device, scritto da `other/genera_device.js` insieme agli script `pl_*.js` (modelli in `other/templates/`).
- `other/pulsar.genexpr`: il motore gen~, 8 voci per 3 treni in un solo oggetto. `notes.genexpr`, `notes_run.genexpr`: ricezione delle note, come in `cex_instr_Ambient`.
- `pl_tables.js`: onde, inviluppi, vocali e lettura del WAV. `pl_train.js`, `pl_mask.js`, `pl_spec.js`: impulsi, maschera e formanti (dallo stesso modello `view.js`).

## Prove

- **Simulazione:** intonazione a 0 centesimi dalla nota 33 alla 96, a 48 e 96 kHz. Aliasing: componente peggiore fra −67 e −105 dB alle note 45 e 69, fra −53 e −84 dB alle note 87 e 100. Verificati ritmo, Burst e Rest, aggancio a Live, Sweep, Freeze, furto di voci e valori estremi con 8 voci: nessun errore.
- **Max:** registrati un accordo di 8 note e un ritmo a tempo con maschera; console senza errori. Con 8 voci il motore usa circa il 4 % di un core.
- **Live:** suonato dal Conductor in Tone e in Rhythm con Sync; formanti, cursori, onde, Freeze e Scatter con il mouse; un campione trascinato dal browser, set salvato e riaperto con onda e impostazioni al loro posto.
- **Da provare con l'hardware:** Launchpad e Roto-Control.

## Storia

| Data | Evento |
|---|---|
| 20/12/2026 | Mockup approvato. v1 costruita e provata in simulazione, in Max e in Live. |
| 20/12/2026 | Confermata dall'utente in Live: completa. |
