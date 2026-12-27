export interface SshFinding {
  name: string;
  meaning: string;
  steps: string[];
}

/** A command is written between backticks; the component turns it into code. */
interface Rule extends SshFinding {
  test: RegExp;
}

/** Wording from OpenSSH 10.5 against test servers, plus messages of older clients. First match wins. */
const RULES: Rule[] = [
  { test: /authenticated to .* using|successfully authenticated/i, name: "This login worked", meaning: "The server accepted your key. If a command still fails after this, the problem comes later, for example missing access to a repository.", steps: ["Compare the user name and address here with the ones in the command that fails."] },
  { test: /unprotected private key|bad permissions|permissions \d+ for .* are too open/i, name: "Your private key can be read by others", meaning: "ssh found the right key but refuses to use it, because other users on your computer can read the file.", steps: ["Run `chmod 600 ~/.ssh/id_ed25519` with the name of your key.", "On Windows, take the rights on the file away from everyone except your own user.", "Connect again."] },
  { test: /too many authentication failures/i, name: "Too many keys were tried", meaning: "Your computer offered one wrong key after another, and the server hung up before the right one came.", steps: ["Name the key and offer nothing else: `ssh -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 user@server`.", "To keep it that way, put `IdentitiesOnly yes` and `IdentityFile` for this server into `~/.ssh/config`."] },
  { test: /corresponding algorithm not supported|no mutual signature (algorithm|supported)/i, name: "The server doesn't accept this type of key", meaning: "Your key was never sent, because you and the server share no signature method for it. It happens with old RSA keys and old servers.", steps: ["Make a new key: `ssh-keygen -t ed25519`.", "Add the new `.pub` file to the server or to your Git account."] },
  { test: /sign_and_send_pubkey.*(refused|failed)|agent refused operation|signing failed/i, name: "Your SSH agent couldn't use the key", meaning: "The server knows the key, but the program that holds it on your computer refused to sign.", steps: ["Check the file rights: `chmod 600 ~/.ssh/id_ed25519`.", "Load the key again: `ssh-add ~/.ssh/id_ed25519`.", "If a password manager or a hardware key holds it, unlock that first."] },
  { test: /server accepts key/i, name: "The server knows the key, but the login wasn't finished", meaning: "The right public key is on the server. The problem is the private key on your side, often a passphrase that wasn't entered.", steps: ["Run `ssh-add ~/.ssh/id_ed25519` and enter the passphrase.", "In a script or CI job nobody can type a passphrase, so use an agent or a separate key there."] },
  { test: /offering public key/i, name: "The server refused the key you offered", meaning: "Your side works: a key was sent, and the server said no. ssh can't tell you which of these it is:", steps: ["The user name is wrong. Use `git` for GitHub, and the image's own user on a cloud server.", "The public key isn't in `~/.ssh/authorized_keys` of that user, or not in your Git account.", "The rights on the server are too open. Run `chmod 700 ~/.ssh` and `chmod 600 ~/.ssh/authorized_keys` there.", "Read the server's log to be sure: `sudo journalctl -u ssh -n 30`."] },
  { test: /no more authentication methods|authentications that can continue/i, name: "Your computer had no key to offer", meaning: "There is no \"Offering public key\" line, so ssh found no usable key on your side.", steps: ["Look for a key: `ls ~/.ssh/*.pub`.", "If there is one with an unusual name, point to it: `ssh -i ~/.ssh/my_key user@server`.", "If there is none, make one with `ssh-keygen -t ed25519` and add its `.pub` file to the server."] },
];

export function readSshLog(text: string): SshFinding | null {
  return RULES.find((r) => r.test.test(text)) ?? null;
}

/** The key files that were offered, in order, for the summary line. */
export function offeredKeys(text: string): string[] {
  return [...text.matchAll(/offering public key:\s*(\S+)/gi)].map((m) => m[1].split("/").pop()!);
}
