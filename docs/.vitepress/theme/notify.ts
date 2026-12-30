export type Way = "mac" | "macSound" | "linux" | "windows" | "phone" | "bell";
export type When = "permission" | "done" | "idle";

export const WAYS: [Way, string][] = [
  ["mac", "Mac notification"],
  ["macSound", "Mac sound"],
  ["linux", "Linux notification"],
  ["windows", "Windows dialog"],
  ["phone", "Phone push (ntfy)"],
  ["bell", "Terminal bell"],
];

export const WHENS: [When, string][] = [
  ["permission", "Claude needs a permission"],
  ["done", "Claude finishes, at once"],
  ["idle", "Claude has waited a minute for you"],
];

const TEXT: Record<When, string> = {
  permission: "Claude needs your permission",
  done: "Claude is done",
  idle: "Claude is waiting for you",
};

/** These can take a while, and Claude should not wait for them. */
const ASYNC: Way[] = ["macSound", "windows", "phone"];

const SOUND: Record<When, string> = { permission: "Ping", done: "Glass", idle: "Glass" };

/** ntfy topics are letters, digits, _ and -, 64 characters at most. */
export const cleanTopic = (topic: string) => topic.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);

export function command(way: Way, when: When, topic: string): string {
  const text = TEXT[when];
  switch (way) {
    case "mac":
      return `osascript -e 'display notification "${text}" with title "Claude Code"'`;
    case "macSound":
      return `afplay /System/Library/Sounds/${SOUND[when]}.aiff`;
    case "linux":
      return `notify-send 'Claude Code' '${text}'`;
    case "windows":
      return `powershell.exe -Command "[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); [System.Windows.Forms.MessageBox]::Show('${text}', 'Claude Code')"`;
    case "phone":
      return `curl -s -m 5 -o /dev/null -H 'Title: Claude Code' -d '${text}' https://ntfy.sh/${cleanTopic(topic) || "YOUR-TOPIC"} || true`;
    case "bell":
      return "";
  }
}

export function settings(way: Way, whens: When[], topic: string): string {
  if (way === "bell") return JSON.stringify({ preferredNotifChannel: "terminal_bell" }, null, 2);
  const hook = (when: When) => ({ type: "command", command: command(way, when, topic), ...(ASYNC.includes(way) ? { async: true } : {}) });
  const notification = (["permission", "idle"] as const)
    .filter((when) => whens.includes(when))
    .map((when) => ({ matcher: `${when}_prompt`, hooks: [hook(when)] }));
  const hooks = {
    ...(notification.length ? { Notification: notification } : {}),
    ...(whens.includes("done") ? { Stop: [{ hooks: [hook("done")] }] } : {}),
  };
  return JSON.stringify({ hooks }, null, 2);
}

export const NOTES: Record<Way, string> = {
  mac: "Nothing appears? Run the test command once, then allow Script Editor under System Settings, Notifications.",
  macSound: "Hear nothing? Check that the Mac is not muted.",
  linux: "Needs a desktop. Install libnotify-bin on Ubuntu or Debian if the command is missing. It does not work on a server over SSH.",
  windows: "This opens a small dialog that stays until you close it. Claude does not wait for it.",
  phone: "Install the ntfy app and subscribe to the same topic. Anyone who knows the topic can read it, so pick a long random one.",
  bell: "Works in any terminal and needs no hook. In Apple Terminal, also turn on Audible bell under Settings, Profiles, Advanced.",
};
