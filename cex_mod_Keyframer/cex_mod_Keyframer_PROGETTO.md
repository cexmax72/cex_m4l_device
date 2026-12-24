# cex_mod_Keyframer v3 — progetto

Modulatore Max for Live basato sul keyframer di Frames: salvi dei fotogrammi di 4 valori in punti diversi di **Frame**, e il device li interpola muovendo Frame a mano, in un ciclo o un passo alla volta. Le 4 uscite (i 4 canali) modulano 4 parametri qualsiasi di Live con i tasti **Map**, come in `cex_mod_TideMod`. Due versioni:

| Device | Tipo | Cosa fa da gate (modo Step) | Cosa passa |
|---|---|---|---|
| `cex_midi_Keyframer.amxd` | MIDI effect | le note della traccia | il MIDI, verso lo strumento |
| `cex_audio_Keyframer.amxd` | Audio effect | i transienti dell'audio sopra la soglia Thresh | l'audio, invariato |

Il nome della versione è scritto nell'interfaccia ("Frames · MIDI" / "Frames · Audio", "Performance · MIDI" / "Performance · Audio").

**Stato (23/12/2026): v3 (Response e Trigger) completa, provata in simulazione, in Max e in Live dall'utente.**

**Stato (19/12/2026): v2 (Poly LFO) completa, provata in Live dall'utente.**

**Stato (13/12/2026): v1 completa, provata in Max e in Live con tutte e due le versioni.**
- In Max: con due fotogrammi (0,2/0,8 a Frame 0 e 0,9/0,1 a Frame 1) a metà di Frame l'uscita è 0,55/0,45; in Loop i valori girano; in Step ogni gate salta al fotogramma successivo.
- Il display mostra fotogrammi, curve (con l'easing di ogni canale), Frame e posizione.

Device gemelli (stesso generatore, `cex_audio_Filter/other/genera_device.js`): `cex_mod_TideMod`, `cex_mod_RandomMod`, `cex_mod_Segments` e gli audio effect.

## Motore: gen~ (keyframer.genexpr) e lo script dei fotogrammi

- **Fotogrammi:** li tiene lo script del display (`*_kfview.js`, un `v8ui`):
  - **Add** salva i valori di Ch 1–4 nel punto di Frame; se lì c'è già un fotogramma (entro l'1 %), lo aggiorna;
  - **Delete** cancella il fotogramma più vicino a Frame; **Clear** li cancella tutti;
  - come sul modulo, se Frame è su un fotogramma, i dial Ch 1–4 mostrano i suoi valori e girandoli lo modificano;
  - un clic sul display sposta Frame;
  - massimo 64 fotogrammi.
- Lo script scrive i fotogrammi nel `buffer~ ---kf` (canale 1 la posizione, 2–5 i valori) e manda il loro numero al gen~.
- **Salvataggio:** un `pattr` parametro di tipo blob (invisibile) salva la lista con il set di Live.
- **gen~** ([other/keyframer.genexpr](other/keyframer.genexpr)): port di `Keyframer::Evaluate` e delle curve di easing di Frames (`frames/keyframer.cc`, `resources/lookup_tables.py`, licenza MIT):
  - prima del primo fotogramma e dopo l'ultimo tiene i loro valori;
  - tra due fotogrammi interpola con l'easing di ogni canale: Step (salta a metà), Linear, In 4 (x⁴), Out 4, Sine, Bounce;
  - senza fotogrammi le uscite sono i dial Ch 1–4.
- **Drive:**
  - **Manual:** Frame si muove solo con il dial (o con l'automazione di Live);
  - **Loop:** Frame scorre da solo, con **Rate** (0,01–10 Hz) oppure, con **Sync**, a tempo di Live (**Ratio** da 1/16 a 16 cicli per battito); Frame fa da spostamento;
  - **Step:** il sequencer di Frames: ogni gate (nota, transiente, Trig, o con Sync il battito per Ratio) salta al fotogramma successivo.

### Approssimazioni rispetto al modulo

- Il modo Poly LFO c'è dalla v2, la risposta lin/exp e il trigger dalla v3 (sotto).
- Sul modulo il trigger non c'è in Poly LFO: qui segna i cicli del canale 1.

## Poly LFO (v2)

- Port di `PolyLfo::Render` (`frames/poly_lfo.cc`, licenza MIT) nello stesso gen~; il tab **Mode** sceglie Frames o Poly.
- **Onde:** lo script `*_polywaves.js` ricostruisce le 17 onde di `frames/resources/waveforms.py` e le scrive nel `buffer~ ---wt`. La 16ª, casuale, ha i valori del modulo. Scarto dalla tabella a 8 bit originale: al massimo mezzo gradino (1/510).
- **Verifica:** confronto con un port in aritmetica intera dell'originale su 7 regolazioni: differenza media sotto 0,0015. In modo Frames l'uscita è identica alla v1, campione per campione.
- Sh Spr, Ph Spr e Couple vanno da −1 a 1, con 0 al centro della manopola del modulo.
- Con Sync il canale 1 segue la fase del battito di Live; se il trasporto è fermo l'LFO va con Rate.
- Trig (solo il pulsante) azzera le fasi; note e transienti valgono per il modo Frames.
- **Interfaccia:** `*_layout.js` ha due facce per layout (`FACES` nel generatore). In Poly il display mostra le quattro uscite; nel layout B i fader sono Rate, Shape, Ph Spr e Couple.
- Gli snapshot della v1 si leggono ancora e gli id degli oggetti mappati non cambiano.

## Response e Trigger (v3)

- **Response 1–4:** per canale, da Lin (0, come nella v2) a Exp (100). Exp è (1000^x − 1) / 999, cioè 60 dB; i valori intermedi sono una miscela delle due, come nel modulo. Si applica dopo l'easing, in Frames e in Poly; il display disegna la curva risultante.
- **Trigger:** un impulso di **Trig Len** ms (5–2000):
  - Manual e Loop: ogni volta che la posizione raggiunge un fotogramma, nei due versi; se ci resta sopra non si ripete;
  - Step: a ogni passo;
  - Poly: a ogni ciclo del canale 1 e con Trig.
- Non scatta quando si apre il set, si aggiunge o cancella un fotogramma o si cambia modo (0,1 s di silenzio). Tra due trigger passano almeno 5 ms.
- **Slot T:** quinto tasto Map; l'impulso (0/1) per **Depth T** va al parametro scelto. Amount non lo tocca.
- **Trig Note** (versione MIDI): Off o una nota con velocity 100 e durata Trig Len, aggiunta al MIDI che passa. Non fa da gate a Step. Un effetto audio di Live non può mandare MIDI, quindi nella versione Audio non c'è.
- Il display segna in rosso i fotogrammi, più vivo quando scattano.

## Uscite

Le 4 uscite sono Ch 1–4 (0…1, portate a −1…1 prima di Amount e Depth). Con Depth positivo il parametro va su quando il canale sale.

## Controlli

| Sezione | Controlli |
|---|---|
| Frames | Frame, Ch 1–4, Ease 1–4, Add, Delete, Clear, Drive (Manual, Loop, Step), Sync, Trig, Rate |
| Keyframes | display, Ratio, Thresh (solo Audio), Amount |
| Map | 4 tasti Map con il nome del parametro e Depth |
| Layout B | display grande (clic = Frame), fader Frame, Rate e Amount, Add, Trig, Drive, Sync, 8 snapshot |

## Launchpad

- Riga 1: Manual, Loop, Step, Sync, Add, Delete e Trig (tenuti).
- Righe 2–3: Frame in 16 passi, per scorrere i fotogrammi.
- Righe 4–8: pad XY Ch 1 × Ch 2 (layout A) o 40 snapshot (layout B).
- Colonna destra: 2 = Frames/Poly, 3 = Freeze.
- In Poly: righe 2–3 = Rate, pad XY = Shape × Ph Spr.

## Roto-Control

- Pagina *Frames*: Frame, Ch 1–4, Rate, Drive, Amount.
- Pagina *Map*: Depth 1–4, Ratio, Sync, Trig, Add (Thresh nella versione Audio).
- Pagina *Poly*: Mode, Shape, Sh Spr, Ph Spr, Couple, Rate, Freeze, Sync.
- Pagina *Response* (v3): Resp 1–4, Trig Len, Trig Note (solo MIDI), Depth T.

## File

| File | Cosa contiene |
|---|---|
| `cex_midi_Keyframer.amxd`, `cex_audio_Keyframer.amxd` | i due device |
| `km_*.js`, `ka_*.js` | script delle due versioni (layout, Launchpad, Map, fotogrammi e display `*_kfview.js`) |
| `other/keyframer.genexpr` | il motore gen~ |

## Storia

| Data | Evento |
|---|---|
| 13/12/2026 | Mockup A/B approvati; v1 (MIDI e Audio) costruita con il generatore degli effect e provata in Max. |
| 13/12/2026 | Provato in Live (MIDI e Audio): tutto ok. Completo. |
| 18/12/2026 | Controllo dei motori gen~: Frame ora ha uno smoothing di circa 10 ms, come il filtro sul potenziometro del modulo (prima un salto del dial o di una mappatura faceva saltare le uscite). Con Frame fermo l'uscita è identica a prima (simulazione); in Max compila e funziona; provato in Live dall'utente: ok. |
| 19/12/2026 | v2: modo Poly LFO. Simulata e provata in Max (MIDI e Audio), poi in Live dall'utente: funziona. Completo. |
| 23/12/2026 | v3: Response per canale, Trigger con slot T e nota: mockup approvato. Simulazione: con Lin l'uscita è identica alla v2 campione per campione; snapshot della v1 e della v2 ancora leggibili. In Max (MIDI e Audio): trigger sui fotogrammi in Loop e a ogni ciclo in Poly, impulsi da 50 ms, note sempre chiuse, curve entro 0,0001. |
| 23/12/2026 | v3 provata in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: le ricerche nel motore si fermano all'ultimo fotogramma invece di guardarne sempre 64. Uscita identica a prima (motori tradotti in C++, 24 impostazioni); il motore con 4 fotogrammi passa da 1,74% a 0,22% di un core. In Max il motore compila e dà la stessa uscita di quello vecchio, fianco a fianco con i valori di partenza. Provato in Live dall'utente: tutto ok. |
| 24/12/2026 | Meno CPU per la grafica: l'oscilloscopio e le curve dei fotogrammi si ridisegna solo quando i valori cambiano. Il disegno è identico a prima (vecchio e nuovo script confrontati passo per passo). Provato in Live dall'utente: tutto ok. |
