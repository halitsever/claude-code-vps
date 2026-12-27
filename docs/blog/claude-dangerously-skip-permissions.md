---
title: "claude --dangerously-skip-permissions: Default, VS Code, Root Error"
titleTemplate: false
description: "What claude --dangerously-skip-permissions skips, how to make it the default or use it in VS Code, how to turn it off, and the root/sudo error."
date: 2026-11-28
faq:
  - q: "What does claude --dangerously-skip-permissions do?"
    a: "It starts Claude Code in bypassPermissions mode. Tool calls run without a permission prompt, including writes to protected paths such as .git and .claude. It is the same as claude --permission-mode bypassPermissions."
  - q: "Does --dangerously-skip-permissions skip every prompt?"
    a: "No. Deny rules still block, explicit ask rules still prompt, and removals of critical paths such as your home directory are still checked. In a claude -p run those prompts become denials."
  - q: "Why does it say it cannot be used with root/sudo privileges?"
    a: "On Linux and macOS Claude Code refuses bypassPermissions when it runs as root or under sudo, unless it detects a recognized sandbox. Run it as a normal user, or inside a dev container that uses a non-root user."
  - q: "How do I make --dangerously-skip-permissions the default?"
    a: "Set permissions.defaultMode to bypassPermissions in ~/.claude/settings.json. The value is ignored in a project's .claude/settings.json or .claude/settings.local.json, and the session then starts in Manual mode. A shell alias for the flag works too."
  - q: "How do I use --dangerously-skip-permissions in VS Code?"
    a: "Turn on claudeCode.allowDangerouslySkipPermissions in VS Code's user settings. Bypass permissions then appears in the mode selector, and claudeCode.initialPermissionMode set to bypassPermissions starts new conversations in it."
  - q: "How do I turn bypass permissions off?"
    a: "Press Shift+Tab to move to another mode, or start a new session without the flag. If you set defaultMode, remove it. An administrator can block the mode with permissions.disableBypassPermissionsMode set to disable in managed settings."
  - q: "Does Codex have --dangerously-skip-permissions?"
    a: "Not under that name. The Codex CLI flag is --dangerously-bypass-approvals-and-sandbox, or --yolo for short. It drops the approval prompts and the sandbox together. To drop only the prompts, use --ask-for-approval never and keep a sandbox mode."
  - q: "Does Antigravity have --dangerously-skip-permissions?"
    a: "Yes. The Antigravity CLI takes agy --dangerously-skip-permissions for one session. The lasting version is toolPermission set to always-proceed in ~/.gemini/antigravity-cli/settings.json. Deny rules still block."
  - q: "Is there a safer way to get fewer prompts?"
    a: "Yes. Allow rules in settings.json pre-approve the commands you trust, acceptEdits mode accepts file edits, and auto mode lets a classifier review actions instead of you. Anthropic suggests auto mode over bypassPermissions when you want fewer prompts with safety checks."
---

# What claude --dangerously-skip-permissions really skips

<p class="post-meta">Halit Sever · 28 November 2026</p>

`--dangerously-skip-permissions` is the flag people reach for after the tenth "Do you want to proceed?" prompt. It does what the name says, with a few exceptions that matter, and the name is honest about the risk. This post covers what the flag changes and what it leaves in place, how to make it the default or use it in VS Code, how to turn it off, the root error you may hit on a server, where it makes sense to use it, and what the same switch is called in Codex and Antigravity. Facts come from Anthropic's [permission modes](https://code.claude.com/docs/en/permission-modes) page and `claude --help` on Claude Code 2.1.326.

## What the flag does

Claude Code has several permission modes. The flag starts a session in the one called `bypassPermissions`:

```bash
claude --dangerously-skip-permissions
# same thing:
claude --permission-mode bypassPermissions
```

In this mode tool calls run straight away. Shell commands, file edits and web fetches no longer stop for approval, and that includes writes to protected paths such as `.git` and `.claude`, which other modes still ask about.

`claude --help` describes it in one line: "Bypass all permission checks. Recommended only for sandboxes with no internet access."

The first time you start an interactive session this way, Claude Code shows a warning that asks you to accept responsibility. Accepting writes `"skipDangerousModePermissionPrompt": true` into `~/.claude/settings.json`, and later sessions skip the dialog. Declining exits. When it is on, the status bar reads `bypass permissions on`.

## What still asks

"Skip all permissions" is not quite literal. In bypass mode:

- **Deny rules still block.** A `permissions.deny` entry applies in every mode. Allow rules, on the other hand, have no effect here, since everything is already allowed.
- **Ask rules still prompt.** A rule like `"ask": ["Bash(git push *)"]` in your settings keeps working.
- **Critical-path removals are checked.** `rm` and `rmdir` aimed at the filesystem root, a top-level directory such as `/usr`, your home directory or your working directory still stop. Some of these are denied in every mode without asking.
- **Questions stay questions.** Tools that need you, such as Claude asking a multiple-choice question, still wait for an answer.

In a `claude -p` run there is nobody to answer, so the few calls that would still prompt are denied instead.

What it does not give you is any protection against prompt injection. If a web page or a file Claude reads tells it to do something, nothing stands between that instruction and your shell.

## Turn it on: flag, alias or settings.json

You cannot switch an ordinary session into bypass mode with Shift+Tab. It has to be allowed at launch, and there are four ways to do that.

**The flag, every time.** Many people call this "YOLO mode" and keep it behind an alias:

```bash
alias yolo='claude --dangerously-skip-permissions'
```

**Available, not active.** The sibling flag starts the session in your normal mode and adds `bypassPermissions` to the Shift+Tab cycle, right after plan mode:

```bash
claude --allow-dangerously-skip-permissions
```

**The default, from your user settings.** Put `defaultMode` in `~/.claude/settings.json`:

```json
{
  "permissions": {
    "defaultMode": "bypassPermissions"
  }
}
```

This has to go in the user file, a file passed with `--settings`, or managed settings. In a project's `.claude/settings.json` or `.claude/settings.local.json` the value does not take effect, so a repository cannot switch your checks off by committing a settings file. If that is the only place it is set, the session starts in Manual mode. [Claude Code settings.json](/blog/claude-code-settings-json) covers the files and which one wins.

**One unattended run.** The docs pair it with print mode:

```bash
claude -p "run the tests and fix what fails" --dangerously-skip-permissions
```

A resumed session does not keep bypass mode. `claude --resume` comes back in your normal starting mode, and you pass the flag again if you want it.

## In VS Code, JetBrains and the desktop app

The VS Code chat panel has no command line to pass the flag on. It has two settings instead, both found by searching VS Code's settings:

- `claudeCode.allowDangerouslySkipPermissions` adds Bypass permissions to the mode selector. It is off by default.
- `claudeCode.initialPermissionMode` is the mode new conversations start in. `bypassPermissions` works there only with the first setting on.

Set them in your user settings. The extension ignores a workspace value for `initialPermissionMode`, and without the allow setting a `bypassPermissions` default from `~/.claude/settings.json` starts the conversation in Manual mode. Picking Bypass permissions from the mode selector applies to that conversation only. In a Remote SSH, WSL or dev container window, use VS Code's remote settings. That is where a claude-code-vps server comes in when you connect to it with [Remote SSH](/blog/claude-code-ssh).

The JetBrains plugin runs Claude Code in the IDE terminal, so the flag and Shift+Tab work as in any terminal. The desktop app has an "Allow bypass permissions mode" toggle in its settings on Pro, Max and Ultra plans. On Team and Enterprise plans the organization's policy decides.

## Turn it off

- **For now:** press Shift+Tab. The cycle moves on to the next mode.
- **For good:** start sessions without the flag, remove the alias, and delete `defaultMode` from `~/.claude/settings.json` if you set it.
- **The first-run warning:** accepting it wrote `"skipDangerousModePermissionPrompt": true` to `~/.claude/settings.json`. Remove the key, or set it to `false`, to see the warning again.
- **For a whole team:** an administrator can set `permissions.disableBypassPermissionsMode` to `"disable"` in managed settings, and nobody on those machines can enter the mode.

## "cannot be used with root/sudo privileges"

On a fresh VPS you are often logged in as root, and this is what you will see:

```text
--dangerously-skip-permissions cannot be used with root/sudo privileges for security reasons
```

On Linux and macOS, Claude Code refuses bypass mode as root or under `sudo`. The check is skipped only inside a sandbox it recognizes. The fix is not to work around the check but to run Claude Code as a normal user. claude-code-vps creates one for this reason: setup adds a user with `adduser`, puts it in the `sudo` group, and installs Claude Code into that user's `~/.local/bin`, so `claude` never runs as root. If you build a server by hand, the [manual VPS guide](/guide/claude-code-vps) does the same.

## Where it is reasonable to use

Anthropic's advice is clear: only in isolated environments such as containers, VMs or dev containers without internet access, where Claude Code cannot damage your host.

A VPS is a separate machine, so it keeps the agent away from your laptop's files, keys and browser sessions. Be honest about what it is not, though:

- It has internet access, so it does not meet the "no internet" part of the advice.
- Whatever you log in to on the server is in reach. On a claude-code-vps server that usually means `gh` with your GitHub token, and the user is in the `docker` group, which is root-equivalent on that box.
- A mistake still costs you the server's state, even if your laptop is fine.

If you do use bypass mode on a server, scope what it can reach: a fine-grained GitHub token limited to the repositories you work on, no production credentials on the box, and a snapshot or backup you can roll back to. For full isolation, Anthropic's [dev container](https://code.claude.com/docs/en/devcontainer) setup runs Claude Code as a non-root user behind a firewall that only allows the domains it needs.

## The same switch in Codex and Antigravity

People carry the flag name from one agent to the next, and it does not always exist there. Checked against OpenAI's and Google's docs on 25 December 2026:

| | Skip prompts for one session | Make it the default |
| --- | --- | --- |
| Claude Code | `claude --dangerously-skip-permissions` | `permissions.defaultMode: "bypassPermissions"` |
| Codex CLI | `codex --yolo` | `approval_policy` and `sandbox_mode` in `config.toml` |
| Antigravity CLI | `agy --dangerously-skip-permissions` | `toolPermission: "always-proceed"` |

### Codex CLI YOLO mode: codex --yolo

Codex has no `--dangerously-skip-permissions`. Its version is usually called YOLO mode. The long form is `--dangerously-bypass-approvals-and-sandbox`, and `--yolo` is its short form:

```bash
codex --dangerously-bypass-approvals-and-sandbox
# same thing:
codex --yolo
```

It switches off two things at once. Codex normally runs commands inside a sandbox with network access off, and this flag removes that sandbox along with the prompts. If the prompts are all you want gone, keep the sandbox:

```bash
codex --sandbox workspace-write --ask-for-approval never
```

Codex then works inside your project folder without asking, and what the sandbox does not allow fails instead of prompting. The same choice as a default goes in `~/.codex/config.toml`:

```toml
approval_policy = "never"
sandbox_mode = "workspace-write"
```

With `sandbox_mode = "danger-full-access"` in place of `workspace-write` you get the `--yolo` behaviour in every session. OpenAI's [approvals and security](https://learn.chatgpt.com/docs/agent-approvals-security) page marks full access as not recommended. Older guides mention `approval_policy = "untrusted"`: Codex no longer supports it, and a config that still has it can keep Codex from starting.

### Antigravity: agy --dangerously-skip-permissions

Google's Antigravity CLI uses the same flag name as Claude Code, and it applies to the session you start:

```bash
agy --dangerously-skip-permissions
```

The setting behind it is Tool Permission. You can change it with `/config`, or in `~/.gemini/antigravity-cli/settings.json`:

```json
{
  "toolPermission": "always-proceed"
}
```

The [settings page](https://antigravity.google/docs/settings/) lists four values: `request-review` is the default and asks first, `proceed-in-sandbox` runs terminal commands without asking only inside the sandbox, `strict` asks before everything including file reads, and `always-proceed` runs without prompting. Deny rules block in every one of them, as they do in Claude Code. In the desktop app the matching preset is called Turbo, which also turns the terminal sandbox off.

If you want fewer prompts and still want something between the agent and your machine, `proceed-in-sandbox` is the one to try first.

## Fewer prompts without bypass

Most of the time the goal is "stop asking about `npm test`", not "never ask about anything". Three options sit between the default and bypass:

| Option | What it does |
| --- | --- |
| Allow rules | `permissions.allow` in `settings.json` pre-approves named commands, such as `"Bash(npm run test *)"` |
| `acceptEdits` mode | Accepts file edits and common filesystem commands in the working directory |
| `auto` mode | A background classifier reviews actions instead of you |

The docs recommend auto mode over bypass when you want fewer prompts but still want safety checks. [How to make Claude Code stop asking for permission](/blog/claude-code-stop-asking-permission) walks through each one, and [Claude Code settings.json](/blog/claude-code-settings-json) covers where the rules live.

## FAQ

<Faq />

## Related

- [Claude Code plan mode](/blog/claude-code-plan-mode): review the plan before Claude edits anything
- [How to make Claude Code stop asking for permission](/blog/claude-code-stop-asking-permission): allow rules and the safer modes
- [Uninstall Claude Code](/blog/uninstall-claude-code): the command for each install, and what stays on disk
- [Claude Code settings.json](/blog/claude-code-settings-json): the four settings files and which one wins
- [Claude Code over SSH](/blog/claude-code-ssh): a server setup with key-only login
- [Claude Code channels](/blog/claude-code-channels): approve prompts from Telegram or Discord instead of skipping them
- [Restart or resume a session](/blog/claude-code-resume-session): new flags or a new version without losing the conversation
- [What gets installed](/guide/what-it-installs): the user, groups and tools claude-code-vps sets up
