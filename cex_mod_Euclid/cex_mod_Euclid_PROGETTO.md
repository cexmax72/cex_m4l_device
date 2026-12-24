# cex_mod_Euclid — progetto

Modulatore Max for Live, versione 1: quattro ritmi euclidei indipendenti. Ogni colpo diventa un movimento che si può mappare su un parametro qualsiasi di Live. Motore scritto da noi in gen~.

| Device | Tipo | Restart | Cosa passa |
|---|---|---|---|
| `cex_midi_Euclid.amxd` | MIDI effect | Bar, Note, Off | il MIDI, verso lo strumento |
| `cex_audio_Euclid.amxd` | Audio effect | Bar, Audio (transienti sopra Thresh), Off | l'audio, invariato |

**Stato:** completo, provato in Live dall'utente.

## Layout

**A – Panel** (versione Audio)

![Layout A](../docs/img/cex_mod_Euclid_A.png)

**B – Performance** (versione Audio)

![Layout B](../docs/img/cex_mod_Euclid_B.png)

## I quattro ritmi

- **Numero colorato:** accende o spegne l'uscita. Il ritmo continua a girare anche da spento.
- **Rate:** durata di un passo, da 1/32 a 1 battuta, con terzine e 1/8 puntato.
- **Steps** (1–32), **Fill** (quanti colpi), **Rotate** (di quanti passi è girato il ritmo).
- **Chance:** probabilità di ogni colpo.
- **Shape:** il movimento di ogni colpo.
  - **Gate:** sale e resta alto per Length.
  - **Decay:** sale in Attack e scende in Length.
  - **Ramp:** sale fino al colpo successivo.
  - **Random:** un valore a caso, tenuto fino al colpo dopo.
  - **Stairs:** un gradino in più a ogni colpo, da capo a ogni giro.
- **Attack:** 0–2000 ms. In Random e Stairs è il tempo di passaggio da un valore all'altro.
- **Length:** in percentuale di un passo (5–800 %), quindi segue il tempo di Live. Oltre il 100 % un Gate può unirsi al colpo dopo. In Ramp sotto il 100 % la salita arriva prima in cima. In Random e Stairs non conta.

## Clock

- I ritmi seguono la posizione di Live: anche con salti e loop restano al loro posto.
- **Restart:** **Bar** ricomincia a ogni battuta; **Note** (o **Audio**) a ogni nota o transiente; **Off** non ricomincia, e ritmi di lunghezza diversa si spostano l'uno rispetto all'altro.
- In Note i ritmi girano anche con Live fermo, finché una nota è tenuta.
- I ritmi più lunghi di una battuta vanno usati con Off o Note: con Bar si sente solo la prima battuta.
- **Swing:** ritarda i passi pari; 100 % = terzina.
- **Amount** per tutte le uscite, **Smooth** per ammorbidirle.
- **Freeze** tiene ferme le uscite; **Reset** fa ripartire i ritmi (in Bar fino alla battuta dopo).
- **Link:** il ritmo 4 nasce dai colpi di 1 e 2: **1+2** tutti, **1-2** quelli di 1 senza quelli di 2, **1×2** solo quelli in comune. Dei suoi controlli restano attivi Chance, Shape, Attack e Length. Il disegno mostra il risultato sui passi del ritmo 1.

## Map

Quattro tasti, uno per ritmo, e la profondità da −100 a +100 %, come in `cex_mod_TideMod`. Le uscite vanno da 0 a 1.

## Layout B

I ritmi come cerchi, i cursori Fill e Rotate (l'altezza piena sono gli Steps di quel ritmo), l'andamento delle uscite, **Scatter** (Rate, Steps, Fill e Rotate a caso) e 8 snapshot.

## Launchpad Mini MK3

| Pad | Funzione |
|---|---|
| Riga 1 | ritmi 1–4 accesi/spenti, Freeze, Reset, Scatter, Restart |
| Righe 2–5 (layout A) | Fill dei ritmi 1–4 |
| Righe 6–8 (layout A) | Rotate, Steps e Rate un passo giù o su: due colonne per ritmo |
| Righe 2–3 (layout B) | Amount in 16 passi |
| Righe 4–8 (layout B) | 40 snapshot |
| Colonna destra | 1 layout A/B, 7 Clear, 8 Save (B) |

## Roto-Control (Learn)

*Fill · Rotate*, *Steps · Rate*, *Shape · Chance*, *Attack · Length*, *Map · Clock* (Depth 1–4, Amount, Swing, Smooth, Restart), *Mute · Link* (ritmi 1–4, Link, Freeze e, nella versione Audio, Thresh).

## File

- `cex_midi_Euclid.amxd`, `cex_audio_Euclid.amxd`, `em_*.js`, `ea_*.js`: scritti da `cex_audio_Filter/other/genera_device.js euclid`.
- `other/euclid.genexpr`: il motore.
- Modelli in `cex_audio_Filter/other/templates/`: `eucstate.js` (pattern, Reset, Scatter), `eucview.js` (strisce e cerchi), `eucfad.js` (cursori).

## Come funziona

- Il colpo cade sul passo `j` quando `((j − Rotate) mod Steps) × Fill mod Steps < Fill`.
- `transport` dà la posizione di Live 100 volte al secondo; fra una lettura e l'altra il motore conta da solo e corregge piano la differenza, senza mai tornare indietro. Uno scarto sopra 60 ms è un salto: il motore si sposta subito, e non ripete un colpo appena suonato.
- **Nota per gen~:** una catena lunga `if … else if` dentro il ciclo non si compilava ("failed to compile genpatcher"), mentre i singoli pezzi sì. Due `if` separati risolvono.

## Prove

- **Simulazione:** colpi al posto giusto entro 4 ms con Restart Bar e Off, swing, 4/4 e 7/8, quattro velocità e letture irregolari; loop di Live, stop, partenza a metà passo, note con Live fermo, accordi, Link, Chance, le cinque forme.
- **Max:** 8 secondi registrati, tutti i colpi sui passi giusti, scarto massimo 6 ms; CPU 1–2 %; layout, Link, Scatter e spegnimento di un ritmo visti sullo schermo.
- **Script del Launchpad** provato in simulazione.
- **Live:** provato dall'utente, funziona.

## Storia

| Data | Evento |
|---|---|
| 20/12/2026 | Mockup approvato. v1 costruita e provata in simulazione e in Max. |
| 20/12/2026 | Provata in Live dall'utente: completa. |
| 24/12/2026 | Meno CPU per la grafica: l'oscilloscopio si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
