[← Torna alle guide](../README.md)

<img src="images/displaypi-logo.png" alt="DisplayPi Studio" width="300">

# 01 · Prima accensione e configurazione

Questa guida è per chi riceve un DisplayPi con Raspberry Pi 3 e microSD già preparata. Segui i passaggi in ordine per collegare il televisore, accedere dal telefono e pubblicare il tuo primo contenuto. Tempo indicativo, 5–10 minuti.

> Il software è in fase di collaudo. L'avvio automatico in Full HD su un televisore Sony, il passaggio a HD, il ritorno alla risoluzione automatica e il collegamento Wi-Fi con un Samsung Galaxy S21 sono stati verificati sul Raspberry. Le prove con altri schermi e telefoni completano il collaudo.

## Indice

1. [Prepara l'occorrente](#1-prepara-loccorrente)
2. [Collega DisplayPi al televisore](#2-collega-displaypi-al-televisore)
3. [Collegati alla rete Wi-Fi](#3-collegati-alla-rete-wi-fi)
4. [Accedi dal telefono o dal computer](#4-accedi-dal-telefono-o-dal-computer)
5. [Personalizza le credenziali](#5-personalizza-le-credenziali)
6. [Configura lo schermo](#6-configura-lo-schermo)
7. [Usa DisplayPi anche senza Internet](#7-usa-displaypi-anche-senza-internet)
8. [Risolvi i problemi più comuni](#8-risolvi-i-problemi-più-comuni)

## 1. Prepara l'occorrente

<p align="center"><img src="images/displaypi-case.png" alt="DisplayPi nel suo case verde personalizzato" width="600"></p>

- DisplayPi con Raspberry Pi 3 Model B e microSD preconfigurata. La scheda usata nel prototipo è da 16 GB.
- Televisore o monitor con ingresso HDMI e cavo HDMI standard.
- Alimentatore micro-USB adatto al Raspberry Pi 3. Raspberry Pi raccomanda un alimentatore da 5,1 V e 2,5 A. Usa un alimentatore affidabile e un cavo adeguato. [Specifiche di alimentazione Raspberry Pi](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#power-supply)
- Telefono, tablet o computer con Wi-Fi.
- Cavo Ethernet facoltativo per collegare il Raspberry alla rete della struttura e a Internet.

Se devi preparare una microSD da zero, consulta la [guida per l'installatore](04-installazione-e-collaudo.md).

## 2. Collega DisplayPi al televisore

```mermaid
flowchart LR
    SD["microSD preconfigurata"] --> DP["DisplayPi · Raspberry Pi 3"]
    P["Alimentatore micro-USB"] --> DP
    DP -->|HDMI| TV["Televisore / monitor"]
    TEL["Smartphone / computer"] <-->|Wi-Fi DisplayPi| DP
    ROUTER["Router · facoltativo"] <-->|Ethernet| DP
    style DP fill:#13715c,stroke:#0c5745,color:#fff
```

1. A dispositivo disalimentato, inserisci la microSD nella fessura sul Raspberry.
2. Collega il cavo HDMI tra il Raspberry e il televisore.
3. Accendi il televisore e seleziona l'ingresso HDMI utilizzato.
4. Collega il cavo Ethernet al router se vuoi utilizzare funzioni che richiedono Internet.
5. Collega l'alimentatore micro-USB e attendi circa uno o due minuti.

All'avvio il player si apre automaticamente a schermo intero. La slide iniziale è quella di benvenuto, oppure la sequenza che hai già pubblicato. Il puntatore è nascosto.

![Esempio di slide di benvenuto nella vista TV a tutto schermo](images/vista-tv.png)

*Anteprima della pagina di visualizzazione acquisita dall'applicazione.*

## 3. Collegati alla rete Wi-Fi

Sul telefono apri **Impostazioni → Wi-Fi**, cerca `DisplayPi` e selezionala. Usa la password iniziale riportata qui sotto.

| Impostazione di fabbrica | Valore |
| --- | --- |
| Nome rete Wi-Fi (SSID) | `DisplayPi` |
| Password Wi-Fi | `12345678` |
| Indirizzo del Raspberry | `192.168.4.1` |
| Indirizzo pannello | `http://192.168.4.1:4173/admin` |
| Utente | `displaypi` |
| PIN amministratore | `1234` |

Se il telefono indica che la rete è priva di Internet, scegli di restare connesso a DisplayPi. L'hotspot permette la gestione locale anche senza router. Il PIN amministratore e la password Wi-Fi sono due credenziali distinte.

## 4. Accedi dal telefono o dal computer

### Opzione A · Browser web

1. Apri Chrome, Safari, Firefox o un altro browser moderno mentre sei connesso alla rete DisplayPi.
2. Digita `http://192.168.4.1:4173/admin` nella barra degli indirizzi.
3. Quando compare la richiesta di autenticazione, inserisci il nome utente `displaypi` e il PIN iniziale `1234`.
4. Il pannello di amministrazione si carica. Sul telefono puoi scorrere in verticale per raggiungere la composizione e le proprietà.

<p align="center"><img src="images/pannello-smartphone.png" alt="Pannello DisplayPi nel formato smartphone, con contenuti, pulsanti e slide" width="360"></p>

*Interfaccia web reale adattata alla larghezza dello smartphone.*

### Opzione B · App Android

L'app DisplayPi Android 0.4 è disponibile per Android 8 o successivi. Per la compatibilità AI locale dei diversi modelli di telefono, consulta la [guida AI](03-ai-e-meteo.md#dispositivi-compatibili).

1. Scarica l'APK da [GitHub](https://github.com/alexpo68/DisplayPi/raw/main/android/DisplayPi-Android.apk) con il tuo account autorizzato. In alternativa, quando sei connesso a DisplayPi, apri `http://192.168.4.1:4173/android` e autenticati con il PIN del pannello.
2. Apri il file scaricato sul telefono e segui le indicazioni di Android per l'installazione. Se Play Protect propone una scansione, attendi il risultato. [Guida Google Play Protect](https://support.google.com/googleplay/answer/2812853?hl=it)
3. Collegati alla rete Wi-Fi `DisplayPi` e apri l'app.
4. Al primo avvio, la finestra **Collega DisplayPi** propone già `http://192.168.4.1:4173/admin` e il PIN `1234`. Premi **Collega**.
5. Se hai già cambiato il PIN, inserisci quello nuovo. Usa il pulsante **Server** in alto se devi modificare l'indirizzo o collegarti a un altro Raspberry.

### Opzione C · Rete Ethernet della struttura

Collega il Raspberry al router tramite Ethernet e connetti il telefono o il computer alla stessa rete. Individua nel router l'indirizzo IP assegnato al Raspberry, quindi apri `http://INDIRIZZO_IP:4173/admin`. L'accesso resta protetto dal PIN. L'hotspot può rimanere attivo in parallelo.

## 5. Personalizza le credenziali

Dal pannello apri **Impostazioni** tramite l'icona a ingranaggio e scorri fino alla sezione **Accesso e rete Wi-Fi**.

<p align="center"><img src="images/impostazioni-accesso.png" alt="Sezione Accesso e rete Wi-Fi con campi PIN attuale, nuovo PIN e nuova password" width="480"></p>

### Cambia il PIN amministratore

1. Inserisci il PIN attuale.
2. Scegli un nuovo PIN di 4–8 cifre e ripetilo nel campo **Conferma PIN**.
3. Premi **Salva nuovo PIN**. Il pannello richiede un nuovo accesso.
4. Accedi con il nuovo PIN. Annota il codice in un luogo sicuro.

### Cambia la password Wi-Fi

1. Inserisci il PIN amministratore attuale.
2. Digita la nuova password Wi-Fi, da 8 a 63 caratteri ASCII, e confermala.
3. Premi **Salva password Wi-Fi**. DisplayPi riattiva l'hotspot dopo pochi secondi.
4. Riconnetti il telefono a `DisplayPi` con la nuova password.
5. Riapri l'app o il browser, usando il PIN amministratore già scelto. Se il telefono insiste nel riutilizzare la vecchia password, seleziona la rete nelle impostazioni Wi-Fi, rimuovi il profilo salvato e connettiti nuovamente.

Modifica una credenziale per volta. Le nuove credenziali sono conservate sul Raspberry. La configurazione della regione Wi-Fi e del fuso orario viene effettuata durante l'installazione tecnica.

## 6. Configura lo schermo

Apri **Impostazioni**. Puoi regolare il formato del progetto (ad esempio 1920 × 1080), il colore di sfondo della slide selezionata e l'uscita HDMI.

<p align="center"><img src="images/impostazioni-schermo.png" alt="Impostazioni schermo con formato Full HD, adattamento TV e profilo HDMI automatico" width="500"></p>

| Opzione | Impostazione consigliata o utilizzo |
| --- | --- |
| Formato pagina | 1920 × 1080 per la maggior parte degli schermi 16:9. Disponibili anche HD, 4:3, verticale e formato personalizzato. |
| Adattamento TV | **Mantieni proporzioni, pagina intera** per vedere tutta la slide. |
| Riempi lo schermo | Occupa tutta la superficie con possibile ritaglio dei bordi quando le proporzioni differiscono. |
| Adatta entrambe le dimensioni | Occupa tutta la superficie con ridimensionamento indipendente in larghezza e altezza. |
| Uscita HDMI | Lascia **Automatica**. Per televisori compatibili sono disponibili HD (1280 × 720) e Full HD (1920 × 1080). |

Premi **Applica** per modificare la bozza, poi **Pubblica** per renderla visibile sul televisore. Se utilizzi un altro televisore, lascia il profilo HDMI automatico e controlla che la composizione riempia correttamente l'area. Il cambio fisico di risoluzione fa parte del collaudo del prototipo.

## 7. Usa DisplayPi anche senza Internet

| Funzione | Funziona offline? |
| --- | --- |
| Visualizzazione e sequenza delle slide pubblicate | Sì |
| Modifiche locali a testi e immagini | Sì |
| Orologio e immagini memorizzate | Sì, con l'orario configurato sul Raspberry |
| AI locale sul telefono compatibile | Sì, se il modello richiesto è già presente sul telefono |
| Meteo aggiornato | Richiede Internet. Offline usa i dati precedentemente salvati, quando presenti |
| AI tramite API | Richiede Internet sul Raspberry e una chiave del fornitore |

Il Raspberry Pi 3 non dispone di un orologio hardware con batteria integrata. Se resta spento a lungo e privo di rete, può essere necessario riallineare data e ora. Per mantenere sempre aggiornati meteo e servizi AI remoti, collega il Raspberry al router tramite Ethernet.

## 8. Risolvi i problemi più comuni

| Sintomo | Cosa controllare |
| --- | --- |
| Il televisore mostra "Nessun segnale" | Controlla l'ingresso HDMI, il cavo e l'alimentazione del Raspberry. Accendi lo schermo prima del primo avvio. |
| La rete `DisplayPi` non compare | Attendi l'avvio, verifica l'alimentazione e aggiorna l'elenco delle reti Wi-Fi. |
| Il telefono segnala assenza di Internet | Resta connesso alla rete DisplayPi e usa l'indirizzo locale del pannello. |
| Il pannello o l'app indicano connessione rifiutata | Verifica di essere sulla rete corretta. L'indirizzo del server è `http://192.168.4.1:4173`, con la porta `4173`. |
| Il PIN non funziona | Usa il PIN eventualmente modificato, con utente `displaypi`. Il PIN iniziale vale per la configurazione di fabbrica. |
| Il televisore continua a mostrare una slide precedente | Controlla che la slide sia attiva e premi **Pubblica** dall'editor. |
| Il Raspberry si riavvia o appare lento | Controlla l'alimentatore e il cavo micro-USB. Se necessario, chiedi all'installatore di verificare eventuali sottotensioni. |

Prima di estrarre la microSD, fai spegnere ordinatamente il Raspberry tramite l'installatore e scollega l'alimentazione.

---

**Passaggio successivo** · [02 · Crea, organizza e pubblica le slide](02-pannello-e-slide.md)
