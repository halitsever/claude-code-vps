---
title: "Claude Code Login Not Working or Expiring on a Server"
titleTemplate: false
description: "Log in to Claude Code over SSH without a browser, stop it from logging you out every few hours, and set up a one-year token for scripts and cron jobs."
date: 2026-12-26
faq:
  - q: "How do I log in to Claude Code on a server without a browser?"
    a: "Run claude auth login on the server. Copy the URL it prints, open it in a browser on your own computer or phone, sign in, and paste the code back into the terminal."
  - q: "Why does Claude Code log me out every 8 to 12 hours?"
    a: "Because the login could not be renewed in the background. Check whether you copied .credentials.json from another machine, whether another program uses the same login, and whether the clock is right and the disk has space. For scripts, use a token from claude setup-token."
  - q: "What does OAuth error: timeout of 15000ms exceeded mean?"
    a: "Claude Code waited 15 seconds for Anthropic's login server and got no answer. Check status.claude.com first. If all is well there, try claude auth login in a terminal, then look at your VPN or proxy."
  - q: "How long does a Claude Code login last?"
    a: "It has a fixed end date, and using Claude Code does not extend it. Run claude auth status --text and look for the line that starts with Sign-in ends. A token from claude setup-token lasts one year."
  - q: "Can I use claude setup-token with Remote Control?"
    a: "No. That token cannot start Remote Control sessions or load claude.ai connectors. For Remote Control you need the normal login."
  - q: "Can I copy my login from my laptop to the server?"
    a: "Don't. Anthropic's docs say to run /login on each machine. A copied login file is a common reason for getting logged out again and again."
---

# Claude Code login on a server: fix errors and stop logouts

<p class="post-meta">Halit Sever · Updated 29 December 2026</p>

To log in on a machine without a browser, run this on the server:

```bash
claude auth login
```

Copy the URL it prints and open it on your own computer or phone. Sign in, and you get a code. Paste the code into the terminal. For scripts and cron jobs, use a [one-year token](#a-token-that-lasts-a-year) instead.

## Find your problem

| What you see | What to do |
| --- | --- |
| No browser opens | Normal on a server. Open the printed URL on your own computer |
| The browser shows a `localhost` error | Use the URL printed in the terminal, not the page that opened by itself |
| Pasting the code does nothing | Leave Claude Code and run `claude auth login`. It reads the code in another way |
| `Invalid code` or `That doesn't look like the full code` | Copy the whole code, with the `#` in the middle, and be quick. Old codes stop working |
| `Login expired · Please run /login` | Log in again, then read [why it keeps happening](#logged-out-every-few-hours) |
| `Not logged in` in a script, but fine by hand | The script doesn't see your token. See [cron and systemd](#cron-systemd-and-the-bashrc-trap) |
| `OAuth error: timeout of 15000ms exceeded` | See [login server errors](#oauth-error-timeout-or-status-code-500) |
| `OAuth error: Request failed with status code 500` | The same, Anthropic's side |
| `403 Request not allowed` | Check that your plan is active, and that no proxy is in the way |
| `This organization has been disabled` | Often an old API key. Run `unset ANTHROPIC_API_KEY` and remove it from your shell files |

For other messages, there is a reader in [Claude Code API errors](/blog/claude-code-api-error).

## OAuth error: timeout or status code 500

```text
OAuth error: timeout of 15000ms exceeded
OAuth error: Request failed with status code 500
```

You signed in, but Claude Code got no good answer when it asked for the login in return. In March and April 2026 [many people](https://github.com/anthropics/claude-code/issues/44252) had this on the same day, and Anthropic was fixing it on its side.

1. Look at [status.claude.com](https://status.claude.com/). If login has a problem there, wait. Reinstalling doesn't help.
2. If all is well, update with `claude update` and try `claude auth login` in a normal terminal. That got [some people](https://github.com/anthropics/claude-code/issues/33214) in when `/login` didn't.
3. Still a timeout, and only on this machine? Then a firewall, VPN or proxy may be in the way. This should answer within a second or two, with any number except `000`:

```bash
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" https://platform.claude.com
```

## Logged out every few hours

A login has two parts: a short-lived access token, and a second one that renews it in the background. You only notice when the renewal fails. Check these, in this order:

1. **You copied the login.** If `~/.claude/.credentials.json` came from your laptop, both machines try to renew the same login, and that can log you out. Run `/login` on each machine and don't copy the file again. Check your dotfiles and backup sync too.
2. **Another program uses it.** Tools that show your Claude usage often read the same file. Stop the tool, log in, and see if the logouts end.
3. **The clock is wrong.** Tokens depend on the time. Run `timedatectl` and look for `System clock synchronized: yes`.
4. **The disk is full.** Then the renewed login can't be saved. Check with `df -h ~`, and `df -i ~` for inodes.
5. **An old version.** Before 2.1.211, two open sessions could log each other out after sleep. Run `claude update`.

Several sessions on the same server, as the same user, are fine. They share one login and take turns renewing it.

## See when your login ends

Even a healthy login has an end date, and using Claude Code doesn't move it. Check it with:

```bash
claude auth status --text
```

Look for the line that starts with `Sign-in ends`. To renew, log in again before that day.

**Don't trust `loggedIn: true`.** I set a made-up token and ran `claude auth status` on Claude Code 2.1.355. It answered `"loggedIn": true` with exit code 0. It only checks that something is there, not that it works. A real check is a tiny request:

```bash
claude -p "Say ok" && echo works
```

With a rejected token, that ends with exit code 1.

### Get a message before it expires

This script sends a push through [ntfy](/blog/ntfy-notifications) when you are logged out, or when the login ends within five days. It needs `jq`. Replace `change-me` with a long, random topic name.

```bash
#!/bin/bash
export PATH="$HOME/.local/bin:$PATH"
topic="https://ntfy.sh/change-me"
status=$(claude auth status 2>/dev/null)
end=$(jq -r '.loginExpiresAt // empty' <<< "$status")

if [ "$(jq -r '.loggedIn' <<< "$status")" != "true" ]; then
  msg="Claude Code is logged out on $(hostname)"
elif [ -n "$end" ] && [ $(( ($(date -d "$end" +%s) - $(date +%s)) / 86400 )) -lt 5 ]; then
  msg="Claude Code login on $(hostname) ends ${end%%T*}"
fi

if [ -n "$msg" ]; then curl -s -d "$msg" "$topic"; fi
```

Save it as `~/check-claude-login.sh` and run it every morning with `crontab -e`:

```text
0 9 * * * bash $HOME/check-claude-login.sh
```

I ran it on Ubuntu 24.04 with sample answers: logged out, three days left, twenty days left, and a token without a date. Only the first two sent a message.

## A token that lasts a year

For anything that runs without you, make a token. It uses your Pro or Max plan, not API credit:

```bash
claude setup-token
```

It prints a URL like the normal login, and then the token. The token isn't saved anywhere, so copy it now. Put it in a file only you can read:

```bash
umask 077
nano ~/.claude-token.env
```

The file has one line:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token
```

Two limits: this token can't start [Remote Control](/blog/claude-code-remote-control), and `claude --bare` ignores it. With `--bare` you need an API key.

### Cron, systemd and the .bashrc trap

A common tip is to add the token to `~/.bashrc`. On Ubuntu that works when you type commands, and fails in scripts. The first lines of that file stop when nobody is at the keyboard. I checked on Ubuntu 24.04 with a line at the end of each file:

| How bash starts | Sees `.bashrc` | Sees `.profile` |
| --- | --- | --- |
| You log in over SSH | Yes | Yes |
| A script or cron: `bash -c` | No | No |
| `bash -lc` | No | Yes |

So load the file where you need it. In a crontab:

```text
0 7 * * * set -a; . $HOME/.claude-token.env; set +a; $HOME/.local/bin/claude -p "Check the logs" >> $HOME/claude.log 2>&1
```

In a systemd service:

```ini
[Service]
User=you
EnvironmentFile=/home/you/.claude-token.env
ExecStart=/home/you/.local/bin/claude -p "Check the logs"
```

## Which login wins

If you have more than one, Claude Code takes the first it finds:

1. `ANTHROPIC_AUTH_TOKEN`
2. `ANTHROPIC_API_KEY`
3. `apiKeyHelper` in your settings
4. `CLAUDE_CODE_OAUTH_TOKEN`
5. the login from `/login`

Claude Code asks once before it uses an API key in a normal session. With `claude -p` it never asks. So an API key you forgot about beats both your token and your login, and it costs money per request. With a key and a token set, `claude auth status` showed `"authMethod": "api_key"` in my test. If that surprises you, run `unset ANTHROPIC_API_KEY`.

Settings for Bedrock, Vertex and Foundry come before all of these.

## On a Mac over SSH

A Mac keeps the login in its Keychain, which is locked when you come in over SSH. Then Claude Code stores the login in a plain file, or can't save it. `claude doctor` tells you if that is the case. This unlocks it:

```bash
security unlock-keychain ~/Library/Keychains/login.keychain-db
```

Sources: Anthropic's pages on [authentication](https://code.claude.com/docs/en/authentication), [login problems](https://code.claude.com/docs/en/troubleshoot-install#login-and-authentication) and [error messages](https://code.claude.com/docs/en/errors), read on 26 December 2026. My tests used made-up tokens and a fake API on my own machine. I didn't wait for a real login to expire.

## FAQ

<Faq />

## Related

- [Claude Code over SSH](/blog/claude-code-ssh): a session that survives a lost connection
- [Claude Code API errors](/blog/claude-code-api-error): paste a message and see what it means
- ["Process exited with code 1"](/blog/claude-code-process-exited-with-code-1): find the error behind it
- [Auto resume after a limit](/blog/claude-code-auto-resume-after-limit): for jobs that hit the 5-hour limit
- [Run Claude Code on a VPS](/guide/claude-code-vps): the full setup from an empty server
