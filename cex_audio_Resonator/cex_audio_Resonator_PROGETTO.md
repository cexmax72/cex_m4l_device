# cex_audio_Resonator v4 — progetto

Audio effect Max for Live basato su Rings: il segnale della traccia eccita il risonatore (corde, modale, FM…), che "risuona" sulla nota scelta.

**Stato (22/12/2026): completo.** Ultima verifica: v4 (Material) provata in Max e in Live: funziona.

Device gemello: [cex_instr_Strings](../cex_instr_Strings/cex_instr_Strings_PROGETTO.md). Motore, modelli e suggerimenti sono gli stessi: vedi lì.

## Differenze rispetto a cex_instr_Strings

- Dalla v4 il motore è `cex.rngs~`, la nostra copia di `vb.mi.rngs~` con la tabella dei modi (sorgente in `cex_externals`). Dal 30/12/2026 lo usa anche cex_instr_Strings.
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
- **Rimasto fuori:** il modello Comb della proposta (fatto nella v3, sotto).

## v3: il modello Comb

Settimo modello del tab **Model**, solo in questo device. Non è un modello di Rings: è un `gen~` con 2 voci di 4 filtri a pettine ("corde") accordate su un accordo, portato dal Resonestor del firmware Parasites per Clouds (codice di Émilie Gillet, licenza MIT: la nota di copyright è nel codice del `gen~`). Il generatore del codice è `cex_instr_Strings/other/comb.js`.

- **Come suona:** ogni attacco passa all'altra voce, che parte con un colpo di rumore filtrato; la voce di prima continua a suonare con le impostazioni che aveva. Ogni corda ha due prese (al periodo e al periodo per Harm), un passa-basso, un passa-banda, un passa-alto e un limitatore morbido.
- **Le manopole di Rings in Comb:**
  - **Structure:** l'accordo, uno dei 17 della tabella del Resonestor; tra due accordi c'è una breve sfumatura, poi l'accordo resta fermo. Sopra i controlli compaiono le note e gli intervalli.
  - **Brightness:** il timbro: sotto la metà chiude il passa-basso, sopra la metà stringe il passa-banda.
  - **Damping:** la durata, da 0,05 s a 20 s (tempo di decadimento a −60 dB).
  - **Position:** il colpo di rumore: a sinistra lungo e scuro, a destra corto e chiaro.
- **Pannello Comb** (a destra):
  - **Scatter:** le corde 2, 3 e 4 ricevono l'ingresso in ritardo, con ritardi casuali scelti a ogni attacco (fino a circa 125 ms).
  - **Harm** (−1…+1): il rapporto della seconda presa, da metà a doppio del periodo; a 0 è all'unisono.
  - **Drive:** la lunghezza delle corde trema a caso, sempre più forte.
  - **Stereo:** sopra la metà apre le corde a destra e sinistra, sotto la metà mette le due voci sui due lati.
  - **Freeze:** la voce attiva suona all'infinito (anello senza perdite) e non riceve più ingresso; gli attacchi non cambiano voce.
- **Attacchi:** Strum Auto = rilevatore di attacchi dentro il `gen~` (inviluppo veloce sopra il doppio di quello lento, poi una pausa di 80 ms); 1/4, 1/8, 1/16 = a tempo; con MIDI From ogni nota nuova accorda e fa partire un attacco. Voices non conta in Comb.
- **Altezza:** Freq + Fine, oppure l'ultima nota di MIDI From (con Transp).
- **Passaggio:** passando a Comb l'ingresso di Rings si chiude in 30 ms e la sua coda si spegne da sola; tornando a un modello di Rings succede il contrario.
- **Tab Model:** 9 celle su 3 righe, le ultime due vuote (un `live.tab` va su più righe solo se il numero di voci si divide per le righe); un clic su una cella vuota lascia il modello di prima.
- **Launchpad:** il sesto tasto della riga 1 alterna Verb e Comb (ambra quando è Comb).
- **Roto-Control:** pagina *Comb* (Structure, Damping, Position, Scatter, Harm, Drive, Stereo, Dry/Wet).
- **Snapshot:** quelli salvati con la v1 e con la v2 si caricano; i controlli nuovi prendono i valori iniziali.

## v4: Material

Menu di otto materiali per il modello Modal, nel pannello a destra. Material e Comb si danno il cambio nello stesso posto: con Comb si vede Comb, con gli altri modelli Material (grigio se il modello non è Modal, o con Synth).

- **Dati** (`cex_instr_ModalVoice/other/materials.js`, comune ai due device): per ogni modo il rapporto con la nota, il livello e la durata. I rapporti vengono dalla [tabella dei modi di Csound](https://csound.com/manual/misc/modalfreq/); Church bell da Fletcher 1993 come in cex_audio_ModalFx; Trumpet marine è la serie armonica. Livelli e durate sono nostri, non misurati.
- **Motore:** l'external riceve `modes <rapporto livello durata …>` e `buzz <0–1>`. Senza numeri usa la formula di prima: 27 confronti fuori da Max con il codice originale danno uscite identiche.
- **Inharm:** ogni rapporto è elevato a 1 + 0,15 × Inharm. Passa dall'ingresso di Structure, dove 0,5 = rapporti della tabella; per questo con un materiale Structure è grigia.
- **Buzz:** solo Trumpet marine, un ponticello che batte: aggiunge armoniche acute quando la corda vibra forte.
- **Voci in più:** i modi vanno anche ai tre `poly~ rs_voice`, quindi gli accordi di MIDI From hanno il materiale. Con Voices a 2 o 4 Rings usa meno modi per voce.
- **Launchpad:** Modal premuto di nuovo = materiale dopo (ambra con un materiale); le righe 2–3 regolano Inharm, con lo 0 al centro.
- **Roto-Control:** pagina *Material* (Material, Inharm, Buzz, Damping, Brightness, Position, Dry/Wet, Level).
- **Snapshot:** quelli della v1, v2 e v3 si caricano con Material su Off.

## Storia

| Data | Cosa |
|---|---|
| 11/12/2026 | Mockup v1. |
| 11/12/2026 | v1 costruita (generatore in `cex_instr_Strings/other/`); provata in Max con un segnale di prova. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Layout B: nome del modello corto, perché quello lungo non si leggeva (correzione nel generatore condiviso). |
| 21/12/2026 | v3 (modello Comb): mockup approvato, costruita. In Max con colpi di rumore: le altezze dell'accordo sono quelle attese entro il 2 % (accordo maggiore su C2: picchi a 167, 196, 258 Hz per 165, 196, 262), Freeze tiene il suono fermo per 4 s, Stereo apre il canale destro e sinistro, il ritorno a Modal funziona. Nessun NaN, CPU circa 8–10 %. Snapshot di 14, 17 e 22 valori caricati (simulazione). Poi provata in Live dall'utente: funziona. Completo. |
| 19/12/2026 | v2 (MIDI From): mockup approvato, costruita. In Max con rumore in ingresso: un accordo di tre note dà le tre altezze giuste, Gate e nota sostituita funzionano, con MIDI spento torna il suono della v1. Snapshot della v1 caricati correttamente. Poi provata in Live dall'utente: funziona. Completo. |
| 22/12/2026 | v4 (Material): mockup approvato, costruita. In Max con colpi in ingresso: modi giusti, Buzz solo con Trumpet marine, un accordo di tre note da MIDI From con il materiale su ogni voce, Comb e gli altri modelli come prima. In simulazione, 20.000 messaggi casuali: lo script del motore si comporta come nella v3. Provata in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono. Al caricamento restavano accesi i tre Rings in più di MIDI From, anche con MIDI spento: ora si spengono. Il `gen~` di Comb si ferma 20 s dopo essere passati a un altro modello (la coda è finita). Vecchio e nuovo registrati insieme in Max: identici con Modal, stessi livelli con Comb (usa rumore). Quattro copie: indicatore di Max da circa 20-24 a 7. Provato in Live dall'utente: tutto ok. |
| 30/12/2026 | Corretto in `cex.rngs~` il modello FM: con un ingresso oltre circa 3 volte il fondo scala il calcolo si rompeva e il suono spariva fino al ricaricamento; ora la quantità di FM è limitata a 4. Fino a 2 volte il fondo scala l'uscita è identica a prima. Provato in Max. Provato in Live dall'utente: funziona. |
| 30/12/2026 | Correzione dell'FM resa più mirata, insieme a cex_instr_Strings: al posto della quantità di FM è limitato solo il coefficiente del filtro che si rompeva. Simulazioni fuori da Max: nessun caso rotto fino a 16 volte il fondo scala, uscita identica all'originale fino a 2 volte. Non provato in Max da solo. Provato in Live dall'utente: funziona. |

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
| `cex.rngs~.mxe64`, `rs_material.js`, `rs_modes.js` | external e script di Material (v4), dai modelli in `cex_instr_ModalVoice/other` |
| `rs_voice.maxpat` | un Rings in più, per le note oltre la prima (v2) |
| `cex_instr_Strings/other/comb.js`, `templates/enginecomb.js` | codice del `gen~` di Comb e parte del motore per Comb (v3) |
