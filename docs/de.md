# Eau du Grand Lyon

Wasserverbrauch der Abonnenten der Métropole de Lyon (Cloud, nur Frankreich). Die Daten stammen aus dem Kundenbereich von Eau du Grand Lyon und sind täglich.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Eau du Grand Lyon** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Geben Sie E-Mail und Passwort Ihres Kundenkontos ein und klicken Sie auf **Verbindung testen**. Optional: eine tägliche Alarmschwelle in Litern (0 = aus) und das Aktualisierungsintervall. Das Passwort wird von Gladys gespeichert und nur an das Portal gesendet.

## Verwendung

Das Gerät **Eau du Grand Lyon** hat zwei Sensoren: das Volumen des zuletzt gelesenen Tages (Liter) und den Zählerstand (m³). Das Portal liefert einen Wert pro Tag, die Daten sind also nicht in Echtzeit.

## Szenen und Dashboards

**Auslöser**: _Neuer Tagesverbrauch_ (einmal pro neuem Tag) und _Hoher Verbrauch_ (der Tag überschreitet Ihre Schwelle, mögliches Leck). **Aktion**: _Verbrauch aktualisieren_ (liefert Tag und Liter). **Widget**: _Wasserverbrauch_ mit Tagesvolumen, Zählerstand, Verbindungsstatus und Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue auf [GitHub](https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/issues).
