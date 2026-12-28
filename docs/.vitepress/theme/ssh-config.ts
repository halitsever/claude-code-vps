/** Reads an ssh config file the way ssh does and says which settings apply to one host. */
const KNOWN = new Set(
  "addkeystoagent addressfamily batchmode bindaddress bindinterface casignaturealgorithms canonicaldomains canonicalizefallbacklocal canonicalizehostname canonicalizemaxdots canonicalizepermittedcnames certificatefile channeltimeout checkhostip ciphers clearallforwardings compression connecttimeout connectionattempts controlmaster controlpath controlpersist dynamicforward enableescapecommandline enablesshkeysign escapechar exitonforwardfailure fingerprinthash forkafterauthentication forwardagent forwardx11 forwardx11timeout forwardx11trusted gssapiauthentication gssapidelegatecredentials gatewayports globalknownhostsfile hashknownhosts host hostkeyalgorithms hostkeyalias hostbasedacceptedalgorithms hostbasedauthentication hostname ipqos identitiesonly identityagent identityfile ignoreunknown include kbdinteractiveauthentication kbdinteractivedevices kexalgorithms knownhostscommand localcommand localforward loglevel logverbose macs match nohostauthenticationforlocalhost nohostauthenticationforproxycommand numberofpasswordprompts obscurekeystroketiming pkcs11provider passwordauthentication permitlocalcommand permitremoteopen port preferredauthentications proxycommand proxyjump proxyusefdpass pubkeyacceptedalgorithms pubkeyauthentication refuseconnection rekeylimit remotecommand remoteforward requesttty requiredrsasize revokedhostkeys securitykeyprovider sendenv serveralivecountmax serveraliveinterval sessiontype setenv stdinnull streamlocalbindmask streamlocalbindunlink stricthostkeychecking syslogfacility tcpkeepalive tag tunnel tunneldevice updatehostkeys usekeychain user userknownhostsfile verifyhostkeydns versionaddendum visualhostkey warnweakcrypto xauthlocation pubkeyacceptedkeytypes challengeresponseauthentication hostbasedkeytypes dsaauthentication cipher protocol useroaming keepalive identityfile2 skeyauthentication rsaauthentication useprivilegedport rhostsrsaauthentication rhostsauthentication globalknownhostsfile2 userknownhostsfile2 smartcarddevice compressionlevel fallbacktorsh usersh afstokenpassing kerberosauthentication tisauthentication".split(" "),
);
/** These add up. For every other setting the first value wins. */
const REPEATS = new Set(["identityfile", "certificatefile", "localforward", "remoteforward", "dynamicforward", "sendenv"]);

export interface Setting { name: string; value: string; line: number }
export interface Ignored extends Setting { by: number }
export interface SshConfigResult {
  settings: Setting[];
  ignored: Ignored[];
  /** Lines of the Host blocks that match, without blocks of only a star. */
  blocks: number[];
  errors: { line: number; text: string }[];
  /** Match and Include lines, which depend on more than this file. */
  skipped: number[];
}

/** One word per item, quotes removed, comments cut off. */
function words(s: string): string[] {
  const out: string[] = [];
  let cur = "", quote = "", open = false;
  for (const c of s) {
    if (quote) { if (c === quote) quote = ""; else cur += c; }
    else if (c === '"' || c === "'") { quote = c; open = true; }
    else if (/\s/.test(c)) { if (open || cur) out.push(cur); cur = ""; open = false; }
    else if (c === "#" && !cur && !open) break;
    else cur += c;
  }
  if (open || cur) out.push(cur);
  return out;
}

function glob(pattern: string, host: string): boolean {
  const re = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp(`^${re}$`).test(host);
}

function matches(patterns: string[], host: string): boolean {
  let hit = false;
  for (const p of patterns) {
    if (p.startsWith("!")) { if (glob(p.slice(1), host)) return false; }
    else if (glob(p, host)) hit = true;
  }
  return hit;
}

export function readSshConfig(text: string, host: string): SshConfigResult {
  const r: SshConfigResult = { settings: [], ignored: [], blocks: [], errors: [], skipped: [] };
  const first = new Map<string, Setting>();
  let active = true, unclear = false;
  let ignore: string[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    const m = raw.trim().match(/^([^\s=#"]+)(?:\s*=\s*|\s+|$)(.*)$/);
    if (!m) return;
    const name = m[1], key = name.toLowerCase(), args = words(m[2]);
    if (key === "ignoreunknown" && active) ignore = args.join(",").toLowerCase().split(",");
    if (!KNOWN.has(key) && matches(ignore, key)) return;
    if (!KNOWN.has(key)) { r.errors.push({ line, text: key === "password" ? "ssh has no setting for a password. Use a key." : `ssh doesn't know "${name}".` }); return; }
    if (!args.length) { r.errors.push({ line, text: `${name} has no value.` }); return; }
    if (key === "host") {
      unclear = false;
      active = matches(args, host);
      if (active && args.join(" ") !== "*") r.blocks.push(line);
      return;
    }
    if (key === "match") {
      active = args.length === 1 && args[0].toLowerCase() === "all";
      unclear = !active;
      if (unclear) r.skipped.push(line);
      return;
    }
    if (key === "include") { if (active) r.skipped.push(line); return; }
    if (key === "port" && !(/^\d+$/.test(args[0]) && +args[0] > 0 && +args[0] < 65536)) { r.errors.push({ line, text: `"${args[0]}" is not a port number.` }); return; }
    if (!active || unclear) return;
    const s = { name, value: args.join(" "), line };
    const before = first.get(key);
    if (REPEATS.has(key)) { if (!r.settings.some((x) => x.name.toLowerCase() === key && x.value === s.value)) r.settings.push(s); }
    else if (before) r.ignored.push({ ...s, by: before.line });
    else { first.set(key, s); r.settings.push(s); }
  });
  return r;
}

/** The same connection without the file. Only the settings that have a short form. */
export function asCommand(text: string, host: string): string {
  const r = readSshConfig(text, host);
  const get = (k: string) => r.settings.filter((s) => s.name.toLowerCase() === k).map((s) => s.value);
  const port = get("port")[0], jump = get("proxyjump")[0];
  /** The names of jump hosts come from the file too, so they are written out. */
  const jumpHost = (j: string) => {
    const m = j.match(/^(?:([^@]+)@)?([^:]+)(?::(\d+))?$/);
    if (!m) return j;
    const h = readSshConfig(text, m[2]).settings;
    const one = (k: string) => h.find((s) => s.name.toLowerCase() === k)?.value;
    const user = m[1] ?? one("user"), p = m[3] ?? one("port");
    return (user ? user + "@" : "") + (one("hostname") ?? m[2]).replace(/%h/g, m[2]) + (p && p !== "22" ? ":" + p : "");
  };
  const user = get("user")[0];
  return [
    "ssh",
    ...(port && port !== "22" ? ["-p", port] : []),
    ...get("identityfile").flatMap((k) => ["-i", k]),
    ...(jump && jump !== "none" ? ["-J", jump.split(",").map(jumpHost).join(",")] : []),
    (user ? user + "@" : "") + (get("hostname")[0] ?? host).replace(/%h/g, host),
  ].join(" ");
}
