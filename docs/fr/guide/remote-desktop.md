---
title: "Ubuntu en RDP : bureau à distance sur un VPS"
description: "Ouvrez le bureau d'un VPS Ubuntu en RDP depuis Windows, Mac, Linux ou un téléphone, par tunnel SSH si besoin, et réglez un port fermé ou un écran noir."
---

# Bureau à distance via RDP

Le serveur fait tourner une session KDE Plasma complète, accessible en RDP. Elle démarre quand vous vous connectez et continue de tourner après la déconnexion. À la connexion suivante, vos fenêtres sont toujours là où vous les avez laissées.

## Clients

| Plateforme | Client |
| --- | --- |
| Windows | Connexion Bureau à distance (`mstsc`), déjà installé |
| macOS, iOS, iPadOS | Windows App (l'ancien Microsoft Remote Desktop) |
| Android | Windows App ou aRDP |
| Linux | Remmina, ou KRDC sous KDE |

Connectez-vous à `<server-ip>:53389`. Si xrdp demande un type de session, choisissez **Xorg**. Entrez ensuite le nom et le mot de passe de votre utilisateur.

## Se connecter depuis Windows

1. Appuyez sur `Win + R`, tapez `mstsc` et validez avec Entrée.
2. Dans « Ordinateur », saisissez `<server-ip>:53389`. Le port est nécessaire, car l'installateur n'utilise pas le port 3389 habituel.
3. La première fois, Windows affiche un avertissement sur le certificat. xrdp le crée lui-même. Vérifiez l'adresse, puis continuez.
4. Dans la fenêtre xrdp, choisissez **Xorg** et entrez l'utilisateur et le mot de passe du serveur. Une clé SSH ne sert pas ici.

## Par un tunnel SSH

RDP est chiffré, mais un port ouvert sur Internet est quand même scanné en permanence. Si vous avez installé avec `--rdp-private`, ou si vous préférez simplement, passez par un tunnel :

```bash
ssh -N -L 13389:localhost:53389 dev@<server-ip>
```

La commande marche aussi dans PowerShell, car Windows 10 et 11 ont un client SSH. Laissez la fenêtre ouverte. Connectez ensuite votre client RDP à `localhost:13389`. Seul SSH est exposé sur Internet.

Pour fermer un port RDP déjà ouvert :

```bash
sudo ufw delete allow 53389/tcp
```

## Connexion impossible ou écran noir

Testez d'abord le port depuis votre ordinateur. Sous Windows, dans PowerShell :

```powershell
Test-NetConnection <server-ip> -Port 53389
```

Sous macOS et Linux :

```bash
nc -vz <server-ip> 53389
```

| Ce que vous voyez | Ce qu'il faut vérifier |
| --- | --- |
| Le port est fermé | `sudo ss -tlnp \| grep xrdp` et `sudo ufw status` sur le serveur, puis le pare-feu de l'hébergeur |
| Le port est ouvert, mais la connexion est refusée | xrdp demande le mot de passe Linux. `sudo passwd <user>` en définit un nouveau |
| Écran noir, puis déconnexion | La dernière ligne de `~/.xsession` doit être `exec startplasma-x11` |
| Écran noir avec une ancienne session | `loginctl terminate-user $USER` la ferme, avec ses programmes |

Les journaux sont dans `~/.xsession-errors` et `/var/log/xrdp-sesman.log`. Les autres erreurs sont sur la page [Dépannage](/fr/reference/troubleshooting).

## Conseils d'affichage

- **Résolution** : elle suit la taille de la fenêtre du client. Redimensionnez, reconnectez-vous, c'est tout.
- **Écran haute résolution** : réglez l'échelle dans Configuration du système, Affichage. Le réglage est gardé pour chaque utilisateur.
- **Connexion lente** : passez la profondeur de couleur à 16 bits dans votre client, et désactivez les animations dans Configuration du système, Comportement de l'espace de travail.
- **Presse-papiers** : le copier-coller de texte marche dans les deux sens, sans rien configurer.

## Une session par utilisateur

xrdp vous reconnecte à votre session déjà ouverte. Avec Plasma, un même utilisateur ne peut pas être connecté en local et en RDP en même temps. Sur un serveur, ça n'arrive pas, puisqu'il n'y a pas d'écran local.
