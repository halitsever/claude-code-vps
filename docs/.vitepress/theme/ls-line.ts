export interface LsEntry {
  name: string;
  octal: string;
  meaning: string;
  open: boolean;
  fix: string;
  why: string;
}

const LINE = /^([-dlbcps])([-r][-w][-xsS][-r][-w][-xsS][-r][-w][-xtT])[.+@]?\s+\d+\s+(\S+)\s+(\S+)\s+\S+\s+\S+\s+\S+\s+\S+\s+(.+)$/;

/** "rwxr-x--T" to "1750". */
export function toOctal(bits: string): string {
  let special = 0;
  const digits = [0, 3, 6].map((i, n) => {
    const x = bits[i + 2];
    if (/[sStT]/.test(x)) special += [4, 2, 1][n];
    return (bits[i] === "r" ? 4 : 0) + (bits[i + 1] === "w" ? 2 : 0) + (/[xst]/.test(x) ? 1 : 0);
  });
  return (special || "") + digits.join("");
}

function wanted(dir: boolean, name: string): [mode: string, why: string] {
  if (dir && name === ".ssh") return ["700", "SSH wants this folder for its owner alone."];
  if (dir && /^(\/var)?\/?tmp\/?$/.test(name)) return ["1777", "A shared temp folder needs the leading 1, so that people can't delete each other's files."];
  if (dir) return ["755", "The usual mode for a folder: the owner changes it, everyone can open it."];
  if (/\.pub$/.test(name)) return ["644", "A public key may be read by everyone."];
  if (/^(id_|authorized_keys|\.env)|\.(pem|key)$/.test(name)) return ["600", "It holds a secret or decides who may log in, so only the owner should read it."];
  if (/\.(sh|py|pl|rb|run|AppImage)$/.test(name)) return ["755", "Scripts need the x to be started by name."];
  if (!name.includes(".")) return ["644", "Use 755 if this is a program or script you start by name."];
  return ["644", "The usual mode for a file: the owner writes it, everyone can read it."];
}

export function readLsLine(raw: string): LsEntry | null {
  const m = LINE.exec(raw.trim());
  if (!m || m[1] === "l") return null;
  const [, type, bits, owner, group, name] = m;
  const dir = type === "d";
  const octal = toOctal(bits);
  const who = [`the owner ${owner}`, ...(bits[4] === "w" ? [`the group ${group}`] : []), ...(bits[7] === "w" ? ["every other user"] : [])];
  const canWrite = bits[1] === "w" ? who : who.slice(1);
  const verb = dir ? "add and delete files in it" : "change it";
  const list = canWrite.length > 1 ? `${canWrite.slice(0, -1).join(", ")} and ${canWrite[canWrite.length - 1]}` : canWrite[0];
  const sticky = /[tT]$/.test(bits);
  const [mode, why] = wanted(dir, name);
  const open = bits[7] === "w" && !sticky;
  // Never loosen a mode someone made strict on purpose: only too open, a readable secret, or a script without x.
  const secret = /^[67]00$/.test(mode) && /[^-]/.test(bits.slice(3));
  const needsFix = open || secret || (!dir && mode === "755" && bits[2] === "-");
  return {
    name,
    octal,
    meaning: list ? `${list[0].toUpperCase()}${list.slice(1)} can ${verb}.${sticky ? " The t at the end stops people from deleting each other's files." : ""}` : `Only root can ${verb}.`,
    open: open || secret,
    fix: !needsFix ? "" : `chmod ${mode} ${/^[\w./-]+$/.test(name) ? name : `'${name.replace(/'/g, "'\\''")}'`}`,
    why,
  };
}
