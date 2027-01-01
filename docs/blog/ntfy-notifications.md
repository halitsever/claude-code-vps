---
title: "ntfy Notifications: curl, Python and Docker Setup"
titleTemplate: false
description: "Build an ntfy command for curl, Python or Node.js with title, priority and delay. Then run your own ntfy server with Docker, users and access tokens."
date: 2026-11-28
faq:
  - q: "What is ntfy?"
    a: "ntfy, said like notify, is a free and open-source service that turns an HTTP request into a push notification on your phone or desktop. You can use the public server ntfy.sh or run your own."
  - q: "Do I need an account to use ntfy.sh?"
    a: "No. You pick a topic name, subscribe to it in the app and publish to it with an HTTP POST. Because there is no sign-up, the topic name acts as the password."
  - q: "How many ntfy notifications can I send for free?"
    a: "ntfy.sh allows 250 messages a day by default. You can send 60 requests at once, and after that one more every 5 seconds. A message can be up to 4,096 bytes."
  - q: "Can I send to ntfy.sh from JavaScript on my website?"
    a: "No. Since December 2026 ntfy.sh answers 403 to messages sent from other websites. Send them from your backend, or run your own ntfy server, which has no such rule."
  - q: "Does ntfy work on iPhone?"
    a: "Yes, there is an app in the App Store. With your own server, set upstream-base-url to https://ntfy.sh, or messages can arrive hours late on an iPhone."
---

# ntfy notifications from your scripts to your phone

<p class="post-meta">Halit Sever · 28 November 2026, updated 1 January 2027</p>

[ntfy](https://ntfy.sh) sends a push notification to your phone from anything that can make an HTTP request. Subscribe to a topic in the app, then post a message to the same topic. Fill in the fields and copy the code:

<NtfyBuilder />

The facts on this page come from the [ntfy docs](https://docs.ntfy.sh/publish/), read on 1 January 2027.

## How ntfy works

```bash
curl -d "Backup finished" ntfy.sh/my-topic
```

The path is the topic and the body is the message. You don't create a topic first, it exists as soon as someone uses it. On your phone, install ntfy from Google Play, F-Droid or the App Store, press the plus sign and type the same topic. The web app at ntfy.sh works too.

On ntfy.sh anyone who knows a topic can read it and write to it. That is why the builder starts with a long random name. Keep it out of your repository:

```bash
mkdir -p ~/.config
echo "alerts-$(LC_ALL=C tr -dc 'a-z0-9' </dev/urandom | head -c 16)" > ~/.config/ntfy-topic
chmod 600 ~/.config/ntfy-topic
```

## Priority, tags and delay

| Priority | Name | On an Android phone |
| --- | --- | --- |
| 5 | `urgent` | Very long vibration, sound, pop-over |
| 4 | `high` | Long vibration, sound, pop-over |
| 3 | `default` | Short vibration and sound |
| 2 | `low` | Silent, in the drawer |
| 1 | `min` | Silent, under "Other notifications" |

- **Tags:** a tag that is an emoji short code, such as `warning` or `white_check_mark`, shows as that emoji. Any other tag shows as text.
- **Delay:** from 10 seconds to 3 days. Write `30m`, `tomorrow, 9am` or a Unix timestamp. Clock times use the server's time zone unless you add a header such as `Timezone: Europe/Berlin`.
- **Click:** the address that opens when you tap the notification.

## One notify command for every script

Save this as `~/bin/notify` and make it executable with `chmod +x ~/bin/notify`:

```bash
#!/usr/bin/env bash
# notify "message" [title]
topic=$(cat ~/.config/ntfy-topic 2>/dev/null) || exit 0
curl -fsS -m 5 -H "Title: ${2:-$(hostname)}" --data-raw "$1" "https://ntfy.sh/$topic" >/dev/null || true
```

Then use it after any command:

```bash
if ./backup.sh; then notify "Backup done"; else notify "Backup failed" "db01"; fi
```

`-m 5` and `|| true` keep a slow network from failing the job you report on. `--data-raw` matters when a message starts with `@`, because `-d` would read it as a file name.

[Claude Code notifications](/blog/claude-code-notifications) uses the same idea to tell you when Claude is waiting for an answer.

## Run ntfy with Docker Compose

Your own server has no shared topics, and you decide who may read and write. Save this as `compose.yml`:

```yaml
services:
  ntfy:
    image: binwiederhier/ntfy
    command: serve
    restart: unless-stopped
    environment:
      NTFY_BASE_URL: https://ntfy.example.com
      NTFY_CACHE_FILE: /var/lib/ntfy/cache.db
      NTFY_AUTH_FILE: /var/lib/ntfy/auth.db
      NTFY_AUTH_DEFAULT_ACCESS: deny-all
      NTFY_BEHIND_PROXY: "true"
      NTFY_UPSTREAM_BASE_URL: https://ntfy.sh
    volumes:
      - ./data:/var/lib/ntfy
    ports:
      - "127.0.0.1:8080:80"
```

- `deny-all` closes every topic until you give someone access.
- The port is open on the server itself only. Put nginx or Caddy with HTTPS in front of it. Ports that Docker publishes on all addresses go around ufw, see [Docker on Ubuntu Server](/blog/install-docker-ubuntu-server).
- `NTFY_UPSTREAM_BASE_URL` is for iPhones. Your server tells ntfy.sh that there is a new message, without its text, and the phone fetches it from you. Without this line, a message can take hours to arrive.

## Add a user and an access token

With the container running, make an admin for yourself and a user that can only send:

```bash
docker compose exec ntfy ntfy user add --role=admin me
docker compose exec ntfy ntfy user add backup
docker compose exec ntfy ntfy access backup alerts write-only
docker compose exec ntfy ntfy token add backup
```

The last command prints a token that starts with `tk_`. Scripts send it in a header:

```bash
curl -fsS -H "Authorization: Bearer $NTFY_TOKEN" -d "It works" https://ntfy.example.com/alerts
```

A token can do almost everything its user can, so give each script a user with few rights, not your admin. `ntfy access` lists who may do what, and `ntfy token list` shows the tokens. In the phone app, add your server and log in as the admin.

## When no notification arrives

| What you see | What it means |
| --- | --- |
| curl prints nothing | Without `-f`, curl ends with success even when the server refuses. Use `-fsS`. |
| 403 from a web page | ntfy.sh takes no messages from other websites. |
| 403 from a script | Your server asks for a user or a token with write access. |
| 429 | Too many requests. Wait, or send fewer messages. |
| The message became a file | It was over 4,096 bytes. |
| Hours late on an iPhone | Your own server has no upstream address. |

The 403 for websites is new. ntfy.sh [closed publishing from other sites](https://blog.ntfy.sh/2026/12/16/abuse-cross-site-publishing/) in December 2026 because of abuse. Scripts, servers and the apps are not affected. In a browser it looks like a CORS error, so older JavaScript examples that call ntfy.sh from a page no longer work.

## FAQ

<Faq />

## Related

- [Claude Code notifications](/blog/claude-code-notifications): the hook that calls ntfy when Claude waits
- [ntfy vs Gotify](/blog/ntfy-vs-gotify): when a self-hosted Gotify server fits better
- [Control Claude Code from your phone](/claude-code-on-your-phone): ntfy plus an SSH app
- [Run Claude Code on a remote server](/guide/claude-code): the topic file on a claude-code-vps server
