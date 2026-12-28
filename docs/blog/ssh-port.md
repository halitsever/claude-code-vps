---
title: "SSH Port: Default 22, and How to Change It Safely"
titleTemplate: false
description: "The default SSH port is 22, over TCP. Connect to another port, see which one a server uses, and get the exact commands to change it without a lockout."
date: 2026-12-28
faq:
  - q: "What port does SSH use?"
    a: "SSH uses TCP port 22 unless somebody changed it. SFTP and scp run over the same connection, so they use port 22 too."
  - q: "Is SSH port 22 TCP or UDP?"
    a: "TCP. OpenSSH doesn't use UDP, so a firewall rule for TCP is enough. mosh is a different program: it logs in over SSH and then switches to UDP ports 60000 to 61000."
  - q: "Is SSH port 22 or 23?"
    a: "22. Port 23 belongs to Telnet, the older login program that sends everything unencrypted, passwords included."
  - q: "Can SSH run on port 443?"
    a: "Yes, if no web server uses the port on that machine. It helps in networks that only let web traffic out. GitHub offers it at ssh.github.com on port 443."
  - q: "Should I change the SSH port?"
    a: "It keeps most automatic login attempts out of your log, but anybody who scans the server still finds the port. Switch off password login first, because that is what stops the attacks."
---

# SSH port: default 22, and how to change it

<p class="post-meta">Halit Sever · 28 December 2026</p>

The default SSH port is **22**, over TCP. You only need to name a port if the server uses another one:

```bash
ssh -p 2222 user@server
scp -P 2222 file.txt user@server:
sftp -P 2222 user@server
rsync -e 'ssh -p 2222' file.txt user@server:
```

Mind the letters. `ssh` takes a small `-p`, while `scp` and `sftp` take a capital `-P`. In an address, Git wants the port like this: `ssh://git@server:2222/repo.git`.

To stop typing it, put the port in your [SSH config file](/blog/ssh-config):

```text
Host web
  HostName 203.0.113.7
  Port 2222
```

## Change the port

Pick a port and your system. The commands keep port 22 open until the new one works, so you don't lock yourself out:

<SshPort />

If your provider has its own firewall (security group, cloud firewall), open the new port there first. The commands can't do that for you.

If the last step says that the ufw rule doesn't exist, it was added by name. Use `sudo ufw delete allow OpenSSH`.

### Why Ubuntu needs an extra command

Since version 22.10, systemd holds the SSH port on Ubuntu and starts the server when somebody connects. In 24.04 and later it reads the port from the SSH settings, but only at `systemctl daemon-reload`. If you just run `systemctl restart ssh`, the server stays on port 22. [Ubuntu explains the change here](https://discourse.ubuntu.com/t/sshd-now-uses-socket-based-activation-ubuntu-22-10-and-later/30189).

### Two Port lines add up

For most SSH settings the first line wins. `Port` is different: the server listens on every port it finds. We put one port in the main file and one in `sshd_config.d`, and it answered on both:

```text
Server listening on 127.0.0.1 port 22122.
Server listening on 127.0.0.1 port 22022.
```

So if port 22 stays open after a change, look for a second `Port` line:

```bash
sudo grep -rn '^Port' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
```

## Find out which port a server uses

On the server:

```bash
sudo ss -tlnp | grep -E 'ssh|systemd'
```

From your computer, ask a port whether SSH is behind it:

```bash
ssh-keyscan -p 2222 server
```

A line such as `# server:2222 SSH-2.0-OpenSSH_10.2` means yes. If you can't get in at all, your provider's web console shows the port with the first command.

## Which port to pick

| Port | Good idea? |
| --- | --- |
| 22 | Fine with key-only login |
| 2222 | Easy to remember, but scanners try it too |
| 1024 to 32767 | Yes, if nothing else uses it |
| 32768 to 60999 | Better not. Linux gives these to outgoing connections |
| 443 | Only without a web server, for networks that block other ports |

A new port makes the log quieter, and that is all it does. What protects the server is login with a key only. Put this in `/etc/ssh/sshd_config.d/00-keys.conf`, but only after your key works:

```text
PasswordAuthentication no
KbdInteractiveAuthentication no
```

Better still, don't show SSH to the internet at all and use a private network such as [Tailscale](/blog/claude-code-ssh).

## When the port doesn't answer

**Connection refused** means that the server is there, but nothing listens on this port. Check that SSH runs, and that you use the right number.

**Connection timed out** means that no answer came. A firewall drops the connection, or the address is wrong. Look at the provider's firewall first, then at `sudo ufw status`.

**Permission denied (publickey)** means that the port is fine. [The key is the problem](/blog/ssh-permission-denied-publickey).

**On Fedora or RHEL, SSH doesn't start after the change.** SELinux only lets it use known ports. Run the `semanage` line from above and start it again.

If fail2ban runs on the server, tell it the new port too, or its bans only cover port 22: add `port = 2222` under `[sshd]` in `/etc/fail2ban/jail.local`.

## Port forwarding is something else

With forwarding you reach another port through the SSH connection. This opens port 3000 of the server at `http://localhost:3000` on your computer, without opening it in a firewall:

```bash
ssh -L 3000:localhost:3000 user@server
```

It works with any SSH port. Add `-p` if yours isn't 22. The [port forwarding guide](/blog/ssh-port-forwarding) builds the command for other cases.

## FAQ

<Faq />

## Related

- [SSH config file](/blog/ssh-config): examples, and a checker that shows which settings a host gets
- [SSH "Permission denied (publickey)"](/blog/ssh-permission-denied-publickey): find the cause and fix it
- [Claude Code over SSH](/blog/claude-code-ssh): key-only login, tmux and port forwarding
- [Run Claude Code on a VPS](/guide/claude-code-vps): the whole setup by hand
