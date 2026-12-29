---
title: "Claude Code Statusline: Script Builder With Usage"
titleTemplate: false
description: "Tick what your Claude Code statusline should show, usage limits, context, git branch or cost, and copy the script. Setup, examples and fixes for an empty line."
date: 2026-11-28
updated: 2026-12-28
faq:
  - q: "How do I add a status line to Claude Code?"
    a: "Run /statusline with a description of what you want, and Claude Code writes a script and updates your settings. Or add a statusLine block with type command and your script path to ~/.claude/settings.json yourself."
  - q: "Can the Claude Code statusline show my usage limits?"
    a: "Yes. On Pro, Max and Ultra plans the JSON the script receives has rate_limits.five_hour and rate_limits.seven_day with used_percentage and resets_at. The fields appear only after the first API response, so read them with a fallback."
  - q: "Why is my Claude Code status line not showing?"
    a: "Run the script by hand first. The usual causes are a missing chmod +x, a missing jq, a folder you have not trusted yet, or disableAllHooks in your settings."
  - q: "Does the status line use tokens?"
    a: "No. It runs locally as a shell command and does not consume API tokens."
  - q: "How often does the status line update?"
    a: "When the session starts, after each new assistant message, after /compact, when the permission mode or vim mode changes, and when a usage window resets. refreshInterval adds a timer on top. Updates are debounced by 300 ms."
---

# Claude Code statusline: build one that shows your usage

<p class="post-meta">Halit Sever · 28 November 2026, updated 28 December 2026</p>

Claude Code can run a script of yours and show its output in a row at the bottom of the screen. Tick what you want to see:

<StatusLine />

The script needs `jq`. On Ubuntu and Debian it comes with `sudo apt install jq`, on a Mac check with `jq --version` first. If `settings.json` already has other keys, add the line next to them and mind the comma. In a new file, put `{` before it and `}` after it.

I ran the generated scripts on a Mac against a sample session, 160 combinations of the boxes, and each printed what the preview shows. The fields come from Anthropic's [status line docs](https://code.claude.com/docs/en/statusline).

## The quick way: /statusline

Inside a session, describe what you want:

```text
/statusline show model name and context percentage with a progress bar
```

Claude Code writes a script into `~/.claude/` and points your settings at it. To remove it later, `/statusline delete` (or `clear`, or `remove it`) works, as does deleting the `statusLine` key yourself.

## The manual way: settings.json

The status line is a `statusLine` block in `~/.claude/settings.json`, or in a project's settings file:

```json
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.sh",
    "padding": 0
  }
}
```

`command` runs in a shell, so it can be a script path or an inline command. Claude Code sends a JSON object about the session on stdin and shows whatever your command prints on stdout. Each line you print becomes a row, ANSI colours work, and so do OSC 8 links in terminals that support them. It runs locally and costs no tokens.

Two optional keys: `refreshInterval` re-runs the command every N seconds (minimum 1), useful for a clock; `hideVimModeIndicator` hides the built-in `-- INSERT --` when your script prints the vim mode itself.

## The one claude-code-vps ships

The server settings in claude-code-vps use an inline command. It needs `jq`, which setup installs:

```bash
input=$(cat)
cwd=$(echo "$input" | jq -r '.workspace.current_dir // .cwd')
model=$(echo "$input" | jq -r '.model.display_name')
pct=$(echo "$input" | jq -r '.context_window.used_percentage // empty')
out="$model | ${cwd##*/}"
br=$(git -C "$cwd" --no-optional-locks branch --show-current 2>/dev/null)
[ -n "$br" ] && out="$out | $br"
[ -n "$pct" ] && out="$out | ctx $(printf '%.0f' "$pct")%"
echo "$out"
```

Fed a sample input for a repository on branch `feature/login` with 41.7% context used, it prints:

```text
Opus | repo | feature/login | ctx 42%
```

Outside a git repository and before the first response, the branch and context parts drop out and it prints `Opus | tmp`. `--no-optional-locks` keeps the `git` call from taking locks that would get in the way of commands Claude is running in the same repository.

## Show usage limits

Already stopped by one? See [auto resume after a limit reset](/blog/claude-code-auto-resume-after-limit).

The most searched version of this is a status line that shows usage. On claude.ai Pro, Max and Ultra plans the input includes:

| Field | Meaning |
| --- | --- |
| `rate_limits.five_hour.used_percentage` | Share of the 5-hour limit used, 0 to 100 |
| `rate_limits.five_hour.resets_at` | When that window resets, in Unix seconds |
| `rate_limits.seven_day.used_percentage` | Share of the 7-day limit used |
| `rate_limits.seven_day.resets_at` | When the weekly window resets |

They appear only after the session's first API response, and each window can be missing on its own. The builder's script leaves a part out until its value is there, so a new session starts with a short line.

Two things break many scripts you find online. `date -d @...` works on Linux only, a Mac needs `date -r`. And `printf '%.0f' 41.7` fails when your system writes decimals with a comma, as in Turkish or German. The builder tries both forms of `date` and lets `jq` do the rounding.

## Other fields worth knowing

The input carries much more than the examples use. A few that are handy:

- `cost.total_cost_usd`: an estimate computed client-side at list price. It can differ from your bill.
- `context_window.context_window_size` and `remaining_percentage`
- `workspace.git_worktree`: the worktree name when you are inside a linked worktree
- `session_name`: the name from `--name` or `/rename`
- `pr.number`, `pr.url` and `pr.review_state` for the current branch's pull request
- `effort.level` and `vim.mode`

The docs list every field. Pipe a sample into your script, as above, before you rely on it.

## When it updates

The command runs when a session starts or resumes, after each new assistant message, after `/compact`, when the permission mode or vim mode changes, and when a usage window reaches its `resets_at`. Updates are debounced by 300 ms, and a new update cancels a run that is still going, so keep the script fast. When the session sits idle these events stop, which is what `refreshInterval` is for.

To fit the terminal, read `$COLUMNS` and keep each line at least four columns narrower than it.

## The status line is empty

1. Run the script by hand: `echo '{"model":{"display_name":"Opus"}}' | ~/.claude/statusline.sh`. It has to print `Opus` if you ticked the model. "Permission denied" means that `chmod +x` is missing, "jq: command not found" that jq is.
2. Accept the trust question for the folder. Claude Code runs no status line before that.
3. Look for `"disableAllHooks": true` in your settings. It switches off the status line too.
4. On Windows, write the path with forward slashes. Git Bash swallows backslashes.
5. Start `claude --debug`. It logs the errors of your script.

## On a server

Over SSH and inside tmux the status line is the cheapest way to see which session you are looking at, which is why the claude-code-vps one leads with the folder and branch. If you sync config from your own machine with `claude-vps publish`, your status line goes to the server with the rest of `~/.claude/settings.json`; scripts in `~/.claude/` outside `hooks/` do not, so an inline command or a script under `hooks/` travels more easily.

## FAQ

<Faq />

## Related

- [Claude usage limits](https://www.halit.org/posts/claude-usage-limits): what the percentages in the status line count
- [Change the model in Claude Code](/blog/claude-code-change-model): every way to switch, and what a mid-chat switch costs
- [Claude Code settings.json](/blog/claude-code-settings-json): the files a `statusLine` block can live in
- [Claude Code notifications](/blog/claude-code-notifications): the hook that ships next to this status line
- [Keeping config in sync](/guide/sync): how settings reach the server
- [Run Claude Code on a remote server](/guide/claude-code): the full server setup
