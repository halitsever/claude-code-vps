export type System = "ubuntu" | "debian" | "redhat";

/** Ports that other programs use so often that sshd would get in their way. */
const TAKEN: Record<number, string> = {
  21: "FTP", 23: "Telnet", 25: "mail", 53: "DNS", 80: "web servers", 110: "mail", 143: "mail", 443: "web servers", 465: "mail", 587: "mail",
  993: "mail", 995: "mail", 3000: "many web apps", 3306: "MySQL", 3389: "Remote Desktop", 5432: "PostgreSQL", 5900: "VNC", 6379: "Redis",
  8000: "many web apps", 8080: "many web apps", 8443: "web servers", 9090: "Prometheus and Cockpit", 27017: "MongoDB",
};

export type PortCheck = { ok: boolean; notes: string[] };

export function checkPort(text: string): PortCheck {
  const t = text.trim();
  if (!/^\d+$/.test(t)) return { ok: false, notes: ["A port is a whole number from 1 to 65535."] };
  const n = Number(t);
  if (n < 1 || n > 65535) return { ok: false, notes: ["A port is a whole number from 1 to 65535."] };
  if (n === 22) return { ok: false, notes: ["22 is the default. There is nothing to change."] };
  const notes: string[] = [];
  if (TAKEN[n]) notes.push(`Port ${n} is normally used by ${TAKEN[n]}. Pick another one if that may run on this server.`);
  if (n >= 32768 && n <= 60999) notes.push("Linux hands out ports from 32768 to 60999 to outgoing connections. One of them can hold the port when SSH starts, so a number below 32768 is safer.");
  if (n > 1023 && n < 32768 && !notes.length) notes.push("Good choice. Check with the first command that nothing uses it yet.");
  if (n < 1024 && !TAKEN[n]) notes.push("Ports below 1024 are reserved for known services. A number from 1024 to 32767 is less likely to clash.");
  return { ok: true, notes };
}

export type Step = { title: string; code: string };

export function portSteps(system: System, port: number): Step[] {
  const file = "/etc/ssh/sshd_config.d/10-port.conf";
  const restart = system === "ubuntu"
    ? "sudo sshd -t && sudo systemctl daemon-reload && sudo systemctl restart ssh.socket"
    : `sudo sshd -t && sudo systemctl restart ${system === "redhat" ? "sshd" : "ssh"}`;
  const red = system === "redhat";
  return [
    { title: "See whether the port is free. No output means yes", code: `sudo ss -tlnp 'sport = :${port}'` },
    {
      title: red ? "Allow it in SELinux and the firewall" : "Allow it in the firewall, if you use ufw",
      code: red
        ? `sudo dnf install policycoreutils-python-utils\nsudo semanage port -a -t ssh_port_t -p tcp ${port}\nsudo firewall-cmd --permanent --add-port=${port}/tcp\nsudo firewall-cmd --reload`
        : `sudo ufw allow ${port}/tcp`,
    },
    { title: "Listen on both ports for now", code: `printf 'Port 22\\nPort ${port}\\n' | sudo tee ${file}\n${restart}` },
    { title: "Log in from a second terminal. Keep the first one open", code: `ssh -p ${port} user@server` },
    {
      title: "If that worked, close port 22",
      code: `echo 'Port ${port}' | sudo tee ${file}\n${restart}\n` + (red ? "sudo firewall-cmd --permanent --remove-service=ssh\nsudo firewall-cmd --reload" : "sudo ufw delete allow 22/tcp"),
    },
  ];
}
