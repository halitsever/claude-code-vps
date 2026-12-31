export interface Setup {
  desktop: boolean;
  privateRdp: boolean;
  user: string;
  timezone: string;
  yes: boolean;
  dryRun: boolean;
}

const INSTALL = "https://raw.githubusercontent.com/halitsever/claude-code-vps/main/install.sh";

/** The same rule as preflight() in lib/setup.sh. */
export const validUser = (user: string) => /^[a-z_][a-z0-9_-]*$/.test(user);

/** Time zone names from the browser look like Europe/Istanbul or Etc/GMT+3. */
export const validZone = (zone: string) => /^[A-Za-z0-9_+/-]+$/.test(zone);

export function setupCommand(s: Setup): string {
  const options = [
    ...(s.user && validUser(s.user) ? ["--user", s.user] : []),
    ...(s.timezone && validZone(s.timezone) ? ["--timezone", s.timezone] : []),
    ...(s.desktop ? (s.privateRdp ? ["--rdp-private"] : []) : ["--no-desktop"]),
    ...(s.yes ? ["--yes"] : []),
    ...(s.dryRun ? ["--dry-run"] : []),
  ];
  return options.length ? `curl -fsSL ${INSTALL} \\\n  | sudo bash -s -- ${options.join(" ")}` : `curl -fsSL ${INSTALL} | sudo bash`;
}

export const TEXT = {
  en: {
    what: "What do you want on the server?",
    terminal: "Claude Code in the terminal",
    desktop: "Claude Code and a KDE desktop",
    options: "Options",
    privateRdp: "Keep the desktop closed to the internet (reach it through an SSH tunnel)",
    zone: "Set the server's time zone to",
    yes: "Ask me nothing (a password is generated and shown at the end)",
    dryRun: "Only show what it would do",
    user: "User name",
    badUser: "Use lowercase letters, digits, - and _. Start with a letter or _.",
    run: "Run this on the server",
    copy: "Copy command",
    copied: "Copied",
    need: { true: "Server: 2 vCPU and 4 GB of RAM at least, 4 vCPU and 8 GB for a comfortable desktop.", false: "Server: 4 GB of RAM or more. That is what Anthropic asks for." },
    next: "Then log in from your computer and start Claude Code:",
  },
  ru: {
    what: "Что нужно на сервере?",
    terminal: "Claude Code в терминале",
    desktop: "Claude Code и рабочий стол KDE",
    options: "Параметры",
    privateRdp: "Не открывать рабочий стол в интернет (вход через SSH-туннель)",
    zone: "Часовой пояс сервера:",
    yes: "Не задавать вопросов (пароль сгенерируется и появится в конце)",
    dryRun: "Только показать, что будет сделано",
    user: "Имя пользователя",
    badUser: "Можно строчные латинские буквы, цифры, - и _. Первый символ: буква или _.",
    run: "Выполните на сервере",
    copy: "Копировать",
    copied: "Скопировано",
    need: { true: "Сервер: минимум 2 vCPU и 4 ГБ RAM, для удобной работы 4 vCPU и 8 ГБ.", false: "Сервер: от 4 ГБ RAM. Столько требует Anthropic." },
    next: "Затем войдите со своего компьютера и запустите Claude Code:",
  },
};
