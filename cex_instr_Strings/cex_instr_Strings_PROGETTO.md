# cex_instr_Strings v2 — progetto

Synth Max for Live (instrument) basato sul risonatore di Rings, con eccitazione interna: ogni nota MIDI "pizzica" il risonatore.

**Stato (19/12/2026): v2 completa, provata in Live.** La v1 è completa dal 12/12/2026.

Device gemello: [cex_audio_Resonator](../cex_audio_Resonator/cex_audio_Resonator_PROGETTO.md), lo stesso motore come audio effect. I due device condividono generatore e script dove possibile.

## Motore: `cex.rngs~`

Dal 30/12/2026 è la nostra copia di `vb.mi.rngs~` (sorgente in `cex_externals`), con il modello FM corretto. Studiato dal sorgente (`D:\Musica Elettronica\Strumenti\vb.mi-dev\source\projects\vb.mi.rngs_tilde`).

- 8 ingressi di segnale: 0 audio in (int: 0 = eccitatore interno), 1 Frequency, 2 Structure, 3 Brightness, 4 Damping, 5 Position (float = manopola), 6 V/Oct (int 1 = collegato), 7 Strum (segnale; int 1 = strum esterno).
- 2 uscite: Out e Aux (Rings le usa come uscite "dispari/pari": mescolate diventano uno stereo con Width).
- Messaggi: `model 0..5`, `polyphony 1..4`, `frequency`, `structure`, `brightness`, `damping`, `position` (0..1), `note <midi>` (imposta Frequency come nota), `easter 0/1` (modo "Disastrous Peace": string synth con 6 effetti), `bypass`, `reset`.
- La polifonia è interna: a ogni strum Rings passa alla voce successiva (1, 2 o 4 voci), quindi non serve `poly~`.
- Frequency passa da un filtro passa-basso interno: i cambi di nota hanno un leggero scivolamento naturale.

## Modelli (Model)

| # | Modello | Synth (easter egg) |
|---|---|---|
| 1 | Modal resonator | Formant |
| 2 | Sympathetic strings | Chorus |
| 3 | Inharmonic (modulated) string | Reverb |
| 4 | FM voice | Formant 2 |
| 5 | Sympathetic strings quantized (Chords) | Ensemble |
| 6 | String and reverb | Reverb 2 |

Il nome del modello e i suggerimenti (cosa fanno Structure, Brightness e Position) cambiano con il modello e con Synth, come in MacroVoice. Nel layout B, che ha poco spazio, il nome è corto (es. "2 · Sympa", "S · Ensemble").

## Controlli

| Parametro | Range | Note |
|---|---|---|
| Model | 6 | tab (A), ◀ ▶ e mappa (B) |
| Synth | off/on | modo easter egg |
| Structure, Brightness, Damping, Position | 0–1 | i 4 controlli del risonatore |
| Transp | ±24 st | trasposizione della nota MIDI |
| Fine | ±50 cent | |
| Poly | 1/2/4 | voci interne |
| Velo | 0–1 | quanto la velocity apre Brightness |
| Bend | 0–12 st | estensione del pitch bend |
| Noise | 0–1 | burst di rumore (40 ms) aggiunto al colpo interno, scalato dalla velocity |
| Width | 0–1 | mix Out/Aux: 0 = mono, 1 = Out a sinistra e Aux a destra |
| Level | −70…+6 dB | uscita |

Verificato nel sorgente: il colpo dell'eccitatore interno ha forza fissa (`part.cc`). Per questo il controllo previsto come *Strum* è diventato **Noise**: un burst di rumore mandato all'ingresso audio di Rings, che si somma al colpo interno.

### v2: Exciter · Body

| Parametro | Range | Note |
|---|---|---|
| Exciter | Pluck, Mallet, Bow, Blow | Pluck è il colpo interno di Rings (v1) |
| Exc Tone | 0–1 | timbro dell'eccitatore; per Noise: 0,5 non lo tocca, sotto passa-basso, sopra passa-alto |
| Exc Time | 0–1 | Mallet: contatto 0,2–6 ms; Bow e Blow: attacco 3 ms–1,5 s; Noise: burst di 5–320 ms (0,5 = 40 ms, come nella v1) |
| Body Type | Off, Guitar, Violin, Box | tre passa-banda fissi dopo la corda |
| Body | 0–1 | quantità della cassa |
| Strum | ±120 ms | distanza tra le note di un accordo, + verso l'acuto, − verso il grave |

Con i valori di partenza (Pluck, 0,5, 0,5, Off, 0,5, 0) il suono è quello della v1.

- **Eccitatori** (`other/exciter.genexpr`, davanti all'ingresso audio di Rings): Mallet = una spinta a coseno rialzato; Bow = dente di sega alla frequenza della nota con un po' di instabilità, più rumore d'attrito; Blow = rumore in un passa-banda che segue la nota. Con questi tre Rings passa in "eccitatore esterno" (`int 1` nell'ingresso 0).
- **Ritardo di 40 campioni:** Rings si accorge del colpo 32 campioni dopo l'impulso; l'eccitatore aspetta un po' di più, così non entra mai nella voce della nota prima.
- **Livelli:** tabelle GAIN, SLOPE e TRIM in `other/templates/enginestrings.js`, calcolate compilando il codice di Rings fuori da Max con nove note per modello: i quattro eccitatori stanno in media entro 2 dB da Pluck. Bow spinge il limiter di Rings, quindi viene abbassato dopo (TRIM).
- **Note off:** Bow e Blow smettono quando lasci l'ultima nota suonata. Con Voices 1, se un altro tasto è ancora giù, si torna a quella nota senza un nuovo attacco.
- **Strum:** con un valore diverso da 0 il device aspetta 8 ms per raccogliere l'accordo. Due note distano sempre almeno 12 ms, perché Rings ignora due colpi più vicini di 10 ms.
- **Synth:** con Synth acceso l'eccitatore non si usa, perché Rings lo lascerebbe passare così com'è.
- **Cassa** (`other/body.genexpr`): Guitar 104, 208, 415 Hz; Violin 278, 475, 2600 Hz; Box 160, 590, 1270 Hz. È un'idea nostra, non il modello di uno strumento vero.
- **Snapshot:** i sei controlli nuovi sono in coda; quelli salvati con la v1 si caricano con i valori di partenza.

## Interfaccia

- **A Panel:** Model (6 tab, Synth, nome, suggerimenti) · Resonator (viola: 4 dial, Transp, Fine, Poly) · Play (verde acqua: Velo, Bend, Strum) · Output (grigio: Width, Level, Launchpad, A/B).
- **B Performance:** Model con ◀ ▶ e mappa dei 6 modelli · pad XY Brightness (x) / Damping (y) · voci attive (LED), Launchpad, Velo, Bend · dial Structure, Position, Transp, Fine, Noise, Width, Level.

## Launchpad Mini MK3

- Riga 1: i 6 modelli, Synth, Poly (cicla 1/2/4).
- Righe 2–3: 16 passi di Structure; nel modello Chords corrispondono agli accordi.
- Righe 4–8: tastiera nella scala del Live set, in tutti e due i layout, oppure 40 snapshot.
- Colonna destra: 1 = A/B, 2 = eccitatore successivo (v2), 3–4 = ottava, 6 = tastiera/snapshot, 7 = Clear, 8 = Save.

## Roto-Control (Learn)

- Pagina **Resonator:** Structure, Brightness, Damping, Position, Transp, Fine, Velo, Width.
- Pagina **Play/Out:** Model, Synth, Poly, Noise, Bend, Level.
- Pagina **Exciter/Body:** Exciter, Exc Tone, Exc Time, Noise, Body Type, Body, Strum, Velo.

## Storia

| Data | Cosa |
|---|---|
| 11/12/2026 | Studio di `vb.mi.rngs~`, mockup v1 A/B. |
| 11/12/2026 | v1 costruita con il generatore condiviso; provata in Max: picchi 0,2–0,5 su sei note, La3 = 220,02 Hz, layout A e B. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Layout B: il nome del modello era troppo lungo per il suo spazio e non si leggeva; ora usa un nome corto (es. "2 · Sympa", "S · Ensemble"), anche in cex_audio_Resonator. |
| 19/12/2026 | v2: mockup approvati; costruiti eccitatori, cassa e Strum; livelli misurati fuori da Max, poi device provato in Max: eccitatori, cassa, Strum, layout A e B; con i valori di partenza suona come la v1. Provata in Live dall'utente: funziona. Completo. |
| 30/12/2026 | Corretto il modello FM: con Blow, soprattutto con Tone e Noise alti, il calcolo si rompeva e il suono spariva (31 casi su 200 nelle simulazioni); con Mallet forte alcuni suoni uscivano fino a circa 10 dB più deboli. Il motore passa da `vb.mi.rngs~` a `cex.rngs~`, che ora limita solo il coefficiente del filtro che si rompeva. Simulazioni fuori da Max: nessun caso rotto; Modal, Sympa, Inharm, Chords e Verb identici a prima. Non provato in Max da solo. Provato in Live dall'utente: funziona. |

## Come funziona

- **Altezza:** la manopola Frequency di Rings resta a 0 (tonica = 12) e la nota MIDI arriva come segnale sull'ingresso V/Oct (`nota − 12`); Transp, Fine e pitch bend vanno sull'ingresso FM (±48 semitoni, vale per tutte le voci).
- **Strum:** a ogni nota un impulso (`click~`) sull'ingresso Strum (strum esterno, `int 1`); Rings ha solo il colpo, non il note off.
- **Velocity:** Brightness effettiva = Brightness × (1 − Velo + Velo × velocity/127).
- **Stereo:** L = Out × (1+W)/2 + Aux × (1−W)/2, R simmetrico.

## File

| File | Cosa |
|---|---|
| `cex_instr_Strings.amxd` | il device (instrument) |
| `st_engine.js` | modelli e suggerimenti, altezza, strum, velocity, stereo |
| `st_layout.js` | cambio layout A/B |
| `st_xy.js`, `st_voices.js` | pad XY e LED delle voci (layout B) |
| `st_launchpad.js` | Launchpad Mini MK3 via Live API |
| `other/genera_device.js` | generatore di cex_instr_Strings **e** cex_audio_Resonator |
| `other/exciter.genexpr`, `other/body.genexpr` | i due motori gen~ della v2 |
| `other/templates/enginestrings.js` | eccitatori e Strum, aggiunto solo a `st_engine.js` |
| `other/templates/*.js` | modelli degli script: il generatore li copia come `st_*.js` e `rs_*.js` |
