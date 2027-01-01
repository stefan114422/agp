# APG-Dashboard

Zeigt die öffentlichen Daten der Austrian Power Grid (Peak hour API und Infografics API) auf einer Seite.

## Starten

Benötigt nur Node.js 18 oder neuer, keine weiteren Pakete:

```
cd agp
node server.js
```

Danach <http://localhost:3000> öffnen. Ein anderer Port geht mit `PORT=8080 node server.js`.

Der Server speichert jede Antwort 60 Sekunden zwischen, die Seite aktualisiert sich alle 5 Minuten.
