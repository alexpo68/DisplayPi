[← Torna alle guide](../README.md) · [01 · Prima accensione](01-primo-avvio.md)

<img src="images/displaypi-logo.png" alt="DisplayPi Studio" width="300">

# 04 · Installazione tecnica e collaudo

Questa guida è destinata a chi prepara i Raspberry Pi da distribuire. Descrive l'installazione del prototipo attuale su una microSD nuova, i servizi utilizzati e le verifiche prima della creazione dell'immagine master.

## Indice

1. [Architettura e requisiti](#1-architettura-e-requisiti)
2. [Prepara Raspberry Pi OS](#2-prepara-raspberry-pi-os)
3. [Accedi e installa i componenti](#3-accedi-e-installa-i-componenti)
4. [Trasferisci DisplayPi](#4-trasferisci-displaypi)
5. [Attiva i servizi e l'hotspot](#5-attiva-i-servizi-e-lhotspot)
6. [Verifica e diagnostica](#6-verifica-e-diagnostica)
7. [Prova su Mac e compila Android](#7-prova-su-mac-e-compila-android)
8. [Aggiorna un dispositivo già installato](#8-aggiorna-un-dispositivo-già-installato)
9. [Collaudo di accettazione](#9-collaudo-di-accettazione)
10. [Immagine microSD distribuibile](#10-immagine-microsd-distribuibile)

## 1. Architettura e requisiti

<p align="center"><img src="images/displaypi-case.png" alt="Prototipo hardware DisplayPi nel case personalizzato" width="500"></p>

La prima installazione è stata eseguita sul Raspberry Pi 3 Model B Rev. 1.2 con Raspberry Pi OS Lite a 32 bit (Debian 13 Trixie). L'interfaccia è locale, con server HTTP Python e player Chromium in modalità kiosk. Il collaudo HDMI ha richiesto il passaggio a Cage Wayland per risolvere un problema di schermo nero con Xorg su questo modello.

```mermaid
flowchart TD
    BOOT["Raspberry Pi OS Lite"] --> SERVICE["displaypi.service · Python"]
    BOOT --> KIOSK["displaypi-kiosk.service · Chromium + Cage Wayland"]
    BOOT --> AP["NetworkManager · hotspot DisplayPi"]
    KIOSK -->|localhost:4173/display| SERVICE
    SERVICE <--> DATA["/var/lib/displaypi · dati e asset"]
    AP -->|192.168.4.1:4173/admin| SERVICE
    PHONE["Browser / app Android"] <-->|Wi-Fi| AP
    PHONE <-->|Rete locale Ethernet| SERVICE
    KIOSK -->|HDMI| TV["Televisore"]
    SERVICE -.->|Internet, facoltativo| CLOUD["Open-Meteo / API AI"]
    style SERVICE fill:#13715c,stroke:#0c5745,color:#fff
    style KIOSK fill:#13715c,stroke:#0c5745,color:#fff
```

| Componente | Dettaglio |
| --- | --- |
| Hardware verificato | Raspberry Pi 3 Model B, microSD da 16 GB, Ethernet / Wi-Fi integrato |
| Sistema operativo | Raspberry Pi OS Lite 32 bit, Debian 13 Trixie |
| Server | Python 3, libreria standard, porta HTTP 4173 |
| Kiosk | Chromium nativo Wayland, Cage, avvio systemd dedicato |
| Rete | NetworkManager, hotspot WPA2/AES `DisplayPi` su `192.168.4.1/24` |
| App | DisplayPi Android 0.4, Android 8 o successivi |

Nel collaudo iniziale con il player attivo e una slide di benvenuto, sono stati misurati circa 3,4 GB occupati su disco e circa 590 MB di RAM disponibile. Le risorse effettive variano con immagini e composizioni.

## 2. Prepara Raspberry Pi OS

1. Scarica **Raspberry Pi OS Lite (32-bit)** dalla [pagina ufficiale Raspberry Pi](https://www.raspberrypi.com/software/operating-systems/).
2. Inserisci una microSD adatta all'uso. Il prototipo usa una scheda da 16 GB.
3. Scrivi l'immagine tramite BalenaEtcher o Raspberry Pi Imager. Verifica di selezionare la microSD corretta, perché la scrittura sostituisce il suo contenuto. [Guida ufficiale all'installazione di Raspberry Pi OS](https://www.raspberrypi.com/documentation/computers/getting-started.html)
4. Prepara l'utente di sistema **`displaypi`** con una password di sistema personale. L'account Linux è distinto dall'utente/PIN del pannello web.
5. Abilita SSH per l'installazione remota e imposta la regione Wi-Fi corretta per il luogo d'installazione. Raspberry Pi Imager consente queste personalizzazioni prima della scrittura. Con BalenaEtcher puoi predisporre l'account e l'accesso remoto seguendo la procedura di [configurazione SSH manuale nella documentazione Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html#manual-setup-for-ssh).
6. Inserisci la scheda nel Raspberry, collega Ethernet e alimentazione. L'HDMI è utile per il collaudo ma l'installazione SSH può essere svolta senza schermo.

## 3. Accedi e installa i componenti

Individua l'indirizzo IP assegnato al Raspberry dal router. Da un terminale del Mac, sostituisci `192.168.1.50` con l'indirizzo del tuo Raspberry.

```sh
PI_IP=192.168.1.50
ssh "displaypi@$PI_IP"
```

Accedi con la password di sistema scelta durante il primo avvio. Configura un hostname univoco prima di avviare il player e imposta paese e fuso orario appropriati. L'esempio seguente è per l'Italia.

```sh
sudo raspi-config nonint do_hostname displaypi-01
sudo raspi-config nonint do_wifi_country IT
sudo timedatectl set-timezone Europe/Rome
```

Installa Chromium e i componenti grafici necessari. Il sistema Lite include già Python e NetworkManager. Il pacchetto `dnsmasq-base` serve per la condivisione locale della rete tramite NetworkManager.

```sh
sudo apt-get update
sudo apt-get install --no-install-recommends \
  chromium cage wlr-randr fonts-liberation dnsmasq-base
```

Al termine, torna al terminale del Mac con `exit`.

## 4. Trasferisci DisplayPi

Scarica il progetto dal suo repository privato. Devi essere autenticato su GitHub e autorizzato al repository.

```sh
gh repo clone alexpo68/DisplayPi
cd DisplayPi
```

Dal Mac prepara un archivio temporaneo con i soli file dell'applicazione e trasferiscilo via SSH. Sostituisci l'indirizzo di esempio con quello del Raspberry.

```sh
PI_IP=192.168.1.50
ARCHIVIO=$(mktemp -t displaypi)
COPYFILE_DISABLE=1 tar --no-xattrs -czf "$ARCHIVIO" \
  server.py ai.py weather.py static raspberry android/DisplayPi-Android.apk
scp "$ARCHIVIO" "displaypi@$PI_IP:displaypi-app.tgz"
rm "$ARCHIVIO"
ssh "displaypi@$PI_IP"
```

Sul Raspberry estrai i file nella directory di installazione, di proprietà dell'amministratore.

```sh
sudo install -d -m 755 /opt/displaypi
sudo tar --no-same-owner -xzf ~/displaypi-app.tgz -C /opt/displaypi
sudo chown -R root:root /opt/displaypi
```

I contenuti pubblicati, le fotografie, la configurazione AI e il PIN personalizzato vengono memorizzati nella directory dati, creata automaticamente alla prima installazione.

## 5. Attiva i servizi e l'hotspot

Installa i due servizi systemd, la configurazione video e l'accesso assistito dal pannello. Il comando `setup_access.sh` installa l'helper privilegiato per modificare soltanto la password Wi-Fi del profilo `DisplayPi` e crea l'hotspot con i valori iniziali. Se il profilo `DisplayPi` è già presente, conserva la password. Applica il profilo WPA2/AES sul canale 6 con PMF disattivata, autorizzato per la compatibilità verificata con un Samsung Galaxy S21. Il comando `setup_video.sh` configura il kiosk senza puntatore e disattiva la proposta di traduzione di Chromium.

```sh
sudo install -m 644 /opt/displaypi/raspberry/displaypi.service \
  /etc/systemd/system/displaypi.service
sudo install -m 644 /opt/displaypi/raspberry/displaypi-kiosk.service \
  /etc/systemd/system/displaypi-kiosk.service
sudo /bin/sh /opt/displaypi/raspberry/setup_access.sh
sudo /bin/sh /opt/displaypi/raspberry/setup_video.sh
sudo systemctl daemon-reload
sudo systemctl enable --now displaypi.service displaypi-kiosk.service
```

La modalità `--device` abilita l'accesso dal Raspberry e dalle reti IPv4 private. Le richieste del player locale passano per `127.0.0.1`. Al primo accesso, la configurazione prevede:

| Impostazione | Valore |
| --- | --- |
| SSID | `DisplayPi` |
| Password Wi-Fi | `12345678` |
| Utente amministratore web | `displaypi` |
| PIN web iniziale | `1234` |
| Pannello hotspot | `http://192.168.4.1:4173/admin` |
| APK Android | `http://192.168.4.1:4173/android` |

Il server legge il PIN personalizzato dalla directory dati. Per un ambiente di installazione specifico è possibile definire `DISPLAYPI_LAN_PIN` in `/etc/displaypi/server.env` per il valore iniziale. Il cambio successivo dal pannello prevale grazie a `access.json`.

I file di configurazione di sistema e l'helper sono di proprietà di root. Le chiavi API e i dati locali devono restare fuori dal repository. La regola sudo installata permette all'account di servizio di invocare soltanto il comando dedicato alla modifica della rete DisplayPi senza argomenti arbitrari.

## 6. Verifica e diagnostica

Esegui questi comandi tramite SSH dopo l'installazione.

```sh
systemctl is-enabled displaypi.service displaypi-kiosk.service
systemctl is-active displaypi.service displaypi-kiosk.service
nmcli -t -f NAME,TYPE,DEVICE connection show --active
ip -4 -br address
curl -sS http://127.0.0.1:4173/api/player
free -h
df -h /
```

Controlla questi risultati.

- Entrambi i servizi risultano `enabled` e `active`.
- Il profilo `DisplayPi` risulta attivo sulla scheda Wi-Fi, normalmente `wlan0`, con indirizzo `192.168.4.1`.
- L'API `player` restituisce la slide attualmente riprodotta e le dimensioni della finestra del browser quando il player è avviato.

La pagina TV deve essere accessibile localmente su `http://127.0.0.1:4173/display`. Il pannello da telefono sulla rete del Raspberry richiede la normale autenticazione.

### Diagnostica HDMI e servizi

```sh
cat /sys/class/drm/card0-HDMI-A-1/status
kmsprint
XDG_RUNTIME_DIR=/run/user/$(id -u) WAYLAND_DISPLAY=wayland-0 wlr-randr
journalctl -u displaypi.service -n 50 --no-pager
journalctl -u displaypi-kiosk.service -n 50 --no-pager
vcgencmd get_throttled
vcgencmd measure_temp
```

Il nome del connettore e del socket Wayland può variare in base al sistema. `wlr-randr` elenca le risoluzioni effettivamente offerte dal display e `kmsprint` mostra l'uscita attualmente attiva. `vcgencmd get_throttled` permette di individuare eventi di sottotensione e limitazione delle prestazioni. Un valore `0x0` indica l'assenza dei flag di limitazione. [Riferimento ufficiale vcgencmd](https://www.raspberrypi.com/documentation/computers/os.html#get-throttled)

Per riavviare il Raspberry in modo ordinato:

```sh
sudo systemctl reboot
```

Prima di rimuovere fisicamente la microSD, spegni il Raspberry:

```sh
sudo systemctl poweroff
```

Attendi il completamento dello spegnimento e scollega l'alimentatore prima di estrarre la scheda.

### Dove si trovano i dati

| Percorso sul Raspberry | Contenuto |
| --- | --- |
| `/opt/displaypi` | Codice dell'applicazione, file web, APK e configurazioni di installazione |
| `/var/lib/displaypi/state.json` | Playlist pubblicata |
| `/var/lib/displaypi/assets/` | Fotografie originali e ottimizzate |
| `/var/lib/displaypi/providers.json` | Impostazioni AI ed eventuali chiavi API |
| `/var/lib/displaypi/access.json` | Eventuale PIN personalizzato |
| `/var/lib/displaypi/weather-cache.json` | Ultimi dati meteo salvati |
| `/etc/displaypi/server.env` | Configurazione iniziale opzionale del server ed eventuale chiave meteo del servizio |

Per una migrazione dei contenuti, conserva una copia della directory dati in una posizione protetta, fuori dai sorgenti. Le credenziali personalizzate fanno parte dei dati specifici del singolo dispositivo.

### Configura la chiave del servizio meteo commerciale

Se disponi di un piano Open-Meteo appropriato per l'uso commerciale, apri `/etc/displaypi/server.env` con `sudoedit` e aggiungi la variabile `OPEN_METEO_API_KEY` con la tua chiave. Mantieni le eventuali altre impostazioni già presenti. Proteggi il file con `sudo chmod 600 /etc/displaypi/server.env` e riavvia `displaypi.service`. La chiave viene utilizzata soltanto dal server per le richieste meteo.

## 7. Prova su Mac e compila Android

### Server locale di sviluppo

Dalla cartella del repository:

```sh
python3 -B server.py --port 4173 --data-dir ~/DisplayPiData
```

Apri `http://127.0.0.1:4173/admin` e `http://127.0.0.1:4173/display` nel browser. Per una prova da telefono sulla LAN del Mac, sostituisci l'indirizzo di esempio con l'IPv4 privato del tuo Mac:

```sh
python3 -B server.py --port 4173 --data-dir ~/DisplayPiData \
  --lan-host 192.168.1.20
```

Nella modalità di test LAN, il server stampa un PIN temporaneo. Puoi scegliere un PIN di test con `DISPLAYPI_LAN_PIN` senza salvarlo nei sorgenti. L'interfaccia di accesso del Raspberry è disponibile nella modalità `--device` con il relativo helper installato.

### Compila l'APK Android

Il progetto Android è nella cartella `android`. Per creare l'APK servono Android SDK 34 (build tools 34.0.0), JDK 17 e Gradle 8.9. Imposta `ANDROID_HOME`, `JAVA_HOME`, `GRADLE` se necessario e `DISPLAYPI_SIGNING_DIR` a una directory protetta esterna al repository per la chiave di firma di test. Dalla radice del progetto esegui:

```sh
android/build.sh
```

L'APK risultante è `android/DisplayPi-Android.apk`. Il sorgente e l'APK già compilato si trovano nel repository. La chiave privata di firma è custodita separatamente. Per installare un aggiornamento sopra l'app precedente è necessaria la stessa identità di firma.

## 8. Aggiorna un dispositivo già installato

Il prototipo prevede l'aggiornamento tecnico tramite SSH. Scarica la nuova versione dal repository, prepara l'archivio selezionato al [passaggio 4](#4-trasferisci-displaypi) e trasferiscilo al Raspberry. Ripeti l'estrazione in `/opt/displaypi` e l'installazione dei servizi. Esegui `setup_access.sh` e `setup_video.sh` se sono cambiate le rispettive configurazioni. Effettua l'aggiornamento tramite Ethernet perché la riattivazione dell'hotspot può interrompere brevemente il Wi-Fi.

Dopo un aggiornamento del codice, ricarica systemd e riavvia i servizi:

```sh
sudo systemctl daemon-reload
sudo systemctl restart displaypi.service displaypi-kiosk.service
```

La directory `/var/lib/displaypi` conserva le slide e le configurazioni dell'utente. Prima di un aggiornamento, prepara una copia protetta dei contenuti del dispositivo. Per sostituire la versione dell'app Android, scarica il nuovo APK e installalo sul telefono.

## 9. Collaudo di accettazione

### Verifiche già svolte sul prototipo

| Verifica | Stato al 22 dicembre 2026 |
| --- | --- |
| Raspberry Pi OS Lite 32 bit e SSH | Eseguita |
| Pannello, download APK e autenticazione PIN | Eseguita tramite LAN |
| Avvio automatico dopo reboot | Eseguito con televisore collegato e Cage Wayland |
| Player a schermo intero | Confermato su televisore Sony Full HD |
| Puntatore e finestre di traduzione | Assenza confermata sul televisore dopo la configurazione del kiosk |
| Cambio risoluzione HDMI dal pannello | Passaggio a 1280 × 720 e ritorno automatico a 1920 × 1080 verificati |
| Hotspot e salvataggio password Wi-Fi iniziale | Verificati anche con un Samsung Galaxy S21 |
| Cambio PIN e salvataggio in directory dati | Verificato sul Raspberry |
| Accesso dall'app Android mediante hotspot | Confermato con un Samsung Galaxy S21 e indirizzo `http://192.168.4.1:4173` |
| APK Android 0.4 compilato e scaricabile | Eseguita, prova sul telefono ancora prevista |

### Prove da eseguire sul dispositivo destinato all'utente

- [ ] Accendere DisplayPi con HDMI connesso e controllare che il player si apra senza interventi manuali.
- [ ] Verificare su almeno due televisori che la composizione si adatti senza ritagli indesiderati o puntatore visibile.
- [ ] Provare profilo HDMI automatico e selezione manuale HD o Full HD, quando il televisore supporta quelle modalità.
- [ ] Collegare Android alla rete DisplayPi, installare l'APK 0.4 e aprire il pannello con le credenziali iniziali.
- [ ] Modificare il PIN dal pannello, ricollegarsi, poi provare a cambiare la password Wi-Fi e riconnettere il telefono.
- [ ] Creare tre slide con testo, foto e orologio, impostare durate diverse e verificare la sequenza pubblicata sul televisore.
- [ ] Controllare il comportamento senza Ethernet e Internet, mantenendo il telefono connesso all'hotspot locale.
- [ ] Verificare il meteo online e la cache quando Internet viene scollegato.
- [ ] Provare testo AI locale su telefono compatibile e generazione tramite API con un account configurato.
- [ ] Riavviare il Raspberry, controllando la persistenza della sequenza e delle credenziali.
- [ ] Controllare la stabilità durante una riproduzione prolungata, temperatura e flag di sottotensione.

## 10. Immagine microSD distribuibile

L'obiettivo della distribuzione è offrire un'immagine compressa `.img.xz` pronta da scrivere con BalenaEtcher o Raspberry Pi Imager. La release definitiva verrà preparata dopo il collaudo del televisore e dell'app Android.

```mermaid
flowchart LR
    A["Installazione e collaudo"] --> B["Master pulito"]
    B --> C["Immagine .img.xz + SHA-256"]
    C --> D["GitHub Release privata"]
    D --> E["BalenaEtcher / Imager"]
    E --> F["microSD pronta"]
    style D fill:#13715c,stroke:#0c5745,color:#fff
```

Il master dovrà contenere il sistema già preparato, i servizi automatici, l'APK e le credenziali iniziali previste dalla guida. Prima della distribuzione occorre assicurarne la pulizia da contenuti personali, chiavi API, password SSH specifiche del prototipo, dati di rete, identità macchina e chiavi host SSH. Ogni dispositivo dovrà ottenere la propria identità di sistema. La microSD master dovrà poter essere scritta anche su supporti di capacità compatibile e dovrà espandere la partizione dati in modo appropriato.

Quando disponibile, il file verrà pubblicato tra le [release del repository privato](https://github.com/alexpo68/DisplayPi/releases), insieme al checksum di integrità. GitHub limita ciascun allegato di una release a meno di 2 GiB. La dimensione effettiva dell'immagine compressa verrà verificata dopo la preparazione del master. [Limiti GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

---

[← Torna al README](../README.md) · [Guida utilizzatore](01-primo-avvio.md)
