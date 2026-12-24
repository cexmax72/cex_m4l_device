# cex_instr_Terrain — progetto

Instrument a "wave terrain" per Ableton Live 12 Suite (Max 9), versione 2. Il suono nasce da un terreno: a ogni nota un punto percorre un'orbita chiusa sulla mappa, alla frequenza della nota, e l'altezza sotto il punto è la forma d'onda.

L'idea viene da Wakefield e Taylor, *Generating Sound & Organizing Time*, cap. 9. Motore, superfici e grafica sono scritti da noi.

**Stato:** v2 (Eco) completa, confermata dall'utente in Live.

## Layout

**A – Panel**

![Layout A](../docs/img/cex_instr_Terrain_A.png)

**B – Performance**

![Layout B](../docs/img/cex_instr_Terrain_B.png)

## Terrain

- **Superfici:** Waves, Ripples, Hills, Cells, Ridges, Facets, Folds e User. Se ne scelgono due e **Morph** passa dall'una all'altra.
- **User:** un file audio trascinato su **Drop WAV** diventa una mappa, un pezzo per riga. Il file resta salvato con il set.
- **Detail:** quanto terreno sta nella mappa (0,25–4). **Warp** lo piega, **Smooth** lo leviga.

## Orbit

- **Sides:** da 3 lati al cerchio (12), anche con valori intermedi. **Star** scava i lati, **Petals** aggiunge anelli, **Stretch** e **Shear** deformano.
- **Radius:** orbita piccola, suono semplice; orbita grande, suono ricco. **X** e **Y** la spostano, anche trascinandola sulla mappa.
- **Rotate:** la forma gira, senza cambiare l'intonazione. **Width:** due orbite poco distanti, una per lato.

## Motion ed Envelope

- **Circle, Wander, Steps:** l'orbita si muove in cerchio, a caso o a passi. Il movimento va su **X Y**, **Radius** e **Morph**.
- **Rate** in Hz o, con **Sync**, da 1/16 a 8 battute, agganciato alla posizione di Live.
- **Envelope:** Attack e Decay a ogni nota, su Radius e Morph.

## Filter · Amp e Out

Filtro a 12 dB per ottava LP, BP o HP, con Env (dall'inviluppo del volume) e Key; ADSR; fino a 8 voci, Glide, Coarse, Fine, Level. Pitch bend ±2 semitoni.

**Eco** (v2), accanto a Launchpad nei due layout, spento di default: meno CPU, suono un po' più scuro. Si salva con il set, ma non entra negli snapshot e non è nelle pagine del Roto-Control.

## Layout B

Mappa grande da trascinare, le otto superfici, cursori dell'orbita e di Morph, Motion e Cutoff. **Freeze** ferma movimento e rotazione, **Scatter** crea un'orbita a caso.

## Launchpad Mini MK3

| Pad | Funzione |
|---|---|
| Riga 1 | le otto superfici |
| Righe 2–3 | layout A: Morph e Radius; layout B: X e Y |
| Righe 4–8 | tastiera nella scala di Live, o 40 snapshot |
| Colonna destra | 1 layout A/B, 2 Freeze, 3–4 ottava, 5 Scatter, 6 tastiera/snapshot, 7 Clear, 8 Save |

Gli snapshot non contengono Level.

## Roto-Control (Learn)

- **Terrain:** Surface, Morph To, Morph, Detail, Warp, Smooth, X, Y.
- **Orbit:** Sides, Star, Radius, Petals, Stretch, Shear, Rotate, Width.
- **Motion:** Motion, Rate, Sync, Div, X Y, Radius, Morph, Freeze.
- **Envelope:** i quattro dial di Envelope e l'ADSR.
- **Filter · Out:** Filter, Cutoff, Reso, Env, Key, Voices, Glide, Level.

## Come evita l'aliasing

- Ogni superficie è scritta in 6 livelli, ognuno con metà dei dettagli del precedente. La voce calcola quanto terreno attraversa in un ciclo e legge i due livelli che può portare alla sua altezza.
- Gli spigoli dell'orbita si arrotondano quanto il passo della nota: ogni punto è la media esatta di un pezzo di orbita.
- Due punti per campione, con filtro a mezza banda. Con **Eco** un punto solo, senza filtro: il pezzo di orbita è lungo il doppio e il livello di dettaglio sale di uno, quindi si perdono acuti invece di aggiungere aliasing.

## File

- `cex_instr_Terrain.amxd`: il device, scritto da `other/genera_device.js` insieme agli script `tr_*.js` (modelli in `other/templates/`).
- `other/terrain.genexpr`: il motore gen~, con 8 voci in un solo oggetto. `notes.genexpr`, `notes_run.genexpr`: ricezione delle note, come in `cex_instr_Ambient`.
- `tr_tables.js`: le superfici e la lettura del WAV. `tr_map.js`, `tr_orbit.js`, `tr_wave.js`: mappa, orbita e forma d'onda (dallo stesso modello `view.js`). `tr_pick.js`: pulsanti delle superfici.

## Prove

- **Simulazione:** intonazione a 0 centesimi dalla nota 33 alla 96, a 48 e 96 kHz. Aliasing misurato su due superfici difficili (Ripples e Facets) con orbita a stella: la componente peggiore è fra −80 e −94 dB alle note 45 e 69, fra −71 e −78 dB alle note 87 e 100. Valori estremi con 8 voci, furto di voci e cambio di superficie: nessun errore, e cambio senza scatti.
- **Max:** registrati accordi da 8 note, cambio di superficie, Motion a tempo. Console senza errori del device. Con 8 voci il motore usa circa il 22–26 % di un core, con una voce il 5–8 %.
- **Live:** suonato dal Conductor; superfici, mappa, Petals, Freeze, Scatter e Sync con il mouse; un campione trascinato dal browser, set salvato e riaperto con il suono e la mappa al loro posto.
- **Da provare con l'hardware:** Launchpad e Roto-Control.

## Storia

| Data | Evento |
|---|---|
| 20/12/2026 | Mockup approvato. v1 costruita e provata in simulazione, in Max e in Live. |
| 20/12/2026 | Confermata dall'utente in Live: completa. |
| 24/12/2026 | v2: tasto **Eco**, mockup approvato. Con Eco spento il motore è identico alla v1 (C++). Con Eco acceso, in C++ 8 note passano da 8,9% a 5,4% di un core; in Max 4 copie con 8 note da circa 65 a 49 sull'indicatore di CPU. Aliasing non peggiore in cinque note su sei (alla nota 45 passa da −88 a −78 dB), energia sopra 5 kHz più bassa di 2–11 dB secondo la nota. Il cambio passa dalla breve attenuazione già usata per le superfici: nessuno scatto. Eco salvato viene applicato al caricamento. Provato in Live dall'utente: tutto ok. |
