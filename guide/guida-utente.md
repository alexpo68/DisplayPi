# DisplayPi Studio · Guida utente

Con DisplayPi puoi usare un televisore per mostrare avvisi, promozioni, fotografie e orari. Crei le slide dal telefono o dal computer. Quando premi **Pubblica**, il Raspberry memorizza la sequenza e la riproduce automaticamente sul televisore, a schermo intero e con il puntatore nascosto.

Questa guida parte da un DisplayPi già configurato. Se hai un Raspberry Pi 3 Model B e una microSD vuota, segui prima la [guida di installazione e collaudo](04-installazione-e-collaudo.md). Il sistema operativo da solo non contiene DisplayPi e al momento non è pubblicata un'immagine microSD pronta da scaricare.

## Indice

1. [Collega e accendi DisplayPi](#1-collega-e-accendi-displaypi)
2. [Accedi dal browser o dall'app Android](#2-accedi-dal-browser-o-dallapp-android)
3. [Cambia le credenziali iniziali](#3-cambia-le-credenziali-iniziali)
4. [Crea e organizza le slide](#4-crea-e-organizza-le-slide)
5. [Personalizza testi, foto, orologio e meteo](#5-personalizza-testi-foto-orologio-e-meteo)
6. [Adatta la pagina al televisore](#6-adatta-la-pagina-al-televisore)
7. [Prova e pubblica la sequenza](#7-prova-e-pubblica-la-sequenza)
8. [Crea contenuti con l'intelligenza artificiale](#8-crea-contenuti-con-lintelligenza-artificiale)
9. [Usa DisplayPi ogni giorno](#9-usa-displaypi-ogni-giorno)
10. [Risolvi i problemi più comuni](#10-risolvi-i-problemi-più-comuni)

## 1. Collega e accendi DisplayPi

Ti servono il Raspberry con la sua microSD, un televisore o monitor con ingresso HDMI, un cavo HDMI standard e un alimentatore micro-USB da 5,1 V e 2,5 A adatto al Pi 3. Tieni a portata di mano un telefono, un tablet o un computer con Wi-Fi.

<p align="center"><img src="images/displaypi-case.png" alt="DisplayPi assemblato nel case verde" width="360"></p>

```mermaid
flowchart LR
    POWER[Alimentatore] -->|micro-USB| PI[DisplayPi con microSD]
    PI -->|HDMI| TV[Televisore]
    PHONE[Telefono o computer] <-->|Wi-Fi DisplayPi| PI
    ROUTER[Router] <-->|Ethernet facoltativo| PI
```

1. A Raspberry spento, inserisci la microSD preconfigurata se non è già montata.
2. Collega il cavo HDMI al Raspberry e al televisore. Accendi il TV e seleziona l'ingresso che hai usato.
3. Per dare accesso a Internet al Raspberry, collegalo al router con un cavo Ethernet. Puoi saltare questo passaggio per la normale riproduzione e per la modifica delle slide sulla rete diretta.
4. Collega l'alimentatore micro-USB al Raspberry. Attendi circa uno o due minuti. Sul televisore compare la sequenza già pubblicata, oppure la schermata di benvenuto.

## 2. Accedi dal browser o dall'app Android

Connetti il telefono o il computer alla rete Wi-Fi **DisplayPi**. Se il telefono segnala che la rete è senza Internet, scegli di restare connesso.

| Cosa ti serve | Valore iniziale |
| --- | --- |
| Nome rete Wi-Fi | `DisplayPi` |
| Password per collegarti al Wi-Fi | `12345678` |
| Indirizzo da inserire nel campo **Server** dell'app | `http://192.168.4.1:4173` |
| Pannello di amministrazione nel browser | [http://192.168.4.1:4173/admin](http://192.168.4.1:4173/admin) |
| Nome utente nel browser | `displaypi` |
| PIN del pannello e dell'app | `1234` |
| Vista della sequenza in riproduzione | [http://192.168.4.1:4173/display](http://192.168.4.1:4173/display) |
| Download APK direttamente dal Raspberry | [http://192.168.4.1:4173/android](http://192.168.4.1:4173/android) |

Gli indirizzi della tabella si usano mentre sei sulla rete Wi-Fi **DisplayPi**. Se stai usando un apparecchio già configurato da qualcuno, usa la password Wi-Fi e il PIN che ti ha consegnato.

### Accesso da iPhone, Android, tablet o computer

Apri l'indirizzo del **pannello di amministrazione** nel browser. Nella finestra di accesso inserisci `displaypi` come nome utente e il PIN come password. Puoi usare l'intero editor dal browser anche su Android.

<p align="center"><img src="images/pannello-smartphone.png" alt="Pannello di amministrazione DisplayPi su smartphone" width="320"></p>

### Installazione dell'app per Android

L'app DisplayPi Android 0.4 richiede **Android 8 o successivo**.

1. Sul telefono collegato al Wi-Fi **DisplayPi**, apri [il download locale dell'app](http://192.168.4.1:4173/android). Usa come nome utente `displaypi` e, come password, il PIN attuale. Se hai un account autorizzato al repository privato, puoi anche [scaricare l'APK da GitHub](https://github.com/alexpo68/DisplayPi/raw/main/android/DisplayPi-Android.apk).
2. Apri **DisplayPi-Android.apk** dalle notifiche o dalla cartella **Download** del telefono. Se Android chiede il permesso di installare da questa fonte, concedilo al browser o al gestore file con cui hai aperto l'APK e riprendi l'installazione. Se Play Protect propone di analizzare l'app, attendi il risultato. Dopo l'installazione puoi disattivare il permesso concesso alla fonte. [Guida a Google Play Protect](https://support.google.com/googleplay/answer/2812853?hl=it)
3. Apri **DisplayPi** mentre sei collegato al Wi-Fi **DisplayPi**. Al primo avvio, **Collega DisplayPi** propone l'indirizzo del pannello e il PIN iniziale. Premi **Collega**. Se il PIN è già stato cambiato, inserisci quello nuovo.
4. Per correggere un indirizzo salvato o collegarti a un altro Raspberry, premi **Server**, inserisci `http://192.168.4.1:4173` e il PIN attuale, quindi premi **Collega**. La porta è **4173**.

### Accesso dalla rete del router

Se il Raspberry è collegato al router via Ethernet, puoi tenere il telefono o il computer sulla rete dello stesso router. Leggi nella lista dei dispositivi del router l'indirizzo IPv4 assegnato al Raspberry. Nel browser apri `http://IP_DEL_RASPBERRY:4173/admin`. Nell'app inserisci `http://IP_DEL_RASPBERRY:4173` nel campo **Server**. Usa le stesse credenziali del pannello.

## 3. Cambia le credenziali iniziali

Al primo accesso apri **Impostazioni** con l'icona a ingranaggio e scorri fino a **Accesso e rete Wi-Fi**.

1. Inserisci il **PIN attuale**, poi scegli un **Nuovo PIN** da 4 a 8 cifre. Ripetilo in **Conferma PIN** e premi **Salva nuovo PIN**. Apri di nuovo il pannello o usa **Server** nell'app per accedere con il nuovo PIN.
2. Torna nella stessa sezione, inserisci come **PIN attuale** quello appena salvato e scegli una **Nuova password Wi-Fi** da 8 a 63 caratteri. Usa caratteri ASCII, per esempio lettere, cifre e simboli comuni. Conferma e premi **Salva password Wi-Fi**.
3. Dopo l'aggiornamento dell'hotspot, ricollega il telefono alla rete **DisplayPi** con la nuova password. Se insiste a usare quella precedente, scegli **Dimentica rete** nelle impostazioni del telefono e collegati di nuovo.
4. Conserva separatamente la password Wi-Fi, che serve per entrare nella rete, e il PIN, che permette di amministrare il display.

<p align="center"><img src="images/impostazioni-accesso.png" alt="Sezione Accesso e rete Wi-Fi con i pulsanti separati per salvare PIN e password" width="480"></p>

## 4. Crea e organizza le slide

Sotto **Slide** trovi le miniature della sequenza. La composizione al centro mostra la slide selezionata. Da **Aggiungi** inserisci i contenuti. In **Proprietà** personalizzi il riquadro selezionato. Sul telefono scorri in verticale per passare tra i comandi e in orizzontale nella fila delle miniature.

![Editor DisplayPi con miniature, composizione centrale e proprietà del testo](images/pannello-editor.png)

*Esempio di composizione con una sequenza dimostrativa.*

1. Premi **Aggiungi slide**, oppure tocca una miniatura per modificare una slide esistente.
2. Scrivi un **Nome slide** che ti aiuti a ritrovarla. Imposta **Durata (s)** tra 1 e 3600 secondi. Se lasci il campo vuoto, la slide usa la durata predefinita del progetto, inizialmente 12 secondi.
3. Spunta **Attiva** per includerla nel ciclo. Puoi togliere la spunta per conservare una slide per il futuro. Mantieni almeno una slide attiva per la riproduzione.
4. Usa le frecce **←** e **→** per spostare la slide nella sequenza. Con **Duplica slide** (▣) puoi partire da una copia e riutilizzare l'impaginazione. **Elimina slide** (×) rimuove la slide selezionata dalla bozza.
5. Seleziona un riquadro nella composizione o dall'elenco dei contenuti. Trascinalo per spostarlo e usa la maniglia in basso a destra per ridimensionarlo. Per misure precise usa **X (px)**, **Y (px)**, **Larghezza** e **Altezza** nelle proprietà.
6. Usa **Avanti** e **Indietro** nelle proprietà per ordinare i riquadri sovrapposti, oppure **Elimina riquadro** per rimuovere quello selezionato. Sopra la composizione trovi **Griglia** per allineare gli elementi, **Adatta** per rivedere l'intera pagina nell'editor e le frecce **Annulla** e **Ripristina**.

![Dettaglio dei comandi per rinominare, temporizzare, spostare e duplicare una slide](images/strumenti-slide.png)

## 5. Personalizza testi, foto, orologio e meteo

### Testo

Premi **Testo**, seleziona il riquadro e scrivi il messaggio nel campo **Testo** delle proprietà. Scegli font, grandezza, colore, allineamento e grassetto. Puoi modificare anche lo sfondo, i margini interni e gli angoli del riquadro. Il contatore indica la lunghezza del testo e la capienza stimata. Se la scritta esce dallo spazio, accorciala, ingrandisci il riquadro o riduci la grandezza del carattere. Per un messaggio da leggere a distanza, verifica il risultato sul televisore.

### Fotografie e immagini

1. Premi **Immagine**, seleziona il riquadro e premi **Carica fotografia**. Scegli un file JPEG, PNG o WebP.
2. Nelle proprietà scegli **Riempi riquadro** per coprire lo spazio anche se occorre ritagliare i bordi, oppure **Mostra intera** per vedere tutta la foto.
3. Per sostituire la foto, caricane un'altra nello stesso riquadro. DisplayPi ottimizza le foto per lo schermo e conserva l'originale, visibile con **Apri foto originale**.

![Proprietà di una foto con il caricamento e l'adattamento al riquadro](images/pannello-immagine.png)

### Orologio

Premi **Orologio** e regola posizione, font, grandezza e colore dalle proprietà. L'ora si aggiorna automaticamente. Sul TV segue l'orologio del Raspberry. Se risulta errata, fai controllare ora e fuso orario del Raspberry dall'installatore.

### Meteo

1. Premi **Meteo** e seleziona il riquadro. Nel menu **Informazioni visualizzate** scegli **Oggi e domani**, **Meteo attuale** o **Previsioni di domani**.
2. Premi **Cambia località**, cerca la città e selezionala. Puoi anche inserire latitudine e longitudine. Premi **Applica**. Tutte le slide condividono la località, inizialmente Roma.
3. Regola posizione e dimensioni. Usa **Aggiungi alle altre slide** per copiare il riquadro nelle slide che non lo hanno. Premi **Pubblica** quando hai finito.

![Riquadro meteo con un esempio di previsioni e i comandi per cambiare località e scegliere quali dati mostrare](images/pannello-meteo.png)

*I valori meteo nella schermata sono dimostrativi.*

Il Raspberry aggiorna i dati da Open-Meteo ogni 10 minuti quando ha accesso a Internet. Se la connessione manca, rimangono disponibili gli ultimi dati salvati, se già scaricati. Per l'uso commerciale, consulta le condizioni del servizio e la [configurazione per l'installatore](04-installazione-e-collaudo.md#configura-la-chiave-del-servizio-meteo-commerciale).

## 6. Adatta la pagina al televisore

In **Impostazioni** puoi cambiare il **Nome del progetto**, la **Durata predefinita delle slide (secondi)** e lo **Sfondo slide selezionata**. Lo sfondo si applica alla singola slide che hai selezionato.

| Impostazione | Come usarla |
| --- | --- |
| **Formato pagina** | Definisce la superficie su cui componi tutte le slide. Puoi scegliere Full HD (1920 × 1080), HD (1280 × 720), 4:3 (1024 × 768), verticale (1080 × 1920) oppure **Personalizzato** e indicare larghezza e altezza in pixel. Il cambio di formato ridimensiona anche i riquadri. |
| **Adattamento alla TV** | **Mantieni proporzioni, pagina intera** conserva tutta la slide e può lasciare bande ai bordi. **Riempi lo schermo, ritaglio ai bordi** occupa tutta la superficie e può tagliare parte della composizione. **Adatta entrambe le dimensioni** occupa tutta la superficie e può deformare testi o immagini. |
| **Uscita HDMI (profilo Raspberry)** | Imposta la risoluzione del segnale inviato dal Raspberry. **Automatica** rileva i formati del televisore ed è la scelta di partenza quando cambi schermo. Puoi scegliere **HD** o **Full HD** se il TV supporta quel formato. |

Premi **Applica** per passare le impostazioni alla bozza, poi **Pubblica** per applicarle alla visualizzazione. Dopo un cambio di formato, verifica in anteprima che i testi entrino ancora nei riquadri.

<p align="center"><img src="images/impostazioni-schermo.png" alt="Impostazioni di formato pagina, adattamento e risoluzione HDMI" width="480"></p>

## 7. Prova e pubblica la sequenza

Se stai preparando il display per la prima volta, puoi esercitarti con queste tre slide. Su un display già in uso crea la prova in bozza e premi **Pubblica** solo quando vuoi mandare in onda l'intera sequenza mostrata nell'editor.

| Slide | Cosa inserire | Durata |
| --- | --- | --- |
| Benvenuto | Un titolo grande come «Benvenuti» e un orologio nell'angolo | 12 s |
| Novità | Una foto e un testo breve come «Scopri le novità» | 18 s |
| Orari | Gli orari in due o tre righe, con caratteri grandi | 15 s |

1. Crea le tre slide, attivale e mettile nell'ordine della tabella. Se sono le uniche slide attive, il ciclo dura **45 secondi**.
2. Premi **Anteprima** nella sezione **Slide**. Usa **Pausa**, **Riprendi** e le frecce per controllare ordine, leggibilità e ritagli. Chiudi con **×** per tornare all'editor.
3. Premi **Pubblica** in alto a destra. Attendi il messaggio **Sequenza pubblicata**.
4. Apri **Vista TV** per vedere la pubblicazione dal browser e guarda il televisore per verificare l'effetto sullo schermo reale. Dopo pochi secondi le slide attive iniziano a ripetersi nell'ordine e con le durate che hai scelto. La sequenza pubblicata viene ricaricata anche dopo il riavvio.

![Anteprima di una sequenza con durata, pausa e cambio manuale della slide](images/anteprima-sequenza.png)

![Vista TV con la slide pubblicata a schermo intero](images/vista-tv.png)

**Bozza e pubblicazione.** Puoi modificare e provare la bozza mentre il televisore continua a riprodurre la sequenza pubblicata. La bozza è legata al browser o all'app con cui stai lavorando. Se qualcun altro ha pubblicato dal proprio dispositivo e il pannello ti propone **Recupera bozza** oppure **Usa la pubblicazione**, scegli **Recupera bozza** per rivedere le tue modifiche o **Usa la pubblicazione** per ripartire dallo stato in onda. Prima di pubblicare una bozza recuperata, controlla tutta la sequenza perché la pubblicazione sostituisce quella in onda.

## 8. Crea contenuti con l'intelligenza artificiale

Nel pannello premi **Crea con AI**. Se stai lavorando su un riquadro esistente, selezionalo e usa **Crea testo con AI** o **Crea o ritocca con AI**. Imposta prima le dimensioni del riquadro. DisplayPi aggiunge automaticamente alla richiesta le misure e le proporzioni dell'immagine, oppure il font e il limite di caratteri per il testo. Così puoi scrivere semplicemente l'idea che hai in mente.

| Modalità | Quando usarla |
| --- | --- |
| **AI del dispositivo** | Genera testi senza chiave API sui dispositivi compatibili. Il pannello la seleziona per prima se disponibile. Se il telefono deve scaricare il modello, serve Internet per il download. |
| **AI tramite API** | Genera testi o immagini dal pannello con Google Gemini o OpenAI. Servono Internet sul Raspberry, una chiave e un modello abilitato alla funzione. Quote e costi dipendono dal fornitore e dal tuo account. |

Il Galaxy S21 è stato usato per accedere al pannello. Per verificare l'AI locale su un telefono, apri **Crea con AI**, scegli **Testo** e controlla la disponibilità indicata dall'app. Consulta anche l'[elenco dei dispositivi compatibili](03-ai-e-meteo.md#dispositivi-compatibili).

### Configura una chiave API

Seleziona **AI tramite API**, scegli il fornitore e apri **Configura chiavi e modelli**. Inserisci la chiave dell'account e scegli un modello disponibile per il testo o le immagini, quindi premi **Salva impostazioni**. La chiave viene salvata sul Raspberry. Per toglierla, torna nello stesso menu e premi **Rimuovi chiave salvata**. Quando chiedi una generazione tramite API, il prompt e le eventuali foto di riferimento vengono inviati al fornitore. [Google AI Studio](https://aistudio.google.com/) · [OpenAI Platform](https://platform.openai.com/)

### Scrivi, correggi o traduci un testo

1. Seleziona **Testo** e scegli **Scrivi nuovo testo**, **Correggi o riscrivi** oppure **Traduci testo**. Indica la lingua e spiega cosa vuoi ottenere, per esempio «Scrivi un breve invito a scoprire le novità in negozio».
2. Controlla il **Prompt ottimizzato**. Per chiedere una frase ancora più breve, imposta **Limite caratteri AI** dalle proprietà del riquadro.
3. Premi **Genera anteprima**, rileggi il risultato e premi **Usa contenuto**. Puoi ancora correggere il testo nell'editor prima di pubblicare.

<p align="center"><img src="images/ai-testo.png" alt="Richiesta di un testo con prompt automatico e limite di 100 caratteri" width="560"></p>

### Crea, ritocca o trasforma una foto in cartone animato

1. Seleziona **Immagine** e scegli l'operazione **Crea immagine**, **Ritocca e migliora la foto**, **Cambia o rimuovi sfondo**, **Trasforma in cartone animato** o **Prendi spunto dalle foto**.
2. Carica fino a tre fotografie JPEG, PNG o WebP in **Foto di riferimento**. Se hai avviato la modifica da un'immagine nella slide, DisplayPi recupera la foto originale di quel riquadro come riferimento.
3. Descrivi il risultato desiderato e premi **Genera anteprima**. Il modello può generare a una risoluzione diversa da quella del riquadro. Controlla adattamento e ritaglio dopo aver premuto **Usa contenuto**.
4. Quando il risultato ti soddisfa, premi **Pubblica** per mostrarlo sul televisore.

<p align="center"><img src="images/ai-immagine.png" alt="Esempio di preparazione del prompt per trasformare una fotografia in cartone animato" width="560"></p>

Se hai già un testo o un'immagine pronta, apri **Importa un risultato esistente**, incolla il testo o carica l'immagine e premi **Usa contenuto**. Puoi anche usare **Copia prompt** per copiare la richiesta preparata dal pannello.

## 9. Usa DisplayPi ogni giorno

| Quando | Cosa fare |
| --- | --- |
| Vuoi aggiornare prezzi, orari o avvisi | Accedi al pannello, seleziona la slide, modifica i riquadri, usa **Anteprima** e poi **Pubblica**. |
| Vuoi sospendere una slide | Togli la spunta ad **Attiva** e pubblica. Riattivala e pubblica quando vuoi mostrarla di nuovo. |
| Sposti DisplayPi su un altro televisore | Spegni ordinatamente il Raspberry. Collega HDMI e alimentazione al nuovo schermo e seleziona l'ingresso del TV. Con **Uscita HDMI** su **Automatica**, il Raspberry rileva lo schermo all'avvio. |
| Usi DisplayPi senza router o Internet | Collegati alla rete **DisplayPi** per amministrarlo. Slide, foto già caricate, orologio e pubblicazione funzionano in locale. Meteo aggiornato e AI tramite API richiedono Internet sul Raspberry. |
| Vuoi salvare o trasferire la sequenza su un altro Raspberry | Fai copiare all'installatore la directory dati, che contiene anche impostazioni e credenziali. Conserva la copia in un luogo protetto. [Dove si trovano i dati](04-installazione-e-collaudo.md#dove-si-trovano-i-dati) |

Per spegnere ordinatamente il Raspberry, chi lo amministra può eseguire `sudo systemctl poweroff` dalla console del Raspberry o via SSH. Attendi che lo spegnimento si completi, stacca l'alimentatore e poi scollega la microSD, se necessario.

## 10. Risolvi i problemi più comuni

| Cosa vedi | Cosa controllare |
| --- | --- |
| La rete **DisplayPi** non compare | Attendi l'avvio, verifica l'alimentazione e riapri la lista delle reti vicino al Raspberry. Se la rete continua a mancare, chiedi all'installatore di verificare l'hotspot. |
| Il telefono non accetta la password Wi-Fi | Usa la password Wi-Fi attuale. Quella iniziale è `12345678`. Se è già memorizzata una password, scegli **Dimentica rete** e riconnettiti. Se compare l'avviso di rete senza Internet, resta collegato. |
| L'app dice «Pagina web non disponibile» o `ERR_CONNECTION_REFUSED` | Conferma che il telefono sia sulla rete **DisplayPi**. Apri **Server** e inserisci `http://192.168.4.1:4173`. Prova anche l'indirizzo del pannello nel browser. Se stai usando la rete del router, usa l'IP assegnato dal router. |
| L'accesso al pannello viene rifiutato | Usa `displaypi` come nome utente e il PIN attuale come password. Il PIN iniziale è `1234`. Se lo hai cambiato, aggiorna il PIN salvato tramite **Server** nell'app. Per credenziali smarrite, rivolgiti a chi ha installato il dispositivo. |
| Il televisore mostra «Nessun segnale» | Seleziona l'ingresso HDMI corretto, controlla cavo e alimentazione, quindi avvia il Raspberry con il TV già acceso. |
| Il televisore è nero ma riceve il segnale | Controlla che almeno una slide sia **Attiva**, premi **Pubblica** e verifica **Vista TV**. Se la sequenza si vede nel browser, controlla il profilo HDMI e, se necessario, chiedi all'installatore di verificare il player e riavviare ordinatamente. [Diagnostica HDMI e servizi](04-installazione-e-collaudo.md#diagnostica-hdmi-e-servizi) |
| Sul TV mancano le ultime modifiche | Verifica di aver premuto **Pubblica** e attendi qualche secondo. Controlla che l'app sia collegata al Raspberry del televisore che stai guardando e che la slide sia **Attiva**. |
| Foto o scritte vengono tagliate | Per una foto usa **Mostra intera**. Per l'intera pagina usa **Mantieni proporzioni, pagina intera**. Se manca parte di un testo, ingrandisci il suo riquadro o riduci il carattere. |
| Il meteo è vuoto o non aggiornato | Controlla la località, pubblica la modifica e verifica che il Raspberry abbia Internet. |
| L'AI non genera | Per l'AI locale verifica la disponibilità del modello sul telefono. Per l'API controlla Internet sul Raspberry, chiave, modello e quota dell'account. [Guida AI e meteo](03-ai-e-meteo.md) |

[Pagina principale del progetto](../README.md) · [Installazione, aggiornamento e collaudo](04-installazione-e-collaudo.md)
