---
title: "Claude Code on a Remote Server: Terminal, App or Phone"
titleTemplate: false
description: "Run Claude Code on a remote server and work from a terminal, the Claude desktop app or your phone. Pick one, copy the commands and keep it running."
faq:
  - q: "Can you use Claude Code on a remote server?"
    a: "Yes. Install it on the server and open it over SSH, connect the Claude desktop app to the server over SSH, or start claude remote-control there and use your phone or a browser."
  - q: "Does Claude Code keep running when I close my laptop?"
    a: "Yes, if it runs in tmux on the server. An SSH session in the Claude desktop app can also keep going, but it can stop when its sign-in expires."
  - q: "How do I connect the Claude app to a remote server?"
    a: "In the desktop app open Code, choose Add SSH connection in the environment selector and enter user@host. On a phone, start claude remote-control on the server and scan the QR code."
  - q: "Can I use an API key on a remote server?"
    a: "Yes in the terminal. Remote Control does not work with an API key, it needs a Claude plan."
  - q: "What does a server need for Claude Code?"
    a: "4 GB of RAM or more, and Ubuntu 20.04, Debian 10 or Alpine 3.19 or newer, on x64 or ARM64."
---

# Run Claude Code on a remote server and reach it from anywhere

Claude Code can run on your server while you use it from a terminal, the Claude desktop app or your phone. Choose one, fill in your server and copy the commands.

<RemoteWays />

The terminal and phone steps need `claude` and `tmux` on the server. [Getting started](/guide/getting-started) installs both with one command. On a server you already use, [install Claude Code](/blog/install-claude-code-linux) and run `sudo apt install tmux`. The desktop app brings its own copy.

## Which one should you pick?

| | Good for | After you disconnect |
| --- | --- | --- |
| **Terminal** | Long jobs, API keys | Keeps running in tmux |
| **Desktop app** | Diffs and files in a window | Can keep running until the sign-in expires |
| **Phone, browser** | Checking in, short replies | Keeps running in tmux |

You can mix them. Type `/remote-control` in a terminal session and the same session opens on your phone.

## Terminal: SSH and tmux

An agent that works for an hour should not die because your laptop went to sleep. A program you start in a plain SSH shell can end with the connection. tmux keeps it on the server.

`tmux new -A -s claude` opens the session named `claude`, or goes back to it if it exists. So the same command works the first time and every time after.

| | |
| --- | --- |
| Detach | `Ctrl-b` then `d` |
| New window | `Ctrl-b` then `c` |
| List sessions | `tmux ls` |

The `.tmux.conf` from claude-vps turns on mouse support, a 50,000 line scrollback and 256 colors. [Claude Code over SSH](/blog/claude-code-ssh) covers keys, forwarding a dev server and pasting images.

Do you use the [remote desktop](/guide/remote-desktop)? Open Konsole there and run the same tmux command. Same session, bigger screen.

## Claude desktop app over SSH

The **Code** tab of the desktop app can run a session on your server. Files are read and commands run there, while the diffs and the chat stay in the app.

1. Open the environment selector and choose **Add SSH connection**. It may sit under **Other machines**.
2. Enter `user@host`, or a name from your `~/.ssh/config`. Your keys and jump hosts from that file are used too.
3. Compare the host key, then choose **Trust and connect**.
4. Pick the project folder and send your task.

The app puts Claude Code in `~/.claude/remote/` on the server, so leave about 1 GB free. Your server's SFTP has to be on, which is the default on Ubuntu.

It does not copy your `~/.claude/settings.json`, your own skills or your Git login. Set those up on the server. [Keeping config in sync](/guide/sync) does that for settings and plugins.

**Leaving a task overnight.** The task can go on after you quit the app, but it stops when the sign-in on the server expires. For a task of more than six hours Anthropic says to keep the app open and connected. In tmux you do not need that.

## Phone or browser: Remote Control

`claude remote-control` waits on the server for sessions you open from [claude.ai/code](https://claude.ai/code) or the Claude app. Start it inside tmux, because it goes offline when its terminal closes. If the server loses its network for about 10 minutes, the command exits and you start it again.

It needs a Pro, Max, Ultra, Team or Enterprise plan. [Claude Code Remote Control](/blog/claude-code-remote-control) has the setup, the error messages and the way to turn it off.

## Log in on a server without a browser

The first time you run `claude`, it shows a login link:

1. Press `c` to copy the link, or select it.
2. Open it on your own computer or phone and sign in.
3. Paste the code back at `Paste code here if prompted`.

The login stays in `~/.claude` on the server. If it fails, see [login problems on a server](/blog/claude-code-login).

With an API key, set it before you start Claude Code:

```bash
echo 'export ANTHROPIC_API_KEY=sk-ant-...' >> ~/.bashrc
```

For scripts and CI, `claude setup-token` makes a token that lasts a year. It cannot start Remote Control.

## Phone notifications

`~/.claude/settings.json` registers a `Notification` hook, `~/.claude/hooks/notify.sh`, which posts to [ntfy.sh](https://ntfy.sh) whenever Claude is waiting for you.

1. Install the ntfy app on your phone and subscribe to a topic nobody will guess, e.g. `claude-7f3k9q2m`.
2. Put the same topic on the server:

   ```bash
   echo claude-7f3k9q2m > ~/.claude/ntfy-topic && chmod 600 ~/.claude/ntfy-topic
   ```

   Or pass `--ntfy-topic` during setup.

The topic is a secret: anyone who knows it can read your notifications. That is why it lives in its own file and is never captured into the repo.

## What claude-vps sets up for you

From `dotfiles/home/.claude`:

- **`settings.json`**: dark theme, fullscreen TUI, a status line with model, folder, git branch and context usage, the plugins I use and the notify hook
- **`CLAUDE.md`**: an empty file for your own global instructions. It is only created when missing, so what you write there is never overwritten
- **`hooks/notify.sh`**: the ntfy hook above

From `dotfiles/plugins.txt`, the public plugins installed on your machine: `capture` lists everything from the Anthropic directory and the official marketplace, and `apply` installs what the server is missing. Skills you wrote yourself are left out; the ones synced from claude.ai show up once you log in.

Change any of them on your own machine and run `claude-vps publish`. See [Keeping config in sync](/guide/sync).

## Updating Claude Code

The native install updates itself in the background. To force it:

```bash
claude update
```

## FAQ

<Faq />

## Related

- [Claude Code terminal vs desktop app](https://www.halit.org/posts/claude-code-terminal-vs-desktop): memory and starting context measured on one Mac
- [Claude Cowork vs Claude Code](https://www.halit.org/posts/claude-cowork-vs-claude-code): which one fits which job
- [Claude Code pricing](https://www.halit.org/posts/claude-code-pricing): what each plan includes

<p class="post-meta">Checked with Claude Code 2.1.358 and Anthropic's docs for <a href="https://code.claude.com/docs/en/desktop-ssh">SSH sessions</a>, <a href="https://code.claude.com/docs/en/remote-control">Remote Control</a> and <a href="https://code.claude.com/docs/en/authentication">login</a> on 1 January 2027.</p>
