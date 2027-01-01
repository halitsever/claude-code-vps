---
title: "Claude Code VPS Blog: Remote Servers, SSH and Notifications"
titleTemplate: false
description: "Guides for running Claude Code on a remote server: Remote Control, installing and updating, permissions, settings.json, the statusline, SSH and phone pushes."
---

# Claude Code VPS blog

Notes on running Claude Code away from your laptop, written from the [claude-code-vps](https://github.com/halitsever/claude-code-vps) setup script and Anthropic's documentation. For the setup itself, start with [Getting started](/guide/getting-started) or [Control Claude Code from your phone](/claude-code-on-your-phone).

<ul class="post-list">
  <li>
    <a href="./claude-code-remote-control">Claude Code Remote Control: setup, fixes and limits</a>
    <p>Steer a session from your phone, fix connection and login errors, turn it off, or keep it on a server.</p>
  </li>
  <li>
    <a href="./install-claude-code-linux">How to install Claude Code on Linux</a>
    <p>Native installer, apt, dnf, Alpine, Arch and npm, plus logging in without a browser.</p>
  </li>
  <li>
    <a href="./claude-code-channels">Claude Code channels: control a session from Telegram or Discord</a>
    <p>Bot setup step by step, approving tools from the chat, and keeping the session alive.</p>
  </li>
  <li>
    <a href="./claude-code-plan-mode">Claude Code plan mode: how to use it and what it costs</a>
    <p>Turn it on, review the plan, and four test runs with and without planning first.</p>
  </li>
  <li>
    <a href="./claude-skills-marketplace">Claude skills marketplace: where to find skills, and a checker</a>
    <p>The official catalog, two deprecated ones, and what a SKILL.md can run on your machine.</p>
  </li>
  <li>
    <a href="./claude-code-review">Claude Code review: levels, cost and a test with planted bugs</a>
    <p>Review a branch or a pull request, what low, medium and high each find, --fix and REVIEW.md.</p>
  </li>
  <li>
    <a href="./claude-code-change-model">How to change the model in Claude Code, even mid-chat</a>
    <p>Every way to switch, for one session or for good, and the measured cost of switching in a long chat.</p>
  </li>
  <li>
    <a href="./uninstall-claude-code">How to uninstall Claude Code completely</a>
    <p>The command for each install on Mac, Windows and Linux, and the folders that stay behind.</p>
  </li>
  <li>
    <a href="./claude-code-notifications">Claude Code notifications: sound, desktop or phone when it is done</a>
    <p>The Notification hook, its timing, and a phone push through ntfy.sh.</p>
  </li>
  <li>
    <a href="./ssh-port-forwarding">SSH port forwarding: local, remote and dynamic</a>
    <p>Say what should reach what, and get the ssh -L, -R or -D command for it.</p>
  </li>
  <li>
    <a href="./ssh-port">SSH port: default 22, and how to change it</a>
    <p>Pick a port and a system to get the commands, with port 22 open until the new one works.</p>
  </li>
  <li>
    <a href="./ssh-config">SSH config file: set it up and check it</a>
    <p>Paste your file to see which settings a host gets, with examples for jump hosts and two GitHub accounts.</p>
  </li>
  <li>
    <a href="./chmod-777">chmod 777: what it does, what to use instead, and how to undo it</a>
    <p>Paste ls -l to get the right mode, and repair a folder after chmod -R 777.</p>
  </li>
  <li>
    <a href="./ssh-permission-denied-publickey">SSH "Permission denied (publickey)": find the cause and fix it</a>
    <p>Paste the output of ssh -v to see what went wrong, with fixes for servers, AWS EC2 and GitHub.</p>
  </li>
  <li>
    <a href="./claude-code-ssh">Claude Code over SSH: a working setup</a>
    <p>Key-only login, sessions that survive a disconnect, port forwarding and clipboard limits.</p>
  </li>
  <li>
    <a href="./ntfy-notifications">ntfy notifications from your scripts to your phone</a>
    <p>Build the command for curl, Python or Node.js, and run your own server with Docker, users and tokens.</p>
  </li>
  <li>
    <a href="./ntfy-vs-gotify">ntfy vs Gotify: which push server for your scripts?</a>
    <p>Hosting, phone apps, tokens and priorities compared, and where Apprise fits.</p>
  </li>
  <li>
    <a href="./install-docker-ubuntu-server">Install Docker on Ubuntu Server 24.04: two ways</a>
    <p>Ubuntu's docker.io packages or Docker's repository, the docker group and ufw.</p>
  </li>
  <li>
    <a href="./install-chrome-ubuntu-server">Install Google Chrome on Ubuntu 26.04 and 24.04</a>
    <p>The .deb or Google's apt repository, ARM64, updates, apt errors, headless mode and Claude Code's Chrome integration.</p>
  </li>
  <li>
    <a href="./claude-dangerously-skip-permissions">claude --dangerously-skip-permissions: default, VS Code, root error</a>
    <p>What bypass mode skips, making it the default, the VS Code settings, turning it off, the root error, and the same switch in Codex and Antigravity.</p>
  </li>
  <li>
    <a href="./claude-code-stop-asking-permission">How to make Claude Code stop asking for permission</a>
    <p>Allow rules, acceptEdits and auto mode, from the narrowest fix to the widest.</p>
  </li>
  <li>
    <a href="./update-claude-code">How to update Claude Code</a>
    <p>claude update, npm, apt, dnf and Homebrew, release channels and pinning a version.</p>
  </li>
  <li>
    <a href="./claude-code-statusline">Claude Code statusline: build one that shows your usage</a>
    <p>Tick limits, context, branch or cost, copy the script, and fix an empty line.</p>
  </li>
  <li>
    <a href="./claude-code-settings-json">Claude Code settings.json, explained</a>
    <p>The four settings files, which one wins, and a real server file key by key.</p>
  </li>
  <li>
    <a href="./claude-code-resume-session">How to restart or resume a Claude Code session</a>
    <p>/restart, --continue and --resume, which changes need a restart, and what does not come back.</p>
  </li>
  <li>
    <a href="./claude-code-auto-resume-after-limit">Claude Code auto resume after a limit reset</a>
    <p>Which limit you hit, when Claude Code continues by itself, and how to make claude -p wait on a server.</p>
  </li>
  <li>
    <a href="./claude-code-api-error">Claude Code API error: 500, 529, 400, 401 and 429</a>
    <p>Paste the error, see whose side it is on, and what to do about it.</p>
  </li>
  <li>
    <a href="./claude-code-process-exited-with-code-1">"Claude Code process exited with code 1": find the real error</a>
    <p>Paste the error or the log and get the steps for VS Code, the Claude app and the SDK.</p>
  </li>
  <li>
    <a href="./claude-code-login">Claude Code login on a server: fix errors and stop logouts</a>
    <p>Log in without a browser, find out why it keeps logging you out, and give scripts a token that lasts a year.</p>
  </li>
  <li>
    <a href="./claude-code-new-line">New line in Claude Code, and how to fix Shift+Enter</a>
    <p>Ctrl+J works everywhere. Pick your terminal for Shift+Enter, with VS Code, tmux and a swap of the two keys.</p>
  </li>
</ul>
