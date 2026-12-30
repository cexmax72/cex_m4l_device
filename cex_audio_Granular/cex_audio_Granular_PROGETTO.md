# cex_audio_Granular v3

Effetto audio Max for Live basato su `vb.mi.clds~` (port di Volker Böhm del codice di Clouds, licenza MIT); dalla v3 usa `cex.clds~`, la stessa cosa con i grani di Parasites.

**Stato (21/12/2026): v3 completa.** Ultima verifica: provata in Max e in Live dall'utente.

## Motore

`cex.clds~ 4000` (v3; prima `vb.mi.clds~ 4000`): buffer di 4 secondi, stereo, qualità piena; Lo-fi attiva la modalità a bassa fedeltà.

| Controllo | Range | Messaggio |
|---|---|---|
| Mode | Granular, Stretch, Looping delay, Spectral | `mode n` |
| Position, Size, Density, Texture | 0–1 | `position`, `size`, `density`, `texture` |
| Pitch | ±24 semitoni | `pitch` |
| Dry/Wet, Spread, Feedback, Reverb | 0–1 | `drywet`, `spread`, `feedback`, `reverb` |
| In | ±18 dB | `in_gain` |
| Out | −70…+6 dB | nel device |
| Freeze | on/off | `freeze` |
| Trig | pulsante | `bang` (un grano) |
| Sync | Off, 1/4, 1/8, 1/16, 1/32 | trigger dei grani a tempo con Live |
| Lo-fi | on/off | `lofi` |

## Buffer (v2)

| Controllo | Cosa fa |
|---|---|
| Save | salva il suono congelato (4 s, stereo) in un WAV |
| Open, Drop WAV | legge un WAV nel buffer e accende Freeze |
| Peak Frz | Freeze aspetta il prossimo attacco, fino a 1 s, e congela 150 ms dopo |
| Rnd Pos | 0–1, scarto casuale di Position a ogni grano di Sync o Trig |
| Rnd Pitch | 0–24 semitoni, scarto casuale di Pitch a ogni grano di Sync o Trig |
| Scale | le altezze casuali restano nella scala del set; la nota di partenza vale come fondamentale |

- **Position 0 è il suono più recente**, quindi la fine del file; nella forma d'onda il più recente è a sinistra.
- **File:** dei WAV più lunghi di 4 s entra l'inizio; quelli più corti si ripetono fino a riempire il buffer. La frequenza di campionamento viene adattata a quella di Live.
- **Set:** il percorso del file si salva con il set e il file si rilegge alla riapertura. Se spegni Freeze il buffer viene registrato sopra, quindi il file viene dimenticato.
- **Limiti:** in Lo-fi l'oggetto non sa copiare il buffer e Spectral non suona da lì: Save e Open sono spenti. Se torni a un altro modo con Freeze acceso, il file si ricarica.
- **Latenza:** con Rnd Pos o Rnd Pitch sopra 0 i grani partono 10 ms dopo, perché l'oggetto ammorbidisce i propri controlli. A 0 partono come nella v1.

**Testa di scrittura.** `copyTo` dà il buffer ad anello senza dire dove comincia. Freeze perciò è un segnale che cambia solo all'inizio dei blocchi da 32 campioni che l'oggetto usa, e `granular.genexpr` conta i campioni scritti: la copia è esatta. `gr_buffer.js` azzera il conto quando Clouds svuota il buffer (Spectral, Lo-fi) e lo riprende se l'audio riparte.

## Grain (v3)

`cex.clds~` è nostro, in [cex_externals](../cex_externals/source/projects/cex.clds_tilde): il sorgente di `vb.mi.clds~` con quattro file di Clouds sostituiti (`grain.h`, `granular_sample_player.h`, `looping_sample_player.h`, `parameters.h`), in cui sono entrati Reverse e le finestre del firmware Parasites (Émilie Gillet e Matthias Puech, licenza MIT). Con Reverse a 0 e Window su Clouds suona come `vb.mi.clds~`: a 0 non estrae nemmeno il numero casuale in più. I messaggi nuovi sono `reverse <0..1>` e `window <0|1>`; valgono solo nel modo Granular.

| Controllo | Cosa fa |
|---|---|
| Window | Clouds: le finestre del modulo (Texture: rettangolo → triangolo → curva morbida). Ramps: quelle di Parasites (Texture: rettangolo → Rise → Fall → triangolo, a 0, 0,25, 0,5 e 0,75) |
| Reverse | 0–100 %: probabilità che un grano sia letto dalla fine all'inizio |

- Sopra 0,75 Texture fa la diffusione in tutti e due i casi, come nel modulo.
- Il disegno (`gr_window.js`) calcola la finestra con le stesse formule dell'external; la freccia è tratteggiata quando solo una parte dei grani va al contrario. Negli altri modi Window, Reverse e il disegno sono grigi.
- Il suggerimento di Texture nel modo Granular diventa "box→rise→fall→tri" con Ramps.
- Gli snapshot della v1 (15 valori) e della v2 (19) si caricano; Window e Reverse partono da Clouds e 0 %.

Ogni modo mostra cosa fanno Size, Density e Texture in quel modo, come i suggerimenti di cex_instr_MacroVoice.

## File

| File | Contenuto |
|---|---|
| `cex_audio_Granular.amxd` | il device (audio effect, generato) |
| `gr_buffer.js` | Save, Open, drop e file del set; scala di Live |
| `gr_wave.js` | forma d'onda del pannello Buffer |
| `other/granular.genexpr` | motore gen~: Freeze e Peak Freeze, testa di scrittura, scarti casuali |
| `gr_mode.js` | nome del modo, suggerimenti, ◀ ▶ e trigger a tempo (Sync) |
| `gr_window.js` | disegno della finestra dei grani (v3) |
| `cex.clds~.mxe64` | l'external del motore (v3), compilato da `cex_externals` |
| `gr_xy.js` | pad XY Position/Size del layout B |
| `gr_layout.js` | cambio di layout A/B (tabella scritta dal generatore) |
| `gr_launchpad.js` | Launchpad Mini MK3 via Live API |
| `other/genera_device.js` | generatore: `node genera_device.js` |

Note: Sync usa un `metro` a valori musicali, che segue il trasporto di Live (i grani a tempo partono solo con Live in Play). Il pad XY riceve `setpos`/`setsize`, perché `size` è un messaggio interno di v8ui.

## Interfaccia

- **Pannello Grain (v3):** a destra in tutti e due i layout; il device è largo 936 px (784 prima).
- **A Panel:** Mode con suggerimenti; Grains (Position, Size, Pitch, Density, Texture, Freeze, Trig, Sync, Lo-fi); Blend (Dry/Wet, Spread, Feedback, Reverb); I/O (In, Out, Launchpad, selettore A/B).
- **B Performance:** Mode con ◀ ▶ e grande Freeze; pad XY Position/Size; vista del buffer; dial di Pitch, Density, Texture e Blend.

Colori espliciti nello stile scuro di Cex_GenPerf_001 (viola per i grani, verde acqua per il Blend, grigio per l'I/O).

## Launchpad Mini MK3 (Live API, come cex_instr_MacroVoice)

| Righe | Funzione |
|---|---|
| 1 | Granular, Stretch, Looping, Spectral, Freeze, Trig, Lo-fi, Sync (cicla) |
| 2–3 | 16 pad di Position: salto immediato a 0, 1/15, … 1 |
| 4–8 | 40 snapshot (tocco = richiamo; Save/Clear tenuti) |

Colonna destra: 1 layout A/B, 2 Peak Freeze, 3 Window Clouds/Ramps (v3), 7 Clear, 8 Save.

## Roto-Control (Learn)

| Pagina | Manopole 1–8 |
|---|---|
| Grains | Position, Size, Pitch, Density, Texture, Dry/Wet, Spread, Feedback |
| Blend/IO | Reverb, In, Out, Mode, Freeze, Trig, Sync, Lo-fi |
| Buffer | Peak Freeze, Rnd Pos, Rnd Pitch, Scale, Freeze, Position, Size, Dry/Wet |
| Grain (v3) | Window, Reverse, Texture, Size, Density, Position, Pitch, Dry/Wet |

## Storia

| Data | Evento |
|---|---|
| 11/12/2026 | Studio di vb.mi.clds~ e mockup v1 (A e B). |
| 11/12/2026 | Prima versione generata e provata in Max: console pulita, layout A e B corretti, segnale in uscita (sinusoide in ingresso, picco 0,25). |
| 11/12/2026 | Provato in Live: ok. |
| 12/12/2026 | Segnato come completo. |
| 19/12/2026 | v2 (pannello Buffer): mockup approvati, costruita e provata in Max. Un grano dopo salvataggio e ricarica è uguale all'originale (differenza −88 dB a sinistra, −78 dB a destra, cioè l'arrotondamento a 16 bit); il buffer resta esatto dopo cambio di modo, riavvio dell'audio e rilettura del file; gli snapshot della v1 si caricano. |
| 19/12/2026 | Corretti i tasti ◀ ▶, Trig, Save e Open, che non rispondevano al clic. Provata in Live dall'utente: funziona. Completo. |
| 21/12/2026 | v3 (Window e Reverse, external `cex.clds~`): mockup approvato, costruita e provata in Max. Con un singolo grano su un sinusoide congelato: Clouds e Ramps a 0,75 danno il triangolo, Ramps a 0,25 la rampa che sale, a 0,5 quella che scende. Con un suono a colpi secchi congelato: 4 grani su 4 avanti a 0 %, 4 su 4 al contrario a 100 %, 13 su 20 al contrario a 50 %. Suono continuo con Reverse e Ramps e cambio di modo senza NaN, CPU 1–3 %. Snapshot di 15, 19 e 21 valori caricati (simulazione). Poi provata in Live dall'utente: funziona. Completo. |
| 30/12/2026 | Corretti in `cex.clds~` due calcoli a 32 bit che traboccavano con il buffer di 4 s: grani lunghi oltre circa +12 semitoni, e Looping in Lo-fi con Freeze, che leggeva fuori dalla memoria e poteva mandare in crash il programma. Negli altri casi provati (tutti i modi) l'uscita è identica alla versione di prima. Provato in Max. Provato in Live dall'utente: funziona. |
