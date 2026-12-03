# JBL Soundbar

JBL-Soundbars: Lautstärke, Stummschaltung, Eingänge, Klangmodus und Ein/Aus aus Gladys steuern, über Ihr Heimnetz.

## Installation

Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen. Suchen Sie **JBL Soundbar**, klicken Sie auf **Installieren** und warten Sie, bis der Container läuft.

## Konfiguration

Füllen Sie den Tab **Konfiguration** aus:

- **IP-Adresse der Soundbar**: lokale Adresse der Soundbar (im Router reservieren). Sie muss im selben Netzwerk wie Gladys sein.
- **Client-Zertifikat und Schlüssel (PEM)**: Die Soundbar antwortet nur Clients mit dem Zertifikat der JBL-One-App. Die Integration liefert es nicht mit: Verwenden Sie Ihr eigenes (die [Home-Assistant-Integration](https://github.com/MrBearPresident/JBL_Soundbar) dokumentiert die Herkunft). Zeilenumbrüche dürfen als `\n` geschrieben werden.
- **Aktualisierungsintervall**: wie oft die Soundbar gelesen wird (mindestens eine Minute).

Nutzen Sie dann **Verbindung testen**.

> Die Integration arbeitet **nur lokal** (HTTPS und UPnP im Heimnetz): kein Cloud-Konto. Im tiefen Standby ist die Soundbar nicht erreichbar.

## Verwendung

Das Gerät **JBL Soundbar** bietet einen Lautstärkeregler, einen Stummschalter und eine Ein/Aus-Taste. Die Soundbar kennt nur eine Umschalttaste und meldet ihren Zustand nicht: Die Taste schaltet sie aus oder wieder ein.

## Szenen und Dashboards

- **Auslöser**: _Lautstärke geändert_ (Variable `volume`) und _Soundbar online oder offline_ (Variable `online`).
- **Aktionen**: Lautstärke einstellen, Eingang wählen (HDMI, TV, Bluetooth), Klangmodus wählen (Smart, Bass, Atmos, Rear) und Ein/Aus umschalten.
- **Widget** _Soundbar-Fernbedienung_: Live-Lautstärke, konfigurierte Adresse und Tasten für Ein/Aus, Lautstärke und TV-Eingang.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-jbl-soundbar/issues).
