---
title: "Claude Code Review: /code-review Levels, Cost and a Test"
titleTemplate: false
description: "How to run a code review in Claude Code: branches, pull requests and --fix. Plus a test with seven planted bugs that shows what low, medium and high find."
date: 2026-12-28
faq:
  - q: "How do I run a code review in Claude Code?"
    a: "Type /code-review in a session. It looks at the commits on your branch and at your uncommitted changes. Add a pull request number, a branch or a path to review something else."
  - q: "What is the difference between /review and /code-review?"
    a: "There is none. /review is an alias of /code-review and takes the same levels and flags."
  - q: "How much does a Claude Code review cost?"
    a: "The local /code-review counts toward your normal usage. In my test on a change of 51 new lines, one review was worth $0.11 to $0.29 at API prices. The cloud version, /code-review ultra, typically costs $5 to $25 after three free runs on Pro, Max and Ultra."
  - q: "Which level should I use?"
    a: "Use medium before a pull request. In my test it found all seven planted bugs, the same as high. Low was faster but missed three, including a broken permission check."
  - q: "Can Claude Code review a GitHub pull request?"
    a: "Yes. Run /code-review with the pull request number, and add --comment to post the findings on it. Automatic reviews of every pull request need a Team or Enterprise plan, or your own CI job."
  - q: "Does /code-review change my files?"
    a: "It is told to only report. With --fix it also edits your files, and those edits go through your permission mode."
---

# Claude Code review: how to use /code-review

<p class="post-meta">Halit Sever · 28 December 2026</p>

Type this in a Claude Code session, on the branch you want checked:

```
/code-review medium
```

Claude reads your commits and uncommitted changes, looks for bugs, and lists what it found. It works on every plan. `/review` is the same command under another name.

The commands come from [Anthropic's docs](https://code.claude.com/docs/en/code-review-local), read on 28 December 2026. The test below is my own, on Claude Code 2.1.358 with Opus 5.6.

## Low, medium or high: a test

I took a small invoicing project and added a change of 51 lines with seven bugs in it. The one test in the project still passed. Then I ran each level twice.

| Bug | Low | Medium | High |
| --- | --- | --- | --- |
| Page 1 skips the first 20 rows | Yes | Yes | Yes |
| SQL injection in the search | Yes | Yes | Yes |
| Median sorts numbers as text | Yes | Yes | Yes |
| January 31 plus a month is March 3 | Yes | Yes | Yes |
| Missing `await`, so anyone may edit | **No** | Yes | Yes |
| Total changed to euros, receipt still expects cents | **No** | Yes | Yes |
| Coupon makes the total negative | **No** | Yes | Yes |
| **Time** | 10 s | 24 s | 28 s |
| **Cost at API prices** | $0.11, $0.20 | $0.26, $0.27 | $0.27, $0.29 |

Both runs of a level found the same planted bugs. Medium and high also reported real problems that I hadn't planted, such as `NaN` for a customer without invoices.

Low missed two of the worst ones. The permission check and the receipt both depend on a file that the change didn't touch: `canEdit` is async in `access.js`, and `report.js` still passes the total on as cents.

So `medium` is the level to run before a pull request. On a change this small, `high` cost about the same and found the same seven. It is one small project, so expect other numbers on yours.

### What it says about good code

I then fixed all seven bugs and ran the review again. Low reported one thing, the `NaN` case, which was right. High reported nine. Some were useful, like a coupon that works twice. Others were questions of taste for a small shop, like two coupons redeemed in the same instant.

A long list doesn't mean the code is bad. Read the `failure_scenario` of each finding and ask whether it can happen to you.

## Choose what gets reviewed

| To review | Type |
| --- | --- |
| Your branch and uncommitted changes | `/code-review` |
| A pull request | `/code-review 1234` |
| One folder or file | `/code-review src/auth` |
| Your last three commits | `/code-review HEAD~3..HEAD` |
| One branch against another | `/code-review main...my-feature` |

Put the level first and the target last: `/code-review high 1234`.

If you leave the level out, Claude Code takes the last one you typed, even if that was in an older session. It says so with a line like `Reusing high effort, the level you typed last time`.

## Let Claude fix what it finds

```
/code-review medium --fix
```

I ran this on the project with the seven bugs. It took 59 seconds, was worth $0.34, and all seven were gone. I checked that with a script of my own, because Claude said openly that it hadn't been able to run the tests.

It left one finding alone, a coupon that can be redeemed again and again, because that needs a decision by the owner.

Commit before you start. The review can run in the background, and then `/rewind` doesn't bring back every file it changed. With a commit, `git diff` shows the fixes and `git restore .` removes them.

## Useful flags

| Flag | What it does |
| --- | --- |
| `--comment` | Posts the findings on the pull request |
| `--fix` | Edits your files |
| `--include-nits` | Also shows small things |
| `--include-pre-existing` | Also shows bugs that were there before |
| `--max-findings all` | Lifts the limit on the list |

The limit matters more than it looks. All of my medium and high runs on the buggy project stopped at exactly ten findings. If you see ten, fix them and run it again, or pass `--max-findings all`.

## Give it your own rules with REVIEW.md

Put a `REVIEW.md` in the root of the repository:

```md
# Review instructions

## Do not report

- Two requests at the same time
- What happens to paid invoices

## Always check

- Every new exported function has a test in `test/`
```

I added this file and repeated the high review of the fixed project. Both unwanted topics were gone, and there was a new finding: none of the new functions had a test.

The file only counts once it is on the default branch of `origin`. A `REVIEW.md` that exists only on your feature branch is not used. Rules for all of Claude's work, not only reviews, belong in `CLAUDE.md`.

## Run it from a script

```bash
claude -p "/code-review medium" --max-budget-usd 2
```

`-p` waits for the review and prints the findings. `--max-budget-usd` stops it when it gets too expensive. This is how I ran the test above, and it works the same way over [SSH on a server](/blog/claude-code-ssh).

## The other kinds of review

| | Cost | For whom |
| --- | --- | --- |
| `/code-review` | Your normal usage | Every plan |
| `/code-review ultra` | $5 to $25 after the free runs | claude.ai login |
| Code Review on GitHub | Usage credits | Team, Enterprise |
| Your own CI job | API key | Everyone |
| `/security-review` | Your normal usage | Security only |

`ultra` and the GitHub version run in Anthropic's cloud, `/code-review` and `/security-review` in your own session.

`ultra` takes about 5 to 15 minutes. The three free runs are for Pro, Max and Ultra plans, and a run that you stop early still uses one up. I haven't tested it here.

With the GitHub version, somebody with write access comments `@claude review` on a pull request to start one.

## FAQ

<Faq />

## Related

- [Claude Code plan mode](/blog/claude-code-plan-mode): check the plan before there is code to review
- [Change the model in Claude Code](/blog/claude-code-change-model): every way to switch, and what it costs
- [Stop the permission prompts](/blog/claude-code-stop-asking-permission): `--fix` asks before each edit in manual mode
