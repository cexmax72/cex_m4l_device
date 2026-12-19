# cex_audio_Resonator v1 — progetto

Audio effect Max for Live basato su Rings: il segnale della traccia eccita il risonatore (corde, modale, FM…), che "risuona" sulla nota scelta.

**Stato (12/12/2026): completo.** Ultima verifica: v1 provata in Live dall'utente: funziona.

Device gemello: [cex_instr_Strings](../cex_instr_Strings/cex_instr_Strings_PROGETTO.md). Motore, modelli e suggerimenti sono gli stessi: vedi lì.

## Differenze rispetto a cex_instr_Strings

- L'audio della traccia entra in `vb.mi.rngs~` (eccitatore esterno, `int 1` sull'ingresso 0).
- Un audio effect in Live non riceve MIDI: la nota si imposta con **Freq** (dial in note, C-1…G8) e **Fine**, oppure dal Launchpad.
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

## Storia

| Data | Cosa |
|---|---|
| 11/12/2026 | Mockup v1. |
| 11/12/2026 | v1 costruita (generatore in `cex_instr_Strings/other/`); provata in Max con un segnale di prova. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Layout B: nome del modello corto, perché quello lungo non si leggeva (correzione nel generatore condiviso). |

## Come funziona

- **Altezza:** la nota resta "interna" per Rings, perché il rilevamento degli attacchi (Strum Auto) funziona solo così: manopola Frequency = (Freq − 12) / 60, limitata a 0–1, e il resto (più Fine) sull'ingresso FM. Freq copre C0–C6.
- **Strum:** Auto = strum interno di Rings (attacchi del segnale); 1/4, 1/8, 1/16 = strum esterno con un `metro` a tempo con Live (serve il trasporto in Play); Off = strum esterno senza impulsi.
- **Ingresso:** i due canali della traccia sommati e attenuati di 6 dB, poi In; **Dry/Wet** mescola la traccia originale con l'uscita di Rings.
- La tastiera del Launchpad imposta Freq e manda uno strum, che si sente con Strum su 1/4, 1/8, 1/16 o Off; in Auto la nota cambia e suona al prossimo attacco.

## File

| File | Cosa |
|---|---|
| `cex_audio_Resonator.amxd` | il device (audio effect) |
| `rs_engine.js`, `rs_layout.js`, `rs_xy.js`, `rs_voices.js`, `rs_launchpad.js` | script generati dai modelli in `cex_instr_Strings/other/templates` |
