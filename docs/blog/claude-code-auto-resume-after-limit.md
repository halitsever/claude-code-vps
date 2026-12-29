---
title: "Claude Code Auto Resume After Limit Reset, Also for claude -p"
titleTemplate: false
description: "Claude Code auto resume after a limit reset: when an open session continues by itself, when it doesn't, and the one variable that makes claude -p wait."
date: 2026-12-26
faq:
  - q: "Does Claude Code resume automatically after the limit resets?"
    a: "Yes, in an open interactive session signed in with a Claude subscription, on version 2.1.234 or later. It waits, then continues the interrupted task. It does not start the wait on its own when the reset is more than 24 hours away."
  - q: "Can Claude Code continue after a limit if I close the terminal?"
    a: "No. Exiting ends the wait, and it does not restart when you resume the session. Keep the session open in tmux, or run claude --continue after the reset."
  - q: "How do I make claude -p wait for the limit to reset?"
    a: "Set CLAUDE_CODE_RETRY_WATCHDOG=1 for the run. Without it, claude -p exits with an error when the reset is minutes or hours away."
  - q: "How long is the Claude Code limit?"
    a: "The session limit covers a 5-hour window and the weekly limit covers a week. They run at the same time, so either can stop you first. /usage shows both and when each one resets."
  - q: "Does the Max plan have higher 5-hour limits?"
    a: "Yes. Anthropic lists Max at five times the usage of Pro. The window is still five hours, there is just more in it."
---

# Claude Code auto resume after a limit reset

<p class="post-meta">Halit Sever · 26 December 2026</p>

An open Claude Code session resumes on its own after a usage limit resets. You don't need a plugin for that since version 2.1.234. A `claude -p` run in a script or on a server doesn't wait: it stops with an error, unless you set one variable.

Paste the message you got to see which case you are in.

<LimitMessage />

The page reads the message in your browser and sends it nowhere. Reset times are read as your local time.

## In an open terminal session

When a limit stops Claude in the middle of a task, you see two lines at the bottom:

```text
Usage limit reached · limit resets 3:45pm
Continuing automatically at 3:45pm · esc to cancel
```

Leave the session open and it picks the task up at that time. These things end the wait or keep it from starting:

| Situation | What happens |
| --- | --- |
| You exit Claude Code | The wait is gone, also after `--resume` |
| The reset is more than 24 hours away | You start the wait yourself with `/rate-limit-options` |
| The computer slept over the reset for more than about 30 minutes | It asks you to press Enter |
| The limit was hit again after three automatic continuations | It stops until you send a prompt |
| The task needs a permission | It stops at the prompt, as usual |
| You use Remote Control or an agent team teammate session | It doesn't start on its own |
| You use an API key or a cloud provider | There is no plan window to wait for |

The permission case is the one that wastes a night. The limit resets at 3 am, Claude continues, asks whether it may run a command, and waits for you until morning. [Allow rules](/blog/claude-code-stop-asking-permission) for the commands the task needs fix that.

If nothing happens at all, run `claude --version`. Versions before 2.1.234 don't have the feature. Also look for **Continue automatically at usage limit** in `/config`.

## In the Desktop app

The limit card in the Code tab has a checkbox called **Auto-continue when limits reset**. Check it and leave the app open.

## In scripts and on a server: claude -p

Print mode has no wait line and no menu. Set this instead:

```bash
CLAUDE_CODE_RETRY_WATCHDOG=1 claude -p "run the migration and fix the failing tests"
```

With it, the request waits for the reset and then goes out. I tested this on Claude Code 2.1.355 against a small fake API on my own machine that answers with a usage-limit 429 until a set time:

| Run | Reset in | Result |
| --- | --- | --- |
| `claude -p` | 45 seconds | Waited 56 seconds, then finished |
| `claude -p` | 8 minutes | Failed at once, exit code 1 |
| `claude -p` with the variable | 45 seconds | Finished right at the reset |
| `claude -p` with the variable | 8 minutes | Finished right at the reset |
| With the variable and a 10-second cap | 45 seconds | Failed at once, exit code 1 |

So a plain run survives a short pause but not a real session limit. This was a fake API with a test key. I haven't sat through a full five-hour window on a real plan.

Two more variables are useful with it:

| Variable | What it does |
| --- | --- |
| `CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS` | Longest wait for a plan limit. `21600000` is six hours, so a weekly limit fails at once instead of blocking for days |
| `CLAUDE_CODE_RETRY_WATCHDOG_MAX_WAIT_MS` | Longest wait for other 429 and 529 capacity errors |

For a nightly job, I'd set the first one. Without a cap, the wait has no limit.

```bash
export CLAUDE_CODE_RETRY_WATCHDOG=1
export CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS=21600000
claude -p "update the dependencies and open a pull request" --output-format json > run.json
```

If the run still fails, `run.json` has `"api_error_status": 429` and a `session_id`. Continue that session after the reset:

```bash
claude -p --resume "$(jq -r .session_id run.json)" "continue where you stopped"
```

## Keep the session open: tmux

A laptop that sleeps or a dropped SSH connection can end the wait. On a server inside tmux, the session stays open while you're away:

```bash
tmux new -s work
claude
# detach with Ctrl+B, then D. Come back with:
tmux attach -t work
```

[Claude Code over SSH](/blog/claude-code-ssh) has the full setup, and a [push notification](/blog/claude-code-notifications) can tell you when Claude needs you again.

## What each limit message means

| Message | What ran out | What to do |
| --- | --- | --- |
| `You've hit your session limit` | The 5-hour window | Wait. Another model doesn't help |
| `You've hit your weekly limit` | The weekly window | Wait, or buy usage credits |
| `You've hit your Opus limit` | Opus only | `/model` and pick another family |
| `You've hit your monthly spend limit` | Your usage credit cap | Raise it, or wait for the plan window |
| `Server is temporarily limiting requests` | Nothing of yours | Try again in a minute |
| `Request rejected (429)` | API key, gateway or provider | Check `/status`, run fewer agents |

For errors such as 500, 529 or 401, see [Claude Code API errors](/blog/claude-code-api-error).

A forgotten `ANTHROPIC_API_KEY` in your shell is a common reason for the last one on a machine that should use a subscription.

Your own numbers are in `/usage`. To see them before you hit the wall, put them in the [statusline](/blog/claude-code-statusline).

## Turn auto resume off

Turn off **Continue automatically at usage limit** in `/config`, or set `"autoContinueAtUsageLimit": false` in your user [settings.json](/blog/claude-code-settings-json). To cancel one wait only, press Esc at an empty prompt.

Sources: Anthropic's pages on [waiting for a usage limit](https://code.claude.com/docs/en/interactive-mode#wait-for-a-usage-limit-to-reset) and [error messages](https://code.claude.com/docs/en/errors#usage-limits), read on 26 December 2026.

## FAQ

<Faq />

## Related

- [Claude usage limits](https://www.halit.org/posts/claude-usage-limits): when they reset, and whether yours will last
- [Change the model in Claude Code](/blog/claude-code-change-model): every way to switch, and what a mid-chat switch costs
- [How to resume a Claude Code session](/blog/claude-code-resume-session): when the process has ended
- [Claude Code over SSH](/blog/claude-code-ssh): sessions that survive a dropped connection
- [Claude Code notifications](/blog/claude-code-notifications): know when it needs you
- [Claude Code pricing](https://www.halit.org/posts/claude-code-pricing): what each plan includes
