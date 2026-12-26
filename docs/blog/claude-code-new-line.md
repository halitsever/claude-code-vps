---
title: "New Line in Claude Code: Ctrl+J and the Shift+Enter Fix"
titleTemplate: false
description: "Press Ctrl+J for a new line in Claude Code, in any terminal. Pick your terminal to see how to get Shift+Enter working, also in VS Code, tmux and over SSH."
date: 2026-12-26
faq:
  - q: "How do I add a new line in Claude Code without sending?"
    a: "Press Ctrl+J. It works in every terminal without setup. Typing a backslash and then pressing Enter does the same. Shift+Enter also works in many terminals."
  - q: "Why does Shift+Enter send my message in Claude Code?"
    a: "Your terminal sends the same signal for Enter and Shift+Enter, so Claude Code sees a plain Enter. In VS Code, Cursor, Zed and older Alacritty, /terminal-setup fixes it. In tmux you need four lines in ~/.tmux.conf."
  - q: "Can I make Enter add a new line and Shift+Enter send?"
    a: "Yes. In ~/.claude/keybindings.json, bind enter to chat:newline and shift+enter to chat:submit. Only do this if Shift+Enter works in your terminal, or you will have no key left to send with."
  - q: "What is the new line key on a Mac?"
    a: "Ctrl+J, with Control and not Command. In Apple Terminal, Option+Enter works too once Use Option as Meta Key is on."
  - q: "Does pasting text with several lines send it?"
    a: "No. Pasted line breaks stay in the prompt and nothing is sent until you press Enter, as long as your terminal marks the text as a paste, which current terminals do."
---

# New line in Claude Code, and how to fix Shift+Enter

<p class="post-meta">Halit Sever · 26 December 2026</p>

Press **Ctrl+J**. It adds a new line in Claude Code without sending, in every terminal, also over SSH and inside tmux. On a Mac it is Control, not Command. If your keyboard makes that awkward, type `\` and press Enter.

Shift+Enter depends on your terminal. Pick yours:

<NewLine />

## Which key does what

I sent each key to Claude Code 2.1.355 as the raw signal a terminal would send, and looked at what reached a fake API on my own machine:

| Key | What the terminal sends | Result |
| --- | --- | --- |
| Enter | `\r` | Sends the message |
| Ctrl+J | `\n` | New line |
| `\` then Enter | `\` and `\r` | New line, the `\` disappears |
| Option+Enter or Alt+Enter | `ESC \r` | New line |
| Shift+Enter, modern terminal | `ESC [13;2u` | New line |
| Shift+Enter, xterm style | `ESC [27;2;13~` | New line |
| Shift+Enter, old terminal | `\r` | Sends the message |
| Ctrl+Enter, modern terminal | `ESC [13;5u` | Sends the message |
| Pasted text with line breaks | marked as a paste | Line breaks stay, nothing is sent |

The two rows with a plain `\r` explain the whole problem. An old terminal has no separate signal for Shift+Enter. Claude Code gets an Enter, and half your prompt is gone. No setting inside Claude Code can fix that. The terminal has to send something else.

## Shift+Enter in VS Code and Cursor

Run this once inside Claude Code:

```text
/terminal-setup
```

It adds a Shift+Enter key binding to the editor. It also turns off GPU acceleration for the editor's terminal, to avoid garbled text. If you don't want that, set `terminal.integrated.gpuAcceleration` back to `"auto"`.

Run it on the computer where the editor is installed. If you run it on a server over SSH, it can't reach your editor's settings. You can also add the binding yourself. Open the command palette, choose **Preferences: Open Keyboard Shortcuts (JSON)** and add this between the square brackets:

```json
{
  "key": "shift+enter",
  "command": "workbench.action.terminal.sendSequence",
  "args": { "text": "\u001b\r" },
  "when": "terminalFocus"
}
```

That is the `ESC \r` signal from the table, so it works over SSH as well.

## Shift+Enter inside tmux

tmux turns Shift+Enter into a plain Enter unless you tell it not to. Anthropic's docs give these lines for `~/.tmux.conf`:

```bash
set -g allow-passthrough on
set -g focus-events on
set -s extended-keys on
set -as terminal-features 'xterm*:extkeys'
```

Load them, then detach, attach again and restart `claude`:

```bash
tmux source-file ~/.tmux.conf
```

The last two lines are the ones for Shift+Enter. The first two are for notifications. On a server, the file belongs on the server, because that is where tmux runs. I haven't tested the tmux part myself.

## Windows, WSL and JetBrains

- **Windows Terminal:** Shift+Enter works from version 1.25. Update it in the Microsoft Store.
- **WSL:** the same, because the window is still Windows Terminal.
- **PyCharm, IntelliJ, Android Studio:** not available in the built-in terminal. Use Ctrl+J.
- **GNOME Terminal:** not available either.

## Make Enter a new line and Shift+Enter send

If you write long prompts and keep sending them too early, swap the two keys. Put this in `~/.claude/keybindings.json`:

```json
{
  "bindings": [
    {
      "context": "Chat",
      "bindings": {
        "enter": "chat:newline",
        "shift+enter": "chat:submit"
      }
    }
  ]
}
```

I tested it: Enter adds a line and Shift+Enter sends. Claude Code reads the file again when you save it, so there's no restart. Only use this in a terminal where Shift+Enter works. Otherwise both keys add a line and you can't send. If that happens, delete the file from another terminal window.

## For long prompts, use an editor

Press **Ctrl+G** to open the prompt in your own editor. Save and close it, and the text is back in Claude Code. Another way is to write the task in a file and send `read task.md and do what it says`.

Sources: Anthropic's pages on [terminal setup](https://code.claude.com/docs/en/terminal-config#enter-multiline-prompts) and [key bindings](https://code.claude.com/docs/en/keybindings), read on 26 December 2026.

## FAQ

<Faq />

## Related

- [Claude Code over SSH](/blog/claude-code-ssh): a session that survives a lost connection
- [Claude Code settings.json](/blog/claude-code-settings-json): the other file worth knowing
- [Claude Code notifications](/blog/claude-code-notifications): get a push when it needs you
- [Claude Code API errors](/blog/claude-code-api-error): when sending works but the answer doesn't come
