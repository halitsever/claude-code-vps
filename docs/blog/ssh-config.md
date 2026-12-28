---
title: "SSH Config File: Examples, Order and a Checker"
titleTemplate: false
description: "Set up the SSH config file on Linux, Mac or Windows. Paste yours to see which settings a host really gets, with examples for jump hosts and GitHub."
date: 2026-12-28
faq:
  - q: "Where is the SSH config file?"
    a: "On Linux and Mac it is ~/.ssh/config. On Windows it is C:\\Users\\YourName\\.ssh\\config, without .txt at the end. It does not exist until you create it."
  - q: "Can I put a password in the SSH config file?"
    a: "No. ssh has no setting for it and stops with 'Bad configuration option: password'. Use a key, and let ssh-agent remember its passphrase."
  - q: "Do I need to restart anything after a change?"
    a: "No. ssh reads the file each time it starts. Connections that are already open keep their old settings."
  - q: "What is the difference between ssh_config and sshd_config?"
    a: "ssh_config is for the computer you connect from, and sshd_config is for the server you connect to. Only sshd_config needs a restart of the SSH service."
  - q: "Why is a setting in my SSH config ignored?"
    a: "An earlier line set it first. ssh keeps the first value it finds, so a Host * block has to stand at the end of the file."
---

# SSH config file: set it up and check it

<p class="post-meta">Halit Sever · 28 December 2026</p>

The SSH config file gives a server a short name. Open `~/.ssh/config`, or create it, and add:

```text
Host web
  HostName 203.0.113.7
  User ubuntu
  Port 2222
  IdentityFile ~/.ssh/id_ed25519
```

Now `ssh web` replaces `ssh -p 2222 -i ~/.ssh/id_ed25519 ubuntu@203.0.113.7`. The name also works with `scp`, `rsync`, Git and VS Code.

## Check your file

Paste the file and type a host name to see which settings that host gets, and which lines have no effect:

<SshConfig />

It runs in your browser and sends nothing anywhere. We compared it with OpenSSH 10.5 on 1,600 random files, and both gave the same settings every time.

On your own computer, `ssh -G web` prints the final settings without connecting.

## Where the file is

| System | Path |
| --- | --- |
| Linux, Mac, WSL | `~/.ssh/config` |
| Windows | `C:\Users\YourName\.ssh\config` |
| All users of a computer | `/etc/ssh/ssh_config` |

On Linux and Mac, create it with the right permissions:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
touch ~/.ssh/config && chmod 600 ~/.ssh/config
```

On Windows, in PowerShell:

```powershell
mkdir -Force ~\.ssh
notepad $HOME\.ssh\config.
```

The dot at the end stops Notepad from adding `.txt`. WSL has a file of its own and doesn't read the one from Windows.

## The first value wins

This is the rule that surprises people. ssh reads the file from top to bottom, and the first value it finds for a setting stays. A later, more exact block can't change it:

```text
Host *
  User ubuntu

Host web
  User deploy     # ignored, ssh web logs in as ubuntu
```

Put single hosts at the top and `Host *` at the end. `IdentityFile` is an exception: ssh collects every key that applies and tries them in order.

## Examples to copy

**A server behind another server.** `ssh db` goes through `bastion` by itself:

```text
Host bastion
  HostName 203.0.113.7
  User ubuntu

Host db
  HostName 10.0.0.12
  User postgres
  ProxyJump bastion
```

**Two GitHub accounts.** Clone work repositories with `git clone git@github-work:company/repo.git`:

```text
Host github.com
  User git
  IdentityFile ~/.ssh/personal
  IdentitiesOnly yes

Host github-work
  HostName github.com
  User git
  IdentityFile ~/.ssh/work
  IdentitiesOnly yes
```

**Many servers with the same settings.** `%h` stands for the name you typed:

```text
Host web1 web2 db1
  HostName %h.example.com
  User deploy
```

**A web app on the server, opened on your computer.** While you are connected, `http://localhost:3000` shows port 3000 of the server:

```text
Host web
  LocalForward 3000 localhost:3000
```

**Connections that drop when you don't type.** Put this at the very end:

```text
Host *
  ServerAliveInterval 60
  ServerAliveCountMax 3
```

## The settings you will use

| Setting | What it does |
| --- | --- |
| `Host` | The name you type. `*` and `?` are wildcards, `!` excludes |
| `HostName` | The real address |
| `User` | Login name on the server |
| `Port` | Only needed if it isn't 22 |
| `IdentityFile` | Your private key, not the `.pub` file |
| `IdentitiesOnly yes` | Offers only that key. Helps against "Too many authentication failures" |
| `ProxyJump` | Goes through another host first |
| `ForwardAgent yes` | Lets the server use your keys. Only for servers you fully trust |

The names are not case sensitive, but the values are. Every option is in the [manual page](https://man.openbsd.org/ssh_config).

Many guides suggest `StrictHostKeyChecking no` to get rid of a question. It also switches off the warning when a server's key has changed. `accept-new` skips the question for new servers and keeps the warning:

```text
Host *
  StrictHostKeyChecking accept-new
```

## Errors

**Bad configuration option.** There is a typing error in the line it names, or your version doesn't know the setting. `UseKeychain` only exists on a Mac. If you share one file with Linux, put `IgnoreUnknown UseKeychain` above it.

**Bad owner or permissions.** The file must belong to you, and others may not write to it: `chmod 600 ~/.ssh/config`. In WSL, keep the file in your Linux home folder.

**Could not resolve hostname web.** ssh found no block for that name. Check the spelling, and that the file is called `config` and not `config.txt`. With `sudo ssh`, it reads the file of root.

**Permission denied (publickey).** The file works, but the server refused the key. [Find the cause from the output of ssh -v](/blog/ssh-permission-denied-publickey).

## FAQ

<Faq />

## Related

- [SSH port forwarding](/blog/ssh-port-forwarding): build the command for a tunnel
- [SSH port](/blog/ssh-port): the default, and how to change it without a lockout
- [SSH "Permission denied (publickey)"](/blog/ssh-permission-denied-publickey): find the cause and fix it
- [Claude Code over SSH](/blog/claude-code-ssh): key-only login, tmux and port forwarding
- [chmod 777](/blog/chmod-777): what it does, safer modes and how to undo it
- [Run Claude Code on a VPS](/guide/claude-code-vps): the whole setup by hand
