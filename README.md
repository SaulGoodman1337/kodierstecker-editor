# Kodierstecker-Editor für Viessmann Vitodens 200 WB2A

**Version 0.4** · experimentell

Ein Editor im Browser für die beiden Speicherabbilder des Kodiersteckers (Codierstecker) der Gas-Brennwerttherme Viessmann Vitodens 200 WB2A.

> [!CAUTION]
> **Das ist ein Gasbrenner.** Der Kodierstecker legt fest, wie Regelung und Feuerung arbeiten. Falsche Werte können Gerät und Gebäude beschädigen und im schlimmsten Fall Menschen verletzen oder töten (Verpuffung, Brand, Kohlenmonoxid, Verbrühung). Eingriffe an Gasgeräten gehören in die Hand eines Fachbetriebs. Sie können Betriebserlaubnis, Versicherungsschutz und Gewährleistung erlöschen lassen.
>
> **Keine Garantie, für nichts.** Weder für die Richtigkeit der Feldnamen, Skalierungen und Prüfsummen noch dafür, dass ein erzeugtes Abbild funktioniert oder sicher ist. **Jeder handelt ausschließlich auf eigene Verantwortung und eigenes Risiko.**

Dieses Projekt ist privat, nicht von Viessmann und nicht mit Viessmann verbunden. „Viessmann“ und „Vitodens“ sind Marken ihrer Inhaber.

## Worum es geht

Auf dem Kodierstecker sitzen zwei I²C-EEPROMs mit je 512 Byte:

| Abbild | Zuständig für | Erkennung |
|---|---|---|
| **f01** | Regelung: Leistungsgrenzen, Temperaturgrenzen, Brennerregelung, Pumpe, Warmwasser, Brennerkennlinie | 7-stellige Sachnummer ab `0x10` |
| **f02** | Feuerungsautomat: Gebläse- und Brennerparameter | beginnt mit `FF 72` |

Der Editor liest beide Abbilder, zeigt die Werte mit Erklärung und Sicherheitsgrad, lässt sie ändern und speichert neue Dateien. Er liest und beschreibt **keinen** Speicherbaustein: Dafür braucht man ein eigenes Programmiergerät (zum Beispiel CH341A).

## Benutzung

1. `index.html` herunterladen und im Browser öffnen. Kein Server, keine Installation, keine Abhängigkeiten, nichts wird hochgeladen.
2. Die eigenen beiden 512-Byte-Abbilder (`.bin`) hineinziehen.
3. Werte in den Graphen ziehen oder exakt eintippen. Unten gibt es eine Hex-Ansicht mit Erklärung zu jedem Byte.
4. Änderungen prüfen und herunterladen. Geänderte f02-Dateien bekommen den Zusatz `_UNGEPRUEFT`.

Abbilder liegen diesem Projekt nicht bei.

**Vor jedem Schreiben:** Originalstecker unverändert aufbewahren, auf einen Ersatzbaustein schreiben, zurücklesen und vergleichen, nur bei stromloser Therme wechseln.

## Was automatisch passiert

- **f01:** Die Prüfsumme CRC-16/KERMIT über `0x40..0xFF` wird neu berechnet und in `0x0E/0x0F` abgelegt (niederwertiges Byte zuerst). An drei verschiedenen Steckern nachgerechnet.
- **f01:** Die invertierten Gegenprüfbytes zu `0x30`, `0x32`, `0x34` werden mitgesetzt.
- **f02:** Der Parametersatz liegt doppelt vor; Änderungen gehen in beide Kopien.

## Am Gerät belegt

Bisher an **einer einzigen** Therme (Regelung VDensHO1):

- Ein f01 mit geänderter Ausschaltdifferenz (`GWG61` von 8 auf 18) und neu berechneter Prüfsumme wurde übernommen; die Regelung zeigte den neuen Wert.
- `GWG61` wirkt im Heizbetrieb auf den Abschaltpunkt des Brenners (gemessen durch Ändern des Werts im Arbeitsspeicher der Regelung).

Alles andere ist nicht am Gerät erprobt.

## Was noch unklar ist

**f02**
- Das Verfahren des Prüfwerts hinter beiden Parameterkopien (`2F 7E 00 A7`) ist unbekannt. Der Editor berechnet ihn **nicht** neu. Alle bisher bekannten Stecker tragen denselben Parametersatz, deshalb gibt es nur ein einziges Muster. Ob die Feuerung ein geändertes f02 annimmt, ist nicht erprobt.
- Für das Kennungs-Prüfbyte `0x13` gibt es nur eine vermutete Formel (abschaltbar, standardmäßig aus).
- Die meisten Bytes des Parametersatzes sind nicht zugeordnet; die vorhandenen Zuordnungen zu Drehzahl und Leistung sind aus Messungen abgeleitet oder vermutet.
- Der Parametersatz enthält zwei gleich aufgebaute Teilsätze. Der erste ist aktiv; wofür der zweite gilt (Flüssiggas?), ist offen.
- Die veränderlichen Werte ab `0xE0` sind vermutlich Zähler; was sie zählen, ist unbekannt.

**f01**
- Viele Bedeutungen sind nur aus dem Feldnamen abgeleitet. Der Editor kennzeichnet das je Feld.
- Ob `GWG61` auch bei der Warmwasserbereitung gilt, ist offen.
- `GWG5D` (absolute Heizleistungsgrenze): Eine Änderung nur im Arbeitsspeicher hatte keine Wirkung auf die Startleistung. Was der Wert beim Einlesen vom Stecker bewirkt, ist offen.
- Ob der Bereich unterhalb von `0x40` weitere Prüfungen hat, ist unbekannt.

**Allgemein**
- Ob das Format bei anderen Leistungsgrößen oder Baureihen gleich ist, ist ungeprüft.

## Mithelfen

Besonders hilfreich sind **Auslesungen beider Abbilder von Steckern mit anderer Sachnummer oder Leistungsklasse**, weil sich damit der f02-Prüfwert bestimmen ließe. Nur lesen, Therme stromlos, Stecker gezogen, am besten zweimal auslesen und vergleichen. Dazu bitte Sachnummer und Gerätetyp nennen, als Issue.

## Test

```bash
node test.mjs <ordner-mit-eigenen-abbildern>
```

Prüft Prüfsumme und Gegenprüfbytes an f01 sowie die Spiegelung an f02. Der Ordner braucht mindestens ein f01 und ein f02.

## Beiträge

Das GitHub-Repo ist ein automatischer Spiegel. Issues sind willkommen. Pull Requests werden nicht direkt auf GitHub zusammengeführt, sondern von Hand übernommen.

## Lizenz

[MIT](LICENSE). Die Software wird ohne jede Gewährleistung bereitgestellt.
