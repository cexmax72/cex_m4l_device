# cex_audio_ModalFx v3 — progetto

Audio effect Max for Live basato sul risonatore di Elements: qualunque traccia eccita un risonatore modale (64 modi) e un banco di guide d'onda "ad arco", accordati su una nota.

**Stato (21/12/2026): completo.** Ultima verifica: v3 provata in Max e in Live: funziona. La v1 in Max con impulsi in ingresso: suona su tutti e due i canali, nessun errore in console.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_Reverb](../cex_audio_Reverb/cex_audio_Reverb_PROGETTO.md), [cex_audio_CrossMod](../cex_audio_CrossMod/cex_audio_CrossMod_PROGETTO.md).

## Motore: vb.mi.reson~

- Port di Volker Böhm del risonatore di Elements (codice MIT di Émilie Gillet). Compilato su Windows senza modifiche (l'opzione `-framework Accelerate` del CMakeLists, solo per Mac, dà un avviso del linker ed è ignorata).
- Un ingresso mono, due uscite (centro ± lato × spread) con un soft limiter.
- Messaggi: `frequency` (Hz, 8–15000), `geometry`, `brightness`, `damping`, `position`, `spread` (0–1), `mode` (0 = entrambi, 1 = modale, 2 = guide d'onda), `xfade` (dosaggio tra le due parti).
- Geometry, Brightness, Damping e Frequency ricalcolano i filtri dei 64 modi a ogni messaggio; Position no.
- Livello misurato: impulsi a 0.4 → circa 0.6–0.67.

## Controlli

| Sezione | Controlli |
|---|---|
| Resonator | Mode (Both, Modal, Bowed), Geometry, Bright, Damping, Position, Freq (nota, C0…C6), Fine (±50 cent), Blend, Width |
| Motion | Sync, Rate (0.02–10 Hz), Div (1/1…1/32, T, D), Amount (LFO su Position) |
| Input | In (−24…+12 dB), Env>Damp (±1) |
| Output | Dry/Wet, Level (−24…+6 dB) |
| MIDI From (v2) | On, traccia e punto di uscita, Transp (±24 st), Glide (0–2000 ms) |

## Come funziona

- **Ingresso:** (L + R) / 2 × In → `vb.mi.reson~`. Elements ha un solo ingresso, lo stereo viene dallo spread del risonatore (Width).
- **Freq:** nota + Fine in cent → Hz (`440 · 2^((n + c/100 − 69)/12)`) → messaggio `frequency`. Un audio effect non riceve MIDI dalla propria traccia: la nota si sceglie con la manopola (o dal Launchpad, riga 1) oppure, dalla v2, arriva da un'altra traccia.
- **Motion:** un LFO sinusoidale (`phasor~`, libero o a tempo con `lock 1`, come in cex_audio_Filter) somma ±Amount/2 a Position; il risultato è letto ogni 20 ms (`snapshot~`) e mandato come `position`. **Con Sync l'LFO segue il trasporto di Live: a trasporto fermo resta fermo.**
- **Env>Damp:** inviluppo del segnale in ingresso (|L| + |R|, `slide~`) × Env>Damp sommato a Damping, letto ogni 30 ms. Positivo: i colpi forti allungano la coda; negativo: la accorciano.
- **Uscita:** Dry/Wet lineare tra la traccia e il risonatore, poi Level.

## v2: MIDI From (note di un'altra traccia)

Il device è largo 784 pixel: il pannello nuovo è a destra, uguale nei due layout, e il resto non si è spostato.

- **Ricezione:** `live.routing` sulla porta `midi_inputs` e `midiin`, nel modulo comune `cex_audio_Filter/other/midifrom.js`.
- **Una nota alla volta:** `mf_midi.js` tiene l'ultima nota suonata; quando la lasci torna quella ancora tenuta, altrimenti l'altezza resta. Finché non arriva una nota vale Freq.
- **Glide:** `line` in semitoni, un passo ogni 10 ms, poi `mtof` e `frequency`. Transp e Fine agiscono subito.
- **MIDI spento:** la frequenza di Freq e Fine passa invariata, come nella v1. La nota MIDI non muove la manopola Freq.
- **Parametri nuovi:** MIDI, Transp, Glide. Negli snapshot sono in fondo: quelli della v1 si caricano con MIDI spento.
- **Launchpad:** colonna destra 2 = MIDI.
- **Roto-Control:** pagina *MIDI* (MIDI, Transp, Glide, Geometry, Damping, Position, Dry/Wet, Level).
- **Rimasti fuori:** i materiali della proposta (barra, piastra, membrana, campana, tubo), fatti nella v3.

## v3: Material, Inharm e Custom

Il device è largo 936 pixel: il pannello *Material* è a destra, uguale nei due layout.

- **Script `mf_material.js`** (scritto a mano). I messaggi di Geometry, Bright, Damping e della frequenza (Freq, Fine o MIDI From) passano da lì.
  - Con **Elements** li manda a `vb.mi.reson~` come sono: suona come la v2.
  - Con un **materiale** calcola i 64 modi e li manda con `setFreqs`, `setGains` e `setQs`, messaggi che `vb.mi.reson~` ha già. Il motore non cambia.
  - Tornando a Elements rimanda i volumi di Elements (0,25) e poi frequenza, Geometry, Bright e Damping, così il motore ricalcola i suoi modi.
- **Tabelle** (rapporti rispetto al primo modo):
  - **Bar:** barra libera agli estremi, (radice / 4,730)² delle soluzioni di cos x · cosh x = 1: 1, 2,76, 5,40, 8,93, 13,34…
  - **Plate:** piastra circolare fissata al bordo, (k·a / 3,196)² dei valori di Leissa: 1, 2,08, 3,42, 3,89, 5,00…
  - **Membrane:** pelle circolare ideale, zeri delle funzioni di Bessel / 2,405: 1, 1,59, 2,14, 2,30, 2,65…
  - **Bell:** campana da chiesa accordata: 0,5 (hum), 1, 1,2, 1,5, 2, 2,5, 2,67, 3, 4…
  - **Tube:** tubo chiuso da un lato: armoniche dispari 1, 3, 5… 31.
  - I volumi della tabella scendono con il numero del modo (un esempio scelto da noi: le fonti danno solo le frequenze).
- **Inharm:** ogni rapporto diventa rapporto^(1 + 0,15 · Inharm).
- **Durate (Q):** la formula di Elements (`Resonator::ComputeFilters`): q = 500 · 10^(3,2 · Damping), Q = 1 + f/sr · q, con la perdita di Bright a ogni modo; la perdita in più dei modi alti è quella di Geometry 0,5.
- **Volume:**
  - i filtri di `vb.mi.reson~` non sono normalizzati: l'energia di un modo va come guadagno² · Q · f;
  - lo script sceglie i guadagni perché ogni modo abbia il volume della tabella e tutti insieme metà dell'energia di Elements sulla stessa nota (3 dB sotto: pochi modi forti sembrano più forti);
  - i guadagni del motore arrivano solo a 1: quello che manca (al massimo +30 dB) lo rimette un `*~` dopo il risonatore.
- **Damping:** arriva ogni 30 ms (con Env>Damp). Lo script ricalcola solo i Q, e solo quando il valore cambia.
- **Custom:**
  - il WAV trascinato su `live.drop` (parametro di tipo file, come in TableOsc) va in un `buffer~`;
  - lo script somma gli spettri di 6 finestre nel primo secondo dopo l'attacco e prende i 32 picchi più forti tra 40 Hz e 16 kHz, a distanza di almeno il 3 %;
  - i rapporti sono rispetto al picco più basso tra quelli forti;
  - i modi sono salvati con il set in un `pattr` nascosto (`mf_custom`), quindi il file non serve più;
  - senza file, Custom usa 16 armoniche.
- **Riquadro `mf_modes.js`:** i modi sulla scala delle ottave (0,5…32 volte la nota), alti come il loro volume.
- **Id degli oggetti:** quelli nuovi hanno id da 2001 (`P.hi = 3` nel generatore); quelli della v1 e della v2 restano uguali.
- **Snapshot:** Material e Inharm in fondo; quelli della v1 (17 valori) e della v2 (20) si caricano con Elements e Inharm 0.
- **Launchpad:** il terzo tasto della colonna destra passa al materiale successivo. Il secondo, previsto nella scheda, è già MIDI From.
- **Roto-Control:** pagina *Material* (Material, Inharm, Damping, Bright, Position, Freq, Glide, Dry/Wet).
- **Provato in Max** (colpi di rumore ogni mezzo secondo, nota 130,8 Hz):
  - Bar dà 132, 361, 708, 1168, 1747, 2436 Hz (attesi 131, 361, 707, 1168, 1745, 2438);
  - Bell 65, 132, 156, 196, 261 Hz;
  - con Inharm +0,5 i modi si spostano come previsto;
  - Custom con un WAV di prova a 6 parziali trova 6 modi, alle frequenze giuste;
  - volume: Elements −15,7 dB, Bar −17,4, Bell −15,0;
  - nessun NaN, nessun errore, CPU 1–4 %.
- **Fonti:**
  - [BYU, modi della barra libera](https://physics.byu.edu/docs/publication/3137)
  - [Illinois PHYS406, membrana circolare](https://timan.cs.illinois.edu/pdfjs_csintro//static/slides/PHYS406/P406POM_Lect4_Part2/PHYS406---P406POM_Lect4_Part2---slide2.pdf)
  - [Rossing et al. 1983, piastre circolari](https://www.phys.unsw.edu.au/music/people/publications/Rossingetal1983.pdf)
  - [Fletcher 1993, campane](https://www.phys.unsw.edu.au/music/people/publications/Fletcher1993a.pdf)
  - [Csound, rapporti modali misurati](https://csounds.com/resources/modalFreqs.html)

## Interfaccia

- **A Panel:** Resonator · Motion · Input · Output.
- **B Performance:** pad XY Geometry × Position (il cerchio = profondità dell'LFO), fader Bright, Damp, Blend, Mix, Mode, Freq, Width, Level, Amount, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: Both, Modal, Bowed, Sync, Freq C0 / C1 / C2 / C3 (nomi delle note come in Live).
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Geometry × Position (layout A) oppure 40 snapshot (layout B).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.

## Roto-Control (Learn)

- Pagina **Resonator:** Geometry, Bright, Damping, Position, Freq, Fine, Mode, Blend.
- Pagina **Motion · Out:** Rate, Div, Amount, In, Env>Damp, Width, Dry/Wet, Level.

## File

| File | Cosa |
|---|---|
| `cex_audio_ModalFx.amxd` | il device (audio effect) |
| `mf_layout.js`, `mf_xy.js`, `mf_mix.js`, `mf_snaps.js`, `mf_launchpad.js`, `mf_lfo.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |
| `mf_midi.js` | note di MIDI From (v2, scritto a mano: non è generato) |
| `mf_material.js`, `mf_modes.js` | materiali, Inharm, Custom e il riquadro dei modi (v3, scritti a mano) |
| `../cex_audio_Filter/other/genera_device.js` | generatore (`node genera_device.js modalfx`) |

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.reson~`; mockup A/B approvati; v1 costruita con il generatore degli audio effect e provata in Max. |
| 12/12/2026 | Provata in Live: funziona. |
| 19/12/2026 | v2 (MIDI From): mockup approvato, costruita. In Max con rumore in ingresso: note, ritorno alla nota tenuta, Glide e Transp danno le altezze giuste, il Glide non fa scatti; con MIDI spento torna Freq. Snapshot della v1 caricati correttamente. Poi provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | Corretto l'LFO libero: in Max `phasor~` con `@lock 1` resta fermo quando riceve Hz, quindi l'LFO girava solo con Sync. Ora `mf_lfo.js` accende il lock solo con Sync. In Max l'LFO gira alla frequenza giusta in Hz e a tempo. Provato in Live dall'utente: funziona. |
| 21/12/2026 | v3 (Material, Inharm, Custom): mockup approvato, costruita. In Max i modi di Bar e Bell cadono alle frequenze attese, Custom trova i parziali di un WAV di prova, il volume resta vicino a Elements; snapshot della v1 e della v2 e Launchpad provati in simulazione. |
| 21/12/2026 | v3 provata in Live dall'utente: tutto ok. Completo. |
