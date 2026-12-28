---
title: "How to Change Model in Claude Code, Even Mid-Chat"
titleTemplate: false
description: "Change the Claude Code model with /model, a shortcut or --model, for one session or for good. Plus what a mid-chat switch really costs, measured in tokens."
date: 2026-12-27
faq:
  - q: "Can you change the Claude model mid-chat?"
    a: "Yes. In Claude Code, type /model and pick another one. In the Claude apps, click the model name in the message box. The conversation stays, and replies from that point on come from the new model."
  - q: "How do I switch the model for one session only?"
    a: "Open the picker with /model and press s on the model you want. Enter saves the model as your default for new sessions. Starting with claude --model sonnet also lasts for that session only."
  - q: "What is the shortcut to switch models in Claude Code?"
    a: "Option+P on a Mac, Alt+P on Windows and Linux. It opens the model picker without clearing the prompt you were typing."
  - q: "Does switching models lose the conversation?"
    a: "No. Claude Code sends the full conversation with every request, so the new model reads all of it. That first read is not cached, which is why the first message after a switch costs more."
  - q: "Can Claude Code switch models automatically?"
    a: "In a few cases. The opusplan setting uses Opus in plan mode and Sonnet for the work after it. Claude Code can also move to a fallback model when yours is unavailable or a safety check flags a request."
  - q: "How do I see which model I am using?"
    a: "Run /status. A configured status line can show it all the time."
---

# How to change the model in Claude Code, even mid-chat

<p class="post-meta">Halit Sever · 27 December 2026</p>

Type `/model` in Claude Code, pick a model and press Enter. You can do it in the middle of a chat and nothing is lost. Press `s` instead of Enter if you want the change for this session only.

The steps below come from [Anthropic's model docs](https://code.claude.com/docs/en/model-config), read on 27 December 2026. The costs further down are from my own runs on Claude Code 2.1.355.

## Every way to switch

| Do this | How long it lasts |
| --- | --- |
| `/model`, then Enter | This session and new ones |
| `/model`, then `s` | This session |
| `/model sonnet` | This session and new ones |
| `Option+P` or `Alt+P` | Opens the same picker |
| `claude --model opus` | The session you start |
| `ANTHROPIC_MODEL=opus claude` | The session you start |
| `"model": "opus"` in settings | Every new session |

The one that catches people is `/model sonnet`. Typed with a name, it also becomes your default. For a one-off question on a smaller model, open the picker and press `s`.

The shortcut keeps the prompt you were typing, so you can decide on the model after writing the question.

### In the desktop app and the Claude apps

In Claude Desktop's Code tab, use the model picker below the prompt box. You can change it during a session.

In a normal Claude chat on the web or on your phone, click the model name in the message box. [Anthropic's help page](https://support.claude.com/en/articles/8664678) says the model can be changed at any point in a conversation.

### Model names you can type

| Name | What you get today |
| --- | --- |
| `opus` | Opus 5.6 |
| `sonnet` | Sonnet 5.6 |
| `haiku` | Haiku 5.5 |
| `fable` | Fable 5.2 |
| `opusplan` | Opus to plan, Sonnet to build |
| `default` | The default for your account |

These are for a Claude login or an Anthropic API key. Bedrock, Google Cloud and Microsoft Foundry can point the same names at other versions. The names move to newer models over time. To stay on one version, use the full ID, such as `/model claude-opus-5-5`.

## What a switch in the middle of a chat costs

Claude Code sends the whole conversation with every message. Most of it is read from a cache at a low price. Each model has its own cache, so the first message after a switch pays to process everything again.

I measured it. One session had read a long document and was about 177,000 tokens deep. Then I asked one-line questions and changed models between them:

| Message | Written to cache | Cost |
| --- | --- | --- |
| Opus, no switch | 7,082 tokens | $0.09 |
| **Switch to Sonnet** | **175,667 tokens** | **$0.70** |
| Sonnet again | 33 tokens | $0.02 |
| Switch back to Opus | 251 tokens | $0.04 |

The costs are API list prices reported by Claude Code. On a subscription you don't pay them separately, but the usage counts toward your plan.

What I take from this:

- **Going to a cheaper model can cost more.** The switch cost $0.70. After that a short Sonnet message saved about 2 cents against Opus, so it would take around 35 of them to break even. Messages with long answers get there sooner.
- **Going back was cheap.** Opus still had the conversation in its cache, because only a minute or so had passed. The cache expires after a break: an hour on a subscription within plan usage, five minutes with an API key by default.
- **Early switches are nearly free.** The same test in an empty session cost $0.004 for the switch.

Claude Code warns you about this. If the cache is still warm, `/model` asks you to confirm before it switches.

### How to switch without paying for it

1. Pick the model at the start of the session.
2. For a small side task, start a second terminal with `claude --model haiku` and leave the long session alone.
3. If you have to switch in a long chat, run `/compact` first. The compacting costs something too, but the new model then reads a summary.
4. If the old chat no longer matters, use `/clear` and switch after it.

## Resume a session on another model

A resumed session normally keeps the model it was saved with. To change it, pass the model along:

```bash
claude --resume --model opus
```

The same rule applies: the first message reads the whole conversation again. More on finding old sessions is in [restart or resume a session](/blog/claude-code-resume-session).

## Use two models in one session

`/model opusplan` uses Opus while you are in [plan mode](/blog/claude-code-plan-mode) and Sonnet once Claude starts the work. Each change between the two is a model switch, so it suits one plan followed by one long build, not constant back and forth.

Subagents are the other way. Give one its own model in its file, and it runs there without touching the main session's cache:

```markdown
---
name: log-reader
description: Reads long logs and reports the errors
model: haiku
---
```

## When the model won't stay changed

**New sessions start on another model.** Look for `ANTHROPIC_MODEL` in your shell profile. It wins over the default you saved with `/model`:

```bash
echo $ANTHROPIC_MODEL
grep -n ANTHROPIC_MODEL ~/.zshrc ~/.bashrc
```

A `model` line in the project's `.claude/settings.json` also comes back in every new session. [Where Claude Code settings live](/blog/claude-code-settings-json) lists the files in order.

**You see "There's an issue with the selected model".** The name is misspelled or your account can't use it. `--model` doesn't check the name when it starts, so the error only appears on the first message.

**You see "Switched back to".** Your cloud provider or gateway refused the model. The API error at the end of the message says why.

**The model you want is missing.** Run `claude update` first. Opus 5.6 and Sonnet 5.6 need version 2.1.354 or later. In a company account, an admin may have limited the list.

## FAQ

<Faq />

## Related

- [Claude Code status line](/blog/claude-code-statusline): keep the current model on screen
- [Auto-resume after a limit](/blog/claude-code-auto-resume-after-limit): what to do when a plan limit stops you
- [Claude Code review](/blog/claude-code-review): what each review level finds and costs
- [Update Claude Code](/blog/update-claude-code): new models often need a new version
