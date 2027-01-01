---
title: "Escritorio remoto en Ubuntu por RDP (VPS)"
description: "Entra por RDP al escritorio de un VPS Ubuntu desde Windows, Mac, Linux o el móvil, también por un túnel SSH, y arregla un puerto cerrado o la pantalla negra."
---

# Escritorio remoto por RDP

El servidor tiene una sesión completa de KDE Plasma a la que entras por RDP. Se inicia cuando te conectas y sigue abierta cuando te desconectas, así que la próxima vez encuentras las ventanas donde las dejaste.

## Clientes

| Plataforma | Cliente |
| --- | --- |
| Windows | Conexión a Escritorio remoto (`mstsc`), viene con el sistema |
| macOS, iOS, iPadOS | Windows App (antes Microsoft Remote Desktop) |
| Android | Windows App o aRDP |
| Linux | Remmina, o KRDC en KDE |

Conéctate a `<server-ip>:53389`. Si xrdp te pide un tipo de sesión, elige **Xorg**, y entra con tu usuario y contraseña.

## Conectarse desde Windows

1. Pulsa `Win + R`, escribe `mstsc` y pulsa Intro.
2. En «Equipo» escribe `<server-ip>:53389`. El puerto hace falta porque el instalador no usa el 3389 habitual.
3. La primera vez, Windows avisa sobre el certificado. Lo crea el propio xrdp. Comprueba la dirección y continúa.
4. En la ventana de xrdp elige **Xorg** y entra con el usuario y la contraseña del servidor. Aquí no sirve una clave SSH.

## Por un túnel SSH

RDP va cifrado, pero un puerto abierto a internet recibe escaneos igualmente. Si instalaste con `--rdp-private`, o simplemente lo prefieres, usa un túnel:

```bash
ssh -N -L 13389:localhost:53389 dev@<server-ip>
```

El comando también funciona en PowerShell, porque Windows 10 y 11 traen un cliente SSH. Deja la ventana abierta. Después conecta tu cliente RDP a `localhost:13389`. Lo único expuesto a internet es SSH.

Para cerrar un puerto RDP que ya abriste:

```bash
sudo ufw delete allow 53389/tcp
```

## No conecta o la pantalla sale negra

Prueba primero el puerto desde tu ordenador. En Windows, con PowerShell:

```powershell
Test-NetConnection <server-ip> -Port 53389
```

En macOS y Linux:

```bash
nc -vz <server-ip> 53389
```

| Lo que ves | Lo que hay que revisar |
| --- | --- |
| El puerto está cerrado | `sudo ss -tlnp \| grep xrdp` y `sudo ufw status` en el servidor, y después el cortafuegos del proveedor |
| El puerto está abierto, pero no acepta el acceso | xrdp pide la contraseña de Linux. `sudo passwd <user>` pone una nueva |
| Pantalla negra y luego se corta | La última línea de `~/.xsession` debe ser `exec startplasma-x11` |
| Pantalla negra con una sesión antigua | `loginctl terminate-user $USER` la cierra, con sus programas |

Los registros están en `~/.xsession-errors` y `/var/log/xrdp-sesman.log`. Los demás errores están en [Solución de problemas](/es/reference/troubleshooting).

## Consejos de pantalla

- **Resolución**: se ajusta a la ventana del cliente. Cambia el tamaño y vuelve a conectarte.
- **HiDPI**: ajusta la escala en Preferencias del sistema, Pantalla. Se guarda para cada usuario.
- **Conexión lenta**: baja la profundidad de color a 16 bits en el cliente y desactiva las animaciones en Preferencias del sistema, Comportamiento del espacio de trabajo.
- **Portapapeles**: el texto se copia en los dos sentidos sin configurar nada.

## Una sesión por usuario

xrdp te vuelve a conectar a la sesión que ya tienes abierta. Con Plasma no se puede entrar a la vez en local y por RDP con el mismo usuario. En un servidor eso no pasa, porque no tiene pantalla local.
