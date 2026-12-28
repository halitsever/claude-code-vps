---
title: "Claude Code Plan Mode: How to Use It and What It Costs"
titleTemplate: false
description: "Turn on Claude Code plan mode with /plan or Shift+Tab, review the plan and approve it. Plus four test runs showing what planning first costs in tokens."
date: 2026-12-27
faq:
  - q: "What is plan mode in Claude Code?"
    a: "A permission mode in which Claude reads your code and writes a plan before it changes anything. Its file edits are usually blocked until you approve the plan."
  - q: "How do I turn on plan mode in Claude Code?"
    a: "Type /plan, or press Shift+Tab until the status bar says plan mode on. To start a session in it, run claude --permission-mode plan."
  - q: "How do I get out of plan mode?"
    a: "Press Shift+Tab again. If the approval prompt is open, press Esc first, because Shift+Tab approves the plan there."
  - q: "Does plan mode use more tokens?"
    a: "It did in my test: about 50% more output tokens than doing the same small change directly. The plan and the work are two rounds instead of one."
  - q: "Can Claude change files in plan mode?"
    a: "Not with its file tools, usually. A shell command that runs during planning can still change files, so plan mode is not a full read-only lock."
  - q: "What happened to /ultraplan?"
    a: "It was removed. Anthropic's command list points to plan mode instead."
---

# Claude Code plan mode

<p class="post-meta">Halit Sever · 27 December 2026</p>

In plan mode, Claude reads your code, writes down what it wants to change and waits for your OK. Type `/plan` followed by the task to start:

```
/plan add a paid status to debts, old data must keep working
```

The steps come from [Anthropic's docs](https://code.claude.com/docs/en/permission-modes), read on 27 December 2026. The costs further down are from my own runs on Claude Code 2.1.355.

## Turn plan mode on and off

| Where | How |
| --- | --- |
| One prompt | `/plan` before the task |
| Running session | `Shift+Tab` until it says `plan mode on` |
| New session | `claude --permission-mode plan` |
| Desktop app | Mode selector, **Plan** |
| VS Code | Mode indicator, **Plan** |
| Every session in a project | `defaultMode` in settings |

`Shift+Tab` goes through the modes in order: manual, accept edits, plan. If you are in auto mode, the first press takes you to manual.

To leave without a plan, press `Shift+Tab` again. Be careful when the approval prompt is open: there, `Shift+Tab` approves the plan. Press `Esc` first.

For a project where every terminal session should start with a plan, put this in `.claude/settings.json`:

```json
{
  "permissions": {
    "defaultMode": "plan"
  }
}
```

The VS Code extension ignores that project setting. Set `claudeCode.initialPermissionMode` to `plan` in your VS Code settings instead.

### /plan opens a sidebar instead

Since version 2.1.346, `/plan` can show the plan in a sidebar. You get it when the session runs in fullscreen mode and the terminal is at least 110 columns wide.

**This is not plan mode.** You stay in the mode you were in, so Claude can edit files while it plans if that mode allows it. When the plan is ready, `Enter` carries it out. `→` lets you pick a line and comment on it.

If you want the real plan mode, start with `claude --permission-mode plan`. To turn the sidebar off for good, run `/plugin`, find `cc-plugin-plan` in the **Built-in** tab and disable it.

## Approve the plan or send it back

When the plan is ready, you get three choices:

- **Yes, and use auto mode** starts the work without asking about each edit. If auto mode isn't available to you, this one says **Yes, auto-accept edits**.
- **Yes, manually approve edits** starts the work and shows you every edit.
- **No, keep planning** lets you say what to change.

`Ctrl+G` opens the plan in your text editor. You can delete a step or fix a file name there before you approve.

Read the plan for these before saying yes:

1. **Files.** Is there one you didn't expect, or one missing?
2. **Existing data.** Does it say what happens to old records?
3. **Checks.** Does it say how the change will be tested? If not, ask for it.

## Is planning first worth the tokens?

I gave Claude the same task four times on copies of a small web app: add a "paid" status to debts, move paid ones to their own list, leave them out of the total. Two runs went straight to work. Two started in plan mode, and I approved the plan without changes.

| Run | Output tokens | Time | Cost |
| --- | --- | --- | --- |
| Direct 1 | 4,489 | 34 s | $1.14 |
| Direct 2 | 4,281 | 31 s | $1.15 |
| Plan 1 | 6,385 | 51 s | $1.26 |
| Plan 2 | 6,932 | 53 s | $2.17 |

These are API list prices for Opus 5.6, reported by Claude Code. Most of each total is the first read of about 125,000 tokens that my setup loads, so look at the gaps between the rows, not at the totals. Time is Claude's working time, without my reading.

I then opened all four versions in a browser and clicked through them: marking as paid, the total, a page reload and a record saved before the change. All four worked.

So for a small, clear task, the plan bought me nothing I could see and used about 50% more output. The code came out nearly the same too.

Plan 2 cost so much because the cache missed. After I approved, Claude Code processed about 117,000 tokens again instead of reading them from the cache. That happened in one of two runs, so don't read it as the normal price. I ran both steps as separate commands, while in a normal session you approve inside the same one.

### When I would use it

- You don't know which files the change touches.
- The change is hard to undo, such as a database migration.
- There are two reasonable ways to do it and you want to choose.
- Someone else has to agree before the work starts.

Skip it if you can describe the whole change in one sentence.

## Plan mode is not a safety lock

Claude's file tools are usually blocked while it plans. Shell commands are different: one that runs during planning can change your files. Normally the auto mode classifier or a permission prompt checks those commands first. If the session was started with bypass permissions, they can run with no check at all.

From 16 February 2027, version 2.1.348 and later will ask you about more of these commands in some sessions, where the classifier decides today.

If you need Claude to look and not touch, take the tools away:

```bash
claude --tools "Read,Grep,Glob"
```

With only those three, no built-in tool can edit a file or run a command. MCP servers are not covered by this flag: add `--disallowedTools "mcp__*"` to block them too. [Stop permission prompts](/blog/claude-code-stop-asking-permission) covers the other modes.

## Plan with Opus, build with Sonnet

`/model opusplan` uses Opus in plan mode and Sonnet for the work after it. The change between the two is a model switch, and the new model has to read the conversation from the start. [What a model switch costs](/blog/claude-code-change-model) has the numbers.

## FAQ

<Faq />

## Related

- [Claude Code review](/blog/claude-code-review): check the result before you merge
- [Change the model in Claude Code](/blog/claude-code-change-model): including `opusplan`
- [Claude Code settings.json](/blog/claude-code-settings-json): where `defaultMode` goes
- [What --dangerously-skip-permissions does](/blog/claude-dangerously-skip-permissions): the opposite end
