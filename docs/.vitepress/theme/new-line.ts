export type Kind = "ready" | "setup" | "never" | "apple" | "wsl";

export const TERMINALS: { name: string; kind: Kind }[] = [
  { name: "VS Code or Cursor", kind: "setup" },
  { name: "Apple Terminal", kind: "apple" },
  { name: "iTerm2", kind: "ready" },
  { name: "Ghostty", kind: "ready" },
  { name: "Warp", kind: "ready" },
  { name: "Kitty or WezTerm", kind: "ready" },
  { name: "Windows Terminal", kind: "wsl" },
  { name: "Alacritty", kind: "ready" },
  { name: "Zed", kind: "setup" },
  { name: "GNOME Terminal", kind: "never" },
  { name: "PyCharm, IntelliJ, Android Studio", kind: "never" },
];

export interface NewLine {
  works: string;
  steps: string[];
}

const ALWAYS = "Ctrl+J works right now, without any setup.";
const TMUX = ["Add the four lines from the tmux section below to ~/.tmux.conf.", "Run tmux source-file ~/.tmux.conf, detach, attach again and restart claude."];

export function newLine(name: string, tmux: boolean): NewLine {
  const kind = TERMINALS.find((t) => t.name === name)?.kind ?? "never";
  if (kind === "never") return { works: "Shift+Enter can't work here", steps: ["Use Ctrl+J, or type \\ and press Enter.", "This terminal sends the same signal for Enter and Shift+Enter, so Claude Code can't tell them apart."] };
  if (kind === "apple")
    return {
      works: "Use Ctrl+J or Option+Enter",
      steps: [ALWAYS, "For Option+Enter, open Settings, Profiles, Keyboard and check Use Option as Meta Key.", "If you want Shift+Enter, use a terminal such as iTerm2 or Ghostty."],
    };
  const setup: Record<"ready" | "setup" | "wsl", string[]> = {
    ready: ["If Shift+Enter still sends, update the terminal and run claude update."],
    setup: ["Run /terminal-setup once, on your own computer, outside tmux and SSH.", "Then open a new terminal tab and restart claude."],
    wsl: ["You need Windows Terminal 1.25 or later. Update it in the Microsoft Store.", "On an older version, use Ctrl+J."],
  };
  if (tmux) return { works: "Shift+Enter works after a tmux setting", steps: [ALWAYS, ...(kind === "ready" ? [] : [setup[kind][0]]), ...TMUX] };
  return { works: kind === "setup" ? "Shift+Enter works after /terminal-setup" : kind === "wsl" ? "Shift+Enter works from version 1.25" : "Shift+Enter works without setup", steps: [...(kind === "ready" ? [] : [ALWAYS]), ...setup[kind]] };
}
