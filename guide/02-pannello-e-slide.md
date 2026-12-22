[← Torna alle guide](../README.md) · [01 · Prima accensione](01-primo-avvio.md)

<img src="images/displaypi-logo.png" alt="DisplayPi Studio" width="300">

# 02 · Pannello di amministrazione e slide

Questa guida ti accompagna dalla prima composizione alla pubblicazione di una sequenza sul televisore.

## Indice

1. [Conosci il pannello](#1-conosci-il-pannello)
2. [Crea e organizza le slide](#2-crea-e-organizza-le-slide)
3. [Aggiungi e modifica i contenuti](#3-aggiungi-e-modifica-i-contenuti)
4. [Configura formato e adattamento](#4-configura-formato-e-adattamento)
5. [Controlla l'anteprima](#5-controlla-lanteprima)
6. [Pubblica sul televisore](#6-pubblica-sul-televisore)
7. [Prova guidata con tre slide](#7-prova-guidata-con-tre-slide)
8. [Bozze e problemi comuni](#8-bozze-e-problemi-comuni)

## 1. Conosci il pannello

Collegati alla rete Wi-Fi `DisplayPi` e apri l'app Android oppure `http://192.168.4.1:4173/admin`. Se è il primo accesso, usa l'utente `displaypi` e il PIN `1234`. Trovi i passaggi completi nella [guida 01](01-primo-avvio.md).

![Pannello di amministrazione con area contenuti, sequenza di slide, editor e proprietà del testo](images/pannello-editor.png)

*Esempio reale del pannello con tre slide dimostrative.*

| Area | Funzione |
| --- | --- |
| Contenuti della slide (sinistra) | Seleziona un riquadro esistente oppure aggiungi testo, immagine, orologio o meteo. |
| Slide e composizione (centro) | Organizza le slide, regola i tempi e vedi la composizione. |
| Proprietà (destra) | Modifica l'elemento selezionato, la posizione, la dimensione, la tipografia e l'aspetto. |
| Barra superiore | Accedi a **Impostazioni**, apri la **Vista TV** oppure premi **Pubblica**. |

Sul telefono le aree sono disposte in verticale. Scorri la pagina per raggiungere la composizione e le proprietà.

## 2. Crea e organizza le slide

Nella sezione **Slide**, premi **Aggiungi slide**. La nuova slide viene selezionata e puoi cominciare a comporla.

![Controlli della sequenza con tre slide, nome, durata, attivazione, frecce di ordinamento, duplicazione e rimozione](images/strumenti-slide.png)

1. Inserisci un **Nome slide**, per esempio `Orari di apertura`.
2. Imposta **Durata (s)** per determinare quanti secondi resterà sullo schermo.
3. Mantieni la casella **Attiva** selezionata per inserire la slide nella riproduzione.
4. Ripeti per ogni schermata da creare.

| Controllo | Effetto |
| --- | --- |
| Aggiungi slide | Crea una nuova composizione. |
| Anteprima | Riproduce la sequenza della bozza. |
| Freccia sinistra / destra | Sposta la slide selezionata indietro o avanti nell'ordine. |
| Duplica slide (icona ▣) | Crea una copia da riutilizzare e personalizzare. |
| Elimina slide (×) | Rimuove la slide dalla bozza. La sequenza conserva almeno una schermata. |
| Attiva | Include la slide nella riproduzione. Disattivandola puoi conservarla per un utilizzo futuro. |

Puoi impostare durate da 1 a 3600 secondi. Lasciando il campo vuoto viene utilizzata la durata predefinita del progetto, inizialmente 12 secondi. Per cambiarla apri **Impostazioni → Durata predefinita delle slide (secondi)**.

Il riepilogo sopra le miniature mostra quante slide sono attive e la durata complessiva di un ciclo. Con tre slide da 12, 18 e 15 secondi il ciclo dura 45 secondi.

## 3. Aggiungi e modifica i contenuti

Nella sezione **Aggiungi** scegli il tipo di riquadro da inserire.

### Testo

1. Premi **Testo**.
2. Seleziona il nuovo riquadro nella composizione o dall'elenco dei contenuti.
3. Nelle **Proprietà** scrivi il messaggio nel campo **Testo**.
4. Scegli font, grandezza, colore, allineamento e grassetto. Puoi regolare anche sfondo, margini interni e angoli del riquadro.

Il contatore mostra quanti caratteri hai scritto e la capienza stimata in base alle dimensioni e al font. Se il messaggio risulta troppo lungo, ingrandisci il riquadro, riduci la grandezza del font oppure abbrevia il testo.

Il **Limite caratteri AI** consente di fissare un massimo per i testi generati. Per scrivere, riscrivere o accorciare un messaggio con l'intelligenza artificiale premi **Crea testo con AI**. Consulta la [guida dedicata](03-ai-e-meteo.md).

### Fotografie e immagini

![Editor con un riquadro fotografia selezionato e i controlli di caricamento e adattamento](images/pannello-immagine.png)

*Esempio con fotografia del dispositivo e dati meteo dimostrativi.*

1. Premi **Immagine** e seleziona il riquadro aggiunto.
2. Da **Carica fotografia** scegli un file JPEG, PNG o WebP dal telefono o computer.
3. DisplayPi ottimizza la fotografia per le dimensioni del riquadro e conserva l'originale. Il collegamento **Apri foto originale** permette di rivederla.
4. In **Adattamento** scegli **Riempi riquadro** per occupare tutto lo spazio (con eventuale ritaglio) oppure **Mostra intera** per conservare l'intera immagine.
5. Per generare una nuova immagine, ritoccare la fotografia, cambiarne lo sfondo o trasformarla in cartone animato premi **Crea o ritocca con AI**.

### Orologio

Premi **Orologio**, seleziona il riquadro e regola posizione, font, grandezza e colore come per un testo. L'ora si aggiorna automaticamente e segue l'orario locale del dispositivo che visualizza la pagina. Sul televisore corrisponde all'orario del Raspberry.

### Meteo

Premi **Meteo** e scegli nelle proprietà quali informazioni mostrare. Puoi usare le condizioni attuali, le previsioni di domani oppure entrambe, e impostare una località condivisa dalle slide. La [guida 03](03-ai-e-meteo.md#meteo) spiega come configurarlo.

### Sposta, ridimensiona e sovrapponi gli elementi

- Trascina un riquadro nella composizione per spostarlo.
- Usa la maniglia nell'angolo inferiore destro del riquadro selezionato per ridimensionarlo.
- Per una posizione precisa, usa **X (px)**, **Y (px)**, **Larghezza** e **Altezza** nelle proprietà.
- Usa **Avanti** e **Indietro** nelle proprietà per cambiare l'ordine dei livelli quando due elementi si sovrappongono.
- Attiva **Griglia** nella barra sopra la composizione per visualizzare un riferimento di allineamento.
- Usa le frecce **Annulla** e **Ripristina** per correggere le modifiche della bozza.

## 4. Configura formato e adattamento

Apri **Impostazioni** dalla barra superiore.

<p align="center"><img src="images/impostazioni-schermo.png" alt="Dialogo impostazioni con formato, dimensioni, adattamento e profilo HDMI" width="500"></p>

Il **Formato pagina** è la superficie su cui posizioni i riquadri. Puoi scegliere fra Full HD, HD, 4:3, verticale e un formato personalizzato. Se cambi le dimensioni, DisplayPi adatta proporzionalmente le posizioni e le dimensioni dei riquadri.

L'**Adattamento alla TV** regola come la composizione viene disegnata sulla superficie effettiva del televisore.

| Modalità | Risultato |
| --- | --- |
| Mantieni proporzioni, pagina intera | Visualizza interamente il progetto e conserva le proporzioni. Può lasciare bande ai lati o sopra e sotto. |
| Riempi lo schermo | Mantiene le proporzioni e riempie la superficie, con possibile ritaglio dei bordi. |
| Adatta entrambe le dimensioni | Occupa la superficie disponibile ridimensionando indipendentemente larghezza e altezza. |

Il profilo **Uscita HDMI** riguarda la risoluzione fisica sul Raspberry. La modalità automatica rileva le risoluzioni offerte dal televisore. Le modalità manuali HD e Full HD dipendono dai formati supportati dallo schermo. Il passaggio a HD e il ritorno alla risoluzione automatica Full HD sono stati verificati sul televisore usato per il collaudo.

Premi **Applica**. Tutte le impostazioni del progetto saranno pubblicate al successivo comando **Pubblica**. PIN e password Wi-Fi, gestiti nella rispettiva sezione, si salvano invece con i loro pulsanti dedicati.

## 5. Controlla l'anteprima

Premi **Anteprima** nella sezione Slide per riprodurre le schermate attive della bozza.

![Anteprima della sequenza con posizione della slide, durata, pausa e frecce per il cambio manuale](images/anteprima-sequenza.png)

- Usa **Pausa** per esaminare una schermata e **Riprendi** per continuare.
- Usa le frecce per controllare la slide precedente o successiva.
- Verifica che il testo sia leggibile a distanza, che le immagini abbiano il ritaglio desiderato e che il tempo sia sufficiente per leggere ogni schermata.

Chiudi l'anteprima con × per correggere eventuali dettagli nell'editor.

## 6. Pubblica sul televisore

1. Controlla le miniature e assicurati che le slide da mostrare siano **Attive**.
2. Premi **Pubblica** in alto a destra.
3. Il messaggio **Sequenza pubblicata** conferma il salvataggio.
4. Apri **Vista TV** per controllare il contenuto pubblicato oppure osserva il televisore collegato al Raspberry.

![Pagina TV a schermo intero, con testo e orologio e senza comandi dell'editor](images/vista-tv.png)

Il player riproduce le sole slide attive con i tempi impostati e riparte dalla prima alla fine del ciclo. Una sequenza pubblicata rimane memorizzata sul Raspberry e viene caricata anche dopo il riavvio. Il player locale controlla periodicamente le nuove pubblicazioni, quindi l'aggiornamento arriva dopo pochi secondi.

## 7. Prova guidata con tre slide

Ecco una sequenza di esempio per la prima prova.

| Slide | Durata | Contenuto |
| --- | ---: | --- |
| Benvenuti | 12 s | Titolo grande, sottotitolo, orologio |
| Orari di apertura | 18 s | Orari settimanali in testo leggibile |
| Informazioni e meteo | 15 s | Riquadro meteo, foto e breve messaggio |

Crea la prima slide, duplicala per impostare la seconda e aggiungi la terza. Personalizza ogni riquadro, controlla il riepilogo del ciclo di 45 secondi, poi visualizza l'anteprima e pubblica.

## 8. Bozze e problemi comuni

Mentre lavori, DisplayPi conserva la bozza nel browser. La scritta **Bozza da pubblicare** indica che le modifiche sono ancora da rendere visibili sul televisore. Se lavori da altri dispositivi contemporaneamente, potrebbe comparire un conflitto fra una bozza e una nuova pubblicazione. Puoi recuperare la bozza oppure scegliere di usare la versione pubblicata. Controlla sempre il risultato prima di pubblicare nuovamente.

| Problema | Soluzione |
| --- | --- |
| Testo tagliato | Riduci grandezza o numero di caratteri, oppure aumenta l'altezza del riquadro. |
| Fotografia tagliata | Scegli **Mostra intera** nell'adattamento immagine. |
| Una slide non viene riprodotta | Selezionala, attiva la casella e pubblica. |
| Una slide passa troppo rapidamente | Aumenta **Durata (s)** e pubblica. |
| Lo schermo è nero | Controlla che almeno una slide sia attiva e contenga elementi visibili. |
| Le modifiche compaiono solo nell'editor | Premi **Pubblica**. |

---

**Passaggio successivo** · [03 · Crea contenuti con AI e meteo](03-ai-e-meteo.md)
