---
title: "用 RDP 远程桌面连接 Ubuntu VPS"
description: "从 Windows、Mac、Linux 或手机用 RDP 远程桌面连接 Ubuntu VPS，可直连，也可走 SSH 隧道。附端口不通、登录失败和黑屏的排查方法。"
---

# 通过 RDP 连接远程桌面

服务器通过 RDP 提供完整的 KDE Plasma 会话。连接时启动，断开后继续运行，下次连上时窗口还在原来的位置。

## 客户端

| 平台 | 客户端 |
| --- | --- |
| Windows | 系统自带的远程桌面连接（`mstsc`） |
| macOS、iOS、iPadOS | Windows App（原 Microsoft Remote Desktop） |
| Android | Windows App 或 aRDP |
| Linux | Remmina，KDE 上也可以用 KRDC |

连接 `<server-ip>:53389`。如果 xrdp 让你选会话类型，选 **Xorg**，然后用工作用户的用户名和密码登录。

## 从 Windows 连接

1. 按 `Win + R`，输入 `mstsc`，按回车。
2. 在“计算机”一栏填 `<server-ip>:53389`。端口号不能省，因为安装脚本没有用默认的 3389。
3. 第一次连接时，Windows 会提示证书有问题。这个证书是 xrdp 自己生成的，核对服务器地址后继续即可。
4. 在 xrdp 窗口里选 **Xorg**，输入服务器上的用户名和密码。这里不能用 SSH 密钥。

## 通过 SSH 隧道连接

RDP 本身是加密的，但对公网开放的端口还是会被扫描。如果安装时用了 `--rdp-private`，或者你就是想更稳妥一些，可以走 SSH 隧道：

```bash
ssh -N -L 13389:localhost:53389 dev@<server-ip>
```

这条命令在 PowerShell 里也能用，Windows 10 和 11 自带 SSH 客户端。窗口要一直开着。然后让 RDP 客户端连接 `localhost:13389`。这样对外只开放了 SSH。

如果之前已经开放了 RDP 端口，可以这样关掉：

```bash
sudo ufw delete allow 53389/tcp
```

## 连不上或黑屏

先在自己的电脑上测试端口。Windows 用 PowerShell：

```powershell
Test-NetConnection <server-ip> -Port 53389
```

macOS 和 Linux：

```bash
nc -vz <server-ip> 53389
```

| 现象 | 检查什么 |
| --- | --- |
| 端口不通 | 在服务器上运行 `sudo ss -tlnp \| grep xrdp` 和 `sudo ufw status`，再看服务商控制台的防火墙 |
| 端口通，但登录失败 | xrdp 要的是 Linux 密码，用 `sudo passwd <user>` 重新设置 |
| 黑屏后断开 | `~/.xsession` 的最后一行应该是 `exec startplasma-x11` |
| 有旧会话时黑屏 | `loginctl terminate-user $USER` 会结束旧会话和里面的程序 |

日志在 `~/.xsession-errors` 和 `/var/log/xrdp-sesman.log`。其他错误见[故障排查](/zh/reference/troubleshooting)。

## 显示设置

- **分辨率**跟随客户端窗口大小。调整窗口后重新连接即可。
- **高分屏**：在“系统设置”的“显示”里设置缩放比例。每个用户单独保存。
- **网络慢**：在客户端里把颜色深度降到 16 位，并在“系统设置”的“工作区行为”里关闭动画。
- **剪贴板**：文本默认可以双向复制粘贴。

## 每个用户只有一个会话

xrdp 会把你重新连到正在运行的会话上。同一个用户同时在本地和通过 RDP 登录，Plasma 是不支持的。不过服务器没有本地显示器，所以不会遇到这种情况。
