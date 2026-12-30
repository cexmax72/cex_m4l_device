# cex_midi_DrumMap v3 — progetto

Sequencer di batteria Max for Live (**MIDI effect**) basato su Grids: genera pattern di cassa, rullante e charleston leggendoli da una mappa di ritmi (X/Y), oppure in modo euclideo. Va messo davanti a un Drum Rack.

**Stato (22/12/2026): v3 (Drift) completa, provata in simulazione, in Max e in Live.** v2 completa (19/12/2026). v1 costruita e provata in Max (note, accenti, layout A e B, console pulita), poi provata in Live: funziona.

## Motore: `vb.mi.grds~`

Compilato l'11/12/2026 da `D:\Musica Elettronica\Strumenti\vb.mi-dev` (MSBuild, Release x64) e installato in `Documents\Max 9\Packages\vb.mi\externals`.

- **Licenza:** il wrapper di Volker Böhm è MIT, ma il codice di Grids (`mutableSources32/grids`) è **GPL 3**. Il device usa l'external senza modificarne il codice di Grids; se un giorno lo ridistribuiamo insieme al device, va citata la GPL 3.
- **Bug corretto nel sorgente:** `(1L<<32)` su Windows vale male perché `long` è a 32 bit (avviso C4293), quindi il clock interno aveva un fattore sbagliato. Sostituito con `4294967296.0` alle righe 106 e 447 di `vb.mi.grds_tilde.cpp`.
- 8 ingressi: 0 clock esterno (segnale) / int start-stop / float BPM; 1 Map X, 2 Map Y, 3 Chaos (float 0..1); 4, 5, 6 densità BD, SD, HH (float 0..1); 7 reset (segnale).
- 8 uscite segnale 0/1: BD, SD, HH, accenti BD/SD/HH (con `config 0`), impulsi da 1/16, impulsi casuali da 1/32.
- Messaggi: `bang` (reset a tempo), `reset`, `euclid <canale 0-2> <passi 1-32> <note>`, `info`.
- Attributi: `mode` (Normal, Euclid), `swing`, `ext_clock`, `config` (Accents, Clock_Info), `resolution` (4, 8, 24 PPQN), `gate_mode`.
- Lo swing dell'external vale solo con il suo clock interno. Il device non lo usa: lo swing lo fa il nostro clock (sotto), quindi funziona sempre.

## Come funziona

- **Clock:** lo genera il device. Un `phasor~` (agganciato al trasporto di Live con Sync, oppure libero a Rate BPM) che dura un ottavo con Div 1/32, un quarto con 1/16, una metà con 1/8 passa da comparatori MSP che ne fanno un'onda quadra con quattro impulsi per ottavo, cioè un impulso ogni 1/32 (o 1/16, 1/8 secondo Div). Grids è in `ext_clock 1` e `resolution 1` (8 PPQN): un impulso = un passo, 32 passi = una battuta, tutta la risoluzione della mappa.
- **Swing:** ritarda il secondo sedicesimo di ogni ottavo (3° e 4° impulso, fino al 16% dell'ottavo). Le soglie dei comparatori le calcola `dm_engine.js`. Funziona con Sync e senza, in tutti i modi. Misura in Max a 120 BPM con Swing 100 (23/12/2026): sedicesimi di 85 e 165 ms invece di 125 e 125, in Map con Sync, in Map senza Sync e in Euclid.
- **Gate mode:** Grids tiene alte le uscite fino alla discesa del clock, così `snapshot~` può leggere l'accento del colpo. Dalla v3 il fronte del colpo è visto 64 campioni dopo (`delay~ 64`): letti insieme, l'accento a volte era ancora quello di prima.
- **Modo Map:** X, Y e Chaos scelgono il punto della mappa; BD, SD, HH sono le densità (ingressi float 1–6 di Grids).
- **Modo Euclid:** BD, SD, HH diventano il Fill. Dalla v2 il pattern lo calcola `dm_engine.js` (algoritmo di Bjorklund scritto da noi), perché l'external non ha la rotazione: stessi pattern, accenti e arrotondamenti di Grids. Un passo = due impulsi del clock (1/16 con Div 1/32).
- **Modo Sieve (v2):** per parte due griglie modulo · spostamento (`M1 S1`, `M2 S2`) unite da `Op` (∪ o ∩), stesso passo di Euclid. Densità 0.5 = crivello com'è scritto; sotto i colpi spariscono, sopra i vuoti si riempiono, sempre nello stesso ordine. Accento: con ∪ i passi comuni alle due griglie, con ∩ il primo colpo del ciclo.
- **Rotate (v2):** da −16 a +16 passi per parte, in Euclid e Sieve. Non in Map: lì il pattern lo legge Grids. L'accento segue il pattern.
- In Euclid e Sieve l'external resta in modo Normal e i suoi trigger vengono ignorati.
- **Note:** fronte di salita delle uscite BD, SD, HH (`edge~`) → `trig <parte> <accento>` allo script → nota del Drum Rack (default C1, D1, F#1) con velocity **Acc Vel** se c'è l'accento e **Acc** è acceso, altrimenti **Vel**. Durata 60 ms.
- **Valori a Grids (v3):** passano da `[f]`. L'external accetta solo float negli ingressi 1–6 e ignora gli interi, mentre `v8` manda 0 e 1 come interi: con Chaos a 0 restava la casualità iniziale dell'external (128 su 255), quindi in Map il ritmo variava anche con Chaos a 0.
- **Uscita delle note (v3):** tutte passano da `pipe` → `makenote` come liste intere (0 ms se non sono in ritardo), così le note e i loro spegnimenti stanno nello stesso thread. Lo stop svuota il `pipe`.
- **Reset:** pulsante (o pad del Launchpad) che manda `reset` a Grids e riporta il display al passo 1; succede anche quando Live parte.
- **Note solo in Play:** lo script legge lo stato del trasporto e spegne il clock (`*~ 0`) quando Live è fermo; il MIDI in ingresso passa attraverso.
- **Display del layout B:** il device non può leggere in anticipo il pattern, quindi conta i passi dal clock e mostra l'ultima battuta suonata (colpi e accenti) con il cursore del passo corrente.

## Drift (v3)

Regole scritte da zero in `dm_engine.js` (l'idea viene da AMBIENTWS, che non ha una licenza: nessun codice preso da lì). Quantità = Drift × manopola.

| Effetto | Probabilità con tutto al 100 % | Cosa fa |
|---|---|---|
| Drop | 100 % (50 % sugli accenti) | il colpo non suona |
| Roll | 40 % | 2–4 note in un sedicesimo, che calano fino a metà velocity |
| Late | 100 % | ritardo dal 10 al 50 % di un sedicesimo |
| Ghost | 40 % dei sedicesimi vuoti | colpo fra il 30 e il 50 % di Vel |

- Per ogni colpo si prova prima Drop, poi Roll, poi Late: ne vale uno solo.
- **Caso ripetibile:** ogni probabilità è un numero calcolato da (Take, posizione, parte, effetto), non da un generatore che scorre. Con Repeat la posizione è presa nel giro di 1, 2 o 4 battute, quindi torna uguale. **New** cambia Take, un parametro nascosto (1–250: gli interi di Live hanno al massimo 256 valori) salvato con il set e negli snapshot.
- **Ghost in Map:** il colpo di Grids non si conosce prima, quindi il fantasma si decide 10 ms dopo il passo. In Euclid e Sieve subito.
- Una parte muta resta muta; con Drift a 0 il codice nuovo non viene usato.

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
| Colonna destra | 1 = layout A/B; 2 = Sieve acceso/spento; 3 = Drift acceso/spento; 4 = New (v3); 7 = Clear; 8 = Save |

## Roto-Control (Learn)

- **Pagina Map:** X, Y, Chaos, BD, SD, HH, Swing, Mode.
- **Pagina Out:** BD len, SD len, HH len, Vel, Acc vel, Rate, Sync, Accents.
- **Pagina Notes:** BD note, SD note, HH note, BD on, SD on, HH on, Div.
- **Pagina Cycle (v2):** BD len, SD len, HH len, BD rot, SD rot, HH rot, Swing, Mode.
- **Pagine Sieve 1 e Sieve 2 (v2):** moduli e spostamenti di BD e SD; poi quelli di HH, i tre Op e Mode.
- **Pagina Drift (v3):** Drift, Drop, Ghost, Late, Roll, BD drift, SD drift, HH drift.

## File

- `cex_midi_DrumMap.amxd`: il device (MIDI effect), scritto da `other/genera_device.js` (`node genera_device.js`), che scrive anche `dm_layout.js`.
- `dm_engine.js`: logica (messaggi a Grids, clock, note, stato del trasporto).
- `dm_launchpad.js`: Launchpad Mini MK3 via Live API.
- `dm_steps.js`, `dm_xy.js`, `dm_legend.js`: display dei passi, pad XY e legenda di Drift del layout B.

## Storia

| Data | Evento |
|---|---|
| 11/12/2026 | Compilato `vb.mi.grds~`, corretto il bug `1L<<32`, studio del motore e mockup v1 approvati. |
| 11/12/2026 | v1 costruita e provata in Max. Il clock a 1/32 con swing è fatto con comparatori MSP (`expr~` non esiste in Max). |
| 11/12/2026 | v1 provata in Live: funziona. |
| 12/12/2026 | Segnato come completo. |
| 13/12/2026 | Aggiunto **Div** (1/32, 1/16, 1/8): con Sync mancava una divisione sulla UI e il passo era sempre 1/32. Div si attiva con Sync, Rate senza. Non è negli snapshot del Launchpad, per non rompere quelli salvati. |
| 19/12/2026 | v2: modo Sieve, Rotate per parte in Euclid e Sieve. Euclid ora calcolato nello script: identico alla tabella di Grids (1024 voci) e alla v1 su 200.000 impulsi con Fill e Length che cambiano. Snapshot della v1 (22 valori) ancora leggibili. In Max: pattern uguali alla simulazione, note entro 1-2 ms tranne i primi colpi alla partenza del trasporto, uguale nel modo Map; nessun errore del device in console. Provata in Live dall'utente: funziona. |
| 22/12/2026 | v3: Drift (Drop, Ghost, Late, Roll per parte, Repeat, New), pannello a destra (664 → 818 px). Simulazione: con Drift a 0 lo script si comporta come la v2 su 50.000 impulsi; snapshot di v1 (22 valori) e v2 (40) ancora leggibili, con Drift a 0. In Max trovati e corretti due difetti già presenti nella v2, nel modo Map: Chaos a 0 lasciava la casualità al 50 % e gli accenti a volte erano letti sbagliati. Dopo la correzione, con Chaos a 0, 5 battute confrontate sono identiche, con e senza Drift (Repeat 1). Provata in Live dall'utente: funziona. |
| 23/12/2026 | Controllato il limite "con il clock esterno non c'è swing": riguarda solo l'external, non il device. Swing misurato in Max con Sync, senza Sync e in Euclid: funziona. Corretta la documentazione, device invariato. |
