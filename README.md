# APG-Dashboard

Zeigt die öffentlichen Daten der Austrian Power Grid (Peak hour API und Infografics API) sowie die Netzfrequenz live auf einer Seite.

## Starten

Benötigt nur Node.js 18 oder neuer, keine weiteren Pakete:

```
cd agp
node server.js
```

Danach <http://localhost:3000> öffnen. Ein anderer Port geht mit `PORT=8080 node server.js`.

## Raspberry Pi

Ein Befehl installiert alles und richtet den automatischen Start ein (das Repo muss dafür öffentlich sein):

```
curl -fsSL https://raw.githubusercontent.com/stefan114422/agp/main/install.sh | bash
```

Derselbe Befehl holt später auch die neueste Version.

## Hinweise

Andere Geräte im selben Heimnetz, zum Beispiel ein Handy, öffnen `http://<IP-Adresse des Rechners>:3000`.

Die Netzfrequenz wird alle 3 Sekunden von [netzfrequenzmessung.de](https://www.netzfrequenzmessung.de/aktuelles.htm) abgerufen. Diese Schnittstelle ist nur für den privaten Gebrauch freigegeben. Bei einem Ausfall liefert stromnetz-live.de ersatzweise einen Wert pro Minute. Der Verlauf beginnt beim Start des Servers und umfasst höchstens eine Stunde.

Für die übrigen Daten gilt: Der Server speichert jede Antwort 60 Sekunden zwischen, die Seite aktualisiert sich alle 5 Minuten.
