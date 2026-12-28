<p align="center">
  <img src="guide/images/displaypi-logo.png" alt="DisplayPi Studio" width="480">
</p>

# DisplayPi Studio

Digital signage locale per Raspberry Pi 3 Model B. Trasforma un televisore in uno schermo per comunicazioni, promozioni, orari e immagini. Il pannello di amministrazione si apre da smartphone, tablet o computer e permette di creare una sequenza di slide senza dover programmare.

<p align="center">
  <img src="guide/images/displaypi-case.png" alt="Prototipo DisplayPi montato nel case verde personalizzato" width="640">
</p>

## Inizia da qui

**[Guida utente completa](guide/guida-utente.md)** · Dalla prima accensione alla pubblicazione sul televisore, con credenziali iniziali, download dell'app Android, schermate dell'editor e una prova con tre slide.

| Guida | Per chi è | Contenuto |
| --- | --- | --- |
| [01 · Prima accensione](guide/01-primo-avvio.md) | Utilizzatore | Collegamenti, rete Wi-Fi, accesso Android e configurazione del televisore |
| [02 · Pannello e slide](guide/02-pannello-e-slide.md) | Chi crea i contenuti | Editor, testi, fotografie, sequenza, durata, anteprima e pubblicazione |
| [03 · AI e meteo](guide/03-ai-e-meteo.md) | Chi personalizza i contenuti | Prompt automatici, AI locale, API, ritocco foto, meteo e dispositivi compatibili |
| [04 · Installazione e collaudo](guide/04-installazione-e-collaudo.md) | Installatore | Preparazione microSD, installazione Raspberry, servizi, verifiche e futura immagine distribuibile |

**[Scarica l'app Android 0.4](https://github.com/alexpo68/DisplayPi/raw/main/android/DisplayPi-Android.apk)** · [File APK nel repository](android/DisplayPi-Android.apk)

L'APK è disponibile anche direttamente sul Raspberry all'indirizzo `http://192.168.4.1:4173/android`, dopo aver effettuato l'accesso. Per il download da GitHub serve un account autorizzato al repository privato.

## Primo accesso al dispositivo preconfigurato

| Voce | Valore iniziale |
| --- | --- |
| Rete Wi-Fi | `DisplayPi` |
| Password Wi-Fi | `12345678` |
| Indirizzo pannello | `http://192.168.4.1:4173/admin` |
| Utente | `displaypi` |
| PIN | `1234` |

Nell'app Android l'indirizzo e il PIN iniziale sono già precompilati. Dopo l'accesso puoi personalizzare il PIN e la password Wi-Fi da **Impostazioni → Accesso e rete Wi-Fi**.

## Cosa puoi fare

- Creare e riordinare slide, impostando la durata di ogni schermata.
- Aggiungere testi, fotografie, orologio e previsioni meteo, con dimensioni e posizione personalizzabili.
- Generare testi e immagini grazie a prompt adattati al formato dei riquadri. I telefoni compatibili possono utilizzare il modello AI locale per i testi.
- Pubblicare una sequenza che il televisore riproduce automaticamente a schermo intero, con puntatore nascosto.
- Continuare a visualizzare e modificare i contenuti locali anche quando Internet è assente.

![Pannello di amministrazione con tre slide, editor centrale e proprietà del testo](guide/images/pannello-editor.png)

*Schermata reale dell'applicazione con una sequenza dimostrativa.*

## Stato del progetto

Il prototipo è in collaudo su Raspberry Pi 3 Model B con Raspberry Pi OS Lite a 32 bit (Debian 13 Trixie). Il player usa Cage Wayland e Chromium. Sono stati verificati l'avvio automatico, la riproduzione delle slide su un televisore Sony in Full HD senza puntatore e finestre di traduzione, il passaggio a HD e ritorno ad automatico, l'hotspot con un Samsung Galaxy S21, la modifica del PIN e il salvataggio della password Wi-Fi. La compatibilità con ulteriori schermi e telefoni rientra nel collaudo.

L'immagine microSD pronta da scaricare in formato `.img.xz` sarà preparata dopo il collaudo. La [guida tecnica](guide/04-installazione-e-collaudo.md) descrive l'installazione in questa fase di sviluppo.

## Prova locale per sviluppatori

Dalla cartella del progetto, con Python 3 disponibile:

```sh
python3 -B server.py --port 4173 --data-dir ~/DisplayPiData
```

- Editor locale `http://127.0.0.1:4173/admin`
- Vista TV `http://127.0.0.1:4173/display`

Il server usa la libreria standard di Python. Il browser gestisce l'editor, il ridimensionamento dei contenuti e l'ottimizzazione delle fotografie. I dati pubblicati, le immagini e le impostazioni personali vengono conservati nella directory dati separata dal sorgente.

Per l'installazione sul Raspberry, l'accesso temporaneo via LAN e la compilazione Android consulta la [guida tecnica](guide/04-installazione-e-collaudo.md).
