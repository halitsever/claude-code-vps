export type Where = "terminal" | "script" | "desktop";

export interface Verdict {
  name: string;
  auto: "yes" | "no" | "pick";
  answer: string;
  steps: string[];
  resetAt: Date | null;
}

const DAY = 86_400_000;
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Reads "resets 3:45pm", "resets Mon 12:00am" or "resets Dec 28, 3pm" as the next such moment on this clock. */
export function resetTime(message: string, now = new Date()): Date | null {
  const m = message.match(/resets?\s+(?:at\s+)?(?:(sun|mon|tue|wed|thu|fri|sat)[a-z]*,?\s+)?(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2}),?\s*(?:at\s+)?)?(?:(\d{1,2})(?::(\d{2}))?\s*(am|pm))?/i);
  if (!m || !(m[1] || m[2] || m[4])) return null;
  const at = new Date(now);
  const hour = m[4] ? (Number(m[4]) % 12) + (m[6].toLowerCase() === "pm" ? 12 : 0) : 0;
  at.setHours(hour, Number(m[5] ?? 0), 0, 0);
  if (m[2]) {
    at.setMonth(MONTHS.indexOf(m[2].toLowerCase()), Number(m[3]));
    if (at.getTime() < now.getTime() - 30 * DAY) at.setFullYear(at.getFullYear() + 1);
  } else if (m[1]) {
    at.setDate(at.getDate() + ((DAYS.indexOf(m[1].toLowerCase()) - at.getDay() + 7) % 7));
    if (at <= now) at.setDate(at.getDate() + 7);
  } else if (at <= now) {
    at.setDate(at.getDate() + 1);
  }
  return at;
}

const SCRIPT = "Set CLAUDE_CODE_RETRY_WATCHDOG=1 before claude -p, and the run waits for the reset by itself.";

export function explain(message: string, where: Where, now = new Date()): Verdict | null {
  const text = message.toLowerCase().replace(/’/g, "'");
  const resetAt = resetTime(message, now);
  const result = (name: string, auto: Verdict["auto"], answer: string, steps: string[], at: Date | null = null): Verdict => ({ name, auto, answer, steps, resetAt: at });

  if (/temporarily limiting requests/.test(text))
    return result("Short server throttle", "yes", "This is not your plan limit. Claude Code has already retried it for you.", ["Wait a minute and send the prompt again.", "If it keeps coming back, check status.claude.com."]);
  if (/1m context/.test(text))
    return result("1M context needs usage credits", "no", "Nothing resets here. Your plan covers this context size only through usage credits.", ["Run /model and pick a model without [1m]."]);
  if (/credit balance is too low/.test(text))
    return result("API credit is used up", "no", "This is an API account, not a plan window, so there is no reset to wait for.", ["Add credit in the Claude Console.", "On a subscription, run /status: a leftover ANTHROPIC_API_KEY may be in use."]);
  if (/spend limit|shared budget|individual usage limit|group's budget/.test(text))
    return result("Spend limit", "no", resetAt ? "Access comes back at the reset in the message, or earlier if the spend limit is raised." : "Waiting does not help until the limit is raised.", ["On Pro, Max and Ultra, raise it in Settings, Usage on claude.ai.", "On Team and Enterprise, ask an admin."], resetAt);

  const model = text.match(/(opus|sonnet) limit/);
  const weekly = /weekly limit/.test(text);
  if (model || weekly || /session limit|usage limit reached|5-hour limit|hit your limit/.test(text)) {
    const name = model ? `${model[1] === "opus" ? "Opus" : "Sonnet"} limit` : weekly ? "Weekly limit" : /session limit|5-hour/.test(text) ? "Session limit (5 hours)" : "Usage limit";
    const other = model ? [`Or run /model and switch to a model that is not ${model[1] === "opus" ? "Opus" : "Sonnet"} to keep working now.`] : [];
    if (where === "script") return result(name, "no", "A claude -p run or background session does not wait on its own.", [SCRIPT, "Or run it again after the reset with claude -p --resume and the session ID.", ...other], resetAt);
    if (where === "desktop") return result(name, "pick", "It continues if Auto-continue when limits reset is checked on the limit card.", ["Check the box and leave the app open.", ...other], resetAt);
    const far = resetAt ? resetAt.getTime() - now.getTime() > DAY : weekly;
    if (far) return result(name, "pick", "The reset is more than 24 hours away, so Claude Code does not start the wait on its own.", ["Run /rate-limit-options and pick Wait here, then continue automatically.", "Keep the session open until then, for example inside tmux.", ...other], resetAt);
    return result(name, "yes", "Claude Code waits in the open session and continues the task after the reset.", ["Leave the session open. Esc cancels the wait.", "If you already exited, run claude --continue after the reset.", ...other], resetAt);
  }
  if (/429|rate limit/.test(text))
    return result("API rate limit (429)", "no", "This comes from an API key, a gateway or a cloud provider, not from a plan window.", ["Run /status and check which login is in use.", "Run fewer agents at once, or use a smaller model.", ...(where === "script" ? ["CLAUDE_CODE_RETRY_WATCHDOG=1 keeps retrying instead of failing."] : [])], resetAt);
  return null;
}

export function countdown(at: Date, now = new Date()): string {
  const minutes = Math.max(0, Math.ceil((at.getTime() - now.getTime()) / 60_000));
  const [d, h, m] = [Math.floor(minutes / 1440), Math.floor((minutes % 1440) / 60), minutes % 60];
  return [d && `${d} d`, h && `${h} h`, `${m} min`].filter(Boolean).join(" ");
}
