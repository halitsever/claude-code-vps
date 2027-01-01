---
title: "Ubuntu-Remote-Desktop per RDP auf dem VPS"
description: "Ubuntu-VPS per RDP von Windows, Mac, Linux oder Handy steuern, auch durch einen SSH-Tunnel. Mit Lösungen für geschlossenen Port und schwarzen Bildschirm."
---

# Remote-Desktop über RDP

Auf dem Server läuft eine vollständige KDE-Plasma-Sitzung, die du per RDP erreichst. Sie startet, wenn du dich verbindest, und läuft weiter, wenn du dich trennst. Beim nächsten Mal sind alle Fenster noch da, wo du sie gelassen hast.

## Clients

| Plattform | Client |
| --- | --- |
| Windows | Remotedesktopverbindung (`mstsc`), schon eingebaut |
| macOS, iOS, iPadOS | Windows App (früher Microsoft Remote Desktop) |
| Android | Windows App oder aRDP |
| Linux | Remmina, unter KDE auch KRDC |

Verbinde dich mit `<server-ip>:53389`. Fragt xrdp nach dem Sitzungstyp, wähle **Xorg**. Melde dich mit deinem Benutzer und Passwort an.

## Von Windows verbinden

1. Drücke `Win + R`, gib `mstsc` ein und drücke Enter.
2. Trage bei „Computer“ `<server-ip>:53389` ein. Der Port muss dabeistehen, weil der Installer nicht den Standardport 3389 nimmt.
3. Beim ersten Mal warnt Windows vor dem Zertifikat. xrdp erstellt es selbst. Prüfe die Adresse und mach dann weiter.
4. Wähle im xrdp-Fenster **Xorg** und melde dich mit Benutzer und Passwort des Servers an. Ein SSH-Schlüssel hilft hier nicht.

## Über einen SSH-Tunnel

RDP ist verschlüsselt, aber ein offener Port wird trotzdem ständig gescannt. Hast du mit `--rdp-private` installiert, oder ist dir das einfach lieber, dann tunnel die Verbindung:

```bash
ssh -N -L 13389:localhost:53389 dev@<server-ip>
```

Der Befehl läuft auch in der PowerShell, denn Windows 10 und 11 bringen einen SSH-Client mit. Lass das Fenster offen. Verbinde deinen RDP-Client danach mit `localhost:13389`. Von außen ist nur SSH erreichbar.

So schließt du einen RDP-Port, den du schon geöffnet hast:

```bash
sudo ufw delete allow 53389/tcp
```

## Keine Verbindung oder schwarzer Bildschirm

Teste zuerst den Port von deinem eigenen Rechner aus. Unter Windows in der PowerShell:

```powershell
Test-NetConnection <server-ip> -Port 53389
```

Unter macOS und Linux:

```bash
nc -vz <server-ip> 53389
```

| Was du siehst | Was du prüfst |
| --- | --- |
| Der Port ist zu | Auf dem Server `sudo ss -tlnp \| grep xrdp` und `sudo ufw status`, danach die Firewall beim Anbieter |
| Der Port ist offen, die Anmeldung scheitert | xrdp will das Linux-Passwort. `sudo passwd <user>` setzt ein neues |
| Schwarzer Bildschirm, dann Abbruch | Die letzte Zeile von `~/.xsession` muss `exec startplasma-x11` sein |
| Schwarzer Bildschirm bei einer alten Sitzung | `loginctl terminate-user $USER` beendet sie samt den Programmen darin |

Die Logs liegen in `~/.xsession-errors` und `/var/log/xrdp-sesman.log`. Weitere Fehler stehen unter [Fehlerbehebung](/de/reference/troubleshooting).

## Tipps zur Anzeige

- **Auflösung**: richtet sich nach dem Client-Fenster. Fenstergröße ändern, neu verbinden, fertig.
- **HiDPI**: Skalierung in den Systemeinstellungen unter Anzeige einstellen. Sie bleibt pro Benutzer gespeichert.
- **Langsame Verbindung**: im Client die Farbtiefe auf 16 Bit senken und in den Systemeinstellungen unter Arbeitsbereich die Animationen abschalten.
- **Zwischenablage**: Text lässt sich ohne weitere Einrichtung in beide Richtungen kopieren.

## Eine Sitzung pro Benutzer

xrdp verbindet dich wieder mit deiner laufenden Sitzung. Mit demselben Benutzer gleichzeitig lokal und per RDP angemeldet zu sein, klappt mit Plasma nicht. Auf einem Server passiert das nie, weil es keinen lokalen Bildschirm gibt.
