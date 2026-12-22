# DisplayPi
## Guida rapida 02 — Pannello di amministrazione e pubblicazione

**Tempo indicativo** 5 minuti per creare la prima sequenza.

### 1. Accedi al pannello

Utilizza il telefono, il tablet o il computer collegato alla rete Wi-Fi `DisplayPi`. Apri `http://192.168.4.1:4173/admin` e inserisci le tue credenziali. Il PIN iniziale è `1234` per l'utente `displaypi`. Puoi cambiare il PIN e la password Wi-Fi da **Impostazioni → Accesso e rete Wi-Fi**.

Il pannello è organizzato in tre aree:

- **Contenuti della slide** a sinistra, per aggiungere e selezionare i riquadri.
- **Slide e composizione** al centro, per organizzare la sequenza e vedere il risultato.
- **Proprietà** a destra, per modificare l'elemento selezionato.

### 2. Crea una slide

1. Nella sezione **Slide**, premi **Aggiungi slide**.
2. Inserisci un nome riconoscibile, ad esempio Promozioni.
3. Imposta la **Durata (s)**, cioè il tempo in cui la slide rimarrà sul televisore.
4. Mantieni selezionata la casella **Attiva** per includerla nella sequenza.

Puoi impostare una durata da 1 a 3600 secondi. Se il campo rimane vuoto, viene utilizzata la durata predefinita del progetto, inizialmente 12 secondi. Puoi cambiarla in **Impostazioni**.

### 3. Aggiungi i contenuti

Scegli una delle opzioni nella sezione **Aggiungi**.

| Contenuto | Cosa puoi fare |
|---|---|
| Testo | Scrivere messaggi informativi o pubblicitari. |
| Immagine | Caricare fotografie, locandine e immagini promozionali. |
| Orologio | Visualizzare l'ora locale aggiornata automaticamente. |
| Meteo | Mostrare condizioni attuali e previsioni di domani. |

Seleziona un riquadro per personalizzarlo. Trascinalo per spostarlo e usa l'angolo del riquadro per ridimensionarlo. Puoi anche inserire valori precisi di posizione, larghezza e altezza nelle **Proprietà**.

Per i testi puoi modificare font, grandezza, colore, allineamento e sfondo. Per le immagini puoi scegliere se riempire il riquadro o mostrarle interamente. DisplayPi ottimizza le immagini per la visualizzazione e conserva l'originale.

### 4. Crea contenuti con l'intelligenza artificiale

1. Seleziona un riquadro di testo o immagine, oppure premi **Crea con AI**.
2. Scegli il tipo di contenuto e scrivi la tua idea.
3. DisplayPi calcola le dimensioni, le proporzioni o il limite di caratteri e prepara il prompt automaticamente.
4. Scegli una modalità AI.

| Modalità | Come funziona |
|---|---|
| **AI del dispositivo** | Prima scelta per i testi sui dispositivi compatibili. Il modello lavora localmente, senza chiave API. |
| **AI tramite API** | Consente di generare testi e immagini, ritoccare fotografie e trasformarle in stile cartone animato. Richiede una chiave API del fornitore e Internet. |

Per usare le API seleziona Gemini oppure OpenAI e apri **Configura chiavi e modelli**. Inserisci la tua chiave, salvala e premi **Genera anteprima**.

Controlla il risultato e premi **Usa contenuto** per inserirlo nella slide. Per le modifiche fotografiche puoi caricare fino a tre immagini di riferimento. Se hai già ottenuto un risultato altrove, puoi inserirlo tramite **Importa un risultato esistente**.

#### AI locale su Android

Scarica l'app DisplayPi per Android dal collegamento presente nel pannello e installala. Al primo avvio, l'app 0.4 propone l'indirizzo dell'hotspot e il PIN iniziale già compilati. Se Google Play Protect propone di analizzare l'APK, lascia completare la scansione prima dell'installazione.

DisplayPi verifica automaticamente se Gemini Nano è disponibile sul telefono. Al primo utilizzo potrebbe essere necessario scaricare il modello. Se il dispositivo risulta incompatibile, viene proposta la modalità API.

### 5. Configura il meteo (facoltativo)

1. Seleziona **Aggiungi → Meteo** nella slide.
2. Scegli se mostrare il meteo attuale, le previsioni di domani oppure entrambi.
3. Premi **Cambia località** per cercare la città desiderata, selezionala e premi **Applica**.
4. Usa **Aggiungi alle altre slide** se vuoi ripetere il riquadro nelle schermate che non contengono già il meteo.

Roma è la località iniziale. Le previsioni si aggiornano ogni dieci minuti tramite Open-Meteo. I dati precedenti rimangono disponibili quando manca Internet. Il servizio pubblico è gratuito per uso non commerciale. [Condizioni Open-Meteo](https://open-meteo.com/en/terms)

### 6. Organizza e pubblica

- Usa le frecce nella sezione **Slide** per cambiare l'ordine di visualizzazione.
- Usa **Duplica slide** per partire da una composizione esistente.
- Disattiva temporaneamente una slide togliendo il segno da **Attiva**.
- Premi **Anteprima** per provare la sequenza, mettere in pausa o passare alla slide precedente/successiva.

Quando il risultato è pronto, premi **Pubblica** in alto a destra.

Il televisore si aggiorna automaticamente e riproduce le sole slide attive nell'ordine stabilito, ripartendo dall'inizio al termine del ciclo. Le modifiche non ancora pubblicate rimangono nella bozza del pannello.

---

## Appendice — Dispositivi compatibili con l'AI locale

Elenco di riferimento verificato il **22 dicembre 2026** per l'accesso diretto al modello Gemini Nano tramite ML Kit. Le varianti disponibili per ciascun modello possono dipendere dalla versione di Android, dalla memoria e dagli aggiornamenti di AICore.

| Marca | Modelli riportati nell'elenco ufficiale |
|---|---|
| Google | Pixel 9, 9 Pro, 9 Pro XL, 9 Pro Fold; Pixel 10, 10 Pro, 10 Pro XL, 10 Pro Fold; Pixel 11, 11 Pro, 11 Pro XL, 11 Pro Fold |
| Honor | 600 Pro, Magic 7, Magic 7 Pro, Porsche Design Magic 7 RSR, Magic 8 Pro, Magic V5, Magic V6, MagicPad 4 |
| iQOO | 13, 15 |
| Lenovo | Idea Tab Pro Gen 2, Legion Tab Gen 5 (8,8″), Yoga Tab Plus Gen 2 |
| Motorola | Edge 70 Pro, Edge 70 Pro+, Razr 60 Ultra, Razr Ultra 2025, Razr Fold, Signature |
| OnePlus | 13, 13s, 15, 15R, Pad 3 |
| OPPO | Find N5, N6; Find X8, X8 Pro; Find X9, X9 Pro, X9s, X9 Ultra; Find X10, X10 Pro Max; Reno 14 Pro 5G, Reno 15 Pro 5G, Reno 15 Pro Mini 5G, Reno 15 Pro Max 5G, Reno 16 Pro 5G |
| POCO | F7 Ultra, F8 Pro, F8 Ultra, F9 Pro, X7 Pro, X8 Pro, X8 Pro Max |
| realme | GT 7, GT 7T, GT 7 Pro, GT 8 Pro |
| Redmi | Turbo 5 |
| Samsung | Galaxy S25, S25+, S25 Edge, S25 Ultra; Galaxy S26, S26+, S26 FE, S26 Ultra; Galaxy Tab S12+, Tab S12 Ultra; Galaxy Z Flip7, Z Flip8, Z Fold7, Z Fold8, Z Fold8 Ultra, Z TriFold |
| Sharp | AQUOS R11 |
| Sony | Xperia 1 VIII |
| vivo | T4 Ultra, X200 FE, X200, X200 Pro, X200T, X300, X300 FE, X300 Pro, X300 Ultra, X500 Pro, X500 Pro Max, X Fold3 Pro, X Fold5, X Fold6 |
| Xiaomi | Leitzphone powered by Xiaomi, 15, 15T, 15T Pro, 15 Ultra, 17, 17T, 17T Pro, 17 Ultra, Pad Mini |

Google elenca inoltre Acer Googlebook 14, ASUS Googlebook 14, Dell XPS Googlebook, HP Googlebook 14 e Lenovo Googlebook 15 per l'accesso diretto al modello. La disponibilità della funzione in DisplayPi va verificata sul dispositivo.

Il Samsung Galaxy S21 non figura nell'elenco. Il pannello DisplayPi resta accessibile via browser e la modalità AI tramite API è disponibile anche sui telefoni privi di Gemini Nano.

**Fonti e verifica di compatibilità** — [Elenco ufficiale Google ML Kit, sezione Custom generation and agent device support](https://developers.google.com/ml-kit/genai/) · [Guida Play Protect](https://support.google.com/android/answer/2812853?hl=it)
