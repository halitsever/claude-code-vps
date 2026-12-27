---
title: "Install Google Chrome on Ubuntu 26.04 and 24.04 (Terminal)"
titleTemplate: false
description: "Install Google Chrome on Ubuntu 26.04 or 24.04 with two commands, on amd64 or arm64. Checked against the 26.04 archive. Plus updates, apt errors and removal."
date: 2026-11-28
faq:
  - q: "Does Google Chrome work on Ubuntu 26.04?"
    a: "Yes. The same .deb installs on 26.04 and 24.04. All 30 packages that Chrome 159 depends on are in the 26.04 archive, checked on 27 December 2026, so apt can install it without extra repositories."
  - q: "Is Google Chrome in Ubuntu's own repositories?"
    a: "No. Chrome comes from Google's apt repository at dl.google.com. Ubuntu's chromium-browser package installs Chromium as a snap, which is a different browser build."
  - q: "How do I install Chrome on Ubuntu from the terminal?"
    a: "Download Google's .deb with wget and install it with sudo apt install ./google-chrome-stable_current_amd64.deb (arm64 on ARM machines). apt pulls in the dependencies, and the package adds Google's repository so later versions come with apt upgrade."
  - q: "Can I install Chrome on Ubuntu Server without a desktop?"
    a: "Yes. The google-chrome-stable package installs on a server without a desktop and runs with --headless. A desktop is only needed when you want to see and click the browser."
  - q: "Is there Google Chrome for ARM64 Linux?"
    a: "Yes. Google's apt repository lists google-chrome-stable for both amd64 and arm64, and the arm64 .deb downloads from the same place, checked on 27 December 2026. Older guides that say Chrome has no ARM64 Linux build are out of date."
  - q: "How do I see which Chrome version is the latest on Ubuntu?"
    a: "Run sudo apt update, then apt-cache policy google-chrome-stable. Installed is what you have, Candidate is the newest version in Google's repository."
  - q: "How do I reinstall Chrome on Ubuntu?"
    a: "sudo apt install --reinstall google-chrome-stable replaces the program files and keeps your profile. To start from a clean profile as well, move ~/.config/google-chrome out of the way first."
  - q: "Why does apt say Chrome's repository is configured multiple times?"
    a: "Two files in /etc/apt/sources.list.d point at dl.google.com, usually google-chrome.sources from the package and a file you added by hand from an older guide. Keep google-chrome.sources and delete the other one."
---

# How to install Google Chrome on Ubuntu 26.04 and 24.04

<p class="post-meta">Halit Sever · 28 November 2026, updated 27 December 2026</p>

Google Chrome is not in Ubuntu's archive, and Ubuntu's `chromium-browser` package installs Chromium as a snap. To get Chrome itself you install Google's `.deb` or add Google's apt repository. The commands are the same on Ubuntu 24.04 and 26.04, on a desktop and on a server with no desktop at all. The two lines below install it on either architecture:

```bash
wget "https://dl.google.com/linux/direct/google-chrome-stable_current_$(dpkg --print-architecture).deb"
sudo apt install "./google-chrome-stable_current_$(dpkg --print-architecture).deb"
```

## Ubuntu 26.04: what is different

Nothing in the commands. Ubuntu 26.04 renamed no package that Chrome needs beyond what 24.04 had already changed. I compared the dependency list of Chrome 159.0.8154.112 with the package lists of both releases on 27 December 2026:

| | Ubuntu 24.04 | Ubuntu 26.04 |
|---|---|---|
| Dependencies found | 30 of 30 | 30 of 30 |
| `libc6` (Chrome needs 2.25) | 2.39 | 2.43 |
| `libnss3` (needs 3.35) | 3.98 | 3.120 |
| `libgtk-3-0` | `libgtk-3-0t64` | `libgtk-3-0t64` |

Some libraries have `t64` at the end of their name on both releases. That matters if you follow an old guide that lists them by hand, such as `apt install libgtk-3-0 libasound2`. With `apt install ./file.deb` you don't have to care: the new packages say they provide the old names, and apt picks them.

claude-code-vps installs Chrome on every server, for the KDE desktop you reach over RDP and for Claude Code's browser tools. The rest of this post covers what those two lines do, the apt repository route it uses, and what to do when updating, reinstalling or removing Chrome goes wrong.

## Option 1: the .deb from Google

```bash
wget https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo apt install ./google-chrome-stable_current_amd64.deb
```

`apt install ./file.deb` pulls in the dependencies that `dpkg -i` would leave missing. If you already ran `dpkg -i` and it stopped on missing dependencies, `sudo apt --fix-broken install` finishes the job.

The file is about 152 MB for amd64 and 142 MB for arm64. On an ARM machine, swap `amd64` for `arm64` in both lines, or use the `$(dpkg --print-architecture)` version above.

On the Ubuntu desktop you can also download the file from google.com/chrome in Firefox: pick the 64-bit `.deb` for Debian/Ubuntu, then run `sudo apt install ~/Downloads/google-chrome-stable_current_amd64.deb`.

Installing the package also sets up Google's repository (next section), so later versions come in through `apt upgrade`.

## Option 2: Google's apt repository (what claude-code-vps runs)

From the `apps` step in [`lib/setup.sh`](https://github.com/halitsever/claude-code-vps/blob/main/lib/setup.sh):

```bash
sudo install -d -m 755 /etc/apt/keyrings
curl -fsSL https://dl.google.com/linux/linux_signing_key.pub \
  | sudo gpg --dearmor --yes -o /etc/apt/keyrings/google-chrome.gpg

sudo tee /etc/apt/sources.list.d/google-chrome.sources <<'EOF'
Types: deb
URIs: https://dl.google.com/linux/chrome/deb/
Suites: stable
Components: main
Architectures: amd64
Signed-By: /etc/apt/keyrings/google-chrome.gpg
EOF

sudo apt-get update
sudo apt-get install -y google-chrome-stable
```

This uses the deb822 `.sources` format that Ubuntu 24.04 and later use for their own sources, and a key that only this repository trusts. It installs straight from apt, with no file to download first.

Once the package is installed, it takes this file over. Its install script writes its own `/etc/apt/sources.list.d/google-chrome.sources`, marked "THIS FILE IS AUTOMATICALLY CONFIGURED", pointing at `https://dl.google.com/linux/chrome-stable/deb/` with the key in `/usr/share/keyrings/google-chrome.gpg`. A daily job in `/etc/cron.daily/google-chrome` refreshes the key. It also removes an old-style `google-chrome.list` if one is there. Both URLs serve the same packages, so nothing breaks, but edits you make to that file do not last.

## ARM64 servers

Google's repository index lists `google-chrome-stable` for both `amd64` and `arm64`, checked on 27 December 2026. On an ARM64 server, set `Architectures: arm64` in the source file, or download `google-chrome-stable_current_arm64.deb`.

claude-code-vps installs Chrome on both amd64 and arm64, and writes the server's architecture into the `Architectures:` line for you.

## Beta, Dev and Canary

The same repository carries four channels, each as its own package:

| Package | Version on 27 December 2026 |
|---|---|
| `google-chrome-stable` | 159.0.8154.112 |
| `google-chrome-beta` | 161.0.8219.4 |
| `google-chrome-unstable` (Dev) | 162.0.8222.0 |
| `google-chrome-canary` | 162.0.8241.0 |

`sudo apt install google-chrome-beta` installs Beta next to Stable rather than replacing it.

## Check the version and update Chrome

```bash
google-chrome --version
sudo apt update
apt-cache policy google-chrome-stable
```

`apt-cache policy` shows the version you have next to the newest one in Google's repository. On the machine I checked this on, on 9 December:

```text
google-chrome-stable:
  Installed: 157.0.8103.78-1
  Candidate: 159.0.8154.58-1
```

To update Chrome alone, without upgrading everything else:

```bash
sudo apt install --only-upgrade google-chrome-stable
```

Restart Chrome afterwards. A running Chrome keeps the old version until it is closed.

## Make Chrome the default browser

```bash
xdg-settings set default-web-browser google-chrome.desktop
xdg-settings get default-web-browser
```

GNOME and KDE also have the setting under Default Applications.

## When something goes wrong

**Repository "configured multiple times".** `apt update` warns that a target is configured multiple times when two files list Chrome's repository. This happens after following an older guide that added `google.list` or a similar file by hand. Find them:

```bash
grep -rl dl.google.com /etc/apt/sources.list.d/
```

Keep `google-chrome.sources` and delete the other file.

**NO_PUBKEY or signature errors.** The key file is missing or outdated. Reinstalling the package writes `/usr/share/keyrings/google-chrome.gpg` again:

```bash
sudo apt install --reinstall google-chrome-stable
```

If apt refuses to update at all, download the `.deb` from Option 1 and install it over the top.

**Chrome will not start or crashes on start.** Reinstall the package with the command above. That keeps your profile. If it still fails, start once with a fresh profile and see if the problem goes away:

```bash
mv ~/.config/google-chrome ~/.config/google-chrome.bak
google-chrome
```

## Running Chrome headless

On a server without a desktop, Chrome runs in headless mode:

```bash
google-chrome --headless --screenshot=/tmp/page.png --window-size=1280,800 https://example.com
google-chrome --headless --dump-dom https://example.com > page.html
```

For tools that drive Chrome over the DevTools protocol, such as Playwright or Puppeteer, start it with `--remote-debugging-port=9222`, or let the tool start Chrome itself by pointing it at `/usr/bin/google-chrome`.

## Chrome for Claude Code on a server

Claude Code's [Chrome integration](https://code.claude.com/docs/en/chrome) works with Google Chrome through the Claude in Chrome extension. Start Claude Code with `claude --chrome`, or run `/chrome` inside a session. It needs a `/login` sign-in, not an API key.

On Linux, Claude Code writes a native messaging host file to `~/.config/google-chrome/NativeMessagingHosts/com.anthropic.claude_code_browser_extension.json`, and Chrome reads it on startup. If the extension is not detected the first time, restart Chrome.

The extension runs in a normal Chrome window, so on a server you need a desktop to open it. On claude-code-vps that is the KDE Plasma session over RDP: connect with any RDP client to port 53389, open Chrome there, install the extension, and Claude Code running in Konsole or in tmux as the same user can use it. See [Remote desktop](/guide/remote-desktop).

## Uninstall Chrome from Ubuntu

```bash
sudo apt purge google-chrome-stable
sudo rm -f /etc/apt/keyrings/google-chrome.gpg
```

`apt purge` also deletes the package's repository file and its key in `/usr/share/keyrings`. `apt remove` leaves both in place so a later reinstall still gets updates. The key in `/etc/apt/keyrings` only exists if you used Option 2 or claude-code-vps, and no package owns it, so the second line removes it by hand.

Your profile, bookmarks and passwords are in `~/.config/google-chrome` and the cache in `~/.cache/google-chrome`. Remove both only if you do not want them back.

## FAQ

<Faq />

## Related

- [Install Docker on Ubuntu Server](/blog/install-docker-ubuntu-server): the rest of the `apps` step
- [Install Claude Code on Linux](/blog/install-claude-code-linux): native installer, apt and npm
- [Claude Code channels](/blog/claude-code-channels): message a running session from Telegram or Discord
- [Remote desktop](/guide/remote-desktop): reaching the server's desktop from any OS
- [What gets installed](/guide/what-it-installs): every setup step
