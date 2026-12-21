# Signal K Notification Engine

> Deutsche Übersetzung. Die englische [README](README.md) ist die verbindliche
> Projektdokumentation.

Notification Engine ist ein Signal-K-Server-Plugin mit zugehöriger WebApp. Es
bündelt aktive Benachrichtigungen in einer Zentrale und wendet lokal erstellte
Regeln für Darstellung, Verlauf, Audio und begrenzte externe Aufgaben an. Die
Regeln werden mit gewöhnlichen Nodes in der in Signal K eingebetteten
Node-RED-Instanz visuell aufgebaut.

Signal K und das Plugin, das eine Benachrichtigung ausgelöst hat, bleiben
maßgeblich. Die Engine erfindet keinen zweiten Alarm-Lebenszyklus und bietet
Stummschalten, Quittieren oder Zurücksetzen nur an, wenn die aktuelle
Signal-K-Benachrichtigung die jeweilige Aktion erlaubt.

## Voraussetzungen

- Empfohlen wird Signal K Server ab 2.38.0 mit aktiviertem eingebettetem Node-RED-Plugin.
- Node-RED 4.x für den mitgelieferten Referenz-Flow
- `aplay` und ein funktionierendes ALSA-Wiedergabegerät, wenn serverseitiges
  Audio verwendet wird
- ein Signal-K-Benutzer mit Schreibberechtigung für Benachrichtigungsaktionen
  und Tests

**Update auf 0.1.97** — Vor dem Wechsel von 0.1.92 die Tonzweige prüfen. Die lokale Wiedergabe erfordert eine passende, direkt oder durch Vererbung zugewiesene Tondatei mit Verbindung zu Activate. Alarm und Emergency einzeln prüfen. Die Regelübersicht in Signal K Admin oder in der WebApp zeigt Verzögerungen, Töne und Ruhezeiten und lässt sich kopieren und drucken. Unter [Ruhezeit](docs/user-guide.de.md#ruhezeit) sind der gemeinsame Schalter und die Regeln für `msg.payload.silenceTime` beschrieben.

## Schnellstart in fünf Minuten

1. `signalk-notification-engine` in Signal K installieren. Das Plugin zunächst
   deaktiviert lassen, bis der unten beschriebene Rule-Builder-Flow deployt ist.
2. Den in Signal K eingebetteten Node-RED-Editor öffnen.
3. [`node-red/notification-engine-release-flow.json`](node-red/notification-engine-release-flow.json)
   importieren.
4. Den importierten Tab aktiv lassen. Den letzten Wire von **Quick Start: show
   in table** mit dem mitgelieferten Debug-Node verbinden, der exakt `Activate`
   heißt, und anschließend deployen.
5. In der Signal-K-Plugin-Konfiguration Notification Engine öffnen, das Plugin
   aktivieren und den Tab unter **Rule Builder Flow** auswählen. Die darunter
   angezeigte stabile ID prüfen und speichern.
6. Die Notification-Engine-WebApp öffnen und in Diagnostics prüfen, ob die
   Konfiguration `ready` meldet und die erzeugte Quick-Start-Regel aufgeführt
   ist.

Jede aktive Regel benötigt einen ununterbrochenen Wire von einem
Benachrichtigungszustands-Node über die Match- und Action-Nodes bis zu
`Activate`. Allein durch den Import des Referenz-Flows werden weder eine Regel
noch ein Sound oder eine externe Aufgabe aktiviert.

## Sicherheitsgrenze

- Unbekannte Benachrichtigungen bleiben standardmäßig sichtbar.
- `emergency` kann durch dieses Plugin niemals lokal stummgeschaltet werden.
- Lokale Audiounterdrückung ändert niemals den Signal-K-Zustand einer
  Benachrichtigung.
- Quittieren, Stummschalten und Zurücksetzen erfordern sowohl die aktuelle
  Mitgliedschaft im Signal-K-Notification-API-Manager als auch die jeweilige
  aktuelle Berechtigung.
- Ein `normal`-Datensatz verschwindet aus der aktiven Tabelle, sobald Signal K
  seine ID aus diesem Manager entfernt. Sein vorhandener lokaler Verlauf bleibt
  ohne künstlichen Cleanup-Eintrag erhalten.
- Das Löschen des Verlaufs entfernt nur den lokalen Audit-Eintrag der Engine.
- Externe Aufgaben quittieren, stummschalten, löschen oder normalisieren
  niemals eine Benachrichtigung.
- **Wichtig:** Parallel installierte Plugins, Flows, Alarmprogramme oder
  Skripte können denselben Alarm zusätzlich akustisch ausgeben. Dadurch sind
  doppelte, überlagerte oder nicht gemeinsam stummschaltbare Töne möglich. Der
  Betreiber muss solche Wechselwirkungen prüfen und vermeiden und darf für
  einen Alarm nur den vorgesehenen Audioausgabeweg aktiv lassen.

## Dokumentation

- [Benutzerhandbuch](docs/user-guide.de.md) — Konfiguration, Regelerstellung,
  Bedienung, Audiotests, Verlauf, Diagnostics, Aktualisierung, Fehlersuche und
  Wiederherstellung
- [Englisches Benutzerhandbuch](docs/user-guide.md)
- [Architektur](docs/architecture.md)
- [Analyse der Notification-API-Autorität](docs/notification-api-analysis.md)
- [Teststrategie](docs/testing.md)
- [End-to-End-Sicherheitsmatrix](docs/e2e-safety-matrix.md)
- [Raspberry-Pi-Installation und Wiederherstellung](docs/installation.md)

## Entwicklung

Dieses Projekt wurde von seinem Maintainer mit Unterstützung von OpenAI Codex
konzipiert und entwickelt.

KI-unterstützte Beiträge werden vom Maintainer geprüft und validiert. Er bleibt
für Funktionalität, Sicherheit und Wartung des Projekts verantwortlich.

## Entwicklungsprüfungen

```sh
npm run check
npm test
npm pack --dry-run
```

## Verzögerung im Rule Builder (0.1.96)

**⏱ Delay / Verzögerung** vor die gewünschte Tabellen-, Banner-, Overlay-, Stil- oder Sound-Zuweisung setzen. Im Change-Node `payload.delaySeconds` als ganze Zahl einstellen (Standard 10 Sekunden, 0 sofort, zusammen maximal 2147483). Den Zweig mit Activate abschließen. Für sofortige Anzeige und verzögerten Ton Warn direkt mit der Tabelle verbinden und parallel über Verzögerung mit Sound File. Die Vorlage ist unverdrahtet. History, Ignore und Execute separat verdrahten.

Die Bedingung muss pro Meldung und Regel durchgehend gelten. Wiederholungen starten die Zeit nicht neu. Entwarnung, Zustandswechsel und Wegfall der Bedingung brechen die Wartezeit ab. Nach Neustart oder geänderter Regelkonfiguration beginnt die Messung erneut. Hintereinander geschaltete Zeiten addieren sich. Für zusammengehörige Sound-Einstellungen gilt die längste Wartezeit. Die Regelansicht zeigt die Zeiten je Ausgabe. Auch Emergency lässt sich explizit verzögern. Kritische Warnungen möglichst sofort ausgeben.


Bei Tonfehlern nach der Regelkorrektur Diagnose öffnen und **Erneut prüfen** bestätigen. Der aktuelle Ton wird einmal hörbar abgespielt, auch während der Ruhezeit.
