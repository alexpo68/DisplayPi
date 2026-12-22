# DisplayPi
## Guida rapida 01 — Prima accensione

**Tempo indicativo** 5–10 minuti

> Guida per il Raspberry Pi 3 preconfigurato con Raspberry Pi OS Lite. Il collaudo dell'uscita su un televisore fisico è ancora da effettuare.

### 1. Collega DisplayPi al televisore

1. Inserisci la microSD DisplayPi nel Raspberry Pi, se non è già inserita.
2. Collega il cavo HDMI al televisore.
3. Accendi il televisore e seleziona l'ingresso HDMI utilizzato.
4. Collega l'alimentatore del Raspberry Pi.

DisplayPi si avvia automaticamente. Attendi che sul televisore compaia la slide di benvenuto o l'ultima sequenza pubblicata.

### 2. Collegati dal telefono o dal computer

Apri le impostazioni Wi-Fi del dispositivo con cui desideri amministrare DisplayPi.

1. Seleziona la rete Wi-Fi fornita con il dispositivo (ad esempio `DisplayPi-XXXX`).
2. Inserisci la password Wi-Fi fornita con il dispositivo.
3. Apri il browser e digita `http://192.168.4.1:4173/admin`.
4. Accedi con il nome utente e il codice iniziale forniti per il tuo DisplayPi.

L'hotspot locale permette di amministrare DisplayPi anche in assenza di una rete Internet. Se il telefono segnala che questa rete non dispone di Internet, mantenere la connessione per continuare la configurazione.

### 3. Completa la configurazione iniziale

| Impostazione | Cosa scegliere |
|---|---|
| Credenziali | Usa l'utente `displaypi` e il PIN fornito con il dispositivo. |
| Rete | Usa l'hotspot locale oppure collega DisplayPi al router tramite Ethernet. |
| Schermo | Seleziona l'adattamento automatico e il formato delle slide in Impostazioni. |
| Meteo | Seleziona la località da visualizzare, se utilizzi il riquadro meteo. |

Per raggiungere DisplayPi attraverso la rete Ethernet della struttura, collega anche il telefono o il computer alla stessa rete. Usa l'indirizzo IP assegnato al Raspberry seguito da `:4173/admin`. La configurazione di una rete Wi-Fi esterna, del paese, del fuso orario e delle credenziali personalizzate rimane una procedura di installazione del sistema.

### 4. Controlla la visualizzazione

In **Impostazioni** del pannello puoi regolare il formato delle slide e l'adattamento al televisore.

- **Automatico** per rilevare il display tramite HDMI.
- **Full HD (1920 × 1080)** o **HD (1280 × 720)** per impostazioni manuali compatibili con il televisore.
- **Mantieni proporzioni** per visualizzare interamente la composizione.

Se utilizzi un altro televisore, il sistema rileva automaticamente la risoluzione disponibile.

### 5. Scegli cosa usare con o senza Internet

| Funzione | Senza Internet |
|---|---|
| Visualizzazione delle slide già pubblicate | Sì |
| Modifica dei contenuti dalla rete locale | Sì |
| Orologio e immagini salvate | Sì |
| AI locale sul telefono compatibile, con modello già scaricato | Sì |
| Meteo aggiornato e AI tramite API | Richiedono Internet |

### 6. Sei pronto

Accedi al pannello di amministrazione e procedi con la [Guida rapida 02 — Creare e pubblicare le slide](02-pannello-e-slide.md).

Quando riaccendi DisplayPi, la sequenza che hai pubblicato riparte automaticamente.
