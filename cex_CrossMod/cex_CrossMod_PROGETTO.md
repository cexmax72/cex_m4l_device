# cex_CrossMod — progetto

Audio effect Max for Live basato su Warps: cross-modulazione e vocoder tra la traccia e una portante, che arriva da un'altra traccia (sidechain) o dall'oscillatore interno. In più la modalità nascosta del modulo, un frequency shifter.

**Stato (12/12/2026): v1 provata in Live, il vocoder non funziona bene: da sistemare.** Il resto è da riprovare insieme alla correzione. Provata in Max con segnali di prova (oscillatore interno, sidechain simulato, Swap, frequency shifter): suona su tutti e due i canali, nessun errore in console. Il sidechain vero da un'altra traccia si può provare solo in Live.

Device gemelli (stesso generatore): [cex_Filter](../cex_Filter/cex_Filter_PROGETTO.md), [cex_Reverb](../cex_Reverb/cex_Reverb_PROGETTO.md), [cex_ModalFx](../cex_ModalFx/cex_ModalFx_PROGETTO.md).

## Motore: vb.mi.wrps~

- Port di Volker Böhm di Warps (codice MIT di Émilie Gillet). Compilato su Windows senza modifiche.
- 6 ingressi: 0 portante, 1 modulante, 2–5 CV (segnali) di Level 1, Level 2, Algo, Timbre. Le manopole si impostano con i messaggi `level1`, `level2`, `algo` (0–8), `timbre` (0–1); `osc_shape` 0 = portante esterna, 1–3 = oscillatore interno (sine, triangle, saw; nel vocoder diventano saw, BLIT, noise); `freq` (Hz) dell'oscillatore; `easteregg` 0/1 = frequency shifter.
- Uscite: main e aux (aux non usata).
- Algo è una sfumatura continua: 0–0.7 sei algoritmi (crossfade, fold, ring a diodo, ring digitale, XOR, comparatore), sopra 0.7 vocoder, verso 1 il vocoder congela le bande (freeze).

### Due trappole trovate nei test

- **Vocoder muto:** il guadagno del limiter del vocoder viene dall'attributo `pre_gain`, ma l'oggetto non legge gli attributi scritti nel box (`@pre_gain 1` è ignorato) e lo lascia a 0. Il device manda il messaggio `pre_gain 1` all'avvio. Verificato compilando il DSP di Warps da solo: con guadagno 0 il vocoder dà 0, con 1.4 circa 0.7.
- **Level = drive:** Carrier e Modulator non sono semplici volumi ma il drive dell'ingresso (a 0.7 il guadagno è circa 0.35, a 1 arriva a 24). Il ring a diodo ha una soglia di 0.667: con livelli bassi tace. Default a 0.85.

## Sidechain

- Il device ha quattro ingressi audio (`plugin~ 1 2 3 4`, come l'esempio *fourin_fourout* di Live): 1–2 la traccia, 3–4 il sidechain.
- Il sidechain si sceglie con i due menu del pannello Carrier (traccia e punto: Pre FX, Post FX, Post Mixer), costruiti con `live.routing` sulla porta `audio_inputs 1` (come lo snippet *live.routing Audio-In Example* di Max). In Max i menu restano vuoti: le tracce le elenca solo Live.
- Il sidechain è sommato in mono.

## Controlli

| Sezione | Controlli |
|---|---|
| Algorithm | Mode (X-Mod, Shift), Algo (0–1, col nome della zona), Timbre |
| Carrier | Source (Side, Sine, Tri, Saw), menu del sidechain, Freq (nota), Fine (±50 cent), Swap |
| Levels | Carrier, Modulator (drive degli ingressi) |
| Output | Dry/Wet, Level (−24…+6 dB) |

## Come funziona

- **Ruoli:** di norma la traccia è il **modulante** e la portante è il sidechain (Source = Side) o l'oscillatore interno (Sine/Tri/Saw). **Swap** scambia traccia e sidechain (per esempio: un pad sulla traccia come portante, una voce dal sidechain come modulante del vocoder). Con l'oscillatore interno Swap non serve: l'ingresso della portante è ignorato.
- **Stereo:** Warps è mono; il device usa un `wrps~` per canale, con lo stesso sidechain mono.
- **Shift (frequency shifter):** Algo = quantità e verso dello spostamento (0.5 = nessuno), Timbre = banda laterale superiore/inferiore, Carrier = feedback, Modulator = dry/wet interno. Elabora il segnale del modulante (la traccia).
- **Uscita:** Dry/Wet lineare tra la traccia e Warps, poi Level.

## Interfaccia

- **A Panel:** Algorithm (col nome della zona di Algo) · Carrier (Source, menu del sidechain, Freq, Fine, Swap) · Levels · Output.
- **B Performance:** pad XY Algo × Timbre, fader Carrier, Modulator, Mix, Level, Source, Freq, Fine, Mode, 8 snapshot sullo schermo con Clear e Save.

## Launchpad Mini MK3

- Riga 1: Side, Sine, Tri, Saw, X-Mod/Shift, Swap, Algo 0.3, Algo 0.85 (vocoder).
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Algo × Timbre (layout A) oppure 40 snapshot (layout B).
- Colonna destra: 1 = A/B, 7 = Clear, 8 = Save.

## Roto-Control (Learn)

- Pagina **CrossMod:** Algo, Timbre, Mode, Source, Freq, Fine, Carrier, Modulator.
- Pagina **Out:** Swap, Dry/Wet, Level.

## File

| File | Cosa |
|---|---|
| `cex_CrossMod.amxd` | il device (audio effect con sidechain) |
| `cm_layout.js`, `cm_xy.js`, `cm_mix.js`, `cm_snaps.js`, `cm_launchpad.js` | script generati dai modelli in `cex_Filter/other/templates` |
| `../cex_Filter/other/genera_device.js` | generatore (`node genera_device.js crossmod`) |

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.wrps~`; mockup A/B approvati; v1 costruita con il generatore degli audio effect e provata in Max (corretti vocoder muto e livelli). |
| 12/12/2026 | Provata in Live: il vocoder non funziona bene; lavoro sospeso, da riprendere. |
