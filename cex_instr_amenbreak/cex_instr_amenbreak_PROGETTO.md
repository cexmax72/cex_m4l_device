# cex_instr_amenbreak – documento di progetto

Instrument che crea e suona ritmi amen break: quattro battute di sedicesimi con cassa, rullante, colpi leggeri (ghost), ride e crash, che si possono tagliare e rimescolare a tempo con Live.

**Stato:** v1 completa (22/12/2026): provata in simulazione e in Max, poi in Live dall'utente.

![Layout A](../docs/img/cex_instr_amenbreak_A.png)

![Layout B](../docs/img/cex_instr_amenbreak_B.png)

## File

| File | Cosa fa |
|---|---|
| `other/genera_device.js` | genera il device, gli script `am_*.js` (da `other/templates/`) e la tabella dei layout |
| `other/sequencer.genexpr` | sequencer preciso al campione: suona i 64 passi già scritti nel buffer |
| `other/voice.genexpr`, `other/fx.genexpr` | campionatore di un suono; Punch, Drive, Crush, Tone, Room |
| `am_engine.js` | pattern, variazioni, kit, note MIDI, clip, salvataggio |
| `am_view.js`, `am_kit.js`, `am_pats.js`, `am_hold.js`, `am_drag.js`, `am_faders.js` | griglia, suoni, pattern, Stutter, trascinamento, fader |
| `am_launchpad.js`, `am_layout.js` | Launchpad Mini MK3, layout A/B |
| `cex.dragfile.mxe64` | external nostro per il trascinamento (solo Windows), da `cex_externals` |
| `samples/` | 15 campioni Splice, **solo su questo computer** (vedi Kit) |

## Trascrizione

- **Amen:** le 4 battute di «Amen, Brother» (The Winstons, 1969, batteria di Gregory Coleman) nella trascrizione di Wikipedia, voce «Amen break». I colpi leggeri del rullante sono quelli dei passi 8, 10 e simili: la distinzione è nostra.
- **Screenshot:** la tabella dell'immagine da cui è partito il device. Non è l'Amen: il rullante cade in altri punti e il crash non suona mai.
- **Jungle, Half-time, Drum & Bass, Two-step:** scritti da noi.
- I pattern A–F partono con questi ritmi, G e H sono vuoti.

## Regole

- **Variazioni:** lo script scrive in anticipo 16 variazioni del break, più quella di Fill e quella pulita per le note. gen~ sceglie in base al numero della battuta, quindi lo stesso punto del brano suona sempre uguale. **Repeat** dice ogni quante battute cambia (Hold = mai), **New** cambia tutte le variazioni.
- **Chop:** probabilità che un pezzo lungo **Slice** sia sostituito da un altro preso a caso dal break. Il primo pezzo cambia la metà delle volte.
- **Ghost** aggiunge colpi leggeri di rullante, **Roll** ripete un colpo 2–4 volte dentro il passo, **Drop** toglie colpi.
- **Feel** è il ritardo di ogni sedicesimo rispetto alla griglia. I valori li abbiamo scelti noi, non sono misurati sul disco. **Swing** ritarda i sedicesimi pari.
- **Fill:** finché è acceso suona la variazione più spezzata. **Stutter:** finché è premuto ripete il pezzo in corso.
- **Pattern:** il cambio avviene alla battuta seguente.
- **Notes:** *C1 to E1* suona i cinque suoni; *16 slices* suona i 16 quarti del break (C1–D#2) finché la nota è tenuta.
- **Sync spento:** il break va da solo al tempo di Live, anche con Live fermo.
- **Drag 4 bars:** le 4 battute che si sentono, con le variazioni, come clip MIDI sulle note C1–E1. Le tracce mute restano fuori.
- **Save** (Launchpad): scrive quello che si sente nel primo pattern vuoto.

## Kit

| Banco | Contenuto |
|---|---|
| Internal | calcolato dal device |
| Funk '69, Jungle '94, Modern DnB | 5 campioni Splice ciascuno |
| User | WAV propri: si trascinano sul nome del suono |

I campioni Splice hanno una licenza personale: non sono nel repository né nella copia congelata. Il device li cerca in `samples/` accanto a sé, poi in `D:/Musica Elettronica/Progetti/M4L/cex_m4l_device/cex_instr_amenbreak/samples/`. Se mancano usa i suoni interni.

## Controller

- **Launchpad, layout A:** due righe di 8 passi per Crash, Ride, Snare e Kick della battuta scelta.
- **Launchpad, layout B:** pattern; kit; 16 quarti del break finché sono premuti (due righe); suoni; mute; Chop; Roll.
- **Colonna destra:** A/B, battuta +1, Chop, New, Fill (tenuto), pattern +1, Clear, Save.
- **Roto-Control:** pagine *Kit*, *Chop*, *Out*.

## Prove (22/12/2026)

- Simulazione degli script: variazione pulita uguale al pattern, variazioni ripetibili, salvataggio, file MIDI, note, Launchpad, file mancanti.
- Max, uscite registrate a 160 BPM: 136 colpi su 136 al loro posto (scarto massimo 0,22 ms), con e senza Chop; cambio di pattern alla battuta; Stutter, slice, quattro kit, Sync spento; clic del mouse su griglia, suoni, pattern e mute. CPU 2–3 %.
- Live: provato dall'utente, funziona.
