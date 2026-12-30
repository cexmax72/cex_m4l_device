# cex_instr_MacroVoice v2 — progetto

Instrument Max for Live polifonico basato sul macro-oscillatore Plaits (Émilie Gillet, licenza MIT), tramite l'oggetto `vb.mi.plts~` di Volker Böhm.

**Stato (12/12/2026): completo.** Ultima verifica: seconda versione, funzionante in Live (suono e interfaccia confermati).
- **Provato in Max:** il device si carica, le 8 voci Plaits partono e la console non mostra errori nuovi.
- **Interfaccia:** layout A e B corrispondono al mockup v2 approvato e il selettore A/B funziona.
- **Provato in Live:** caricamento del `.amxd`, suono e intonazione, parametri e banchi sul Roto-Control: tutto ok.

## Uso in Live

1. Nel browser di Live aggiungi la cartella `D:\Musica Elettronica\Progetti\M4L\cex_m4l_device` ai Places (Add Folder).
2. Trascina `cex_instr_MacroVoice\cex_instr_MacroVoice.amxd` su una traccia MIDI e suona.
3. Requisito: gli oggetti vb.mi devono stare nel package locale `Documents\Max 9\Packages\vb.mi`, come è già ora. Se gli oggetti stanno su una cartella di rete, Max si blocca all'avvio dell'audio.

Il device non è congelato (freeze): gli script `mv_*.js` e `mv_voice.maxpat` vengono letti dalla sua cartella. Per farne una copia autonoma, aprilo in Live con Edit e usa Freeze Device. Il device congelato funziona solo su Windows, perché `vb.mi.plts~.mxe64` è compilato per Windows.

## Interfaccia

Altezza 169 px, larghezza 664 px, stile scuro come Cex_GenPerf_001. I colori di tutti i controlli sono impostati esplicitamente dal generatore (`THEME` in `genera_device.js`), così il device resta uguale con qualsiasi tema di Live: senza colori espliciti i controlli seguono il tema di Live e su un tema chiaro il testo scuro diventa illeggibile sui pannelli scuri. Il selettore **A | B** in alto a destra cambia layout. I controlli sono gli stessi oggetti in entrambi i layout, quindi valori, automazioni e mapping non cambiano.

- **A, "Panel":**
  - selettore dei motori (v8ui): una riga con i tre gruppi (Pitched, Noise·Drum, Bank 2) e gli 8 motori del gruppo scelto;
  - nome del motore e cosa fanno Harmonics, Timbre e Morph con quel motore;
  - sezioni Voice (Freq, Harmonics, Timbre, Morph, Glide, Bend), Env mod (FM, Timbre e Morph amount, Velocity), Gate (Decay, Colour, Ping/Hold) e Output (Out/Aux, Level, Voices, Poly/Mono).
- **B, "Performance":**
  - motore con ◀ ▶ e menu, mappa 3×8 cliccabile (motore attuale in ambra) e significato delle tre manopole;
  - pad XY per Timbre e Morph, oscilloscopio;
  - griglia di 10 dial, più Out/Aux, Velocity, Ping/Hold, Voices e Poly/Mono.

## Parametri di Live

| Parametro | Range | Effetto |
|---|---|---|
| Engine | 24 motori | motore Plaits (unico parametro del motore: le tab, la mappa e ◀ ▶ lo seguono) |
| Freq | ±24 st | trasposizione |
| Harmonics, Timbre, Morph | 0–1 | le tre manopole di Plaits |
| FM / Timbre / Morph Amount | −1…1 | quanto l'inviluppo interno modula frequenza, timbre e morph |
| Velocity | 0–1 | sensibilità alla velocity |
| Decay, Colour | 0–1 | low pass gate interno: durata e colore |
| Gate Mode | Ping / Hold | **Ping**: la nota "colpisce" il LPG, che decade da solo come sul modulo. **Hold**: il suono resta finché tieni la nota, poi rilascia (rilascio legato a Decay) |
| Glide | 0–2000 ms | portamento |
| Bend | 0–24 st | estensione del pitch bend |
| Out Aux | 0–1 | dissolvenza tra uscita OUT e AUX (AUX è una variante del motore) |
| Level | −70…+6 dB | volume |
| Voices | 1–8 | numero di voci in Poly |
| Poly Mono | Poly / Mono | Mono: una voce, priorità all'ultima nota, legato con glide |
| UI | A / B | layout (salvato, non automatizzabile) |

Banchi per Live e Roto-Control:
- **Voice:** Engine, Freq, Harmonics, Timbre, Morph, FM, Timbre e Morph Amount.
- **Gate/Out:** Decay, Colour, Out Aux, Level, Glide, Velocity, Voices, Bend.

## Architettura

- MIDI della traccia: `midiin` → `midiparse` → `mv_alloc.js`, che assegna le voci. Poly prende prima una voce libera, poi ruba la più vecchia; Mono usa la voce 1 con priorità all'ultima nota.
- Le voci sono in `poly~ mv_voice 8`, sempre 8, attive fino al valore di Voices.
- Ogni voce: `mv_voice.js` (altezza con glide e bend, trigger con `click~`, level per il modo Hold, guadagno da velocity) → `vb.mi.plts~` → crossfade Out/Aux → `out~`.
- I parametri arrivano alle voci con `s`/`r ---nome`: il prefisso `---` rende i nomi unici per ogni istanza del device.
- Pitch bend: `xbendin` → ±Bend semitoni.
- `mv_engine.js` tiene in sincronia menu, selettore, mappa e testi. Il selettore e la mappa sono v8ui che mandano valori solo al clic: le prime versioni usavano live.tab nascoste, che al caricamento in Live mandavano il loro valore e cambiavano il motore.
- Al trigger di Plaits arriva un gate (alto finché la nota è tenuta), non un impulso: i motori 6-op FM (stile DX7) lo usano come gate della nota; con un impulso di un solo blocco la nota veniva rilasciata subito e quasi non si sentiva. Gli altri motori usano solo il fronte di salita.
- `vb.mi.plts~` è ricompilato con una correzione nel sorgente di vb.mi-dev (`plaits/dsp/fm/dx_units.h`, `Pow2Fast<1>`): `1L << 52` è sbagliato su Windows, dove `long` è a 32 bit; ora è `int64_t(1) << 52`. Serve agli inviluppi dei motori 6-op. Se si ricompila vb.mi-dev da zero, la correzione va rifatta.
- Dentro `poly~` la voce riceve i messaggi da `[in 1]` (un `[inlet]` normale non riceve niente) e la nota si chiama `play`, perché `note` è un messaggio interno di `poly~`.
- `mv_layout.js` sposta e nasconde gli oggetti per i due layout. La tabella delle posizioni la scrive il generatore.

## File

| File | Contenuto |
|---|---|
| `cex_instr_MacroVoice.amxd` | il device (generato) |
| `mv_voice.maxpat` | la voce per `poly~` (generata) |
| `mv_alloc.js`, `mv_voice.js`, `mv_engine.js`, `mv_layout.js` | logica (v8) |
| `mv_launchpad.js` | Launchpad Mini MK3 via Live API: motori, tastiera, snapshot |
| `mv_xy.js`, `mv_map.js`, `mv_engsel.js` | pad XY, mappa dei motori (B) e selettore dei motori (A), in v8ui |
| `other/genera_device.js` | generatore |
| `_debug_*` | patch e log di prova, esclusi da git (`_debug_cex_instr_MacroVoice.maxpat` è la stessa patch del device, da aprire in Max senza Live) |

Il device è **generato**. Per modificarlo cambia `other/genera_device.js` e rilancia:

```
cd other
node genera_device.js
```

Se modifichi il device a mano in Max, non rilanciare il generatore, che sovrascriverebbe le modifiche, oppure riporta le modifiche nel generatore.

## Roto-Control

In Ableton lo script ROTO_CONTROL (User Library\Remote Scripts) tratta i device Max for Live (`MxDeviceInstrument`) come plug-in di terze parti: non legge i banchi dei parametri del device, ma usa la funzione **Learn** del Roto-Control. La mappatura si fa una volta sola e resta salvata nel Roto-Control, legata al nome del device e dei parametri, quindi vale per ogni istanza di cex_instr_MacroVoice. Provato il 10/12/2026: il Learn funziona. Mappatura consigliata (due pagine da 8): Voice = Engine, Freq, Harmonics, Timbre, Morph, FM Amount, Timbre Amount, Morph Amount; Gate/Out = Decay, Colour, Out Aux, Level, Glide, Velocity, Voices, Bend. I banchi dei parametri del device restano utili per Push e per gli altri controller che leggono i banchi di Live.

## Launchpad Mini MK3

Script: `mv_launchpad.js`. Un device Max for Live non può aprire le porte MIDI, quindi il device prende in prestito i controlli dello script di Live del Launchpad (`Clip_Launch_Matrix` e `Scene_Launch_Buttons`) con `grab_control`. Li restituisce con `release_control` quando si spegne il pulsante **Launchpad** o si cancella il device.

Requisiti: in Live, Preferenze → Link, Tempo & MIDI, il Launchpad Mini MK3 deve essere attivo come Control Surface. Sul Launchpad dev'essere attiva la modalità Session.

**Griglia (righe dall'alto)**

| Righe | Funzione |
|---|---|
| 1–3 | i 24 motori, una riga per gruppo (viola, corallo, verde acqua); il motore attuale è bianco |
| 4–8 (tutti e due i layout) | tastiera nella tonalità e scala del Live set, righe a distanza di una quarta; tonica in blu, nota suonata in verde |
| 4–8, con il tasto 6 acceso | 40 snapshot: tocco = richiamo; tieni **Save** + tocco = salva; tieni **Clear** + tocco = cancella. Vuoto grigio, salvato azzurro, attuale ambra |

**Colonna destra (dall'alto)**

| Tasto | Funzione |
|---|---|
| 1 | cambia layout A/B (blu = A, ambra = B) |
| 3 / 4 | ottava su / giù (tastiera) |
| 6 | tastiera o snapshot (viola = tastiera, ambra = snapshot) |
| 7 | Clear, da tenere premuto (snapshot) |
| 8 | Save, da tenere premuto (snapshot) |

Uno snapshot contiene motore, i 14 dial, Gate Mode, Voices e Poly/Mono. I 40 snapshot sono salvati con il Live set, in un `pattr` con parametro nascosto di tipo blob.

## Storia

| Data | Evento |
|---|---|
| 10/12/2026 | Mockup v1 (stile chiaro) scartati. Mockup v2 in stile Live: scelti A e B con selettore. |
| 10/12/2026 | Prima versione generata e provata in Max: layout A e B, motore e mappa sincronizzati, console pulita. |
| 10/12/2026 | Prima prova in Live: grafica illeggibile (colori del tema di Live) e nessun suono. Corretti: colori espliciti, selettore v8ui, `[in 1]` e messaggio `play` nella voce. Verificato in Max con un test misurato (log): la voce riceve la nota e Plaits esce dal `poly~`. |
| 10/12/2026 | Integrazione Launchpad (Live API, grab_control): motori, tastiera in scala, 40 snapshot. Provata in Live con l'hardware: funziona. |
| 10/12/2026 | Launchpad provato in Live: funziona. Corretti i motori 6-op FM (gate al posto dell'impulso, `vb.mi.plts~` ricompilato con la correzione `int64_t(1) << 52`): in Max i picchi sono 0,37–0,64, come gli altri motori. |
| 12/12/2026 | Segnato come completo. |
| 24/12/2026 | Meno CPU, stesso suono: il motore della voce si spegne (`mute~`, codice comune in `riposo.js`) quando la voce è muta e si riaccende prima della nota; inviluppi e LFO restano accesi. Il motore si spegne dopo 1 s di silenzio all'uscita, così il decadimento non viene tagliato. In Max, 24 voci ferme: indicatore di CPU da 13 a 5 (2 a vuoto). Vecchia e nuova voce registrate insieme: stesso attacco, stessi livelli, code intere. Provato in Live dall'utente: tutto ok. |
