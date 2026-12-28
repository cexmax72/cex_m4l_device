# cex_audio_CrossMod v2 — progetto

Audio effect Max for Live basato su Warps: cross-modulazione e vocoder tra la traccia e una portante, che arriva da un'altra traccia (sidechain) o dall'oscillatore interno. In più la modalità nascosta del modulo, un frequency shifter.

**Stato (19/12/2026): v2 completa, provata in Live.** Novità: modi Doppler, Cheby e Bits, Noise per il vocoder.

**v1.1 (13/12/2026): completa (v1.1, vocoder corretto), ok in Live** (sidechain, oscillatore interno e Shift provati). Nella prima prova in Live il vocoder era muto, troppo basso o distorto a seconda dei livelli: vedi "Livelli" qui sotto. Provata in Max con una voce di prova (sintesi vocale di Windows) e un dente di sega nel sidechain: l'uscita segue le parole (correlazione dell'inviluppo 0.95), circa −18 dB RMS. Provata in Max con segnali di prova (oscillatore interno, sidechain simulato, Swap, frequency shifter): suona su tutti e due i canali, nessun errore in console. Il sidechain vero da un'altra traccia si può provare solo in Live.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_Reverb](../cex_audio_Reverb/cex_audio_Reverb_PROGETTO.md), [cex_audio_ModalFx](../cex_audio_ModalFx/cex_audio_ModalFx_PROGETTO.md).

## Motore: vb.mi.wrps~

- Port di Volker Böhm di Warps (codice MIT di Émilie Gillet). Compilato su Windows senza modifiche.
- 6 ingressi: 0 portante, 1 modulante, 2–5 CV (segnali) di Level 1, Level 2, Algo, Timbre. Le manopole si impostano con i messaggi `level1`, `level2`, `algo` (0–8), `timbre` (0–1); `osc_shape` 0 = portante esterna, 1–3 = oscillatore interno (sine, triangle, saw; nel vocoder diventano saw, BLIT, noise); `freq` (Hz) dell'oscillatore; `easteregg` 0/1 = frequency shifter.
- Uscite: main e aux (aux non usata).
- Algo è una sfumatura continua: 0–0.7 sei algoritmi (crossfade, fold, ring a diodo, ring digitale, XOR, comparatore), sopra 0.7 vocoder, verso 1 il vocoder congela le bande (freeze).
- **Vocoder e Algo:** tra 0.675 e 0.725 c'è la dissolvenza verso il vocoder (si sente anche la traccia asciutta). Oltre 0.75 Algo allunga il rilascio delle bande: le parole si capiscono meglio tra **0.73 e 0.8** (misurato: correlazione 0.94 a 0.75, 0.85 a 0.85, 0.74 a 0.95). Timbre a 0.5 = nessuno spostamento delle formanti.

### Due trappole trovate nei test

- **Vocoder muto:** il guadagno del limiter del vocoder viene dall'attributo `pre_gain`, ma l'oggetto non legge gli attributi scritti nel box (`@pre_gain 1` è ignorato) e lo lascia a 0. Il device manda il messaggio `pre_gain 1` all'avvio. Verificato compilando il DSP di Warps da solo: con guadagno 0 il vocoder dà 0, con 1.4 circa 0.7.
- **Livelli (corretto nella v1.1):** in Warps i pot Level 1 e 2 sono il drive degli ingressi, con una curva molto ripida (a 0.7 il guadagno è circa 0.35, a 0.85 circa 2.6, a 1 arriva a 24). Nel vocoder l'uscita è il prodotto dei due ingressi, quindi il livello crolla o esplode: misurato con una voce, pot 0.7 → −54 dB, 0.85 → −18 dB, 0.9 → già nel limiter (che con segnali caldi distorce). Era la causa del vocoder "muto, basso o distorto" in Live.
  - **Soluzione:** in X-Mod i pot restano fissi a 0.85 e **Carrier** e **Modulator** sono guadagni lineari in dB (−24…+12) applicati prima dell'oggetto: 1 dB in ingresso = 1 dB in uscita, niente salti.
  - In **Shift** i due pot sono feedback e dry/wet del frequency shifter: lì i due dial li comandano direttamente (−24 dB = 0, +12 dB = 1) e i guadagni restano a 0 dB.
  - Il ring a diodo ha una soglia di 0.667 dopo il drive: con segnali deboli alza Carrier o Modulator.

## Modi nuovi (gen~)

File: `other/modes.genexpr`, dopo i due `wrps~`. Le idee vengono dal firmware Parasites di Warps (`warps/dsp/modulator.cc`, Matthias Puech, da Emilie Gillet, licenza MIT), il codice è nostro. In X-Mod e Shift il motore lascia passare l'uscita di Warps; ogni cambio verso un modo nuovo o da un modo nuovo sfuma in 8 ms.

| Modo | Dial 1 (Algo) | Dial 2 (Timbre) | Note |
|---|---|---|---|
| Doppler | X: sinistra / destra | Y: dietro / davanti | LFO in cerchio (Rate 0.02–20 Hz, Radius 0–1). Space: 12, 30 o 70 ms alla distanza massima, con attenuazione crescente. Fino a 0.7 ms di ritardo fra le orecchie; dietro la testa il suono è più scuro. La traccia è sommata in mono. |
| Cheby | Order: 1–16, continuo | Drive: −12…+12 dB, 0.5 = 0 dB | cos(n·acos x) fra due ordini vicini, sovracampionato 4×, componente continua tolta. Traccia e portante sono sommate. |
| Bits | Bits: da 16 a 1, continuo | Logic: 0 pulito, 0.5 AND, 1 XOR | Su numeri a 16 bit con segno. Con AND e senza portante non esce nulla. |

Differenze dall'originale: in Doppler Y va anche dietro la testa (là il dial copriva solo la metà davanti); in Cheby non c'è la componente continua degli ordini pari; in Bits la riduzione è un arrotondamento invece di un OR con una maschera.

Con l'oscillatore interno come portante, Cheby e Bits (con Logic verso XOR) suonano anche se la traccia tace.

### Noise

File: `other/sibil.genexpr`, prima di Warps. Confronta il suono sopra 3.5 kHz con il totale: quando prevale (consonanti) somma rumore bianco alla portante, al massimo 0.5. Lavora solo in X-Mod e con Algo sopra 0.675 (vocoder). Con l'oscillatore interno il rumore entra come modulazione di fase, e l'effetto è lo stesso ma più leggero.

### Una trappola di gen~

Nel codebox, `if (m1 < 1) s = …; else s = …;` dentro un ciclo non si compilava (messaggio generico "failed to compile genpatcher"). Scritto come formula con `min` e `max` funziona.

## Sidechain

- Il device ha quattro ingressi audio (`plugin~ 1 2 3 4`, come l'esempio *fourin_fourout* di Live): 1–2 la traccia, 3–4 il sidechain.
- Il sidechain si sceglie con i due menu del pannello Carrier (traccia e punto: Pre FX, Post FX, Post Mixer), costruiti con `live.routing` sulla porta `audio_inputs 1` (come lo snippet *live.routing Audio-In Example* di Max). In Max i menu restano vuoti: le tracce le elenca solo Live.
- Il sidechain è sommato in mono.

## Controlli

| Sezione | Controlli |
|---|---|
| Algorithm | Mode (X-Mod, Shift, Doppler, Cheby, Bits), Algo (0–1, col nome della zona), Timbre |
| Carrier | Source (Side, Sine, Tri, Saw), menu del sidechain, Freq (nota), Fine (±50 cent), Swap |
| Levels | Carrier, Modulator (−24…+12 dB, guadagno degli ingressi; in Shift: feedback e dry/wet) |
| Output | Dry/Wet, Level (−24…+6 dB) |
| Doppler | disegno della posizione (si trascina), Rate, Radius, Space (Small, Mid, Large): accesi solo in Doppler; Noise: acceso solo in X-Mod |

## Come funziona

- **Ruoli:** di norma la traccia è il **modulante** e la portante è il sidechain (Source = Side) o l'oscillatore interno (Sine/Tri/Saw). **Swap** scambia traccia e sidechain (per esempio: un pad sulla traccia come portante, una voce dal sidechain come modulante del vocoder). Con l'oscillatore interno Swap non serve: l'ingresso della portante è ignorato.
- **Stereo:** Warps è mono; il device usa un `wrps~` per canale, con lo stesso sidechain mono.
- **Shift (frequency shifter):** Algo = quantità e verso dello spostamento (0.5 = nessuno), Timbre = banda laterale superiore/inferiore, Carrier = feedback, Modulator = dry/wet interno. Elabora il segnale del modulante (la traccia).
- **Uscita:** Dry/Wet lineare tra la traccia e Warps, poi Level.

## Interfaccia

- **A Panel:** Algorithm (col nome della zona di Algo) · Carrier (Source, menu del sidechain, Freq, Fine, Swap) · Levels · Output · Doppler.
- **B Performance:** pad XY Algo × Timbre (in Doppler posizione X × Y), fader Carrier, Modulator, Mix, Level, Source, Freq, Fine, Mode, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: Side, Sine, Tri, Saw, Mode (passa al modo successivo: rosso scuro X-Mod, rosso Shift, ambra Doppler, verde Cheby, blu Bits), Swap, Algo 0.3, Algo 0.76 (vocoder).
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Algo × Timbre (layout A) oppure 40 snapshot (layout B).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.
- Gli snapshot della v1 si caricano ancora.

## Roto-Control (Learn)

- Pagina **CrossMod:** Algo, Timbre, Mode, Source, Freq, Fine, Carrier, Modulator.
- Pagina **Out:** Swap, Dry/Wet, Level.
- Pagina **Doppler:** Mode, X (Algo), Y (Timbre), Rate, Radius, Space, Noise, Dry/Wet.

## File

| File | Cosa |
|---|---|
| `cex_audio_CrossMod.amxd` | il device (audio effect con sidechain) |
| `other/modes.genexpr`, `other/sibil.genexpr` | codice gen~ dei modi nuovi e di Noise |
| `cm_modesay.js`, `cm_dopview.js` | nomi secondo il modo; disegno del Doppler |
| `cm_layout.js`, `cm_xy.js`, `cm_xy2.js`, `cm_mix.js`, `cm_snaps.js`, `cm_launchpad.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |
| `../cex_audio_Filter/other/genera_device.js` | generatore (`node genera_device.js crossmod`) |

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.wrps~`; mockup A/B approvati; v1 costruita con il generatore degli audio effect e provata in Max (corretti vocoder muto e livelli). |
| 12/12/2026 | Provata in Live: il vocoder non funziona bene; lavoro sospeso, da riprendere. |
| 12/12/2026 | v1.1: trovata la causa (curva di drive dei livelli); Carrier e Modulator diventano guadagni in dB, livelli di Warps fissi in X-Mod, dial su feedback e dry/wet in Shift, preset vocoder del Launchpad a 0.76. Provata in Max con una voce. |
| 19/12/2026 | v2 costruita dal mockup approvato. In Max: X-Mod e Shift hanno gli stessi livelli della v1 (entro 0.8 dB, salvo le code); nel vocoder Noise alza gli attraversamenti dello zero sulle consonanti da circa 850 a 9100 al secondo e lascia uguali le vocali; Doppler simmetrico, Cheby con residui di aliasing sotto −55 dB (ordine 16, toni di 4.4 e 6.5 kHz). CPU 2–3 % in X-Mod (come la v1), 2 % in Doppler, 3–4 % in Bits, 9–10 % in Cheby. Provata in Live dall'utente: funziona. Completo. |
| 24/12/2026 | Meno CPU, stesso suono: Warps si spegne in Doppler, Cheby e Bits (`riposo.js`), e i calcoli di Cheby e Bits sono riscritti (polinomi di Chebyshev senza seno e coseno, filtri con i coefficienti nel codice, AND a gruppi di 4 bit). Il cambio di modo arriva 30 ms dopo il clic. In Max, 6 copie: Doppler da 15 a 7, Cheby da 52 a 39, Bits da 22 a 9, X-Mod e Shift quasi uguali. Cheby e Bits uguali al vecchio sotto −130 dB. Provato in Live dall'utente: tutto ok. |
| 27/12/2026 | Device rigenerato: i filtri di Cheby con i coefficienti nel codice erano in `modes.genexpr` dal 24/12 ma non nel `.amxd`, e in Max non compilavano (`variable s is not defined`): corretto con `s = 0` prima degli `if`. Vecchio e nuovo motore insieme in Max: Cheby uguale (scarto sotto −230 dB, 15 prove), Doppler e Bits identici. CPU, 12 copie del motore: nessuna differenza misurabile (12 e 53 il vecchio, 14 e 52 il nuovo, in due giri). Provato in Live dall'utente il 28/12/2026: tutto ok. |
