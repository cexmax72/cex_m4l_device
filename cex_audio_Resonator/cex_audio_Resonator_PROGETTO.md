# cex_audio_Resonator v2 — progetto

Audio effect Max for Live basato su Rings: il segnale della traccia eccita il risonatore (corde, modale, FM…), che "risuona" sulla nota scelta.

**Stato (19/12/2026): completo.** Ultima verifica: v2 provata in Max e in Live: funziona.

Device gemello: [cex_instr_Strings](../cex_instr_Strings/cex_instr_Strings_PROGETTO.md). Motore, modelli e suggerimenti sono gli stessi: vedi lì.

## Differenze rispetto a cex_instr_Strings

- L'audio della traccia entra in `vb.mi.rngs~` (eccitatore esterno, `int 1` sull'ingresso 0).
- Un audio effect in Live non riceve MIDI dalla propria traccia: la nota si imposta con **Freq** (dial in note, C-1…G8) e **Fine**, oppure dal Launchpad. Dalla v2 può arrivare da un'altra traccia (MIDI From, sotto).
- **Strum:** Auto = Rings rileva gli attacchi del segnale (strum interno); 1/4, 1/8, 1/16 = strum a tempo con Live; Off = risonanza continua senza nuovi strum.
- Sezione **Exciter** al posto di Play: In (±18 dB), Dry/Wet, Strum.

## Controlli

Model, Synth, Structure, Brightness, Damping, Position, Freq, Fine, Poly, In, Dry/Wet, Strum (Auto, 1/4, 1/8, 1/16, Off), Width, Level.

## Interfaccia

- **A Panel:** Model · Resonator (4 dial, Freq, Fine, Poly) · Exciter (In, Dry/Wet, Strum) · Output (Width, Level, Launchpad, A/B).
- **B Performance:** come cex_instr_Strings, con In e Dry/Wet al posto di Velo e Bend.

## Launchpad Mini MK3

- Riga 1: i 6 modelli, Synth, Poly.
- Righe 2–3: 16 passi di Structure (accordi nel modello Chords).
- Righe 4–8: tastiera in scala che imposta **Freq** e fa uno strum, in tutti e due i layout, oppure 40 snapshot.
- Colonna destra: 1 = A/B, 3–4 = ottava, 6 = tastiera/snapshot, 7 = Clear, 8 = Save.

## Roto-Control (Learn)

- Pagina **Resonator:** Structure, Brightness, Damping, Position, Freq, Fine, Dry/Wet, Width.
- Pagina **Exciter/Out:** Model, Synth, Poly, In, Strum, Level.

## v2: MIDI From (note di un'altra traccia)

Il device è largo 784 pixel: il pannello nuovo è a destra, uguale nei due layout, e il resto non si è spostato.

- **Ricezione:** `live.routing` sulla porta `midi_inputs` riempie i due menu, `midiin` riceve le note. Il pannello è nel modulo comune `cex_audio_Filter/other/midifrom.js`, usato anche da cex_audio_ModalFx.
- **Un Rings per nota:** Rings manda l'audio in ingresso a una voce sola per volta, quindi un accordo tenuto non risuonerebbe. Con MIDI acceso il Rings principale passa a una voce e gli altri tre sono `poly~ rs_voice 1`, spenti (`mute`) quando non servono. Voices = quante note insieme.
- **Voci:** una nota nuova prende la voce lasciata libera da più tempo, altrimenti ruba la più vecchia; quando lasci un tasto torna la nota ancora tenuta che aveva perso la voce.
- **Gate:** chiude l'ingresso del risonatore in 15 ms, la risonanza finisce secondo Damping. Senza Gate le note lasciate restano fino alla nota successiva.
- **Livello:** l'ingresso di ogni nota è 1/√N.
- **Strum:** con MIDI acceso ogni nota fa uno strum (serve al modo Synth); 1/4, 1/8 e 1/16 lo ripetono su tutte le note che suonano.
- **Freq non si muove:** la nota MIDI non tocca la manopola, così non scrive automazione. Transp si somma alle note, Fine vale sempre.
- **MIDI spento:** lo script manda a Rings gli stessi messaggi della v1 (20 sequenze casuali confrontate).
- **Parametri nuovi:** MIDI, Gate, Transp. Negli snapshot sono in fondo: quelli della v1 si caricano con MIDI spento.
- **Launchpad:** colonna destra 2 = MIDI, 5 = Gate; con MIDI acceso la tastiera suona le note, anche accordi.
- **Roto-Control:** pagina *MIDI* (MIDI, Gate, Transp, Poly, Structure, Damping, Dry/Wet, Level).
- **Rimasto fuori:** il modello Comb della proposta.

## Storia

| Data | Cosa |
|---|---|
| 11/12/2026 | Mockup v1. |
| 11/12/2026 | v1 costruita (generatore in `cex_instr_Strings/other/`); provata in Max con un segnale di prova. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Layout B: nome del modello corto, perché quello lungo non si leggeva (correzione nel generatore condiviso). |
| 19/12/2026 | v2 (MIDI From): mockup approvato, costruita. In Max con rumore in ingresso: un accordo di tre note dà le tre altezze giuste, Gate e nota sostituita funzionano, con MIDI spento torna il suono della v1. Snapshot della v1 caricati correttamente. Poi provata in Live dall'utente: funziona. Completo. |

## Come funziona

- **Altezza:** la nota resta "interna" per Rings, perché il rilevamento degli attacchi (Strum Auto) funziona solo così: manopola Frequency = (Freq − 12) / 60, limitata a 0–1, e il resto (più Fine) sull'ingresso FM. Freq copre C0–C6.
- **Strum:** Auto = strum interno di Rings (attacchi del segnale); 1/4, 1/8, 1/16 = strum esterno con un `metro` a tempo con Live (serve il trasporto in Play); Off = strum esterno senza impulsi.
- **Ingresso:** i due canali della traccia sommati e attenuati di 6 dB, poi In; **Dry/Wet** mescola la traccia originale con l'uscita di Rings.
- La tastiera del Launchpad imposta Freq e manda uno strum, che si sente con Strum su 1/4, 1/8, 1/16 o Off; in Auto la nota cambia e suona al prossimo attacco.

## File

| File | Cosa |
|---|---|
| `cex_audio_Resonator.amxd` | il device (audio effect) |
| `rs_engine.js`, `rs_layout.js`, `rs_xy.js`, `rs_voices.js`, `rs_launchpad.js` | script generati dai modelli in `cex_instr_Strings/other/templates` (la parte MIDI è `enginemidi.js`) |
| `rs_voice.maxpat` | un Rings in più, per le note oltre la prima (v2) |
