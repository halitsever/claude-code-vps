---
title: "Claude Code API Error: Fix 500, 529, 400, 401 and 429"
titleTemplate: false
description: "Paste your Claude Code API error and see whether it is the server or you, and what to do. Covers 500, 529 overloaded, 400, 401, 429 and stream idle timeout."
date: 2026-12-26
faq:
  - q: "What does API Error 500 mean in Claude Code?"
    a: "Something failed on Anthropic's servers. Your prompt, settings and account are not the cause. Claude Code has already retried it up to 10 times. Wait a minute, check status.claude.com and type try again."
  - q: "What is API Error 529 Overloaded?"
    a: "The API is at capacity for all users. It does not count against your usage limit. Capacity is counted per model, so switching with /model often gets you working again."
  - q: "How do I fix API Error 400 due to tool use concurrency issues?"
    a: "Run /rewind, or press Esc twice, and go back to a point before the error. The saved conversation is out of order, so sending the same message again gives the same error. Run claude update if it comes back."
  - q: "Why does Claude Code say 401 when I have a subscription?"
    a: "Either your login has expired, which /login fixes, or an old ANTHROPIC_API_KEY in your shell is used in place of the subscription. /status shows which one is active."
  - q: "Do failed requests use up my limit?"
    a: "Anthropic says a 529 does not count against your quota. Its error page does not say it for the other codes. /usage shows your numbers."
---

# Claude Code API error: what it means and how to fix it

<p class="post-meta">Halit Sever · 26 December 2026</p>

A 500 or 529 is the server's problem: wait a minute, or switch the model with `/model`. A 400, 401 or 403 is on your side, and waiting won't fix it. Paste the line you see to get the steps.

<ApiError />

The page reads the text in your browser and sends it nowhere.

## All codes at a glance

| Error | First thing to do | Whose side |
| --- | --- | --- |
| 500 | Wait a minute, type `try again` | Server |
| 529 overloaded | Pick another `/model` | Server |
| 400 tool use concurrency | `/rewind` to before the error | You |
| 400 organization disabled | Remove the old API key | You |
| 401 | `/login` | You |
| 403 | `/status`, check the account | You |
| 429 rate limit | `/status`, fewer agents at once | You |
| Connection error | Test with `curl` | Network |
| Stream idle timeout | Type `continue` | Network |

## Claude Code has already retried

When you see a 500 or 529, Claude Code has tried again up to 10 times. I measured it on version 2.1.355 with a small fake API on my own machine that returns the error I choose:

| Server answers | Requests sent | Result |
| --- | --- | --- |
| 500 once, then normal | 2 | Answer after 1 second, no error shown |
| 500 every time | 11 | Error after 176 seconds |
| 529 every time | 11 | Error after 174 seconds |
| 529 every time, with `--fallback-model` | 4 | Answer from the second model after 2 seconds |
| 401 | 1 | Error at once |
| 403 | 1 | Error at once |

The waits start at half a second, roughly double, and stay near 35 seconds at the end. So one short failure never reaches you. A 500 that comes after a long `retrying` countdown means the server failed for about three minutes in a row, so give it a little time before you try again. A 401 or 403 is not retried, because it would fail the same way.

## API Error: 500 Internal server error

```text
API Error: 500 Internal server error. This is a server-side issue, usually temporary — try again in a moment. If it persists, check https://status.claude.com.
```

1. Open [status.claude.com](https://status.claude.com).
2. Wait a minute and type `try again`. The prompt is still in the conversation, so you don't need to paste it again.
3. If the status page is green and the error stays, send it with `/feedback`.

There's no need to reinstall or delete `~/.claude` for a 500. That folder holds your settings and past sessions. 502 and 503 belong to the same group. If you use a gateway or proxy, the error can come from there, and the message then names its host.

## API Error: 529 Overloaded

```text
API Error: Repeated 529 Overloaded errors. The API is at capacity — this is usually temporary.
```

The API is full for everyone. Run `/model` and pick another model, because capacity is counted per model. In a script, name a second model in advance:

```bash
claude -p "fix the failing tests" --model sonnet --fallback-model haiku
```

In the same test setup, with the first model always overloaded, this switched to the second model after three tries, about two seconds in, and the job finished.

For a job that should wait and not fail, set `CLAUDE_CODE_RETRY_WATCHDOG=1`. It keeps retrying 429 and 529. [Auto resume after a limit](/blog/claude-code-auto-resume-after-limit#in-scripts-and-on-a-server-claude-p) shows how to cap the wait.

## API Error: 400

400 means the API doesn't accept the request as it is. The words after the number matter.

**`due to tool use concurrency issues`**, `orphaned tool_result` or `thinking blocks cannot be modified`: the saved conversation is out of order. Every new message sends the same history, so every new message fails. Run `/rewind`, or press Esc twice, and go back to a point before the error. Then run `claude update`, since old versions could cause this in normal work.

**`This organization has been disabled`**: the key or login belongs to an organization that is switched off, often an old employer's. If a leftover key is the reason:

```bash
unset ANTHROPIC_API_KEY
claude
```

Remove the `export ANTHROPIC_API_KEY=...` line from `~/.zshrc` or `~/.bashrc` too, or it is back in the next terminal.

**`image dimensions exceed max allowed size`**: press Esc twice and send a smaller image.

## API Error: 401, please run /login

```text
Please run /login · API Error: 401 Invalid authentication credentials
```

Run `/login`. If the error comes straight back, run `/status`. When it shows an API key, that key is used before your subscription and `/login` doesn't change it. Unset it as above.

On a server without a browser, `claude setup-token` creates a token that lasts longer than a normal login. [Claude Code over SSH](/blog/claude-code-ssh) covers signing in there.

## API Error: rate limit reached (429)

If the message has a reset time, it is your plan's limit, and [this page explains each one](/blog/claude-code-auto-resume-after-limit). Without a reset time, it is a limit on an API key, a gateway or a cloud provider. Check `/status` for a key you forgot, run fewer agents at the same time, and try again after a minute.

## API Error: Connection error

Test the connection from the same terminal:

```bash
curl -I https://api.anthropic.com
echo $ANTHROPIC_BASE_URL
```

- **curl gets no answer:** it's your network, DNS, VPN or firewall.
- **curl answers, and the second line prints an address:** Claude Code goes to that address, not to Anthropic. If you no longer use that proxy, unset the variable.
- **Company network:** set `HTTPS_PROXY` before you start `claude`.

An HTTP error code from curl is fine here. It proves the server was reached.

## Stream idle timeout: partial response received

The answer started, then no data came for a while, and Claude Code gave up on the connection. Type `continue`. What was already finished is kept.

If it happens often:

1. Run `claude update`. Newer versions retry more of these cases, and word the message differently, for example `The response stopped arriving`.
2. Try once without VPN or proxy.
3. Ask for long files in parts.
4. Behind a slow gateway, allow a longer silence in [settings.json](/blog/claude-code-settings-json). The value is in milliseconds, between 5 and 30 minutes:

```json
{
  "env": {
    "CLAUDE_STREAM_IDLE_TIMEOUT_MS": "900000"
  }
}
```

On a laptop, sleep mode breaks the connection as well. Long tasks are safer [on a server inside tmux](/blog/claude-code-ssh).

Sources: Anthropic's [error reference](https://code.claude.com/docs/en/errors) and [network settings](https://code.claude.com/docs/en/network-config#streaming-idle-watchdogs), read on 26 December 2026. The retry numbers are my own test with a fake API and a test key.

## FAQ

<Faq />

## Related

- [Claude Code login on a server](/blog/claude-code-login): for 401 errors and logins that keep expiring
- ["Process exited with code 1"](/blog/claude-code-process-exited-with-code-1): when Claude Code stops instead of showing an API error
- [Auto resume after a limit reset](/blog/claude-code-auto-resume-after-limit): when the message has a reset time
- [Resume a Claude Code session](/blog/claude-code-resume-session): get the conversation back after you closed it
- [Update Claude Code](/blog/update-claude-code): several of these errors are fixed in newer versions
- [Claude Code headless mode](https://www.halit.org/posts/claude-code-headless): `claude -p` in scripts
