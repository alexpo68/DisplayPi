[← Torna alle guide](../README.md) · [02 · Pannello e slide](02-pannello-e-slide.md)

<img src="images/displaypi-logo.png" alt="DisplayPi Studio" width="300">

# 03 · Intelligenza artificiale e meteo

DisplayPi integra la creazione assistita dei contenuti nell'editor. Il prompt viene preparato in base alla destinazione grafica, al tipo di contenuto e alla tua richiesta.

## Indice

1. [Scegli una modalità AI](#1-scegli-una-modalità-ai)
2. [Scrivi e migliora un testo](#2-scrivi-e-migliora-un-testo)
3. [Genera e ritocca immagini](#3-genera-e-ritocca-immagini)
4. [Configura i fornitori API](#4-configura-i-fornitori-api)
5. [Importa un risultato esistente](#5-importa-un-risultato-esistente)
6. [Meteo](#meteo)
7. [Dispositivi compatibili](#dispositivi-compatibili)

## 1. Scegli una modalità AI

| Modalità | Contenuti | Requisiti |
| --- | --- | --- |
| AI del dispositivo | Testi, riscritture, traduzioni | Telefono Android compatibile con Gemini Nano e ML Kit oppure browser con Prompt API compatibile. Nessuna chiave API. |
| AI tramite API | Testi, immagini e ritocchi | Raspberry con accesso a Internet e chiave del fornitore Google Gemini oppure OpenAI. |
| Importa un risultato esistente | Testi e immagini già disponibili | Puoi incollare o caricare un contenuto salvato. |

Il pannello verifica la disponibilità dell'AI locale quando viene aperto il dialogo **Crea con AI**. Se l'AI locale è disponibile per i testi, viene selezionata per prima. Se risulta indisponibile o selezioni un'immagine, DisplayPi propone la modalità API.

### AI locale dal telefono Android

<p align="center"><img src="images/ai-locale.png" alt="Dialogo Crea con AI in modalità AI del dispositivo con Gemini Nano disponibile" width="600"></p>

*Schermata dell'interfaccia con disponibilità del modello simulata per illustrare la modalità locale. Il collaudo su un dispositivo fisico compatibile è ancora previsto.*

1. Installa l'app Android DisplayPi 0.4 seguendo la [guida al primo accesso](01-primo-avvio.md#opzione-b--app-android).
2. Apri **Crea con AI** e seleziona **Testo**.
3. Attendi che DisplayPi controlli la disponibilità del modello.
4. Se il dispositivo deve scaricare il modello, segui le indicazioni dell'app. Il telefono potrebbe aver bisogno di Internet per questo primo utilizzo.
5. Una volta disponibile il modello, descrivi ciò che vuoi ottenere e premi **Genera anteprima**.

Il modello lavora sul telefono e il testo prodotto viene inserito nell'editor. L'AI locale funziona senza una chiave del fornitore o costi API per singola generazione. AICore può applicare limiti di utilizzo del dispositivo. La disponibilità dipende da modello, lingua e aggiornamenti. [Documentazione Google ML Kit](https://developers.google.com/ml-kit/genai/)

I browser compatibili possono utilizzare la Prompt API direttamente. DisplayPi verifica se il browser e la lingua richiesta sono supportati prima di proporre la modalità locale.

## 2. Scrivi e migliora un testo

Seleziona un riquadro di testo nell'editor e premi **Crea testo con AI** nelle proprietà. Puoi anche aprire **Crea con AI** dalla colonna sinistra per partire da un nuovo contenuto.

<p align="center"><img src="images/ai-testo.png" alt="Dialogo di generazione testo con richiesta di saluto, modalità API e prompt da massimo 100 caratteri" width="600"></p>

*Esempio del prompt preparato automaticamente per un riquadro di 1460 × 205 pixel con limite di 100 caratteri.*

1. In **Contenuto**, scegli **Testo**.
2. Scegli la modalità AI disponibile e, per la modalità API, il fornitore.
3. In **Operazione**, seleziona **Scrivi nuovo testo**, **Correggi o riscrivi** oppure **Traduci testo**.
4. Seleziona la lingua di destinazione e descrivi la richiesta nel campo **Descrivi la tua idea**.
5. Controlla il **Prompt ottimizzato**, che include automaticamente il limite di caratteri stimato, le dimensioni, il font e la grandezza del testo.
6. Premi **Genera anteprima**. Se il risultato è troppo lungo o poco leggibile, puoi correggerlo o ripetere la generazione.
7. Premi **Usa contenuto** per inserirlo nella bozza della slide e poi **Pubblica** per renderlo visibile sul televisore.

Puoi fissare un limite più basso dalle proprietà del riquadro, accanto a **Limite caratteri AI**. Imposta il font e le dimensioni del riquadro prima della richiesta, così il prompt può tenere conto dello spazio disponibile.

**Esempi di idee da scrivere**

- Scrivi un breve messaggio di benvenuto per lo schermo all'ingresso.
- Rendi più sintetico il testo degli orari di apertura.
- Traduci il messaggio in inglese mantenendolo semplice da leggere.
- Crea una frase pubblicitaria che inviti a scoprire un nuovo prodotto.

## 3. Genera e ritocca immagini

Premi **Crea con AI** e scegli **Immagine**, oppure seleziona una fotografia già inserita e premi **Crea o ritocca con AI**.

<p align="center"><img src="images/ai-immagine.png" alt="Modalità immagine con foto reale di DisplayPi, operazione cartone animato e prompt adattato al riquadro" width="600"></p>

*Esempio con la foto del case DisplayPi come riferimento e l'operazione Trasforma in cartone animato. La schermata mostra la preparazione del prompt, senza invocare un fornitore esterno.*

| Operazione | Uso |
| --- | --- |
| Crea immagine | Genera un'illustrazione o una grafica da una descrizione. |
| Ritocca e migliora la foto | Migliora luce, colori e presentazione seguendo le istruzioni. |
| Cambia o rimuovi sfondo | Chiedi uno sfondo diverso o la rimozione dello sfondo secondo le capacità del modello. |
| Trasforma in cartone animato | Rielabora la fotografia con uno stile illustrato o cartoon. |
| Prendi spunto dalle foto | Usa una o più immagini come riferimento per una nuova composizione. |

Per utilizzare una foto di riferimento, caricala dal campo **Foto di riferimento**. Puoi utilizzare fino a tre immagini JPEG, PNG o WebP. Quando parti da un riquadro immagine già presente, DisplayPi recupera la foto originale come riferimento.

Il prompt include la destinazione in pixel e le proporzioni del riquadro. Il modello scelto può produrre una risoluzione di generazione differente. DisplayPi adatta successivamente l'immagine al riquadro e al formato del progetto.

Controlla l'anteprima, premi **Usa contenuto** e pubblica la slide. La generazione di immagini richiede una chiave API e un modello che supporti l'operazione richiesta.

## 4. Configura i fornitori API

La configurazione si effettua una volta sul Raspberry. La chiave viene conservata nella directory dati locale di DisplayPi e riutilizzata dal pannello quando richiesto.

1. In **Crea con AI**, seleziona **AI tramite API**.
2. Scegli **Google Gemini** oppure **OpenAI** nel campo **Fornitore API**.
3. Apri **Configura chiavi e modelli**.
4. Inserisci una chiave API del tuo account. I modelli proposti sono modificabili in base alle capacità e all'accesso del tuo account.
5. Premi **Salva impostazioni**. Quando la chiave è configurata, torna alla richiesta e premi **Genera anteprima**.

| Fornitore | Dove gestirlo |
| --- | --- |
| Google Gemini | [Google AI Studio](https://aistudio.google.com/) |
| OpenAI | [OpenAI Platform](https://platform.openai.com/) |

Le disponibilità delle quote gratuite, i prezzi, i modelli e le funzionalità possono variare. Prima di generare controlla le condizioni del fornitore. Le richieste API, comprese le foto di riferimento se presenti, vengono inviate al fornitore quando premi **Genera anteprima**. La modalità locale per i testi resta un'alternativa sui dispositivi compatibili.

### Se la generazione API non riesce

- Verifica che il Raspberry abbia accesso a Internet, per esempio attraverso la porta Ethernet collegata al router.
- Controlla che la chiave sia configurata e che l'account abbia accesso al modello selezionato.
- Controlla l'eventuale messaggio di errore o limite di utilizzo. Se necessario, seleziona un modello disponibile dall'account.
- Per rimuovere una chiave apri nuovamente **Configura chiavi e modelli** e premi **Rimuovi chiave salvata**.

## 5. Importa un risultato esistente

Se hai già creato un contenuto altrove, apri **Importa un risultato esistente** nel dialogo AI. Incolla il testo oppure carica l'immagine, controlla il risultato e premi **Usa contenuto**.

L'app Android supporta anche la condivisione di testi e immagini tramite il menu di condivisione di Android. Il pulsante **Copia prompt** permette di copiare la richiesta ottimizzata se vuoi utilizzarla in un altro strumento.

## Meteo

![Pannello meteo con città, informazioni visualizzate, pulsanti di configurazione e valori dimostrativi nella slide](images/pannello-meteo.png)

*Dati meteo dimostrativi inseriti esclusivamente per illustrare il riquadro e le sue proprietà.*

### Aggiungi e configura il riquadro

1. Nella sezione **Aggiungi**, premi **Meteo**.
2. Seleziona il riquadro e scegli in **Informazioni visualizzate** una delle modalità **Oggi e domani**, **Meteo attuale** o **Previsioni di domani**.
3. Premi **Cambia località**. Nel dialogo delle impostazioni meteo cerca la città desiderata, seleziona il risultato oppure inserisci le coordinate manualmente.
4. Premi **Applica**. Regola posizione, dimensioni e colori se necessario.
5. Puoi premere **Aggiungi alle altre slide** per copiare il riquadro nelle schermate che ancora non contengono il meteo.
6. Premi **Pubblica** per rendere visibili i cambiamenti sul televisore.

La località iniziale è Roma ed è condivisa da tutte le slide. Il meteo attuale mostra condizioni, temperatura e umidità. Le previsioni di domani mostrano condizioni, minima, massima e probabilità di pioggia.

Le richieste vengono centralizzate sul Raspberry e conservate per dieci minuti. Se manca Internet, DisplayPi mostra gli ultimi dati disponibili indicando che sono precedenti. In assenza di dati salvati, segnala l'indisponibilità delle previsioni.

L'API pubblica Open-Meteo è gratuita per uso non commerciale. Per un impiego commerciale occorre verificare il piano appropriato e configurare la chiave del servizio sul Raspberry, tramite `OPEN_METEO_API_KEY`. [Condizioni Open-Meteo](https://open-meteo.com/en/terms) · [Piani Open-Meteo](https://open-meteo.com/en/pricing)

## Dispositivi compatibili

Per la modalità **AI del dispositivo**, DisplayPi Android usa l'accesso diretto al modello Gemini Nano tramite ML Kit (AICore). L'elenco qui sotto riprende i modelli indicati da Google nella sezione *Custom generation and agent device support*, verificata il **22 dicembre 2026**. L'elenco è un riferimento di compatibilità del fornitore. La disponibilità concreta dipende anche dalla RAM, dalla versione di Android, dalla lingua e dallo stato di AICore, e viene controllata dall'app.

| Marca | Modelli riportati nell'elenco ufficiale |
|---|---|
| Google | Pixel 9, 9 Pro, 9 Pro XL, 9 Pro Fold<br>Pixel 10, 10 Pro, 10 Pro XL, 10 Pro Fold<br>Pixel 11, 11 Pro, 11 Pro XL, 11 Pro Fold |
| Honor | 600 Pro, Magic 7, Magic 7 Pro, Porsche Design Magic 7 RSR, Magic 8 Pro, Magic V5, Magic V6, MagicPad 4 |
| iQOO | 13, 15 |
| Lenovo | Idea Tab Pro Gen 2, Legion Tab Gen 5 (8,8″), Yoga Tab Plus Gen 2 |
| Motorola | Edge 70 Pro, Edge 70 Pro+, Razr 60 Ultra, Razr Ultra 2025, Razr Fold, Signature |
| OnePlus | 13, 13s, 15, 15R, Pad 3 |
| OPPO | Find N5, N6<br>Find X8, X8 Pro<br>Find X9, X9 Pro, X9s, X9 Ultra<br>Find X10, X10 Pro Max<br>Reno 14 Pro 5G, Reno 15 Pro 5G, Reno 15 Pro Mini 5G, Reno 15 Pro Max 5G, Reno 16 Pro 5G |
| POCO | F7 Ultra, F8 Pro, F8 Ultra, F9 Pro, X7 Pro, X8 Pro, X8 Pro Max |
| realme | GT 7, GT 7T, GT 7 Pro, GT 8 Pro |
| Redmi | Turbo 5 |
| Samsung | Galaxy S25, S25+, S25 Edge, S25 Ultra<br>Galaxy S26, S26+, S26 FE, S26 Ultra<br>Galaxy Tab S12+, Tab S12 Ultra<br>Galaxy Z Flip7, Z Flip8, Z Fold7, Z Fold8, Z Fold8 Ultra, Z TriFold |
| Sharp | AQUOS R11 |
| Sony | Xperia 1 VIII |
| vivo | T4 Ultra, X200 FE, X200, X200 Pro, X200T, X300, X300 FE, X300 Pro, X300 Ultra, X500 Pro, X500 Pro Max, X Fold3 Pro, X Fold5, X Fold6 |
| Xiaomi | Leitzphone powered by Xiaomi, 15, 15T, 15T Pro, 15 Ultra, 17, 17T, 17T Pro, 17 Ultra, Pad Mini |

Google elenca inoltre Acer Googlebook 14, ASUS Googlebook 14, Dell XPS Googlebook, HP Googlebook 14 e Lenovo Googlebook 15 per l'accesso diretto al modello. L'uso effettivo in DisplayPi deve essere verificato sul dispositivo.

Il Samsung Galaxy S21 resta utilizzabile per il pannello web, l'app Android e le API. L'accesso diretto al modello Gemini Nano attraverso ML Kit richiede un dispositivo incluso nell'elenco di compatibilità aggiornato.

[Elenco ufficiale Google ML Kit e requisiti aggiornati](https://developers.google.com/ml-kit/genai/#custom_generation_and_agent_device_support)

---

**Passaggio successivo per l'installatore** · [04 · Installazione e collaudo](04-installazione-e-collaudo.md)
