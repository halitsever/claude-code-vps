---
title: "Claude Code Notifications: Sound, Desktop or Phone When Done"
titleTemplate: false
description: "Get a Claude Code notification when it is done or needs you: pick sound, desktop, phone or terminal bell and copy the settings for Mac, Windows or Linux."
date: 2026-11-28
faq:
  - q: "When does the Claude Code Notification hook fire?"
    a: "For permission prompts after they have waited about six seconds, and for idle prompts about 60 seconds after Claude finishes responding if you have not typed since. Other types cover logins, MCP dialogs and background agents."
  - q: "How do I get a Claude Code notification when it is done?"
    a: "The idle_prompt notification fires about a minute after Claude finishes and you have not typed. For an alert the moment a turn ends, use a Stop hook instead of a Notification hook."
  - q: "How do I turn off Claude Code notifications?"
    a: "Run /config and change Local notifications, or set preferredNotifChannel to notifications_disabled in ~/.claude/settings.json. Hooks still run with that setting, so remove your own Notification and Stop hooks as well."
  - q: "Why do I get no Claude Code notification in VS Code?"
    a: "The VS Code terminal gets no alert by default. Add a hook that runs a desktop or sound command, or set preferredNotifChannel to terminal_bell."
  - q: "Why does notify-send not work on my server?"
    a: "notify-send needs a desktop notification daemon, which headless servers and SSH sessions do not have. Use a push service such as ntfy for remote machines."
  - q: "Is an ntfy.sh topic private?"
    a: "No. ntfy.sh has no sign-up, so the topic name works like a password. Anyone who knows it can read and send messages, so pick a long random name and keep it out of git."
---

# Claude Code notifications on your phone, desktop or terminal

<p class="post-meta">Halit Sever · 28 November 2026</p>

Claude Code can tell you when it is done or needs a permission, but in most terminals it stays silent until you set that up. Pick how it should reach you and copy the result.

<NotifyBuilder />

The event names and timings on this page come from the [hooks reference](https://code.claude.com/docs/en/hooks#notification), checked on 30 December 2026.

## When Claude Code sends a notification

The `Notification` event has a `notification_type`, and you can match on it. The two you will see most:

| Type | When it fires |
| --- | --- |
| `permission_prompt` | Claude needs you to approve a tool use, and the prompt has waited about six seconds |
| `idle_prompt` | Claude finished about 60 seconds ago and you have not typed since |

Others cover a completed login (`auth_success`), MCP forms and URL requests (`elicitation_dialog`, `elicitation_url_dialog`) and background sessions in agent view (`agent_needs_input`, `agent_completed`). Leave the matcher out to run your hook for all of them.

The hook receives JSON on stdin with `message`, an optional `title` and `notification_type`:

```json
{
  "hook_event_name": "Notification",
  "message": "Claude needs your permission",
  "notification_type": "permission_prompt"
}
```

Notification hooks cannot block or change anything. They exist for side effects.

### Get notified when Claude is done

`idle_prompt` comes about a minute late on purpose, and not at all if you typed in the meantime. To hear about it the moment Claude finishes, use the `Stop` event. It takes no matcher:

```json
{
  "hooks": {
    "Stop": [
      { "hooks": [{ "type": "command", "command": "afplay /System/Library/Sounds/Glass.aiff", "async": true }] }
    ]
  }
}
```

`Stop` runs after every answer, short ones too. It does not run when you interrupt Claude, and an API error fires `StopFailure` instead. `"async": true` lets Claude go on without waiting for the sound to end.

## A phone push with ntfy

This is the hook from [`dotfiles/home/.claude`](https://github.com/halitsever/claude-code-vps/tree/main/dotfiles/home/.claude) in claude-code-vps. In `~/.claude/settings.json`:

```json
{
  "hooks": {
    "Notification": [
      {
        "hooks": [
          { "type": "command", "command": "~/.claude/hooks/notify.sh" }
        ]
      }
    ]
  }
}
```

And `~/.claude/hooks/notify.sh`:

```bash
#!/usr/bin/env bash
# Pushes Claude's "waiting for you" notices to the phone via ntfy.
topic=$(cat ~/.claude/ntfy-topic 2>/dev/null) || exit 0
msg=$(jq -r '.message // "Claude seni bekliyor"')
curl -s -m 5 -H "Title: Claude Code" -d "$msg" "https://ntfy.sh/$topic" >/dev/null || true
```

A few choices in that script are worth copying:

- **The topic lives in its own file**, `~/.claude/ntfy-topic` with mode 600, so the settings file can go into git without the secret. ntfy's docs say it plainly: with no sign-up, "the topic is essentially a password."
- **No topic file, no push.** The script exits quietly, so the same settings work on machines where you do not want pushes.
- **`-m 5` and `|| true`** keep a slow or failed request from holding up Claude Code.

To set it up:

1. Install the ntfy app on Android or iOS and subscribe to a topic nobody will guess, such as `claude-7f3k9q2m`.
2. On the machine that runs Claude Code: `echo claude-7f3k9q2m > ~/.claude/ntfy-topic && chmod 600 ~/.claude/ntfy-topic`
3. Make the script executable with `chmod +x ~/.claude/hooks/notify.sh`, and install `jq` if it is missing.
4. Run `/hooks` inside Claude Code to check the hook is listed.

On a server set up with claude-code-vps all of this is in place, and `sudo claude-vps setup --ntfy-topic <name>` writes the topic file. [Push notifications with ntfy](/blog/ntfy-notifications) covers priorities, tags and self-hosting.

## Desktop notifications

For a machine you sit in front of, the [hooks guide](https://code.claude.com/docs/en/hooks-guide#get-notified-when-claude-needs-input) uses the platform's own command:

```json
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          { "type": "command", "command": "notify-send 'Claude Code' 'Claude Code needs your attention'" }
        ]
      }
    ]
  }
}
```

That is the Linux version. `notify-send` comes from `libnotify-bin` on Ubuntu and Debian, and it needs a notification daemon, which headless servers and SSH sessions do not have.

**On a Mac** the guide uses `osascript -e 'display notification ...'`. The alert belongs to Script Editor, and macOS never asks you to allow it. Run the command once, then turn on Script Editor under **System Settings › Notifications**.

**On Windows** it opens a small dialog through `powershell.exe`. Hooks run in Git Bash there, or in PowerShell when Git Bash is not installed.

## VS Code, iTerm2, Ghostty and other terminals

Some terminals get an alert without any hook. This is what the [terminal guide](https://code.claude.com/docs/en/terminal-config#get-a-terminal-bell-or-notification) says happens by default:

| Terminal | Default |
| --- | --- |
| Ghostty, Kitty | Desktop notification |
| iTerm2 | Desktop notification, after you allow it |
| Apple Terminal | A bell character, only if Audible bell is off |
| VS Code, Warp, others | Nothing |

For **iTerm2**, open Settings › Profiles › Terminal, check **Notification Center Alerts**, click **Filter Alerts** and enable **Send escape sequence-generated alerts**.

For the **VS Code** terminal, use a hook from the builder above, or ring the bell with `"preferredNotifChannel": "terminal_bell"` in your settings.

Inside tmux, notifications do not reach the outer terminal until you allow passthrough in `~/.tmux.conf`:

```bash
set -g allow-passthrough on
set -g focus-events on
```

Hooks run alongside the built-in alert, so a phone push and a terminal bell can both happen.

## Phone alerts without a hook

If you use [Remote Control](/blog/claude-code-remote-control), the Claude app can alert you itself. Sign in to the app with the same account, run `/config` and turn on **Push when actions required** for permission prompts and questions, **Push when Claude decides** for finished work, or both. It only works while Remote Control is connected.

## Turn notifications off

Run `/config` and change **Local notifications**, or set this in `~/.claude/settings.json`:

```json
{ "preferredNotifChannel": "notifications_disabled" }
```

This silences only the built-in alerts. Your own hooks still run, so delete those from the `hooks` block too.

## Separate alerts per event

Use matchers to treat permission prompts and idle prompts differently, for example a high-priority push when Claude is blocked and a quiet one when it is merely done:

```json
{
  "hooks": {
    "Notification": [
      { "matcher": "permission_prompt", "hooks": [{ "type": "command", "command": "~/.claude/hooks/notify-urgent.sh" }] },
      { "matcher": "idle_prompt", "hooks": [{ "type": "command", "command": "~/.claude/hooks/notify.sh" }] }
    ]
  }
}
```

In `notify-urgent.sh`, add `-H "Priority: high"` to the curl call. ntfy maps priority 4 to a long vibration burst and a pop-over notification.

## FAQ

<Faq />

## Related

- [Push notifications with ntfy](/blog/ntfy-notifications): the curl line, priorities and Docker self-hosting
- [ntfy vs Gotify](/blog/ntfy-vs-gotify): which push server fits a script like this
- [Claude Code channels](/blog/claude-code-channels): message a running session from Telegram or Discord
- [Control Claude Code from your phone](/claude-code-on-your-phone): the push plus an SSH app
- [Run Claude Code on a remote server](/guide/claude-code): where the hook sits in the server setup
- [Claude Code settings.json](/blog/claude-code-settings-json): where the `hooks` block lives and which file wins
