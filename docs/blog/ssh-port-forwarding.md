---
title: "SSH Port Forwarding: Local, Remote and Dynamic Examples"
titleTemplate: false
description: "SSH port forwarding in one command: open a server port on your computer, show your own port on a server, or use a SOCKS proxy. With a command builder."
date: 2026-12-28
faq:
  - q: "What is SSH port forwarding?"
    a: "It sends the traffic of one port through an SSH connection. A program that only the server can reach then looks as if it ran on your own computer, or the other way round. It is also called an SSH tunnel."
  - q: "What is the difference between ssh -L and ssh -R?"
    a: "-L opens a port on your computer and leads to the server's side. -R opens a port on the server and leads to your side."
  - q: "Do I need to open the forwarded port in the firewall?"
    a: "No. Everything travels inside the SSH connection, so only the SSH port has to be open. The exception is -R with a port that other people should reach."
  - q: "How do I stop SSH port forwarding?"
    a: "Press Ctrl+C in the terminal where it runs. If you started it with -f, find it with pgrep -fl 'ssh -' and end it with kill and the number."
  - q: "Can SSH forward UDP?"
    a: "No, only TCP. For UDP you need a VPN such as WireGuard."
---

# SSH port forwarding: local, remote and dynamic

<p class="post-meta">Halit Sever · 28 December 2026</p>

SSH port forwarding leads a port through your SSH connection. The usual case is a web app that runs on a server on port 3000 and that you want to open on your own computer:

```bash
ssh -N -L 3000:localhost:3000 user@server
```

Leave it running and open `http://localhost:3000`. The app stays closed to the internet. `-N` means that you only want the tunnel, without a shell.

## Build your command

<SshForward />

## Local, remote or dynamic

| Type | Flag | Where the new port opens | Good for |
| --- | --- | --- | --- |
| Local | `-L` | Your computer | A web app or database on the server |
| Remote | `-R` | The server | Showing an app from your computer |
| Dynamic | `-D` | Your computer, as SOCKS proxy | Browsing from the server's address |

## Local forwarding: ssh -L

```text
ssh -N -L 5433:localhost:5432 user@server
          │    │         └ port of the program
          │    └ where it runs, seen from the server
          └ new port on your computer
```

The word in the middle is what people trip over. `localhost` there is the **server**, not your computer. If the database runs on another machine that only the server can reach, put its name there:

```bash
ssh -N -L 5433:db.internal:5432 user@server
psql -h localhost -p 5433 -U postgres
```

Only your own computer can use the new port. We checked with OpenSSH 10.5, which opened it on 127.0.0.1 and ::1 and nowhere else.

Several ports fit into one command:

```bash
ssh -N -L 3000:localhost:3000 -L 5433:localhost:5432 user@server
```

## Remote forwarding: ssh -R

This opens port 9000 on the server and leads it to port 3000 of your computer:

```bash
ssh -N -R 9000:localhost:3000 user@server
```

At first only the server itself can reach it, with `curl localhost:9000`. For everybody else, the server's administrator has to allow it in `/etc/ssh/sshd_config`, and then you ask for it with a star:

```text
GatewayPorts clientspecified
```

```bash
ssh -N -R '*:9000:localhost:3000' user@server
```

**ssh keeps quiet when this isn't allowed.** In our test with the default settings, the command with the star ran without a warning, and the port was still only open on 127.0.0.1. Check on the server with `ss -tln | grep 9000`.

Think twice before you open it to everybody. Anybody who finds the port is then on your computer's app.

## Dynamic forwarding: ssh -D

```bash
ssh -N -D 1080 user@server
```

Set `localhost:1080` as SOCKS5 proxy in your browser, and its traffic leaves from the server. In Firefox this is under **Settings > Network Settings > Manual proxy configuration**. Also turn on **Proxy DNS when using SOCKS v5** there, or your computer still looks up the names itself. For a quick test:

```bash
curl --socks5-hostname localhost:1080 https://example.com
```

## Keep it running

- **In the background:** `ssh -f -N -L 3000:localhost:3000 user@server`
- **Against drops when idle:** add `-o ServerAliveInterval=60`
- **Stop if the port can't be opened:** add `-o ExitOnForwardFailure=yes`. Without it, ssh connects anyway and you wonder why nothing answers.
- **With a short name:** save it in your [SSH config file](/blog/ssh-config).

Already logged in without the tunnel? Press Enter, then `~C`, and type `-L 3000:localhost:3000`. Newer versions of OpenSSH need `EnableEscapeCommandline yes` in the config for this.

## Errors

We caused each of these with OpenSSH 10.5:

| Message | What is wrong |
| --- | --- |
| `bind [127.0.0.1]:3000: Address already in use` | A program on your computer has the port. Take another number before the first colon |
| `open failed: connect failed: Connection refused` | The tunnel works, but no program answers on the other side. Is it running, on that port? |
| `open failed: administratively prohibited` | The server forbids it. Look for `AllowTcpForwarding` in its settings |
| `remote port forwarding failed for listen port 9000` | The port on the server is taken, or forwarding is forbidden |

If ssh asks for a password again or says `Permission denied`, the problem is the login and not the tunnel. Then see [SSH "Permission denied (publickey)"](/blog/ssh-permission-denied-publickey).

## FAQ

<Faq />

## Related

- [SSH port](/blog/ssh-port): the default, and how to change it without a lockout
- [SSH config file](/blog/ssh-config): examples, and a checker that shows which settings a host gets
- [Claude Code over SSH](/blog/claude-code-ssh): key-only login, tmux and port forwarding
- [Run Claude Code on a VPS](/guide/claude-code-vps): the whole setup by hand
