---
title: "Como desinstalar o Claude Code (Mac, Windows e Linux)"
titleTemplate: false
description: "Como desinstalar o Claude Code no Mac, Windows e Linux: escolha como instalou e copie o comando certo. Veja também o que fica no disco e como apagar tudo."
date: 2026-12-28
faq:
  - q: "Como desinstalar o Claude Code do terminal?"
    a: "Depende de como ele foi instalado. No instalador nativo do Mac e do Linux, apague ~/.local/bin/claude e ~/.local/share/claude. No npm, rode npm uninstall -g @anthropic-ai/claude-code. No Homebrew, brew uninstall --cask claude-code. No WinGet, winget uninstall Anthropic.ClaudeCode."
  - q: "O comando claude uninstall existe?"
    a: "Ele não aparece na versão 2.1.358: claude --help não lista uninstall, e a documentação da Anthropic manda apagar os arquivos. Alguns guias e respostas de IA ainda indicam esse comando."
  - q: "Desinstalar apaga minhas conversas e configurações?"
    a: "Não. Configurações, conversas e servidores MCP continuam em ~/.claude e ~/.claude.json até você apagar essas pastas."
  - q: "Desinstalar cancela a minha assinatura do Claude?"
    a: "Não. Remover o programa do computador não muda o seu plano. Você cuida da assinatura na sua conta do Claude."
  - q: "Por que o comando claude ainda funciona depois de desinstalar?"
    a: "Porque existe uma segunda instalação ou um alias antigo no shell. Rode which -a claude no Mac e no Linux, ou where.exe claude no Windows, e remova o que aparecer."
---

# Como desinstalar o Claude Code por completo

<p class="post-meta">Halit Sever · 28 de dezembro de 2026</p>

O comando certo depende de como você instalou o Claude Code. Escolha abaixo o sistema e o tipo de instalação e copie o resultado. Se não lembra como instalou, a próxima seção mostra como descobrir.

<Desinstalar />

Os comandos vêm da [documentação da Anthropic](https://code.claude.com/docs/pt/setup), lida em 28 de dezembro de 2026. Os tamanhos de pasta mais abaixo são do meu Mac.

## Descubra como ele foi instalado

No Mac e no Linux:

```bash
which -a claude
npm -g ls @anthropic-ai/claude-code
brew list --cask | grep claude-code
```

No Windows, no PowerShell:

```powershell
where.exe claude
```

| O que aparece | Instalado com |
| --- | --- |
| `~/.local/bin/claude` | Instalador nativo |
| `.local\bin\claude.exe` | Nativo no Windows |
| O npm lista o pacote | npm |
| O brew lista o cask | Homebrew |
| `/usr/bin/claude` | apt ou dnf |

Pode haver mais de uma instalação. Nesse caso, remova cada uma.

## Saia da conta antes

Se você vai deixar de usar este computador, saia da conta antes de apagar qualquer coisa:

```bash
claude auth logout
```

Dentro do Claude Code, `/logout` faz o mesmo. No Mac, o login fica guardado nas Chaves do sistema (Keychain), então apagar a pasta `~/.claude` não remove o login.

## Detalhes por sistema

**Mac com Homebrew.** Se você instalou o canal mais recente, o nome do cask muda: `brew uninstall --cask claude-code@latest`.

**Windows com WSL.** O Claude Code instalado dentro do WSL é separado do Windows. Abra a distribuição e use os comandos de Linux.

**npm com nvm.** Os pacotes globais pertencem a uma versão do Node. Ative a versão que você usava quando instalou e rode o comando nela.

**Extensões e app.** A extensão do VS Code, o plugin da JetBrains e o app para desktop são programas à parte. Desinstale cada um no próprio editor ou no sistema.

## `claude uninstall` não está na lista de comandos

Quando pesquisei em português, a resposta de IA do Google mandava rodar `claude uninstall`. Na versão 2.1.358, `claude --help` mostra `install`, `update`, `doctor` e `purge`, mas não `uninstall`. Use os comandos desta página.

O `claude purge` tem um nome parecido e faz outra coisa: apaga os dados salvos de um projeto e deixa o programa instalado. Com `--dry-run` ele só mostra o que seria apagado.

## O que continua no disco

Remover o programa não mexe nos seus dados. No meu Mac, onde uso o Claude Code todos os dias, ficou assim:

| Pasta | O que tem |
| --- | --- |
| `~/.claude` | Configurações, skills e conversas: 6,1 GB |
| `~/.claude.json` | Servidores MCP e projetos: pequeno |
| `.local/share/claude` | O programa: 965 MB |
| `Library/Caches` | Logs em `claude-cli-nodejs`: 4 MB |

Quase todo o espaço está em `~/.claude/projects`, onde ficam as conversas antigas. Se você só quer liberar espaço, apague ali as sessões que não usa mais e mantenha o Claude Code.

## Apagar também configurações e conversas

::: warning Atenção
Isto não pode ser desfeito. Você perde configurações, servidores MCP, skills e todas as conversas salvas. Faça uma cópia de `~/.claude` se existe chance de voltar.
:::

No Mac e no Linux:

```bash
rm -rf ~/.claude ~/.claude.json
```

No Windows, no PowerShell:

```powershell
Remove-Item -Path "$env:USERPROFILE\.claude" -Recurse -Force
Remove-Item -Path "$env:USERPROFILE\.claude.json" -Force
```

A extensão do VS Code, o plugin da JetBrains e o app também gravam em `~/.claude`. Se algum deles continuar instalado, a pasta volta a aparecer.

## Quer só resolver um problema?

Talvez não precise desinstalar. O `claude doctor` verifica a instalação, e rodar o instalador de novo troca o programa sem mexer nas suas configurações. Erros 500 e 529 vêm do servidor da Anthropic, e reinstalar não muda nada neles.

Se o motivo é o consumo do plano, veja antes [como trocar o modelo no Claude Code](/pt/blog/trocar-modelo-claude-code). Um modelo menor gasta menos.

## Perguntas frequentes

<Faq />

## Veja também

- [Como trocar o modelo no Claude Code](/pt/blog/trocar-modelo-claude-code): comandos, atalho e custo medido
- [Claude Code em uma VPS](/pt/guide/claude-code-vps): deixe o Claude rodando em um servidor, não no seu computador
