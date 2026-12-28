export type Kind = "local" | "remote" | "socks";
export type Input = { kind: Kind; server: string; host: string; port: string; listen: string; open: boolean };
export type Forward = { errors: string[]; command: string; config: string; use: string; notes: string[] };

const HOST = /^(?:[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?|\[[0-9a-f:]+\])$/i;
const isPort = (t: string) => /^\d{1,5}$/.test(t) && Number(t) >= 1 && Number(t) <= 65535;

export function forward(raw: Input): Forward {
  const i = { ...raw, server: raw.server.trim(), host: raw.host.trim(), port: raw.port.trim(), listen: raw.listen.trim() };
  const m = i.server.match(/^(?:([a-z_][a-z0-9_.-]*)@)?([^@]+)$/i);
  const errors: string[] = [];
  if (!m || !HOST.test(m[2])) errors.push("Enter the server as user@server.");
  if (i.kind !== "socks" && !HOST.test(i.host)) errors.push("Enter a host name or address for the program, for example localhost.");
  if (i.kind !== "socks" && !isPort(i.port)) errors.push("The port of the program is a number from 1 to 65535.");
  if (!isPort(i.listen)) errors.push("The new port is a number from 1 to 65535.");
  if (errors.length || !m) return { errors, command: "", config: "", use: "", notes: [] };

  const low = Number(i.listen) < 1024;
  const block = (line: string) => `Host tunnel\n  HostName ${m[2]}\n${m[1] ? `  User ${m[1]}\n` : ""}  ${line}\n  ExitOnForwardFailure yes`;
  if (i.kind === "socks") {
    return {
      errors, command: `ssh -N -D ${i.listen} ${i.server}`, config: block(`DynamicForward ${i.listen}`),
      use: `Set localhost:${i.listen} as the SOCKS5 proxy in your browser. Its traffic then leaves from the server.`,
      notes: low ? [`On Linux, only root can open ports below 1024. Use 1080 instead of ${i.listen}.`] : [],
    };
  }
  /** zsh and bash read * and [ as patterns. */
  const quote = (t: string) => (/[*[]/.test(t) ? `'${t}'` : t);
  if (i.kind === "local") {
    return {
      errors, command: `ssh -N -L ${quote(`${i.listen}:${i.host}:${i.port}`)} ${i.server}`, config: block(`LocalForward ${i.listen} ${i.host}:${i.port}`),
      use: `While this runs, localhost:${i.listen} on your computer is ${i.host === "localhost" ? `port ${i.port} of the server` : `${i.host}:${i.port}, reached from the server`}.`,
      notes: low ? [`On Linux, only root can open ports below 1024. Use a higher number than ${i.listen}.`] : [],
    };
  }
  const spec = `${i.open ? "*:" : ""}${i.listen}`;
  const arg = `${spec}:${i.host}:${i.port}`;
  return {
    errors, command: `ssh -N -R ${quote(arg)} ${i.server}`, config: block(`RemoteForward ${spec} ${i.host}:${i.port}`),
    use: i.open
      ? `While this runs, anybody who reaches port ${i.listen} of the server gets ${i.host}:${i.port} from your side.`
      : `While this runs, localhost:${i.listen} on the server is ${i.host === "localhost" ? `port ${i.port} of your computer` : `${i.host}:${i.port}, reached from your computer`}.`,
    notes: [
      ...(i.open ? ["The server needs GatewayPorts clientspecified in its sshd_config. Without it, the port only opens for the server itself, and ssh doesn't tell you."] : []),
      ...(low ? ["Only root can open ports below 1024 on the server."] : []),
    ],
  };
}
