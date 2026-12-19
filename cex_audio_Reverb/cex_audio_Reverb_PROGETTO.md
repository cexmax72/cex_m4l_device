# cex_audio_Reverb v2 — progetto

Audio effect Max for Live con il riverbero di Clouds (topologia Griesinger descritta da Dattorro: 4 diffusori all-pass in ingresso, poi un anello di 2 × (2 all-pass + 1 delay)), stereo, con Freeze, ducking e larghezza.

**Stato (19/12/2026): v2 completa, provata in Live.** Novità: modello Space (Size, Pitch, Tone, Mod Amt) e pre-delay.

**v1 (12/12/2026): completa, provata in Live (Launchpad e Roto-Control compresi).** Provata in Max con rumore in ingresso: suona su tutti e due i canali, Freeze e Duck funzionano, nessun errore in console.

Device gemelli (stesso generatore): [cex_audio_Filter](../cex_audio_Filter/cex_audio_Filter_PROGETTO.md), [cex_audio_ModalFx](../cex_audio_ModalFx/cex_audio_ModalFx_PROGETTO.md), [cex_audio_CrossMod](../cex_audio_CrossMod/cex_audio_CrossMod_PROGETTO.md). Il generatore è in `cex_audio_Filter/other/`.

## Motore: vb.mi.verb~

- Ingressi: L e R (signal). Uscite: L e R, con un soft limiter.
- Messaggi: `time` (0–1.25; sopra 1 la coda cresce e distorce), `diffusion`, `damp`, `hp`, `gain`, `drywet`, `freeze 0/1`, `lfo <f1> <f2>` (Hz dei due LFO della coda, in origine 0.5 e 0.3), `space`, `bypass`.
- Buffer di 32768 campioni a 16 bit, come nel modulo (pensato per 32 kHz): a 44.1 o 48 kHz la coda è un po' più corta e i ritardi più brevi.
- Il device imposta `drywet 1` (solo riverbero) e fa da sé Dry/Wet, così Duck, Tail Mix e Width toccano solo la coda.
- Compilato al primo colpo dal sorgente di vb.mi.

## Motore: Space (gen~)

File: `other/space.genexpr`. Topologia, lunghezze dei ritardi, LFO casuali e trasposizione vengono dall'Oliverb di Parasites (`clouds/dsp/fx/oliverb.h`, Matthias Puech, da Emilie Gillet, licenza MIT): 4 diffusori, poi un anello di 2 × (2 all-pass + 1 delay lungo); due testine che si incrociano nei delay lunghi fanno la trasposizione.

Differenze dall'originale:
- memoria a 32 bit invece di 16;
- ritardi e filtri seguono la frequenza di campionamento (l'originale è fatto per 32 kHz): la stanza ha la stessa grandezza a 44.1, 48 e 96 kHz;
- con Pitch la coda normale resta sotto quella trasposta (0.85 e 0.55). L'originale rimette in circolo solo quella trasposta, che a +12 esce dalle frequenze udibili in circa un secondo; qui lo shimmer dura quanto dice Time. Fra −0.3 e +0.3 semitoni la trasposizione è spenta, fra 0.3 e 0.7 entra;
- la modulazione non supera il 45 % della lunghezza di ogni ritardo;
- Freeze toglie trasposizione, modulazione, filtri e limiter e legge campioni interi: la coda resta uguale.

| Dial | Valore nel motore |
|---|---|
| Size | grandezza 0.05 + 0.94 × Size |
| Time | decadimento (fino a 1.25: si autoalimenta, trattenuto dal limiter nell'anello) + 0.15 × Pitch / 24 (senza segno) |
| Diffusion | coefficiente degli all-pass 0.3 + 0.5 × Diffusion |
| Damping e Tone < 0 | passa-basso nell'anello; Tone a −1 vale Damping al massimo |
| Low Cut e Tone > 0 | passa-alto nell'anello; Tone a +1 vale Low Cut al massimo |
| Mod Amt | 300 × Mod Amt² campioni (a 32 kHz), 8 LFO casuali |

In Classic il motore non gira e la sua memoria viene svuotata: lascia passare l'uscita di `vb.mi.verb~`. Il cambio di modello sfuma in 20 ms.

**Limite:** con Size piccolo la trasposizione è meno precisa (finestra corta), come nell'originale.

## Pre-delay

`other/predelay.genexpr`, prima dei due modelli. Da 0 a 500 ms, oppure con Sync una nota da 1/32 a 1/2: `rv_predly.js` sceglie il valore e `translate notevalues ms` lo converte e lo aggiorna se cambia il tempo. Un tempo nuovo entra con una dissolvenza di 30 ms, senza glissando. A 0 ms il segnale passa identico.

## Controlli

| Sezione | Controlli |
|---|---|
| Reverb | Time (0–1.25), Diffusion, Damping, Low Cut, Input (−24…+12 dB), Mod Rate (0.05–5 Hz; il parametro si chiama ancora Shimmer), Width (0–2) |
| Freeze | Freeze, Freeze Mode (Latch, Momentary), Duck, Tail Mix |
| Output | Dry/Wet, Level (−24…+6 dB) |
| Model | Classic, Space; Size, Pitch (±12 st), Tone (−1…+1), Mod Amt: solo Space, grigi in Classic; Pre-Dly (0–500 ms), Sync, divisione (1/32…1/2) |

## Come funziona

- **Ingresso:** L e R × Input → pre-delay → `vb.mi.verb~` e Space.
- **Mod Rate (Shimmer):** in Classic `lfo s, 0.6·s` (stesso rapporto dei valori originali), in Space la velocità degli LFO casuali.
- **Freeze:** `freeze 1` mette il tempo a 1, l'ingresso a 0 e toglie lo smorzamento: la coda resta. Se muovi Time mentre è congelato, Time vale di nuovo (il freeze del motore funziona così).
- **Width:** mid/side sulla coda: S × Width.
- **Duck:** |L| + |R| in uno `slide~` (circa 5 ms / 200 ms), × 4 e limitato a 1; la coda è moltiplicata per 1 − Duck × inviluppo.
- **Tail Mix:** con Freeze acceso la coda è moltiplicata per Tail Mix, altrimenti per 1.
- **Uscita:** Dry/Wet lineare, poi Level.
- **Freeze Mode** riguarda il Launchpad: Latch = un tocco accende e uno spegne, Momentary = congelato finché tieni premuto. Sullo schermo il tasto Freeze è sempre un interruttore.

## Interfaccia

- **A Panel:** Reverb · Freeze (tasto grande, Latch/Momentary, Duck, Tail Mix) · Output · Model.
- **B Performance:** pad XY Time × Damping (in Space Size × Pitch), fader Mix, Time, Diffusion, Low Cut, Freeze, Latch/Momentary, Level, Duck, 8 snapshot sullo schermo con Clear e Save, colonna Model uguale ad A.

## Launchpad Mini MK3

- Riga 1: Freeze (rosso), Latch/Momentary, Time 0.3, 0.55, 0.8, 1.0.
- Righe 2–3: Dry/Wet in 16 passi.
- Righe 4–8: pad XY 8×5 Time × Damping, in Space Size × Pitch (layout A) oppure 40 snapshot (layout B; Save + tocco = salva, Clear + tocco = cancella).
- Colonna destra: 1 = A/B, 2 = Classic/Space, 7 = Clear, 8 = Save.
- Freeze non viene salvato negli snapshot. Gli snapshot della v1 si caricano ancora (modello Classic).

## Roto-Control (Learn)

- Pagina **Reverb:** Time, Diffusion, Damping, Low Cut, Input, Mod Rate, Dry/Wet, Level.
- Pagina **Freeze · Out:** Freeze, Freeze Mode, Duck, Tail Mix, Width.
- Pagina **Space:** Model, Size, Pre-Dly, Sync, Pitch, Mod Rate, Mod Amt, Tone.

## File

| File | Cosa |
|---|---|
| `cex_audio_Reverb.amxd` | il device (audio effect) |
| `other/space.genexpr`, `other/predelay.genexpr` | codice gen~ del modello Space e del pre-delay |
| `rv_layout.js`, `rv_xy.js`, `rv_xy2.js`, `rv_predly.js`, `rv_mix.js`, `rv_snaps.js`, `rv_launchpad.js` | script generati dai modelli in `cex_audio_Filter/other/templates` |

## Storia

| Data | Cosa |
|---|---|
| 12/12/2026 | Compilato `vb.mi.verb~`; mockup A/B approvati. |
| 12/12/2026 | v1 costruita con il generatore di cex_audio_Filter; provata in Max con rumore in ingresso. |
| 12/12/2026 | Provata in Live con Launchpad e Roto-Control: funziona. |
| 19/12/2026 | v2 costruita dal mockup approvato. In Max: in Classic l'uscita è campione per campione quella di `vb.mi.verb~` (la v1 cambia di 1–2 dB da una prova all'altra per la fase dei suoi LFO), Pre-Dly a 200 ms e a 1/4, Freeze stabile per 4 s, Pitch ±12, cambio di modello e layout A/B ok. CPU 1–2 % in Classic (come la v1), 3–4 % in Space. Menu della divisione spostato sotto Sync: nel posto del mockup era troppo stretto. Provata in Live dall'utente: funziona. Completo. |
