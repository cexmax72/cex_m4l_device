# cex_midi_DrumMap v2 — progetto

Sequencer di batteria Max for Live (**MIDI effect**) basato su Grids: genera pattern di cassa, rullante e charleston leggendoli da una mappa di ritmi (X/Y), oppure in modo euclideo. Va messo davanti a un Drum Rack.

**Stato (19/12/2026): v2 completa, provata in simulazione, in Max e in Live.** v1 costruita e provata in Max (note, accenti, layout A e B, console pulita), poi provata in Live: funziona.

## Motore: `vb.mi.grds~`

Compilato l'11/12/2026 da `X:\Strumenti\vb.mi-dev` (MSBuild, Release x64) e installato in `Documents\Max 9\Packages\vb.mi\externals`.

- **Licenza:** il wrapper di Volker Böhm è MIT, ma il codice di Grids (`mutableSources32/grids`) è **GPL 3**. Il device usa l'external senza modificarne il codice di Grids; se un giorno lo ridistribuiamo insieme al device, va citata la GPL 3.
- **Bug corretto nel sorgente:** `(1L<<32)` su Windows vale male perché `long` è a 32 bit (avviso C4293), quindi il clock interno aveva un fattore sbagliato. Sostituito con `4294967296.0` alle righe 106 e 447 di `vb.mi.grds_tilde.cpp`.
- 8 ingressi: 0 clock esterno (segnale) / int start-stop / float BPM; 1 Map X, 2 Map Y, 3 Chaos (float 0..1); 4, 5, 6 densità BD, SD, HH (float 0..1); 7 reset (segnale).
- 8 uscite segnale 0/1: BD, SD, HH, accenti BD/SD/HH (con `config 0`), impulsi da 1/16, impulsi casuali da 1/32.
- Messaggi: `bang` (reset a tempo), `reset`, `euclid <canale 0-2> <passi 1-32> <note>`, `info`.
- Attributi: `mode` (Normal, Euclid), `swing`, `ext_clock`, `config` (Accents, Clock_Info), `resolution` (4, 8, 24 PPQN), `gate_mode`.
- Con il clock interno lo swing è di Grids; con il clock esterno non c'è swing.

## Come funziona

- **Clock:** lo genera il device. Un `phasor~` (agganciato al trasporto di Live con Sync, oppure libero a Rate BPM) che dura un ottavo con Div 1/32, un quarto con 1/16, una metà con 1/8 passa da comparatori MSP che ne fanno un'onda quadra con quattro impulsi per ottavo, cioè un impulso ogni 1/32 (o 1/16, 1/8 secondo Div). Grids è in `ext_clock 1` e `resolution 1` (8 PPQN): un impulso = un passo, 32 passi = una battuta, tutta la risoluzione della mappa.
- **Swing:** sposta il 2° e il 4° trentaduesimo di ogni ottavo (fino al 16% dell'ottavo). Le soglie dei comparatori le calcola `dm_engine.js`. Funziona sia con Sync sia senza.
- **Gate mode:** Grids tiene alte le uscite fino alla discesa del clock, così `snapshot~` legge l'accento nello stesso momento del colpo.
- **Modo Map:** X, Y e Chaos scelgono il punto della mappa; BD, SD, HH sono le densità (ingressi float 1–6 di Grids).
- **Modo Euclid:** BD, SD, HH diventano il Fill. Dalla v2 il pattern lo calcola `dm_engine.js` (algoritmo di Bjorklund scritto da noi), perché l'external non ha la rotazione: stessi pattern, accenti e arrotondamenti di Grids. Un passo = due impulsi del clock (1/16 con Div 1/32).
- **Modo Sieve (v2):** per parte due griglie modulo · spostamento (`M1 S1`, `M2 S2`) unite da `Op` (∪ o ∩), stesso passo di Euclid. Densità 0.5 = crivello com'è scritto; sotto i colpi spariscono, sopra i vuoti si riempiono, sempre nello stesso ordine. Accento: con ∪ i passi comuni alle due griglie, con ∩ il primo colpo del ciclo.
- **Rotate (v2):** da −16 a +16 passi per parte, in Euclid e Sieve. Non in Map: lì il pattern lo legge Grids. L'accento segue il pattern.
- In Euclid e Sieve l'external resta in modo Normal e i suoi trigger vengono ignorati.
- **Note:** fronte di salita delle uscite BD, SD, HH (`edge~`) → `trig <parte> <accento>` allo script → nota del Drum Rack (default C1, D1, F#1) con velocity **Acc Vel** se c'è l'accento e **Acc** è acceso, altrimenti **Vel**. Durata 60 ms.
- **Reset:** pulsante (o pad del Launchpad) che manda `reset` a Grids e riporta il display al passo 1; succede anche quando Live parte.
- **Note solo in Play:** lo script legge lo stato del trasporto e spegne il clock (`*~ 0`) quando Live è fermo; il MIDI in ingresso passa attraverso.
- **Display del layout B:** il device non può leggere in anticipo il pattern, quindi conta i passi dal clock e mostra l'ultima battuta suonata (colpi e accenti) con il cursore del passo corrente.

## Layout

- **A · Panel:** Map (Map/Euclid/Sieve; X, Y, Chaos oppure le griglie del crivello), Density/Fill (BD, SD, HH, Length e Rotate), Clock (Sync, Reset, Rate, Swing, Div: Div è attivo con Sync, Rate senza), Output (mute BD/SD/HH, Accenti on/off, note, Vel, Acc vel, selettore A|B).
- **B · Performance:** pad XY per la mappa (o le griglie in Sieve), display dei 32 passi per BD/SD/HH, Map/Euclid/Sync/Reset, dial macro Chaos, Swing e densità.

## Launchpad Mini MK3

| Zona | Funzione |
|---|---|
| Riga 1 | Map, Euclid, Sync, Reset, mute BD, mute SD, mute HH, Accenti |
| Righe 2–4 (layout A) | tre fader orizzontali da 8 pad: densità (o Fill) BD, SD, HH |
| Righe 5–7 (layout A) | fader X, Y, Chaos; in Euclid e Sieve Rotate BD, SD, HH (0–7) |
| Riga 8 (layout A) | fader Swing |
| Righe 2–3 (layout B) | fader X e Y; in Euclid e Sieve Rotate BD, SD (0–7) |
| Righe 4–8 (layout B) | 40 snapshot, come negli altri device |
| Colonna destra | 1 = layout A/B; 2 = Sieve acceso/spento; 7 = Clear; 8 = Save |

## Roto-Control (Learn)

- **Pagina Map:** X, Y, Chaos, BD, SD, HH, Swing, Mode.
- **Pagina Out:** BD len, SD len, HH len, Vel, Acc vel, Rate, Sync, Accents.
- **Pagina Notes:** BD note, SD note, HH note, BD on, SD on, HH on, Div.
- **Pagina Cycle (v2):** BD len, SD len, HH len, BD rot, SD rot, HH rot, Swing, Mode.
- **Pagine Sieve 1 e Sieve 2 (v2):** moduli e spostamenti di BD e SD; poi quelli di HH, i tre Op e Mode.

## File

- `cex_midi_DrumMap.amxd`: il device (MIDI effect), scritto da `other/genera_device.js` (`node genera_device.js`), che scrive anche `dm_layout.js`.
- `dm_engine.js`: logica (messaggi a Grids, clock, note, stato del trasporto).
- `dm_launchpad.js`: Launchpad Mini MK3 via Live API.
- `dm_steps.js`, `dm_xy.js`: display dei passi e pad XY del layout B.

## Storia

| Data | Evento |
|---|---|
| 11/12/2026 | Compilato `vb.mi.grds~`, corretto il bug `1L<<32`, studio del motore e mockup v1 approvati. |
| 11/12/2026 | v1 costruita e provata in Max. Il clock a 1/32 con swing è fatto con comparatori MSP (`expr~` non esiste in Max). |
| 11/12/2026 | v1 provata in Live: funziona. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Aggiunto **Div** (1/32, 1/16, 1/8): con Sync mancava una divisione sulla UI e il passo era sempre 1/32. Div si attiva con Sync, Rate senza. Non è negli snapshot del Launchpad, per non rompere quelli salvati. |
| 19/12/2026 | v2: modo Sieve, Rotate per parte in Euclid e Sieve. Euclid ora calcolato nello script: identico alla tabella di Grids (1024 voci) e alla v1 su 200.000 impulsi con Fill e Length che cambiano. Snapshot della v1 (22 valori) ancora leggibili. In Max: pattern uguali alla simulazione, note entro 1-2 ms tranne i primi colpi alla partenza del trasporto, uguale nel modo Map; nessun errore del device in console. Provata in Live dall'utente: funziona. |
