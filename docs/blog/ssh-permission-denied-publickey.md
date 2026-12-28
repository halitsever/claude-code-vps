---
title: "Permission Denied (publickey): Find the Cause and Fix It"
titleTemplate: false
description: "SSH says Permission denied (publickey)? Paste the output of ssh -v to see which cause it is, then fix it on a server, AWS EC2, GitHub or GitLab."
date: 2026-12-27
faq:
  - q: "What does Permission denied (publickey) mean?"
    a: "The server only accepts SSH keys, and none of the keys you offered was accepted. The word in brackets is the list of login methods the server still allows."
  - q: "How do I fix Permission denied (publickey) on GitHub?"
    a: "Use git as the user name, add your public key under Settings, SSH and GPG keys, and test with ssh -T git@github.com. Don't run git with sudo, because it then looks for the keys of root."
  - q: "Why did my SSH key stop working?"
    a: "Look for a change in the user name, the key file or the rights on the server. A home folder or .ssh folder that others can write to makes the server ignore authorized_keys, even with the right key in it."
  - q: "What does publickey,gssapi-keyex,gssapi-with-mic mean?"
    a: "It is a longer list of login methods the server allows. GSSAPI is for company networks with Kerberos. With a normal key you can ignore it, and the fixes are the same."
  - q: "How do I get in if I have no working key?"
    a: "Open the console on your hosting provider's website, log in there and add your public key to ~/.ssh/authorized_keys. Nothing on your own computer can get around a missing key."
---

# SSH "Permission denied (publickey)": find the cause and fix it

<p class="post-meta">Halit Sever · 27 December 2026</p>

The server only takes SSH keys, and it accepted none of yours. The message looks the same for every cause, but the detailed output doesn't. Run your command again with `-v`:

```bash
ssh -v user@server
```

For GitHub, use `ssh -vT git@github.com`. Then paste the output here:

<SshLog />

It runs in your browser and sends nothing anywhere. The output contains your user name and the server's address, so take care where else you paste it.

## Which line means what

We caused each error on purpose with OpenSSH 10.5 and a test server on the same computer. Every one ended with "Permission denied (publickey)" or a disconnect, and these lines told them apart:

| Line in the output | Cause |
| --- | --- |
| No "Offering public key" at all | [Your computer has no key to offer](#no-key) |
| "Offering public key", then nothing about accepting | [The server refused the key](#refused) |
| "Server accepts key", then "bad permissions" | [Your private key file is too open](#too-open) |
| "Too many authentication failures" | [Too many keys were tried](#too-many) |
| "corresponding algorithm not supported by server" | [The key type is too old, or the server is](#key-type) |

## No key was offered {#no-key}

ssh looks for a few standard names in `~/.ssh`, such as `id_ed25519` and `id_rsa`. A key with another name is ignored until you point to it:

```bash
ls ~/.ssh/*.pub
ssh -i ~/.ssh/my_key user@server
```

If you have no key yet, make one and copy it over while you can still log in some other way:

```bash
ssh-keygen -t ed25519
ssh-copy-id user@server
```

**Don't use sudo.** With `sudo ssh` or `sudo git`, the keys of root are used, not yours.

## The server refused your key {#refused}

This is the hard one. A wrong user, a missing key and wrong rights on the server gave us exactly the same output, line for line. Go through them in this order.

**1. The user name.** Cloud images have their own:

| Image | User |
| --- | --- |
| Ubuntu | `ubuntu` |
| Debian on AWS | `admin` |
| Amazon Linux | `ec2-user` |
| GitHub, GitLab, Bitbucket | `git` |

Many VPS providers give you `root`. The full list for AWS is in [Amazon's guide](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/managing-users.html).

**2. The key on the server.** Log in through your provider's web console and check that your public key is there, on one line:

```bash
cat ~/.ssh/authorized_keys
```

Compare it with the `.pub` file on your computer. Do this as the user you want to log in as, because every user has a separate file.

**3. The rights on the server.** SSH ignores the file if other users can write to it or to the folders above it:

```bash
chmod go-w ~
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

If you made the folder as root, also give it back to the user: `sudo chown -R user:user /home/user/.ssh`.

**4. The server's log.** It names some of the causes that your side can't see:

```bash
sudo journalctl -u ssh -n 30
```

On Red Hat, Fedora and Amazon Linux the service is called `sshd`. In our tests the log said:

| Log line | Cause |
| --- | --- |
| `Authentication refused: bad ownership or modes for file` | Rights too open, step 3 |
| `User … not allowed because not listed in AllowUsers` | `/etc/ssh/sshd_config` shuts this user out |

If the log only shows a closed connection, the key isn't in `authorized_keys`, or it is there for another user. With the default settings, our server wrote nothing about a key it didn't know.

## Your private key is too open {#too-open}

```text
Permissions 0644 for 'id_ed25519' are too open.
This private key will be ignored.
```

Only you should be able to read a private key. This happens a lot with a `.pem` file downloaded from AWS:

```bash
chmod 600 ~/.ssh/id_ed25519
chmod 600 my-server.pem
```

In WSL, `chmod` often has no effect on files under `/mnt/c`. Copy the key to `~/.ssh` inside Linux first.

## Too many keys {#too-many}

A server allows six tries by default, and each key counts as one. We offered seven wrong keys and then the right one. The server cut the connection after the sixth. Tell ssh which key belongs to which server in `~/.ssh/config`:

```text
Host myserver
  HostName 203.0.113.7
  User ubuntu
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
```

After that, `ssh myserver` offers only that key. The [SSH config guide](/blog/ssh-config) has more examples and a checker for the file.

## Old key types {#key-type}

`ssh-dss` keys and the old way RSA keys were signed are switched off in current OpenSSH. The clean fix is a new key with `ssh-keygen -t ed25519`. If you can't change an old server, you can allow the old method for that one server:

```text
Host oldserver
  PubkeyAcceptedAlgorithms +ssh-rsa
```

## On GitHub, GitLab and Bitbucket

1. Test the login without Git: `ssh -T git@github.com`. GitHub answers with your user name if the key is right.
2. If it doesn't, copy the public key with `cat ~/.ssh/id_ed25519.pub` and add it to your account. On GitHub that is **Settings**, **SSH and GPG keys**.
3. Check the address of the repository with `git remote -v`. It has to start with `git@`, not with your user name.

"Could not read from remote repository" comes right after this error and has the same cause. If the test greets you by name and the push still fails, the key is fine and your account has no access to that repository.

## On a new server

Before you turn off password login, open a second terminal and log in with the key while the first one stays connected. If it fails, you can still repair it. Our [server setup guide](/guide/claude-code-vps) does it in that order, and [Claude Code over SSH](/blog/claude-code-ssh) covers sessions that survive a lost connection.

## FAQ

<Faq />

## Related

- [SSH port](/blog/ssh-port): the default, and how to change it without a lockout
- [SSH config file](/blog/ssh-config): examples, and a checker that shows which settings a host gets
- [chmod 777](/blog/chmod-777): what it does, safer modes and how to undo it
- [Claude Code over SSH](/blog/claude-code-ssh): key-only login, tmux and port forwarding
- [Install Docker on Ubuntu Server](/blog/install-docker-ubuntu-server): the next step on a new server
- [Run Claude Code on a VPS](/guide/claude-code-vps): the whole setup by hand
