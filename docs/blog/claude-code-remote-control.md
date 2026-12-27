---
title: "Claude Code Remote Control: Setup, Fixes and Limits"
titleTemplate: false
description: "Set up Claude Code Remote Control on your phone or browser with /rc, fix failed to connect and login errors, turn it off, and keep it running on a server."
date: 2026-11-28
faq:
  - q: "How do I turn on Claude Remote Control?"
    a: "Type /remote-control in a running Claude Code session, or start one with claude --remote-control. Open the link it shows, or scan the QR code with the Claude app."
  - q: "How do I turn Remote Control off?"
    a: "Run /remote-control again. In the terminal that opens a panel with a disconnect option, in VS Code and the Desktop app it disconnects right away. To stop it from starting by itself, run /config and set Enable Remote Control for all sessions to off."
  - q: "Why does Remote Control say failed to connect and ask for /login?"
    a: "Claude Code has no claude.ai login it can use. Run claude auth login in your shell and remove ANTHROPIC_API_KEY, ANTHROPIC_AUTH_TOKEN and CLAUDE_CODE_OAUTH_TOKEN if you set them, then restart Claude Code."
  - q: "Can I use Remote Control with an API key?"
    a: "No. It needs a claude.ai login on a Pro, Max, Ultra, Team or Enterprise plan."
  - q: "Does Remote Control open a port on my computer?"
    a: "No. Anthropic's docs say the local session makes outbound HTTPS requests only and never opens inbound ports."
  - q: "What happens when my laptop sleeps?"
    a: "The session goes offline, because it runs on your laptop. It reconnects when the laptop is awake and online again."
---

# Claude Code Remote Control: setup, fixes and limits

<p class="post-meta">Halit Sever · 28 November 2026, updated 27 December 2026</p>

Remote Control lets you follow and steer a Claude Code session from your phone or any browser. In a running session, type:

```
/remote-control
```

`/rc` does the same. Open the link it shows, or scan the QR code with your phone. Your files stay on your computer, and so does Claude Code. The phone is only a second screen.

That also means the computer has to stay on. If that is your problem, skip to [keeping it running on a server](#keep-it-running-on-a-server).

Everything here was checked against [Anthropic's docs](https://code.claude.com/docs/en/remote-control) and the command's own help in version 2.1.355 on 27 December 2026.

## Set it up

1. **Sign in with your Claude account.** You need Pro, Max, Ultra, Team or Enterprise. API keys don't work. On Team and Enterprise, an owner has to allow Remote Control first.
2. **Start it** in one of the ways below. The first time, Claude Code asks you to confirm.
3. **Open it on the other device.** Use the link, the QR code, or find the session by name in the **Code** tab of the Claude app or at [claude.ai/code](https://claude.ai/code).

| You want | Type |
| --- | --- |
| The session you are in | `/rc` |
| A new session | `claude --rc "My project"` |
| Start sessions from the phone | `claude remote-control` |

The last one is server mode. It waits in the folder where you started it, and you can open several sessions there from the phone, up to 32 at once by default. They all edit the same files unless you add `--spawn worktree`, which gives each new session its own git worktree. Press the spacebar to see the QR code.

In VS Code and in the Code tab of the Desktop app, type `/rc` in the prompt box. There is no QR code there, so find the session in the list.

### Turn it on for every session

Run `/config` and set **Enable Remote Control for all sessions** to `on`. The same setting in `~/.claude/settings.json`:

```json
{
  "remoteControlAtStartup": true
}
```

It has to be in your own settings file. Claude Code ignores a `true` in a project's settings, so a repository can't switch it on for you.

### Get a push when Claude needs you

Install the Claude app, sign in with the same account and allow notifications. Then run `/config` in the terminal and turn on **Push when actions required** for permission prompts and questions. **Push when Claude decides** covers things like a long task finishing.

If `/config` says **No mobile registered**, open the app once on your phone.

## Turn it off

- **This session:** run `/rc` again. In the terminal, pick disconnect in the panel. In VS Code and the Desktop app it disconnects at once. Your local session goes on.
- **Server mode:** press `Ctrl+C` in its terminal.
- **Every session:** run `/config` and set **Enable Remote Control for all sessions** to `off`.
- **One repository:** put `"remoteControlAtStartup": false` in its `.claude/settings.json`.

## Fix "failed to connect" and login errors

Run this first. It shows which check failed:

```bash
claude doctor
```

Then look for your message:

- `requires a claude.ai subscription`: run `claude auth login`.
- `using API-key auth`: remove `ANTHROPIC_API_KEY` and restart Claude Code.
- `full-scope login token`: remove `CLAUDE_CODE_OAUTH_TOKEN`, then run `claude auth login`.
- `Unable to determine your organization`: run `claude auth login`.
- `isn't enabled for this account`: run `claude auth logout`, then `claude auth login`.
- `only available when using Claude via api.anthropic.com`: unset `ANTHROPIC_BASE_URL`. Bedrock, Google Cloud and Foundry are not supported.
- `disabled by your organization's policy`: ask an owner or admin.
- `Remote credentials fetch failed`: check that your proxy or firewall lets HTTPS on port 443 through.
- `unexpected server response`: run `claude update`, then `claude --continue` and `/rc`.

If the message says you have to log in but you already are, an old API key is a likely reason. Check your shell and your settings:

```bash
env | grep -E 'ANTHROPIC|CLAUDE_CODE'
grep -n 'apiKeyHelper\|ANTHROPIC' ~/.claude/settings.json
```

The first command prints the key on your screen, so don't paste its output anywhere.

**"Remote Control disconnected" or "Can't reach" on the phone** means the phone lost contact with your computer. Claude may still be working. Look at the computer: if Claude Code is running and shows no error, it reconnects by itself once the machine is online. If it shows a failure, run `/rc`. If it isn't running, start it with `claude --continue`.

## What it can't do

- **It stops with the process.** Close the terminal or quit VS Code, and the session goes offline.
- **Server mode gives up after about 10 minutes without a network.** The process exits. Run `claude remote-control` in the same folder within about four hours to get the sessions back.
- **A normal session has one remote session at a time.** Use server mode for more.
- **Some commands are local only.** `/resume` doesn't work from the phone. `/model` and `/effort` need the value, for example `/model sonnet`.
- **The conversation is stored on Anthropic's servers** while you are connected, so your devices stay in sync.

## Keep it running on a server

A laptop in a bag is asleep, and then so is your session. If you want to start work from the phone at any time, run Remote Control on a machine that stays on:

```bash
ssh dev@<server-ip>
tmux new -s rc
cd ~/projects/my-app
claude remote-control
```

Press the spacebar, scan the code, then leave tmux with `Ctrl-b d`. The server keeps going after you log out.

[claude-code-vps](/) sets up such a server with one command on Ubuntu 24.04 or newer: Claude Code, tmux, Docker, Chrome and a desktop over RDP.

| | Laptop | Server |
| --- | --- | --- |
| Works while the laptop sleeps | No | Yes |
| Uses the Claude app | Yes | Yes |
| Needs a Claude plan | Yes | Yes |
| Your local files | Yes | Only what you clone there |

Without a Claude plan, use [SSH and tmux from the phone](/claude-code-on-your-phone) instead. That also works with an API key.

## Remote Control, cloud sessions or channels?

- **Remote Control** shows a session on your own machine.
- **Cloud sessions** at claude.ai/code run on Anthropic's machines. Your computer can be off, but your local tools and files aren't there.
- **[Channels](/blog/claude-code-channels)** send messages to a running session from Telegram or Discord.

## FAQ

<Faq />

## Related

- [Control Claude Code from your phone](/claude-code-on-your-phone): the SSH and ntfy route, step by step
- [Claude Code over SSH](/blog/claude-code-ssh): keys, sessions that survive a disconnect, clipboard limits
- [Restart or resume a session](/blog/claude-code-resume-session): bring an old session back
- [Claude Code login problems](/blog/claude-code-login): signing in on a server
