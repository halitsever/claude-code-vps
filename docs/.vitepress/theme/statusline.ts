export type Part = "folder" | "branch" | "model" | "effort" | "context" | "five" | "week" | "cost" | "pr";
export type Options = { parts: Part[]; bar: boolean; reset: boolean; colour: boolean };

export const PARTS: [Part, string][] = [
  ["model", "Model"],
  ["effort", "Effort level"],
  ["folder", "Folder"],
  ["branch", "Git branch"],
  ["pr", "Pull request"],
  ["context", "Context used"],
  ["five", "5-hour limit"],
  ["week", "Weekly limit"],
  ["cost", "Session cost"],
];

/** What the preview shows. The test sets the folder and `resets_at`, 14:30 local time. */
export const SAMPLE = {
  workspace: { current_dir: "/home/anna/shop" },
  model: { display_name: "Opus" },
  effort: { level: "high" },
  context_window: { used_percentage: 41.7 },
  rate_limits: { five_hour: { used_percentage: 72.4, resets_at: 0 }, seven_day: { used_percentage: 18 } },
  cost: { total_cost_usd: 1.2345 },
  pr: { number: 42 },
};

const TINT = `tint() {
  local c=32
  [ "$1" -ge 70 ] && c=33
  [ "$1" -ge 90 ] && c=31
  printf '\\033[%sm%s\\033[0m' "$c" "$2"
}`;

const BAR = `bar() {
  local n=$(($1 / 10)) full='##########' rest='----------'
  echo "\${full:0:n}\${rest:0:10-n}"
}`;

export function script({ parts, bar, reset, colour }: Options): string {
  const show = (name: string, label: string) => (colour ? `$(tint "$${name}" "${label}")` : label);
  const add = (name: string, text: string) => `[ -n "$${name}" ] && parts+=("${text}")`;
  const pieces: Record<Part, string[]> = {
    model: ["model=$(get .model.display_name)", add("model", "$model")],
    effort: ["effort=$(get .effort.level)", add("effort", "$effort")],
    folder: [add("dir", "${dir##*/}")],
    branch: ['branch=$(git -C "$dir" --no-optional-locks branch --show-current 2>/dev/null)', add("branch", "$branch")],
    pr: ["pr=$(get .pr.number)", add("pr", "PR $pr")],
    context: ["ctx=$(percent .context_window.used_percentage)", add("ctx", show("ctx", `ctx ${bar ? '[$(bar "$ctx")] ' : ""}$ctx%`))],
    five: [
      "five=$(percent .rate_limits.five_hour.used_percentage)",
      ...(reset
        ? [
            "at=$(get .rate_limits.five_hour.resets_at)",
            "# Linux reads date -d, a Mac reads date -r",
            '[ -n "$at" ] && at=" until $(date -d "@$at" +%H:%M 2>/dev/null || date -r "$at" +%H:%M)"',
          ]
        : []),
      add("five", show("five", "5h $five%") + (reset ? "$at" : "")),
    ],
    week: ["week=$(percent .rate_limits.seven_day.used_percentage)", add("week", show("week", "7d $week%"))],
    cost: [`cost=$(jq -r '.cost.total_cost_usd | numbers | . * 100 | round / 100' <<<"$input")`, add("cost", "\\$$cost")],
  };
  const percent = parts.some((part) => part === "context" || part === "five" || part === "week");
  return [
    "#!/bin/bash",
    "input=$(cat)",
    `get() { jq -r "$1 // empty" <<<"$input"; }`,
    ...(percent ? [`percent() { jq -r "$1 | numbers | round" <<<"$input"; }`] : []),
    ...(percent && colour ? [TINT] : []),
    ...(parts.includes("context") && bar ? [BAR] : []),
    ...(parts.includes("folder") || parts.includes("branch") ? ["dir=$(get .workspace.current_dir)"] : []),
    "parts=()",
    "",
    ...PARTS.filter(([part]) => parts.includes(part)).flatMap(([part]) => pieces[part]),
    "",
    `out=$(printf ' | %s' "\${parts[@]}")`,
    'echo "${out:3}"',
    "",
  ].join("\n");
}

export type Piece = { text: string; tone?: "low" | "mid" | "high" };

/** The same line the script prints for SAMPLE. */
export function preview({ parts, bar, reset, colour }: Options): Piece[][] {
  const tone = (n: number) => (colour ? (n >= 90 ? "high" : n >= 70 ? "mid" : "low") : undefined);
  const all: Record<Part, Piece[]> = {
    model: [{ text: "Opus" }],
    effort: [{ text: "high" }],
    folder: [{ text: "shop" }],
    branch: [{ text: "feature/login" }],
    pr: [{ text: "PR 42" }],
    context: [{ text: `ctx ${bar ? "[####------] " : ""}42%`, tone: tone(42) }],
    five: [{ text: "5h 72%", tone: tone(72) }, ...(reset ? [{ text: " until 14:30" }] : [])],
    week: [{ text: "7d 18%", tone: tone(18) }],
    cost: [{ text: "$1.23" }],
  };
  return PARTS.filter(([part]) => parts.includes(part)).map(([part]) => all[part]);
}
