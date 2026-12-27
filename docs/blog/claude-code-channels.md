---
title: "Claude Code Channels: Telegram and Discord Setup"
titleTemplate: false
description: "Set up Claude Code channels: message a running session from Telegram, Discord or iMessage, approve tools from the chat, and keep it alive in tmux on a server."
date: 2026-12-27
faq:
  - q: "What are Claude Code channels?"
    a: "A channel is a plugin that pushes messages into a Claude Code session you already have open. Telegram, Discord and iMessage plugins are included in the research preview. Claude can answer in the same chat."
  - q: "Which plans can use Claude Code channels?"
    a: "Pro, Max and Ultra accounts can use them without an admin setting. So can Console API keys, unless the organization deploys managed settings. Team and Enterprise need an Owner to enable channels first. They are not available on Amazon Bedrock, Google Cloud's Agent Platform or Microsoft Foundry."
  - q: "Why does my Telegram bot not answer?"
    a: "The bot only answers while a session started with the --channels flag is running. Check that Claude Code is open with that flag, that Bun is installed, and that you paired your account."
  - q: "Can I approve Claude Code permission prompts from Telegram?"
    a: "Yes. The Telegram and Discord plugins forward permission prompts to the accounts on your allowlist, with Allow and Deny buttons. Anyone on that list can approve tool use in your session."
  - q: "Do channels work when Claude Code is closed?"
    a: "No. Events arrive only while the session is open. For an always-on bot, run Claude Code inside tmux on a machine that stays on, such as a VPS."
---

# Claude Code channels: control a session from Telegram or Discord

<p class="post-meta">Halit Sever · 27 December 2026</p>

Claude Code channels let you text a session that is already running. You write to a Telegram or Discord bot, the message lands in your terminal session, and Claude answers in the chat while it works on your real files.

They are a research preview, so the flag may still change. The steps below come from [Anthropic's channels docs](https://code.claude.com/docs/en/channels) and the source of the [official plugins](https://github.com/anthropics/claude-plugins-official/tree/main/external_plugins), both read on 27 December 2026. I have not run a bot of my own yet.

## What you need

- Claude Code signed in with a claude.ai account or a Console API key. Bedrock, Google Cloud's Agent Platform and Microsoft Foundry are not supported.
- [Bun](https://bun.sh), because the plugins are Bun scripts. Check with `bun --version`.
- On a Team or Enterprise plan, an Owner who has turned channels on under **Organization settings > Claude Code > Channels**.

## Set up the Telegram channel

**1. Create the bot.** Message [@BotFather](https://t.me/BotFather), send `/newbot`, and pick a name and a username that ends in `bot`. Copy the whole token, including the number and the colon at the front.

**2. Install the plugin.** Inside Claude Code:

```text
/plugin install telegram@claude-plugins-official
```

Choose the user scope to have it in every project. If the summary says so, run `/reload-plugins`.

**3. Save the token.**

```text
/telegram:configure <token>
```

It goes to `~/.claude/channels/telegram/.env`. Keep that file out of any dotfiles repository.

**4. Restart with the channel on.** Installing the plugin is not enough. Exit, then start Claude Code with the flag:

```bash
claude --channels plugin:telegram@claude-plugins-official
```

**5. Pair your account.** Send the bot any message. It replies with a 6-character code, which you confirm in Claude Code:

```text
/telegram:access pair <code>
/telegram:access policy allowlist
```

The second line matters. Until you set it, strangers who find the bot still get a pairing code back. With `allowlist`, the bot ignores them.

## Set up the Discord channel

Discord takes a few more clicks, because the bot has to join a server you are in:

1. In the [Developer Portal](https://discord.com/developers/applications), create an application, open **Bot**, reset the token and copy it.
2. Under **Privileged Gateway Intents**, turn on **Message Content Intent**.
3. In **OAuth2 > URL Generator**, select the `bot` scope and allow View Channels, Send Messages, Send Messages in Threads, Create Public Threads, Read Message History, Attach Files and Add Reactions. Open the link it makes and add the bot to your server.
4. In Claude Code, install and configure the plugin:

```text
/plugin install discord@claude-plugins-official
/discord:configure <token>
```

5. Exit and start again with the channel:

```bash
claude --channels plugin:discord@claude-plugins-official
```

6. Send the bot a direct message, then pair and lock it:

```text
/discord:access pair <code>
/discord:access policy allowlist
```

To run both, pass the two plugins after `--channels` with a space between them.

## Telegram, Discord or iMessage

| | Telegram | Discord | iMessage |
| --- | --- | --- | --- |
| Runs on | Any machine with Bun | Any machine with Bun | macOS only |
| Setup | Bot token | Bot token and a server | Full Disk Access |
| Reads old messages | No | Last 100 per request | From your Messages database |
| Files from Claude | 50 MB each | 25 MB each, 10 per message | Sent as separate messages |

Telegram is the shortest path to a bot on a Linux server. Pick Discord if Claude should be able to look back at what was said before.

## Approve permission prompts from the chat

When Claude needs permission for a tool, the session waits. The Telegram and Discord plugins send that prompt to the chat with **Allow**, **Deny** and **See more** buttons, so you can answer from your phone.

That makes the allowlist important: everyone on it can approve commands in your session. Add only people you would give a shell to. If you would rather have fewer prompts, [allow rules](/blog/claude-code-stop-asking-permission) are safer than turning them all off.

## Keep the channel running on a server

Messages arrive only while the session is open. On a laptop, the bot goes quiet when the lid closes. On a server, start it inside tmux and it keeps running after you disconnect:

```bash
tmux new -s bot
claude --channels plugin:telegram@claude-plugins-official
```

Press Ctrl+B, then D to detach, and `tmux attach -t bot` to come back. The plugins poll or connect outwards, so you do not open a port. [Claude Code over SSH](/blog/claude-code-ssh) covers tmux, and [logging in on a server](/blog/claude-code-login) covers signing in without a browser.

## The bot does not respond

| What you see | Check |
| --- | --- |
| No reply at all | The session is running and was started with `--channels` |
| No reply, session is running | `bun --version` works in the same shell |
| A pairing code each time | Run `/telegram:access pair <code>` in the session |
| Startup warning about the plugin | It is not installed, or not on the approved list |
| Warning to ask an admin | A Team or Enterprise Owner has to enable channels |
| Plugin not found | `/plugin marketplace update claude-plugins-official`, then install again |

Channels also need feature flags. If you set a variable such as `DISABLE_TELEMETRY`, remove it and restart.

`claude --help` does not list `--channels` during the preview. The flag works anyway.

## Channels or Remote Control?

[Remote Control](/blog/claude-code-remote-control) shows you the session itself in the Claude app. Channels bring messages into it from somewhere else. Use Remote Control to follow and steer your own work. Use a channel when you live in Telegram or Discord, or when a script or webhook should be able to wake Claude up. If you only want to know that Claude is waiting, a [notification hook](/blog/claude-code-notifications) is less to set up.

## FAQ

<Faq />

## Related

- [Claude Code notifications](/blog/claude-code-notifications): a one-way push when Claude needs you
- [Remote Control vs a server](/blog/claude-code-remote-control): the same session in the Claude app
- [Restart or resume a session](/blog/claude-code-resume-session): start again without losing the conversation
