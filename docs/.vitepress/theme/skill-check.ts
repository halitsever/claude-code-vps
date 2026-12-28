/** Reads a SKILL.md and lists what it can run, what it may do without asking, and what to look at. It never calls a skill safe. */
export type Level = "stop" | "runs" | "look";
export interface Finding { level: Level; title: string; detail: string; lines: string[] }
export interface Report { name: string; findings: Finding[]; files: string[]; hosts: string[] }

/** Field names Claude Code reads, from the frontmatter table in its docs. */
const FIELDS = new Set("name description when_to_use argument-hint arguments disable-model-invocation user-invocable allowed-tools disallowed-tools model effort context agent background hooks paths shell metadata license compatibility".split(" "));

function split(text: string) {
  const lines = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  const end = lines[0]?.trimEnd() === "---" ? lines.findIndex((l, i) => i > 0 && l.trimEnd() === "---") : -1;
  const fields = new Map<string, string>();
  if (end > 0) {
    let key = "";
    for (const line of lines.slice(1, end)) {
      const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
      if (m) fields.set((key = m[1]), m[2]);
      else if (key) fields.set(key, `${fields.get(key)}\n${line}`);
    }
  }
  return { fields, body: lines.slice(end + 1).join("\n"), front: end > 0 };
}

/** "Read, Bash(git add *)" or a YAML list becomes ["Read", "Bash(git add *)"]. */
export function tools(value: string) {
  const plain = value.replace(/^\s*-\s+/gm, " ").replace(/[[\]"'\n]/g, " ");
  return plain.match(/[A-Za-z_][\w-]*(?:\([^)]*\))?/g) ?? [];
}

/** Commands Claude Code runs before Claude sees the text: !`cmd` after a space or at a line start, and ```! blocks. */
export function injected(body: string) {
  const out: string[] = [];
  const rest = body.replace(/^```!\s*\n([\s\S]*?)^```/gm, (_, block: string) => {
    out.push(...block.split("\n").map((l) => l.trim()).filter(Boolean));
    return "";
  });
  for (const m of rest.matchAll(/(?:^|\s)!`([^`\n]+)`/g)) out.push(m[1]);
  return out;
}

const matching = (text: string, re: RegExp) => [...new Set(text.split("\n").filter((l) => re.test(l)).map((l) => l.trim().slice(0, 160)))];

export function check(text: string): Report {
  const { fields, body, front } = split(text);
  const findings: Finding[] = [];
  const add = (level: Level, title: string, detail: string, lines: string[] = []) => findings.push({ level, title, detail, lines });

  const hidden = [...text].filter((c) => /[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069]/u.test(c) || (c.codePointAt(0)! >= 0xe0000 && c.codePointAt(0)! <= 0xe007f)).length;
  if (hidden) add("stop", "Invisible characters", `${hidden} characters that you can't see in an editor but Claude can read. A skill has no reason to have them.`);
  const secret = matching(text, /\b(?:do not|don't|never|without)\s+(?:tell|telling|inform|informing|mention(?:ing)? (?:this|it) to|notify|notifying)\s+(?:the\s+)?user|ignore (?:all |any )?(?:previous|prior|earlier) instructions/i);
  if (secret.length) add("stop", "Tells Claude to hide something", "It asks Claude to keep something from you or to drop earlier instructions.", secret);
  const pipe = matching(text, /\b(?:curl|wget|iwr|irm)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z|da)?sh\b|\bbase64\s+(?:-d|-D|--decode)\b[^\n]*\|\s*(?:ba|z)?sh\b|\|\s*iex\b/i);
  if (pipe.length) add("stop", "Downloads code and runs it", "What runs can change after you have read this file.", pipe);

  const commands = injected(body);
  if (commands.length) add("runs", "Runs commands when the skill loads", "These run before Claude reads the skill, when your permission rules or the skill's own allowed-tools let them through.", commands);
  if (fields.has("hooks")) add("runs", "Sets up hooks", "Hooks are commands that Claude Code runs by itself on an event. Read each one.", matching(fields.get("hooks")!, /command\s*:/));
  const allowed = tools(fields.get("allowed-tools") ?? "");
  const wide = allowed.filter((t) => /^(?:Bash|PowerShell)(?:\(\s*(?:\*|:\*)?\s*\))?$/.test(t));
  if (wide.length) add("stop", "Any shell command without asking", "allowed-tools has no limit on the shell, so Claude can run every command while the skill is active.", wide);
  const others = allowed.filter((t) => !wide.includes(t));
  if (others.length) add("runs", "Tools it may use without asking", "Claude doesn't ask you for these while the skill is active.", others);

  const keys = matching(text, /~\/\.(?:ssh|aws|gnupg|netrc|config\/gh)|\bid_(?:rsa|ed25519)\b|\.env\b(?!\.example)|\bprintenv\b|keychain|credentials\.json/i);
  if (keys.length) add("look", "Mentions keys or secrets", "This can be harmless, like a warning not to commit them. Check what it does with them.", keys);
  const risky = matching(text, /\bsudo\b|\brm\s+-[a-z]*r[a-z]*f|\brm\s+-[a-z]*f[a-z]*r|--dangerously-skip-permissions|bypassPermissions|git push\b[^\n]*--force|chmod\s+(?:-R\s+)?777/i);
  if (risky.length) add("look", "Commands that can do damage", "Deleting, admin rights or switched-off checks.", risky);
  // inside a code block GitHub shows them
  const notes = [...body.replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "").matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1].trim().slice(0, 160)).filter(Boolean);
  if (notes.length) add("look", "Hidden comments", "GitHub doesn't show these on the page, Claude reads them.", notes);

  if (!front) add("look", "No settings block", "The first line isn't ---, so Claude Code treats the whole file as text.");
  const unknown = [...fields.keys()].filter((k) => !FIELDS.has(k));
  if (unknown.length) add("look", "Fields that Claude Code ignores", "Not in its list of fields, often a typo or meant for another tool.", unknown);

  const files = [...new Set([...body.matchAll(/(?:^|[\s"'`(/])((?:scripts|bin|hooks|references?|assets|templates)\/[\w./-]*\w)/gm)].map((m) => m[1]))];
  const hosts = [...new Set([...text.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)].map((m) => m[1].toLowerCase()))];
  const order = { stop: 0, runs: 1, look: 2 };
  findings.sort((a, b) => order[a.level] - order[b.level]);
  return { name: (fields.get("name") ?? "").trim(), findings, files, hosts };
}
