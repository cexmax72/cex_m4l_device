# cex_instr_Strings v1 — progetto

Synth Max for Live (instrument) basato sul risonatore di Rings, con eccitazione interna: ogni nota MIDI "pizzica" il risonatore.

**Stato (12/12/2026): completo.** Ultima verifica: v1 provata in Live dall'utente: funziona.

Device gemello: [cex_audio_Resonator](../cex_audio_Resonator/cex_audio_Resonator_PROGETTO.md), lo stesso motore come audio effect. I due device condividono generatore e script dove possibile.

## Motore: `vb.mi.rngs~`

Studiato dal sorgente (`X:\Strumenti\vb.mi-dev\source\projects\vb.mi.rngs_tilde`).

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

## Interfaccia

- **A Panel:** Model (6 tab, Synth, nome, suggerimenti) · Resonator (viola: 4 dial, Transp, Fine, Poly) · Play (verde acqua: Velo, Bend, Strum) · Output (grigio: Width, Level, Launchpad, A/B).
- **B Performance:** Model con ◀ ▶ e mappa dei 6 modelli · pad XY Brightness (x) / Damping (y) · voci attive (LED), Launchpad, Velo, Bend · dial Structure, Position, Transp, Fine, Noise, Width, Level.

## Launchpad Mini MK3

- Riga 1: i 6 modelli, Synth, Poly (cicla 1/2/4).
- Righe 2–3: 16 passi di Structure; nel modello Chords corrispondono agli accordi.
- Righe 4–8: tastiera nella scala del Live set, in tutti e due i layout, oppure 40 snapshot.
- Colonna destra: 1 = A/B, 3–4 = ottava, 6 = tastiera/snapshot, 7 = Clear, 8 = Save.

## Roto-Control (Learn)

- Pagina **Resonator:** Structure, Brightness, Damping, Position, Transp, Fine, Velo, Width.
- Pagina **Play/Out:** Model, Synth, Poly, Noise, Bend, Level.

## Storia

| Data | Cosa |
|---|---|
| 11/12/2026 | Studio di `vb.mi.rngs~`, mockup v1 A/B. |
| 11/12/2026 | v1 costruita con il generatore condiviso; provata in Max: picchi 0,2–0,5 su sei note, La3 = 220,02 Hz, layout A e B. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Layout B: il nome del modello era troppo lungo per il suo spazio e non si leggeva; ora usa un nome corto (es. "2 · Sympa", "S · Ensemble"), anche in cex_audio_Resonator. |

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
| `other/templates/*.js` | modelli degli script: il generatore li copia come `st_*.js` e `rs_*.js` |
