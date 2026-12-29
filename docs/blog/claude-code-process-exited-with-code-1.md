---
title: "Fix \"Claude Code process exited with code 1\" (and 3)"
titleTemplate: false
description: "Claude Code process exited with code 1 hides the real error. Find it in VS Code, the Claude app or the SDK, and see what codes 3, 137 and 4294967295 mean."
date: 2026-12-29
faq:
  - q: "What does Claude Code process exited with code 1 mean?"
    a: "Only that Claude Code stopped with an error. The number doesn't say which one. The reason is in the log, or you see it when you run claude in a terminal in the same folder."
  - q: "Why does Claude Code work in the terminal but not in VS Code?"
    a: "A terminal can ask you things, such as to log in or accept new terms. The extension often can't, so it ends with code 1. Run claude in a terminal, answer what it asks, then restart VS Code."
  - q: "What does exit code 3 mean in Claude Code?"
    a: "On Windows it usually means that Claude Code itself crashed. The log then says Bun has crashed. Update, then resume the session."
  - q: "What is exit code 4294967295?"
    a: "It is how Windows writes -1. In VS Code it appeared after finished answers, and nothing was lost. Newer versions no longer show it there."
  - q: "Is my conversation lost?"
    a: "Usually not. Send another message, or run claude --resume in the project folder and pick the session."
---

# "Claude Code process exited with code 1": find the real error

<p class="post-meta">Halit Sever · 29 December 2026</p>

Code 1 doesn't tell you what went wrong. The quickest way to find out: open a terminal in the same folder and run `claude`. There you usually see the real message, or a question you have to answer, such as a login or new terms.

Paste the error or a few lines from the log to get the steps:

<ExitMessage />

The page reads the text in your browser and sends it nowhere.

## Eight errors, one code

I started Claude Code 2.1.358 in eight broken ways. Every one of them ended with code 1:

| What was wrong | What the terminal said |
| --- | --- |
| Not logged in | `Not logged in · Please run /login` |
| Old session is gone | `No conversation found with session ID` |
| Settings file missing | `Settings file not found` |
| Mistake in the settings file | `These settings did not load` |
| MCP file missing | `Invalid MCP configuration` |
| Unknown option | `error: unknown option` |
| Option without a value | `argument missing` |
| Wrong permission mode | `Allowed choices are acceptEdits, auto…` |

So a fix that worked for somebody else with code 1 may have nothing to do with your problem. Find your message first.

## In VS Code

1. Click **Show logs** under the error. Older versions call it **View output logs**.
2. Open a terminal and run `claude`. Log in, or accept the terms if it asks. In [one long discussion](https://github.com/anthropics/claude-code/issues/8557) of this error, this is the answer most people agreed with.
3. Restart VS Code.
4. Still there? Run `claude doctor`, then `claude --safe-mode`. Safe mode starts without your hooks, plugins, MCP servers and `CLAUDE.md`. If that works, one of them is the cause.

## In the Claude app or Cowork

The app brings its own copy of Claude Code. Updating the one in your terminal changes nothing here.

1. Update the app: **Check for Updates…** in the **Claude** menu on a Mac, in the **Help** menu on Windows.
2. Quit it completely, not only the window, and open it again.
3. Look into the logs: **Help > Troubleshooting**, then **Show Logs**.

**On a Mac, when only the app fails:** look at **System Settings > Privacy & Security > Files and Folders**. Several old entries named `claude` can block the app without a word. [Some users](https://github.com/anthropics/claude-code/issues/49391) got it working again by resetting them. This makes the app ask for its permissions again:

```bash
tccutil reset All com.anthropic.claudefordesktop
```

## In your own code

The Agent SDK hides the reason unless you ask for it. In TypeScript:

```ts
for await (const message of query({
  prompt: "Say ok",
  options: { stderr: (text) => console.error(text) },
})) {
  console.log(message);
}
```

Python has the same `stderr` option in `ClaudeAgentOptions`. Without it, a Python `ProcessError` only says "Check stderr output for details", which is a fixed text and not your error.

Two causes that show up only here:

- **The VS Code debugger.** It adds its own settings to every program you start, and Claude Code can stumble over them. Run your program without the debugger to check.
- **Another user.** A service or container often runs as a user who never logged in. See [login for scripts](/blog/claude-code-login#a-token-that-lasts-a-year).

## Other exit codes

| Code | What it means |
| --- | --- |
| 3 | A crash on Windows. Update, then resume |
| 127 | `claude` was not found |
| 132 | The processor lacks an instruction, often AVX on a VPS |
| 137 | Killed, often because memory ran out |
| 139 | A crash on Linux or Mac |
| 4294967295 | -1, written the Windows way |
| 3221225477 | A crash on Windows |
| 3221225781 | Windows didn't find a DLL |

For any other number, there is an [exit code reader](https://projects.halit.org/haltos/blog/exit-codes.html) for Linux, Docker, Mac and Windows.

Sources: Anthropic's [error reference](https://code.claude.com/docs/en/errors#claude-code-process-exited-with-code-n) and [SDK troubleshooting](https://code.claude.com/docs/en/agent-sdk/troubleshooting), and reports on GitHub, read on 29 December 2026. I tested the eight errors on a Mac. The Windows part comes from the reports.

## FAQ

<Faq />

## Related

- [Claude Code API errors](/blog/claude-code-api-error): 500, 529, 400, 401 and 429
- [Claude Code login problems](/blog/claude-code-login): errors, logouts and a token for scripts
- [Resume a Claude Code session](/blog/claude-code-resume-session): get the conversation back
- [Claude Code settings.json](/blog/claude-code-settings-json): where the files are and what goes in
- [Update Claude Code](/blog/update-claude-code): or go back to an older version
