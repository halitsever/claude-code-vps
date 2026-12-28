/** Uninstall commands per system and install method, from code.claude.com/docs/en/setup, read on 28 December 2026. */
export type System = "mac" | "windows" | "linux";
export type Method = "native" | "npm" | "brew" | "winget" | "apt" | "dnf";

export const METHODS: Record<System, Method[]> = {
  mac: ["native", "npm", "brew"],
  windows: ["native", "npm", "winget"],
  linux: ["native", "npm", "apt", "dnf"],
};

const NPM = ["npm uninstall -g @anthropic-ai/claude-code"];
const UNIX = ["rm -f ~/.local/bin/claude", "rm -rf ~/.local/share/claude"];

export function uninstall(system: System, method: Method): string[] {
  if (method === "npm") return NPM;
  if (method === "brew") return ["brew uninstall --cask claude-code"];
  if (method === "winget") return ["winget uninstall Anthropic.ClaudeCode"];
  if (method === "apt")
    return [
      "sudo apt remove claude-code",
      "sudo rm /etc/apt/sources.list.d/claude-code.list /etc/apt/keyrings/claude-code.asc",
    ];
  if (method === "dnf") return ["sudo dnf remove claude-code", "sudo rm /etc/yum.repos.d/claude-code.repo"];
  return system === "windows"
    ? [
        'Remove-Item -Path "$env:USERPROFILE\\.local\\bin\\claude.exe" -Force',
        'Remove-Item -Path "$env:USERPROFILE\\.local\\share\\claude" -Recurse -Force',
      ]
    : UNIX;
}

export const verify = (system: System) => (system === "windows" ? "where.exe claude" : "which -a claude");
