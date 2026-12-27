# cex_audio_Shatter v1 — progetto

Audio effect Max for Live per spezzare e trasformare il suono a tempo: dieci effetti su una griglia di 16 passi, 16 scene, tasti Punch da tenere premuti.

**Stato (27/12/2026): v1 completa, provata in simulazione, in Max e in Live dall'utente.**

## Da dove viene

L'idea viene da Glitch² di Illformed: effetti disposti su una griglia a tempo, scene, casualità. È stata letta solo la pagina pubblica del prodotto. Codice, grafica, nome e scelta dei parametri sono nostri.

## Come funziona

- **Motore:** un solo `gen~` stereo. Il codice (`other/shatter.genexpr`) lo scrive `other/engine_src.js`, dove le parti comuni a tutti gli effetti sono scritte una volta sola.
- **Tempo:** la fase del beat arriva da `phasor~ 4n @lock 1`, il numero del beat da `plugsync~`; il loop dell'arrangiamento si legge dalla Live API. È lo schema di OrbitDrum.
- **Blocchi:** passi vicini formano un blocco. L'effetto parte da capo all'inizio di ogni blocco.
- **Ordine fisso:** Retrig, Shuffle, Stretch, Reverse, Tape, Gate, Delay, Drive, Crush, Ring. Poi Filter generale, Mix e Level.
- **Senza clic:** ogni effetto entra ed esce in 2 ms; le teste di lettura che saltano hanno una dissolvenza di 2 ms.
- **Per ogni effetto:** quattro valori propri, più Filter (sinistra passa-basso, destra passa-alto), Pan, Volume e Mix.
- **Effetti spenti:** non vengono calcolati. Shuffle, Stretch e Reverse registrano comunque l'ingresso, perché leggono il suono già passato.
- **Delay:** si aggiunge al suono invece di sostituirlo; con Tail le ripetizioni continuano dopo il blocco.
- **Caso ripetibile:** Chance, Chaos, Random e Shuffle usano un numero calcolato da Seed e dalla posizione nel set. Stessa posizione e stesso Seed danno lo stesso risultato. Fanno eccezione Jitter di Stretch e di Crush.
- **Dati:** `sh_engine.js` scrive scene e valori nei `buffer~` `---shd` e `---shp`; il `gen~` li legge e scrive in `---shs` passo, scena, effetti accesi e livelli per i display.
- **Display:** un solo `v8ui` (`sh_view.js`) disegna i due layout, e solo quando cambia il passo o un dato.
- **Salvataggio:** le scene stanno in un `pattr` nascosto (`sh_store`). Il messaggio di ripristino può arrivare con la parola `set` davanti: lo script la toglie.

| Effetto | Valori propri |
|---|---|
| Retrig | Division, Decay, Pitch (per ripetizione), Accel |
| Shuffle | Slice, Amount, Range, Reverse |
| Stretch | Speed, Grain, Jitter, Pitch |
| Reverse | Length, Chance, Fade, Pitch |
| Tape | Time, Curve, Mode (Stop, Start, Stop+Start), Wow |
| Gate | Division, Width, Shape, Swing |
| Delay | Time, Feedback, Width, Tail |
| Drive | Amount, Type (Soft, Hard, Fold, Rectify), Tone, Bias |
| Crush | Rate, Bits, Jitter, Smooth |
| Ring | Freq, Depth, Sweep, Stereo |
| Random | il peso di ognuno dei dieci effetti |

## Prove

- **Simulazione** (GenExpr tradotto in JavaScript, 48 kHz): griglia vuota = suono identico all'ingresso; ogni effetto comincia e finisce sul passo; lunghezza delle fette esatta al campione; stesso Seed = stesse scelte; scene piene a caso con salti di posizione e Punch senza valori anomali.
- **Max:** compila, console pulita, pattern e Punch accendono gli effetti giusti; clic, trascinamento, scene, note MIDI, salvataggio e ripristino provati con messaggi allo script. Indicatore della CPU di Max: 1–2% con il pattern, 3–4% con i dieci effetti insieme.
- **Launchpad:** provato solo con una superficie simulata.
- **Trappola di gen~:** una funzione chiamata dentro la condizione di un `if` ferma il compilatore con `gen2.dsp.Model:1455: assertion failed`. Va calcolata prima in una variabile.

## Limiti noti

- In un audio effect di Live non arrivano note: per scegliere le scene serve una traccia MIDI indicata in MIDI From.
- Nel layout B i blocchi stanno su tre righe: con più di tre effetti sullo stesso passo gli altri suonano ma si vedono solo in A.
- I valori degli effetti si automatizzano solo per l'effetto scelto (`Param 1`…`FX Mix`); i dieci Punch e le macro sempre.

## Storia

| Data | Evento |
|---|---|
| 27/12/2026 | Tre ipotesi di interfaccia, approvate Timeline (A) e Wave (B). Costruita la v1, provata in simulazione e in Max. |
| 27/12/2026 | v1 provata in Live dall'utente: tutto ok. Completo. |
