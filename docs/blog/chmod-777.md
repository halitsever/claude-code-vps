---
title: "chmod 777: What It Does, Safer Modes and How to Undo It"
titleTemplate: false
description: "chmod 777 lets every user change a file. Paste your ls -l output to get the right mode, fix Permission denied without 777, and undo chmod -R 777 safely."
date: 2026-12-27
faq:
  - q: "What does chmod 777 mean?"
    a: "Everyone on the computer may read, change and run the file. The three sevens stand for the owner, the group and all other users, and each 7 is read 4 plus write 2 plus run 1."
  - q: "What is the difference between chmod 777 and 755?"
    a: "With 755 only the owner can change the file, and everyone else can read and run it. With 777 everyone can change it. 755 is right for folders and scripts."
  - q: "Is chmod 777 dangerous?"
    a: "On a server, yes. Any program that gets broken into can then change your files. On a folder it also lets every user delete files that belong to someone else."
  - q: "How do I undo chmod 777?"
    a: "Linux keeps no record of the old modes. For a normal folder of files, run chmod -R a-x,u=rwX,go=rX folder, then give the x back to your scripts with chmod +x."
  - q: "What does chmod -R 777 do?"
    a: "It sets 777 on the folder and on everything inside it. On / or /etc it breaks sudo, su and SSH logins."
---

# chmod 777: what it does, what to use instead, and how to undo it

<p class="post-meta">Halit Sever · 27 December 2026</p>

`chmod 777 file` lets every user on the computer read, change and run that file. It makes "Permission denied" go away, and it is almost never the right fix. For a folder you usually want `755`, for a file `644`.

Paste the output of `ls -l` to see who can change what, and which mode fits:

<LsLines />

It runs in your browser and sends nothing anywhere. It suggests the usual mode from the kind of file and its name. If a program's own guide asks for another one, follow the guide.

## What the numbers mean

The first digit is for the owner, the second for the group, the third for everyone else. Each one is a sum:

| Number | Allows |
| --- | --- |
| 4 | Read a file, or list a folder |
| 2 | Change a file, or add and delete files in a folder |
| 1 | Run a file, or go into a folder |

So 7 is all three, 5 is read and run, 6 is read and change. For other combinations there is a [chmod calculator](https://tools.halit.org/chmod-calculator/).

## Which mode to use

| For | Mode |
| --- | --- |
| Folders, websites included | `755` |
| Files, pages, images | `644` |
| Scripts you start by name | `755` |
| `.env`, private SSH keys, `authorized_keys` | `600` |
| The `.ssh` folder | `700` |
| A folder shared by a group | `2775` |

The leading 2 makes new files in the shared folder belong to its group.

## Fix "Permission denied" without 777

First see who owns the file and who you are:

```bash
ls -l file
id
```

**You own it, but a script won't start.** Only the x is missing:

```bash
chmod +x start.sh
```

**It belongs to root or someone else.** This is what happens after you made a file with `sudo`. Change the owner, not the mode:

```bash
sudo chown -R $USER: folder
```

In our test a normal user couldn't write to a file made by root. After `chown` the same command worked, with the mode still at `644`.

**A web server has to write to it.** Give that one folder to its user, for example the uploads folder on Ubuntu with nginx or Apache:

```bash
sudo chown -R www-data: uploads
```

**The file looks fine, but it still fails.** Look at the folders above it. Without the x on a folder, nobody but root gets inside. On Ubuntu 24.04 a new home folder is `750`, so another user couldn't read a `777` file in it.

```bash
namei -l /home/anna/site/index.html
```

## Undo chmod -R 777

Linux doesn't remember the old modes, so you set the usual ones again. For a project or website folder:

```bash
chmod -R a-x,u=rwX,go=rX folder
```

Folders become `755` and files `644`. Then give the x back to your scripts:

```bash
chmod +x folder/*.sh
```

Many guides leave out the `a-x` at the start. We tried it that way: the folders came out right, but every file stayed `755`. The capital X keeps the run bit on files that already have it, and after 777 all of them do.

Look for files and folders that everyone can still change:

```bash
find folder -perm -0002 ! -type l
```

## If you ran it on / or /etc

Don't close your session, and don't restart. We did this in a throwaway Ubuntu 24.04 container to see what breaks:

- **`su` and `passwd` stopped working.** They need a special bit, the s in `-rwsr-xr-x`, and 777 removes it. `sudo` needs the same bit.
- **`/etc/shadow` could be read by every user.** It holds the password hashes.
- **`/tmp` lost its protection.** The mode went from `1777` to `777`, so users can delete each other's files.

SSH is next: it [refuses private keys and ignores `authorized_keys`](/blog/ssh-permission-denied-publickey) that others can change. That can lock you out of a server.

The safe way out is a backup, a snapshot, or a fresh installation with your data copied over. If you need the machine for a little longer to save the data, repair the login first, as root:

```bash
chmod 1777 /tmp /var/tmp
chmod 4755 /usr/bin/sudo /usr/bin/su /usr/bin/passwd
chmod 440 /etc/sudoers
chmod 640 /etc/shadow
```

These four lines don't bring the system back to its old state. Hundreds of other files have modes of their own.

## Why 777 on a folder is worse than it looks

Deleting a file depends on the folder, not on the file. In our test, root owned a `777` folder with a `644` file in it. A normal user couldn't change that file, but could delete it. With an upload folder on a website, that means any other program on the server can swap your files.

## FAQ

<Faq />

## Related

- [SSH "Permission denied (publickey)"](/blog/ssh-permission-denied-publickey): the modes SSH insists on
- [Install Docker on Ubuntu Server](/blog/install-docker-ubuntu-server): the docker group, and why it equals root
- [Claude Code permission prompts](/blog/claude-code-stop-asking-permission): allow the commands you trust, and only those
