# cex_instr_MorphDrum — progetto

Drum machine a sintesi (**instrument**): 8 voci senza campioni e due pattern, A e B, con un passaggio graduale dall'uno all'altro. Senza Roto-Control, per scelta dell'utente.

**Stato (30/12/2026): v2 (metro additivo) completa, provata in simulazione e in Max, poi in Live dall'utente (31/12/2026). v1 completa, provata in simulazione, in Max e in Live.**

## Motore (tre gen~ in `other/`)

- **`sequencer.genexpr`** — posizione da `phasor~ 4n @lock 1` e `plugsync~`, come OrbitDrum. Legge i pattern da un `buffer~` e manda un trigger per voce. I valori del passo arrivano alla voce tramite il buffer `st`.
  - **Morph:** ogni passo ha un suo punto fra 0 e 1 in cui lascia A per B, quindi cambia una volta sola. Se il colpo c'è in A e in B, i valori passano gradualmente dall'uno all'altro. **Run** lo muove in Bars battute, **ping** torna indietro, **mmd** lo aggiorna solo a inizio ciclo.
  - **Mutate:** toglie, aggiunge, ripete o piega i colpi. Ogni passo estrae di nuovo la sua variazione ogni `mev` cicli (8), in momenti diversi: il pattern cambia poco alla volta.
  - Metro additivo **Groups** (v2, 30/12/2026): `ga gb gc gd` nel sequencer, tabella `GROUPS` nel modello. La posizione è il passo assoluto modulo la somma dei gruppi: primo gruppo ×1,25, altri inizi ×1,05, dentro il gruppo ×0,55, con il limite a 1. Con un ciclo di lunghezza diversa gli accenti si spostano. Off = identico alla v1 (simulazione, 1008 colpi). L'idea viene da Hewitt, cap. 7. Non entra negli snapshot.
  - **Seed:** nessun `noise()` nel sequencer. Stesso seed e stesso punto del brano danno gli stessi colpi, anche partendo a metà.
  - **Slack:** fino a ±0,45 passi. **Burst:** orologio proprio, funziona anche a trasporto fermo.
- **`voice.genexpr`** — una copia per voce, `typ` sceglie il corpo: Kick, Snare, Tom, Metal (5 parziali), Noise, Click, Zap, Bass. Poi inviluppo e Gate, Drive, passa-basso, Pan. A riposo quasi non consuma.
- **`space.genexpr`** — Room corta tagliata da un gate, Width della stanza, livello (`olv`) e tetto morbido a 1. Width delle voci è il parametro `wid` di ogni voce.

Formato dei buffer: nelle prime righe di `sequencer.genexpr`.

## Device

- `other/genera_device.js` scrive il device e gli script da `other/templates/`. Non modificare i `md_*.js` nella cartella principale.
- `templates/model.js` ripete in JavaScript le scelte del sequencer: lo usano display, Launchpad e To Clip. Se cambia una formula in `sequencer.genexpr` va cambiata anche lì (`other/test/` confronta i due).
- **Numero di step dal Launchpad (31/12/2026):** nel layout A il tasto **Length** (terzo a destra, giallo), tenuto, apre il righello (`ruler`: 1 = tenuto, 2 = lunghezza scelta) e il pad premuto diventa **Steps**. Al rilascio `unrule()` cambia pagina solo se il tocco è stato più breve di 350 ms e nessun pad è stato premuto. Provato in Live con il Launchpad (31/12/2026).
- **Steps - e Steps +** (31/12/2026): frecce ◄ e ► (`Left_Button` e `Right_Button` dello script di Live, prese con grab_control e ridate allo spegnimento), `onArrow()` e `nudge()`; tenute ripetono dopo 400 ms ogni 90 ms; con la freccia tenuta un pad sceglie la lunghezza e ferma lo scorrimento (`held`, corretto il 31/12/2026, provato in Live). Per 1 s la griglia è il righello (`ruling()`). Provate in Live con il Launchpad (31/12/2026).
- Mappa del Launchpad: nel README generale, scritta da `launchpad_schemi.js` nella cartella principale.
- Pattern, suoni, mute e snapshot stanno in un pattr nascosto (`md_store`). I parametri per voce servono solo all'automazione.
- Le manopole della voce scelta non sono automatizzabili: si automatizza `Kick Pitch` e simili.

## Prove

- `other/test/engine_test.cpp`: motore tradotto con `tools/genexpr2cpp.js` di cex_vst3_device. Tutti i test passano.
- Confronto con Max 9 (`tools/max_compare.js`, 12 casi a 44,1 kHz): scarto nullo o trascurabile (al massimo 3e-8). Il rumore delle voci era sostituito da un segnale fisso, perché `noise()` è diverso a ogni avvio.
- CPU in C++: circa 2,2% di un core per tutto il motore.
- Script provati in Node con oggetti finti: il modello dà gli stessi 1706 colpi del sequencer in 20 cicli.
- Device in Max, col trasporto acceso: Run, clic sui display, Burst, snapshot, automazione, cambio di layout.
- Ascolto: `other/prova_motore.mp3`, pattern scritti per la prova.

## Trappole

- In gen~ un Param non può chiamarsi `out`: il codice non si compila e il gen~ resta muto.
- I primi 8 campioni del sequencer valgono come "fermo": senza, se audio e Play partono insieme si perde il passo 1.
- In `v8ui` il nome `box` è già usato da Max: una funzione con quel nome blocca tutto lo script.
- Un `live.tab` non cambia numero di righe da script: Hold/Run/Back ha due oggetti, uno per layout.
