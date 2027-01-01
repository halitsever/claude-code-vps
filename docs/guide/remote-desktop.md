---
title: "RDP to an Ubuntu VPS: Remote Desktop"
description: "Connect to an Ubuntu VPS over RDP from Windows, Mac, Linux or a phone, run it through an SSH tunnel, and fix a closed port, a refused login or a black screen."
---

# Remote desktop over RDP

The server runs a full KDE Plasma session over RDP. It starts when you connect and keeps running when you disconnect, so windows are still where you left them next time.

## Clients

| Platform | Client |
| --- | --- |
| Windows | Remote Desktop Connection (`mstsc`), built in |
| macOS, iOS, iPadOS | Windows App (formerly Microsoft Remote Desktop) |
| Android | Windows App or aRDP |
| Linux | Remmina, or KRDC on KDE |

Connect to `<server-ip>:53389`, pick **Xorg** if xrdp asks for a session type, and log in with your workstation user and password.

## Over Tailscale

With [Tailscale](https://tailscale.com) on the server and on your computer, connect to `<tailscale-ip>:53389` instead. `sudo claude-vps tailscale` sets it up and can then close SSH and RDP to the internet, which stops the scanning altogether. See the [tailscale step](/guide/what-it-installs#_10-tailscale).

## Through an SSH tunnel

RDP is encrypted, but a port open to the internet still gets scanned. If you installed with `--rdp-private`, or you just prefer it, tunnel it:

```bash
ssh -N -L 13389:localhost:53389 dev@<server-ip>
```

The command works in PowerShell too, since Windows 10 and 11 come with an SSH client. Keep the window open, then connect your RDP client to `localhost:13389`. Nothing but SSH is exposed.

To close an RDP port you already opened:

```bash
sudo ufw delete allow 53389/tcp
```

## It does not connect, or the screen is black

Test the port from your own computer first. In PowerShell on Windows:

```powershell
Test-NetConnection <server-ip> -Port 53389
```

On macOS and Linux:

```bash
nc -vz <server-ip> 53389
```

| What you see | What to check |
| --- | --- |
| The port is closed | `sudo ss -tlnp \| grep xrdp` and `sudo ufw status` on the server, then the firewall in your provider's panel |
| The port is open, the login fails | xrdp wants the Linux password, not your SSH key. `sudo passwd <user>` sets a new one |
| Black screen, then a disconnect | The last line of `~/.xsession` has to be `exec startplasma-x11` |
| Black screen with an old session | `loginctl terminate-user $USER` ends it, with the programs in it |

The logs are in `~/.xsession-errors` and `/var/log/xrdp-sesman.log`. [Troubleshooting](/reference/troubleshooting) has the other errors.

## Display tips

- **Resolution** follows the client window. Resize, reconnect, done.
- **HiDPI**: set the scale in System Settings, Display. It sticks per user.
- **Slow link**: drop the color depth to 16 bit in your client, and turn off animations in System Settings, Workspace Behavior.
- **Clipboard** works both ways for text out of the box.

## One session per user

xrdp reconnects you to your running session. Logging in locally and over RDP at the same time as the same user does not work with Plasma. On a server that never happens, since there is no local display.

## Theme the desktop

The desktop is stock KDE Plasma. For a monochrome, terminal-style look across Plasma, Kvantum, Konsole, the login screen and the boot splash, install [HaltOS](https://projects.halit.org/haltos/) on top. It needs Plasma 6, so Ubuntu 25.04 or newer.
