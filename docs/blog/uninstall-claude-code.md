---
title: "Uninstall Claude Code Completely (Mac, Windows, Linux)"
titleTemplate: false
description: "How to uninstall Claude Code on Mac, Windows and Linux: the right command for each install, how to log out first, and the settings and cache folders it leaves."
date: 2026-12-27
faq:
  - q: "How do I uninstall Claude Code?"
    a: "Use the command that matches the install. For the native installer on Mac or Linux, delete ~/.local/bin/claude and ~/.local/share/claude. For npm, run npm uninstall -g @anthropic-ai/claude-code. For Homebrew, run brew uninstall --cask claude-code. For WinGet, run winget uninstall Anthropic.ClaudeCode."
  - q: "Is there a claude uninstall command?"
    a: "Not in version 2.1.355: claude --help lists no uninstall command, and Anthropic's setup docs remove the files instead. Some guides and AI answers still suggest it."
  - q: "Does uninstalling Claude Code delete my settings and chats?"
    a: "No. Settings, session transcripts and MCP servers stay in ~/.claude and ~/.claude.json until you delete them. That is useful if you plan to reinstall."
  - q: "Does uninstalling Claude Code cancel my subscription?"
    a: "No. Removing the program from your computer does not change your plan. Billing is managed in your claude.ai account."
  - q: "Why does claude still run after I uninstalled it?"
    a: "There is a second install, or an old shell alias. Run which -a claude on Mac and Linux, or where.exe claude on Windows, and remove what it lists."
---

# How to uninstall Claude Code completely

<p class="post-meta">Halit Sever · 27 December 2026</p>

Which command removes Claude Code depends on how you installed it. Find your install first, then run the matching command. Settings and chats stay on disk until you delete them yourself.

The commands come from [Anthropic's setup docs](https://code.claude.com/docs/en/setup#uninstall-claude-code), read on 27 December 2026. The leftover folders and sizes further down are from my own Mac.

## Find out how it was installed

On Mac and Linux:

```bash
which -a claude
ls -la ~/.local/bin/claude
npm -g ls @anthropic-ai/claude-code
brew list --cask | grep claude-code
```

On Windows, in PowerShell:

```powershell
where.exe claude
```

| What you see | Installed with |
| --- | --- |
| `~/.local/bin/claude` | Native installer |
| `%USERPROFILE%\.local\bin\claude.exe` | Native installer on Windows |
| npm lists the package | npm |
| brew lists the cask | Homebrew |
| `/usr/bin/claude` | apt, dnf or apk |

More than one can be true. Remove each of them.

## Log out first

If you are leaving this computer for good, type `/logout` inside Claude Code, or run this in the shell:

```bash
claude auth logout
```

Do it before you delete anything. On a Mac the login is kept in the Keychain, so deleting `~/.claude` does not remove it.

## Uninstall Claude Code on Mac

For the native installer:

```bash
rm -f ~/.local/bin/claude
rm -rf ~/.local/share/claude
```

For Homebrew, use the cask you installed:

```bash
brew uninstall --cask claude-code
brew uninstall --cask claude-code@latest   # if you chose the latest channel
```

## Uninstall Claude Code on Windows

For the native installer, in PowerShell:

```powershell
Remove-Item -Path "$env:USERPROFILE\.local\bin\claude.exe" -Force
Remove-Item -Path "$env:USERPROFILE\.local\share\claude" -Recurse -Force
```

For WinGet:

```powershell
winget uninstall Anthropic.ClaudeCode
```

In WSL, follow the Linux steps inside the distribution.

## Uninstall Claude Code on Linux

The native installer uses the same two paths as on a Mac:

```bash
rm -f ~/.local/bin/claude
rm -rf ~/.local/share/claude
```

For apt on Ubuntu or Debian, remove the package and its repository:

```bash
sudo apt remove claude-code
sudo rm /etc/apt/sources.list.d/claude-code.list /etc/apt/keyrings/claude-code.asc
```

For dnf on Fedora or RHEL:

```bash
sudo dnf remove claude-code
sudo rm /etc/yum.repos.d/claude-code.repo
```

## Uninstall the npm package

```bash
npm uninstall -g @anthropic-ai/claude-code
```

If you use nvm, global packages belong to one Node version. Run it with the version you installed Claude Code under.

## `claude uninstall` is not a listed command

Some guides, and Google's AI answer when I checked, tell you to run `claude uninstall`. In version 2.1.355, `claude --help` lists `install`, `update`, `doctor` and `purge`, but no `uninstall`. Use the commands above.

`claude purge` sounds similar and does something else: it deletes the saved data of one project and leaves the program in place. Add `--dry-run` to see the list first.

## What is left behind

Removing the program does not touch your data. These are the folders on my Mac, where I use Claude Code every day:

| Path | Holds | Size on my Mac |
| --- | --- | --- |
| `~/.claude` | Settings, skills, session transcripts | 6.1 GB |
| `~/.claude.json` | MCP servers, per-project state | One file |
| `~/.local/share/claude` | The program, a few versions | 965 MB |
| `~/Library/Caches/claude-cli-nodejs` | Logs per project | 4 MB |
| `~/.cache/claude`, `~/.local/state/claude` | Download and lock files | Empty |

Almost all of the 6.1 GB is `~/.claude/projects`, the transcripts of past sessions. If you only want the disk space back, you can delete old sessions there and keep Claude Code. The last two rows are not in Anthropic's uninstall steps. They are small, but they are what remains if you want nothing left.

## Delete settings and chats too

::: warning
This cannot be undone. It deletes your settings, MCP servers, skills and every saved session. Copy `~/.claude` somewhere first if you might come back.
:::

On Mac and Linux:

```bash
rm -rf ~/.claude ~/.claude.json
rm -rf ~/.cache/claude ~/.local/state/claude
rm -rf ~/Library/Caches/claude-cli-nodejs   # Mac only
```

On Windows:

```powershell
Remove-Item -Path "$env:USERPROFILE\.claude" -Recurse -Force
Remove-Item -Path "$env:USERPROFILE\.claude.json" -Force
```

The VS Code extension, the JetBrains plugin and the desktop app write to `~/.claude` as well. Uninstall them first, or the folder comes back.

A project can also have its own `.claude` folder and `.mcp.json`. Check git before you delete those, because your team may share them.

## Reinstalling to fix a problem?

You often don't have to remove anything. `claude doctor` checks the installation, and running the installer again replaces the program while your settings stay. See [installing on Linux](/blog/install-claude-code-linux), [updating](/blog/update-claude-code) and [what API errors mean](/blog/claude-code-api-error). A 500 or 529 error comes from the server, so a reinstall does not help there.

## FAQ

<Faq />

## Related

- [Restart or resume a session](/blog/claude-code-resume-session): when a restart is enough
- [Claude Code settings.json](/blog/claude-code-settings-json): what lives in `~/.claude`
- [How to install Claude Code on Linux](/blog/install-claude-code-linux): native installer, apt, dnf and npm
