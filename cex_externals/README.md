# cex_externals

External di Max scritti in C per i device `cex_`, da usare solo quando gen~ non basta. Il device che ne usa uno ne tiene il `.mxe64` nella propria cartella; la copia congelata lo contiene.

## cex.dragfile (solo Windows)

Fa partire dal device un trascinamento di file, come da Esplora file. `drag <percorsi>` va mandato mentre il tasto del mouse è premuto (per esempio da `ondrag` di un v8ui); `temp <nome>` crea una cartella temporanea e ne dà il percorso. Uscita: `drop 1` accettato, `drop 0` annullato. Gira in un thread suo, quindi Live e gli script non si fermano. Usato da [cex_midi_Conductor](../cex_midi_Conductor). Sorgente in [source/projects/cex.dragfile/cex.dragfile.c](source/projects/cex.dragfile/cex.dragfile.c).

## cex.bufread~ (scheletro)

Legge il primo canale di un `buffer~` con interpolazione lineare: ingresso signal = posizione 0…1, argomento = nome del buffer~, messaggio `set <nome>` per cambiarlo. Sorgente in [source/projects/cex.bufread_tilde/cex.bufread_tilde.c](source/projects/cex.bufread_tilde/cex.bufread_tilde.c).

È il modello da copiare per un external nuovo, scritto con l'SDK di Max attuale come il codice aggiornato al 2016 del libro di Eric Lyon (*Designing Audio Objects for Max/MSP and Pd*), non con l'API di Max 5 del libro stampato:

- `buffer_ref_new` per tenere il riferimento al buffer~ (resta valido se il buffer~ viene cancellato e ricreato) e `buffer_ref_getobject` a ogni vettore;
- `buffer_locksamples` / `buffer_unlocksamples` intorno alla lettura, e numero di frame e canali chiesti di nuovo a ogni vettore: dopo un resize il puntatore e la lunghezza cambiano;
- metodo `notify` che passa i messaggi del buffer~ a `buffer_ref_notify`;
- `dsp64` / `perform64` a 64 bit.

Provato in Max 9: un seno di 441 Hz registrato in un buffer~ di 1 s torna a 441 Hz; dopo `sizeinsamps 22050` (mezzo secondo) e una nuova registrazione torna a 220 Hz, cioè l'external legge la lunghezza nuova senza problemi.

## cex.tide4~

L'oscillatore di Tides 2 di `vb.mi.tds.osc~` (Volker Böhm, codice di Émilie Gillet, MIT) con quattro uscite: la stessa onda spostata di fase, come nel modo SLOPE_PHASE del modulo. Ingressi come `vb.mi.tds.osc~` più il quinto, `shift` (signal/float 0–1, 0,5 = nessuno spostamento, 1 = un terzo di giro fra un'uscita e l'altra); messaggi `outputs 1|4` (solo l'uscita 0, identica a `vb.mi.tds.osc~`, oppure tutte) e `reset`.

Compilato con le sorgenti di `stmlib` e `tides2` di `D:\Musica Elettronica\Strumenti\vb.mi-dev\source\mutableSources32` (`-DMUTABLE_PATH=` se sono altrove); la copia di `tides2/poly_slope_generator.h` in questa cartella prende il posto di quella originale. Usato da [cex_instr_TideOsc](../cex_instr_TideOsc) v3. Sorgente in [source/projects/cex.tide4_tilde](source/projects/cex.tide4_tilde).

## cex.clds~

`vb.mi.clds~` (Volker Böhm, codice di Clouds di Émilie Gillet, MIT) con i grani del firmware Parasites (Émilie Gillet e Matthias Puech, MIT): messaggio `reverse <0..1>` (probabilità di un grano al contrario) e `window <0|1>` (0 = finestre di Clouds, 1 = finestre a rampa di Parasites lungo Texture: rettangolo, Rise, Fall, triangolo). Valgono nel modo Granular; con 0 e 0 suona come `vb.mi.clds~`. Tutti gli altri messaggi, compresi `copyTo` e `copyFrom`, sono gli stessi.

Compilato con le sorgenti di `stmlib` e `clouds` di `D:\Musica Elettronica\Strumenti\vb.mi-dev\source\mutableSources32`; le copie di `clouds/dsp/grain.h`, `granular_sample_player.h`, `looping_sample_player.h` e `parameters.h` in questa cartella prendono il posto di quelle originali. Le posizioni di lettura dei grani e del loop sono a 64 bit: a 32 traboccavano con il buffer di 4 s. Usato da [cex_audio_Granular](../cex_audio_Granular) v3. Sorgente in [source/projects/cex.clds_tilde](source/projects/cex.clds_tilde).

## cex.elmnts~ e cex.rngs~

`vb.mi.elmnts~` e `vb.mi.rngs~` (Volker Böhm, codice di Elements e Rings di Émilie Gillet, MIT) con una tabella di modi per il risonatore modale: `modes <rapporto livello durata …>` (senza numeri torna la formula originale) e `buzz <0..1>` (ponticello che batte). Con una tabella Geometry (Structure in Rings) diventa Inharm: 0,5 = rapporti della tabella. Tutti gli altri messaggi sono gli stessi; senza tabella le uscite sono identiche agli originali, tranne nel modello FM di Rings con ingressi molto forti (vedi sotto).

La tabella è in [source/common/cex_material.h](source/common/cex_material.h), comune ai due. Le copie di `elements/dsp/resonator.*`, `rings/dsp/resonator.*` e `rings/dsp/fm_voice.cc` (coefficiente del filtro d'ampiezza limitato a 1: con ingressi molto forti il calcolo si rompeva) in queste cartelle prendono il posto di quelle originali in `D:\Musica Elettronica\Strumenti\vb.mi-dev\source\mutableSources64`. Usati da [cex_instr_ModalVoice](../cex_instr_ModalVoice) v3, [cex_audio_Resonator](../cex_audio_Resonator) v4 e [cex_instr_Strings](../cex_instr_Strings) v2. Sorgenti in [cex.elmnts_tilde](source/projects/cex.elmnts_tilde) e [cex.rngs_tilde](source/projects/cex.rngs_tilde).

Il risonatore di `cex.elmnts~` calcola quattro modi per volta se il processore ha AVX (lo controlla da solo; altrimenti usa il calcolo normale) e non ricalcola i filtri quando i controlli sono fermi: circa un terzo di CPU in meno, uscita identica.

## cex.rppls~

`vb.mi.rppls~` (Volker Böhm, modello di Ripples di Tyler Coy, **GPL 3**) con lo stesso suono e circa metà della CPU: filtri di sovracampionamento in forma trasposta, niente divisioni nei filtri RC, niente VCA (l'uscita non era collegata), `/fp:fast`. Ingressi, uscite e messaggi sono gli stessi. Differenza dall'originale sotto −95 dB; durante l'auto-oscillazione può cambiare la fase, come succede già ricompilando l'originale.

Compilato con gli header di VCV Rack in `D:\Musica Elettronica\Strumenti\vb.mi-dev\source\projects\vb.mi.rppls_tilde\vcvrack` (`-DVCV_PATH=` se sono altrove). Usato da [cex_audio_Filter](../cex_audio_Filter). Sorgente in [source/projects/cex.rppls_tilde](source/projects/cex.rppls_tilde).

## Compilare (Windows)

Servono CMake e i Build Tools di Visual Studio 2022 (CMake è dentro i Build Tools) e l'SDK di Max (`max-sdk-base`; qui si usa quello di `D:\Musica Elettronica\Strumenti\vb.mi-dev\source\max-sdk-base`, con `-DMAX_SDK_BASE=` se è altrove):

```powershell
& "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin\cmake.exe" -S . -B build -G "Visual Studio 17 2022" -A x64
```

```powershell
& "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin\cmake.exe" --build build --config Release
```

I file `.mxe64` finiscono in `externals/`. `build/` e `externals/` sono esclusi da git. Per un external nuovo: copiare la cartella `source/projects/cex.bufread_tilde` con un altro nome (`_tilde` diventa `~` nel nome dell'oggetto); il `CMakeLists.txt` principale trova da solo tutte le cartelle in `source/projects`.
