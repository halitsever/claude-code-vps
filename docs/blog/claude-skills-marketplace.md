---
title: "Claude Skills Marketplace: Where to Find Skills + Checker"
titleTemplate: false
description: "Where to get Claude skills in December 2026, which two marketplaces are deprecated, how to install from each, and a checker that shows what a SKILL.md can run."
date: 2026-12-28
faq:
  - q: "Is there an official Claude skills marketplace?"
    a: "Anthropic runs an official plugin marketplace, claude-plugins-official, and many of its plugins contain skills. It also publishes example skills in the anthropics/skills repository. Sites with marketplace in their name are run by other people."
  - q: "Are Claude skills free?"
    a: "The ones in Anthropic's repositories are free to install. A skill still uses tokens when Claude loads it."
  - q: "Are Claude skills safe?"
    a: "Not automatically. A skill can run shell commands and can allow itself tools without asking you. Read SKILL.md and the scripts next to it before you install one."
  - q: "What is the difference between a skill and a plugin?"
    a: "A skill is a folder with a SKILL.md file. A plugin is a package that can hold several skills, along with agents, hooks and MCP servers."
  - q: "Where are Claude Code skills stored?"
    a: "Your own are in ~/.claude/skills, one folder per skill. Project skills are in .claude/skills inside the repository."
---

# Claude skills marketplace: where to get skills, and how to check one

<p class="post-meta">Halit Sever · 28 December 2026</p>

There is no single app store for Claude skills. Anthropic has an official marketplace for Claude Code plugins, and many plugins bring skills with them. Everything else is a GitHub repository or an independent site.

A skill is a text file that can run commands on your computer, so look inside before you install one. Paste its `SKILL.md` here:

<SkillCheck />

The check runs in your browser and sends nothing anywhere. It reads one file, so scripts next to it still need a look. I ran it on all 19 skills in Anthropic's own repository. It didn't find a single command that runs on loading, or a tool that is allowed without asking.

## Where to find skills

| Source | What it is |
| --- | --- |
| `claude-plugins-official` | Anthropic's marketplace with 316 plugins, already added for you |
| `anthropics/skills` | Anthropic's 19 example skills, you add it yourself |
| `claude-community` | Community plugins, deprecated |
| `claude-code-plugins` | The older marketplace in `anthropics/claude-code`, deprecated |
| skills.sh, SkillsMP and others | Independent directories, not run by Anthropic |

I counted these on 28 December 2026. "Official" describes the catalog, not every author in it: Anthropic's docs say that most of the plugins come from partners and other developers.

You can also browse the official catalog on [claude.com/marketplace](https://claude.com/marketplace/plugins). It shows install counts and marks some plugins as "Anthropic verified".

### The two deprecated ones

Many guides still tell you to run `/plugin marketplace add anthropics/claude-code`. Skip that step and install from the official marketplace.

The community marketplace is deprecated too, and plugins from it [may stop loading](https://code.claude.com/docs/en/plugins/anthropic-marketplaces). Look for the same plugin in the official marketplace or in its author's own repository.

## Install from the official marketplace

In a Claude Code session, open the catalog and search in the Discover tab:

```
/plugin
```

If you know the name, install it directly:

```
/plugin install commit-commands@claude-plugins-official
```

This form installs without another question. Leave out the part from `@` on, and you see the details first, with a list of what the plugin adds.

## Install Anthropic's example skills

Add the repository as a marketplace once, then pick a package:

```
/plugin marketplace add anthropics/skills
/plugin install document-skills@anthropic-agent-skills
```

`document-skills` has the Word, Excel, PowerPoint and PDF skills. `example-skills` has twelve more, among them `frontend-design`, `mcp-builder` and `skill-creator`.

## Install a skill from GitHub by hand

Copy the skill's folder, not only the text file. The skill may need the scripts next to it:

```sh
git clone --depth 1 https://github.com/OWNER/REPO /tmp/skills-to-check
less /tmp/skills-to-check/skills/NAME/SKILL.md
mkdir -p ~/.claude/skills
cp -R /tmp/skills-to-check/skills/NAME ~/.claude/skills/
```

Put it in `.claude/skills/` inside a project if only that project should have it. Start it with `/NAME`, or let Claude pick it when the task fits.

This works the same on a server. The [install script](/) in this project sets up Claude Code there, and `~/.claude/skills` is in the same place.

## What to look for in a SKILL.md

**`allowed-tools`.** Claude doesn't ask you about these tools while the skill is active. `Bash(git diff *)` is a narrow permission. `Bash` on its own means every command.

**Commands with an exclamation mark.** Text like `` !`git status` `` is a command that Claude Code runs when the skill loads, before Claude reads anything. If your permission rules don't allow it and the skill doesn't either, the skill stops.

**`hooks`.** They run commands on events, for example each time Claude edits a file.

**Downloads.** A line like `curl … | bash` runs whatever the server sends that day. You can't check that in advance.

**Repositories you clone.** They can bring their own skills in `.claude/skills/`. With `claude -p`, Claude Code uses their `allowed-tools` even in a folder you have never trusted.

You can switch off the commands that run on loading. Put this in `~/.claude/settings.json`:

```json
{
  "disableSkillShellExecution": true
}
```

Skills that need those commands then get a note in place of the output. Claude Code's built-in skills keep working. More on the file itself is in [Claude Code settings.json](/blog/claude-code-settings-json).

## Remove a skill or plugin

Delete the folder of a skill you copied by hand:

```sh
rm -r ~/.claude/skills/NAME
```

For a plugin, use its name:

```sh
claude plugin uninstall NAME
```

Sessions that are already open keep running it until you restart them.

## FAQ

<Faq />

## Related

- [Claude Code settings.json](/blog/claude-code-settings-json): permissions and where the file lives
- [Stop Claude Code asking for permission](/blog/claude-code-stop-asking-permission): allow rules that stay narrow
- [Claude Code skills](https://www.halit.org/posts/claude-code-skills): write your own, with a working example
