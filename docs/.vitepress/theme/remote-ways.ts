export type Way = "terminal" | "desktop" | "phone";

export interface Choice {
  way: Way;
  user: string;
  host: string;
  port: string;
  folder: string;
  apiKey: boolean;
}

export const validUser = (v: string) => /^[a-z_][a-z0-9_-]*$/i.test(v);
/** Host names, IPv4 and bare IPv6 addresses. No spaces, quotes or leading dash. */
export const validHost = (v: string) => /^[a-z0-9]([a-z0-9.:-]*[a-z0-9])?$/i.test(v);
export const validPort = (v: string) => /^\d{1,5}$/.test(v) && Number(v) >= 1 && Number(v) <= 65535;

/** Quotes a folder for the remote shell and leaves a leading ~/ outside, so it still expands. */
export function quoteFolder(folder: string): string {
  const quote = (s: string) => (/^[\w@%+=:,./-]+$/.test(s) ? s : `'${s.replace(/'/g, `'\\''`)}'`);
  if (folder === "~") return "~";
  if (folder.startsWith("~/")) return folder.length > 2 ? `~/${quote(folder.slice(2))}` : "~/";
  return folder.startsWith("-") ? quote(`./${folder}`) : quote(folder);
}

export function sshCommand(c: Choice): string {
  const user = validUser(c.user) ? c.user : "dev";
  const host = validHost(c.host) ? c.host : "SERVER-IP";
  const port = validPort(c.port) && Number(c.port) !== 22 ? `-p ${Number(c.port)} ` : "";
  return `ssh ${port}${user}@${host}`;
}

export function steps(c: Choice): { title: string; code?: string; note?: string }[] {
  const ssh = sshCommand(c);
  const cd = c.folder ? `cd ${quoteFolder(c.folder)}\n` : "";
  if (c.way === "desktop")
    return [
      { title: "Check that a plain login works from your computer", code: ssh },
      { title: "In the Claude app, open Code, then Add SSH connection, and enter this as SSH host", code: ssh.replace(/^ssh (?!-p)/, "") },
      { title: `Choose the folder${c.folder ? ` ${c.folder}` : " with your code"} and send your task`, note: "The app installs Claude Code on the server by itself, in ~/.claude/remote." },
    ];
  return [
    { title: "Log in to the server", code: ssh },
    { title: "Open a tmux session that stays when you disconnect", code: "tmux new -A -s claude" },
    ...(c.apiKey && c.way === "terminal"
      ? [{ title: "Give this session your API key", code: "read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY", note: "Paste the key and press Enter. It is not shown and not saved in your shell history." }]
      : []),
    c.way === "phone"
      ? { title: "Start Remote Control in your project", code: `${cd}claude remote-control`, note: "Press the spacebar for a QR code, or open claude.ai/code and pick the session." }
      : { title: "Start Claude Code in your project", code: `${cd}claude` },
    { title: "Leave with Ctrl+B, then D. Claude keeps working. Come back with", code: ssh.replace(/^ssh /, "ssh -t ") + " tmux new -A -s claude" },
  ];
}
