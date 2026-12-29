export type Place = "vscode" | "desktop" | "sdk";
export interface Exit { name: string; steps: string[] }

/** The real reasons that hide behind an exit code. Text from the log, first match wins. */
const REASONS: [RegExp, string, string[]][] = [
  [/not logged in|please run \/login|invalid api key|authentication/i, "You are not logged in", ["Open a terminal, run claude, then /login.", "Look for a forgotten API key with: claude auth status. A key beats your subscription login."]],
  [/terms of service|consumer terms|accept.{0,20}terms/i, "New terms are waiting for you", ["Open a terminal, run claude and accept them there.", "Restart the app you came from."]],
  [/no conversation found/i, "The old session is not in this folder", ["Start a new session, or run claude --resume in the project it belongs to."]],
  [/root\/sudo|root privileges|running as root|cannot be used with root/i, "Skipping permissions is refused for root", ["Run it as a normal user, or keep the permission prompts on."]],
  [/did not load|settings file not found|invalid settings|json.{0,30}(error|invalid)|unexpected token/i, "A settings file is broken", ["Check .claude/settings.json in the project and in your home folder. A missing comma or bracket is enough.", "Run claude doctor. It names the file."]],
  [/mcp config/i, "The MCP settings are broken", ["Check the file the message names, usually .mcp.json in the project."]],
  [/unknown option|argument missing|is invalid\. allowed choices/i, "The app starts Claude Code with an option it doesn't know", ["The app and Claude Code don't fit together. Update both.", "In your own code, look at the options you pass."]],
  [/inspector|debugger (attached|listening)|--inspect|node_options/i, "The debugger gets in the way", ["Run your program without the debugger, or remove NODE_OPTIONS from the environment you hand to Claude Code."]],
  [/bun has crashed|segmentation fault|panic/i, "Claude Code itself crashed", ["Update Claude Code or the app, then resume the session.", "If it comes back, go to the previous version. It's a bug, not your project."]],
];

const FIRST: Record<Place, string[]> = {
  vscode: ["Click Show logs under the error. In older versions it says View output logs.", "Look for the last lines before the exit and paste them here."],
  desktop: ["Open Help, then Troubleshooting, then Show Logs.", "Open a terminal in the same folder and run claude. If it works there, the problem is the app: update it, then restart it completely."],
  sdk: ["Pass a stderr callback in the options and print what it receives. The reason is in there.", "Run claude in a terminal in the same folder and as the same user."],
};

export function explain(text: string, place: Place): Exit | null {
  if (!text.trim()) return null;
  for (const [match, name, steps] of REASONS) if (match.test(text)) return { name, steps };
  const code = text.match(/(?:code|status)[^\d-]{0,3}(-?\d+)/i)?.[1] ?? text.match(/^\s*(-?\d+)\s*$/)?.[1];
  if (!code) return null;
  const n = Number(code) < 0 ? Number(code) + 2 ** 32 : Number(code);
  if (n === 0) return { name: "0 is not an error", steps: ["Claude Code ended normally."] };
  if (n === 1) return { name: "Code 1: it stopped, and the reason is in the log", steps: FIRST[place] };
  if (n === 3 || n === 134 || n === 139 || n === 3221225477 || n === 3221226505 || n === 2147483651)
    return { name: `Code ${code}: Claude Code itself crashed`, steps: ["Update Claude Code or the app, then resume the session.", "If it comes back, go to the previous version and report it.", ...(n === 3 ? ["On Windows this was often reported by people with an ARM computer (Snapdragon)."] : [])] };
  if (n === 4294967295) return { name: "Code 4294967295: the Windows way to write -1", steps: ["Update first. Before 2.1.273 the VS Code extension showed this after every answer, although nothing was lost.", "Send your next message. It goes on with the same conversation."] };
  if (n === 132) return { name: "Code 132: your processor doesn't know an instruction", steps: ["On Linux run: grep -m1 -ow avx /proc/cpuinfo. No output means the processor or the virtual machine has no AVX.", "On a VPS, ask for the CPU type host, or move to a newer server. Another way of installing doesn't help."] };
  if (n === 137) return { name: "Code 137: it was killed, often because memory ran out", steps: ["On Linux run: sudo dmesg | grep -i 'killed process'.", "Close other sessions, or add swap or memory."] };
  if (n === 143) return { name: "Code 143: something asked it to stop", steps: ["Look for a timeout in your script, service or container."] };
  if (n === 126 || n === 127) return { name: `Code ${n}: the program wasn't ${n === 127 ? "found" : "allowed to start"}`, steps: [n === 127 ? "Run claude --version in the same environment. Editors and services often have a different PATH." : "Check that the claude file is executable.", "Install Claude Code again if that fails."] };
  if (n === 3221225781 || n === 3221225785) return { name: `Code ${code}: Windows couldn't find or use a DLL`, steps: ["Update the extension or app, so that it brings a fresh copy of Claude Code.", "Still there? Run claude in a terminal. Windows often names the missing file then."] };
  return { name: `Code ${code} has no special meaning we know of`, steps: FIRST[place] };
}
