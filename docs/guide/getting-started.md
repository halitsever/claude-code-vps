---
title: "Claude Code VPS Setup: One Command for Ubuntu"
titleTemplate: false
description: "Set up Claude Code on a VPS with one command. Choose terminal only or a KDE desktop, copy the command for your Ubuntu 24.04 or 26.04 server, then log in."
faq:
  - q: "How much RAM does a VPS need for Claude Code?"
    a: "Anthropic asks for 4 GB or more. That is enough in the terminal. With a KDE desktop, 8 GB and 4 vCPU are comfortable."
  - q: "Do I need a GPU to run Claude Code on a VPS?"
    a: "No. The model runs at Anthropic. The server only runs the claude program, your code and the commands Claude starts."
  - q: "Can I use the free Claude plan?"
    a: "No. Claude Code needs a Pro, Max, Ultra, Team, Enterprise or Console account."
  - q: "Can I log in without a browser on the server?"
    a: "Yes. Run claude, press c to copy the login link, open it on your own computer or phone, sign in and paste the code back into the terminal."
---

# Set up Claude Code on an Ubuntu server with one command

Choose what you want on the server and copy the command. It installs Claude Code for a normal user, turns on the firewall and lets Claude keep working in tmux after you disconnect.

<SetupCommand />

Do you only want the `claude` program, on a server that is already set up? Then run `curl -fsSL https://claude.ai/install.sh | bash` as your normal user. [Install Claude Code on Linux](/blog/install-claude-code-linux) has the other ways, for Debian, Fedora, Alpine and Arch too.

## What you get

claude-vps turns a fresh Ubuntu server into the machine I run Claude Code on: a sudo user, key-only SSH, a firewall, a KDE Plasma desktop you reach over RDP, Docker, Chrome, and Claude Code itself with my settings, hooks and KDE layout already applied.

## What you need

| | |
| --- | --- |
| **OS** | Ubuntu 24.04 LTS or newer (26.04 is what I run) |
| **CPU / RAM** | 2 vCPU and 4 GB is the floor for Plasma. 4 vCPU / 8 GB feels like a real desktop |
| **Disk** | 25 GB or more |
| **Access** | Root over SSH, ideally with your SSH key already on the box |
| **Arch** | amd64 and arm64 both get everything |

You also need a paid Claude plan or an Anthropic API key to log in to Claude Code.

This prints what your server has:

```bash
grep PRETTY_NAME /etc/os-release; uname -m; nproc; free -h; df -h /
```

Look at the version, the architecture (`x86_64` or `aarch64`), the number of CPUs, the `total` memory and the free disk space.

## Install everything

SSH in as root (or a user with sudo) and run:

```bash
curl -fsSL https://raw.githubusercontent.com/halitsever/claude-code-vps/main/install.sh | sudo bash
```

It clones this repo to `/opt/claude-vps` and runs `claude-vps setup`. You get asked two things: the username for your workstation and a password for it (used for sudo and the RDP login). Leave the password empty and one is generated and shown at the end.

To skip the questions, pass options after `bash -s --`:

```bash
curl -fsSL https://raw.githubusercontent.com/halitsever/claude-code-vps/main/install.sh \
  | sudo bash -s -- --user dev --timezone Europe/Istanbul --ntfy-topic my-secret-topic --yes
```

Every option is listed in the [CLI reference](/reference/cli).

::: tip Try it first
`--dry-run` downloads the scripts to `/opt/claude-vps` and prints every step without running it.
:::

## When it finishes

You get a summary like this:

```text
  Done.

  SSH        ssh dev@203.0.113.7
  Desktop    RDP to 203.0.113.7:53389 as dev
  Claude     ssh in, run tmux, then claude and follow the login link
  Updates    claude-vps sync   (or: claude-vps autosync on)
```

1. **Log in over SSH** as the new user. Root's SSH keys were copied over, so the same key works.
2. **Start Claude Code** inside tmux and log in. See [Run Claude Code on a remote server](/guide/claude-code).
3. **Open the desktop** with any RDP client. See [Remote desktop](/guide/remote-desktop).

## Using your own config

Out of the box the server gets my KDE and Claude config from `dotfiles/home`. To use yours, fork the repo, run `claude-vps capture` on your own machine, push, and point the installer at the fork:

```bash
curl -fsSL https://raw.githubusercontent.com/<you>/claude-code-vps/main/install.sh \
  | sudo CLAUDE_VPS_REPO=https://github.com/<you>/claude-code-vps.git bash
```

[Keeping config in sync](/guide/sync) covers the whole loop.

## If something goes wrong

- **`only Ubuntu is supported`**: the script stops on Debian and other systems. Install Claude Code [by hand](/blog/install-claude-code-linux) there.
- **`Run this as root`**: add `sudo` before `bash`, as in the command above.
- **`leaving password login on`**: the server had no SSH key. Add one with `ssh-copy-id`, then run the command again to turn password login off.
- **`claude: command not found`**: log out and in again as the new user, not as root. [Troubleshooting](/reference/troubleshooting) has more.

You can run the command again at any time. Steps that are already done are skipped.

## FAQ

<Faq />
