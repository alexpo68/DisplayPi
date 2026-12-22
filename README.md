# DisplayPi Studio

Prototipo locale di digital signage per Raspberry Pi 3 Model B.

## Avvio sul Mac

Dalla cartella del progetto:

```sh
python3 -B server.py --port 4173 --data-dir ~/DisplayPiData
```

- Pannello di amministrazione: http://127.0.0.1:4173/admin
- Pagina TV: http://127.0.0.1:4173/display

Il server usa la libreria standard di Python. Il browser gestisce l'editor, il ridimensionamento dei contenuti e l'ottimizzazione delle foto. La cartella dati contiene la sequenza di slide pubblicata, gli eventuali asset e la configurazione dei fornitori AI. Per impostazione predefinita il server ascolta soltanto su localhost.

L'editor permette di aggiungere testo, fotografie e orologi; selezionare e spostare i riquadri; modificare font, colore, posizione e dimensioni; cambiare formato, sfondo e adattamento della pagina. Il pulsante **Pubblica** aggiorna la vista TV, che nasconde il puntatore. Il browser conserva le bozze locali, anche in caso di conflitto con una pubblicazione da un altro dispositivo.

## Slide e durata

Dal pannello **Slide** puoi:

- Aggiungere, duplicare, eliminare e riordinare schermate, ciascuna con i propri riquadri e sfondo.
- Attivare o disattivare una slide senza eliminarla.
- Impostare la durata di una slide da 1 a 3600 secondi. Il campo vuoto usa la durata predefinita del progetto, inizialmente 12 secondi come in InvistaCenter Digital Signage v1.1.
- Provare la sequenza in anteprima, metterla in pausa e spostarsi tra le slide prima di pubblicarla.

La vista TV riproduce automaticamente le slide attive nell'ordine stabilito e ricomincia dalla prima. Pubblicando una modifica, il player aggiorna la sequenza e mantiene il tempo già trascorso sulla slide corrente quando possibile. La pagina singola di una precedente installazione viene migrata automaticamente in una prima slide, conservando contenuti e immagini.

Il pannello **Crea con AI** prepara un prompt sulla base delle dimensioni e della tipografia del riquadro. Puoi copiarlo oppure configurare un fornitore e chiamare la sua API. Gemini e OpenAI hanno chiavi e modelli configurabili, conservati nella cartella dati. Le quote gratuite dipendono dall'account e dal modello. I contenuti già pubblicati funzionano offline. La generazione richiede la connessione al fornitore.

## Meteo

Seleziona **Aggiungi → Meteo** per inserire un riquadro spostabile e ridimensionabile in una slide. Puoi mostrare condizioni attuali, temperatura e umidità, le previsioni di domani con minima, massima e probabilità di pioggia, oppure entrambe. Il pulsante **Aggiungi alle altre slide** copia il riquadro soltanto nelle slide che non contengono già il meteo.

La località predefinita è Roma; da **Impostazioni → Meteo** puoi cercare un'altra città oppure inserire manualmente le coordinate. Le richieste a Open-Meteo sono centralizzate sul server e i dati vengono salvati nella cartella dati con una cache di 10 minuti. Se manca Internet, il riquadro mostra gli ultimi dati con la data dell'aggiornamento; quando non esistono dati salvati, indica l'indisponibilità.

La prova usa l'API pubblica Open-Meteo senza chiave. Il piano gratuito è riservato all'uso non commerciale e include l'attribuzione dei dati (https://open-meteo.com/en/terms). Per l'uso commerciale è possibile impostare la chiave del servizio con la variabile ambiente `OPEN_METEO_API_KEY`; il server utilizzerà l'endpoint dedicato. La chiave resta fuori dal sorgente.

## Installazione sul Raspberry Pi 3

La prima installazione è stata eseguita su Raspberry Pi OS Lite a 32 bit (Debian 13 Trixie). I componenti grafici sono Chromium, Xorg e il gestore finestre minimale Matchbox. Il server Python e il player vengono avviati dai [servizi systemd](raspberry/), con il codice in `/opt/displaypi` e i contenuti in `/var/lib/displaypi`.

La modalità `--device` consente di accedere dalle reti IPv4 private utilizzando un PIN persistente. Al primo accesso la rete Wi-Fi si chiama `DisplayPi`, la password è `12345678`, l'utente è `displaypi` e il PIN è `1234`. Da **Impostazioni → Accesso e rete Wi-Fi** si possono modificare il PIN e la password dopo l'autenticazione. Il PIN personalizzato viene conservato nella directory dati. Il comando dedicato in `raspberry/change_wifi.py`, installato con la regola sudo specifica, aggiorna soltanto il profilo hotspot `DisplayPi` di NetworkManager. Il player sullo stesso Raspberry utilizza l'indirizzo locale. L'hotspot ha indirizzo `192.168.4.1`; il pannello risponde sulla porta 4173 anche quando manca la rete Ethernet.

Il riavvio del server, del player a schermo intero e dell'hotspot è stato verificato sul Pi 3 con l'uscita HDMI scollegata. Il riconoscimento automatico delle risoluzioni dei televisori e la selezione manuale dal pannello richiedono il collaudo con un display reale.

## AI nel pannello

In **Crea con AI** seleziona il contenuto e la modalità AI. DisplayPi verifica se il dispositivo connesso dispone di un modello locale.

- **AI del dispositivo** è la prima scelta per i testi sui dispositivi compatibili. Il nuovo APK Android usa Gemini Nano tramite ML Kit (AICore); nei browser che espongono la Prompt API, DisplayPi verifica anche la compatibilità della lingua. Il primo utilizzo può richiedere il download del modello. Testi e prompt sono elaborati localmente senza chiavi API.
- **AI tramite API** è disponibile su tutti i dispositivi e gestisce anche la generazione e il ritocco delle immagini. Quando il modello locale non è disponibile o il contenuto scelto è un'immagine, il pannello propone automaticamente le API. Le chiavi Gemini/OpenAI si configurano una volta sul server. L'invio avviene solo premendo Genera.

La funzione **Importa un risultato esistente** conserva la possibilità di incollare testo o caricare immagini. L'app Android continua a ricevere eventuali contenuti condivisi attraverso Android.

L'APK Android 0.4 si scarica da `/android`. È compatibile con Android 8 o successivi; l'AI locale richiede inoltre un dispositivo supportato da Gemini Nano. La disponibilità viene verificata in esecuzione. Il pannello web rimane utilizzabile anche da dispositivi privi di Gemini Nano.

Per provare direttamente da uno smartphone sulla stessa rete Wi-Fi, avvia il server usando l'indirizzo IPv4 privato del Mac:

```sh
python3 -B server.py --port 4173 --data-dir ~/DisplayPiData --lan-host INDIRIZZO_PRIVATO_DEL_MAC
```

Il server mantiene l'accesso localhost e stampa l'indirizzo Android e un PIN temporaneo. Apri l'indirizzo dal telefono, per il login usa l'utente `displaypi` e il PIN stampato. Nell'app Android basta inserire l'URL e il PIN. Il test LAN usa HTTP e il PIN cambia a ogni riavvio a meno che sia impostata la variabile `DISPLAYPI_LAN_PIN`; per l'installazione definitiva sul Raspberry si configurerà la rete locale e la protezione del pannello.

Il sorgente dell'app è nella cartella `android`. Per ricompilare servono Android SDK 34 (build tools 34.0.0), JDK 17 e Gradle 8.9. Imposta `ANDROID_HOME`, `JAVA_HOME`, facoltativamente `GRADLE` e `DISPLAYPI_SIGNING_DIR`, quindi esegui `android/build.sh`. La dipendenza ML Kit viene risolta dal repository Google. L'APK è firmato con una chiave di test conservata fuori dal sorgente.


## Promemoria per la guida utente

Quando verrà preparata la guida, includere una tabella aggiornata dei telefoni compatibili con **Gemini Nano per accesso diretto al modello ML Kit**, distinguendoli dai dispositivi che utilizzano la modalità API di DisplayPi. Consultare l'elenco ufficiale Google nella sezione *Custom generation and agent device support*: https://developers.google.com/ml-kit/genai/

Alla verifica del 22 dicembre 2026, l'elenco includeva, tra gli altri, le famiglie Google Pixel 9, 10 e 11 e Samsung Galaxy S25 e S26 (oltre a specifici modelli di altri produttori). Il Samsung Galaxy S21 non risultava incluso. Riportare nella guida l'elenco completo verificato al momento della pubblicazione, poiché la compatibilità può cambiare.


## Guide rapide utente

- [01 — Prima accensione e configurazione](guide/01-primo-avvio.md) (bozza del flusso Raspberry da collaudare).
- [02 — Pannello amministratore e pubblicazione delle slide](guide/02-pannello-e-slide.md), con appendice sulla compatibilità AI locale.
