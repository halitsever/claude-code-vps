---
title: "Claude Code на сервере: установка, вход, полный доступ"
titleTemplate: false
description: "Установите Claude Code на сервер с Ubuntu одной командой: соберите её под себя, войдите в аккаунт без браузера и дайте Claude полный доступ на отдельной машине."
---

# Установите Claude Code на сервер Ubuntu одной командой

Выберите, что нужно на сервере, и скопируйте команду. Она поставит Claude Code обычному пользователю, включит файрвол и tmux, в котором Claude продолжает работать после отключения.

<SetupCommand lang="ru" />

Сервер уже настроен и нужна только программа `claude`? Выполните под обычным пользователем `curl -fsSL https://claude.ai/install.sh | bash`.

## Что получится

claude-vps превращает чистый сервер на Ubuntu в машину, на которой я работаю с Claude Code. Вы получаете пользователя с sudo, SSH только по ключу, файрвол, рабочий стол KDE Plasma с доступом по RDP, Docker и Chrome. И сам Claude Code, уже с моими настройками, хуками и раскладкой KDE.

## Что понадобится

| | |
| --- | --- |
| **ОС** | Ubuntu 24.04 LTS или новее (сам я использую 26.04) |
| **CPU / RAM** | Минимум для Plasma: 2 vCPU и 4 ГБ. С 4 vCPU / 8 ГБ работать так же удобно, как за обычным компьютером |
| **Диск** | От 25 ГБ |
| **Доступ** | root по SSH, лучше если ваш SSH-ключ уже добавлен на сервер |
| **Архитектура** | И на amd64, и на arm64 ставится всё |

Чтобы потом войти в Claude Code, нужен платный тариф Claude или ключ Anthropic API. Бесплатный тариф не подходит. Anthropic работает только в [странах из своего списка](https://www.anthropic.com/supported-countries).

Узнать, что есть на сервере:

```bash
grep PRETTY_NAME /etc/os-release; uname -m; nproc; free -h; df -h /
```

## Установка целиком

Подключитесь по SSH под root (или пользователем с sudo) и выполните:

```bash
curl -fsSL https://raw.githubusercontent.com/halitsever/claude-code-vps/main/install.sh | sudo bash
```

Скрипт клонирует репозиторий в `/opt/claude-vps` и запускает `claude-vps setup`. Он задаст два вопроса: имя пользователя для рабочей машины и пароль для него. Пароль нужен для sudo и для входа по RDP. Если оставить его пустым, скрипт сгенерирует пароль и покажет его в конце.

Чтобы обойтись без вопросов, передайте параметры после `bash -s --`:

```bash
curl -fsSL https://raw.githubusercontent.com/halitsever/claude-code-vps/main/install.sh \
  | sudo bash -s -- --user dev --timezone Europe/Istanbul --ntfy-topic my-secret-topic --yes
```

Все параметры описаны в [справочнике по CLI](/ru/reference/cli).

::: tip Сначала попробуйте
`--dry-run` скачивает скрипты в `/opt/claude-vps` и выводит все шаги, но не выполняет их.
:::

## После установки

В конце вы увидите примерно такую сводку:

```text
  Done.

  SSH        ssh dev@203.0.113.7
  Desktop    RDP to 203.0.113.7:53389 as dev
  Claude     ssh in, run tmux, then claude and follow the login link
  Updates    claude-vps sync   (or: claude-vps autosync on)
```

1. **Войдите по SSH** под новым пользователем. Ключи root скопированы ему, так что подойдёт тот же ключ.
2. **Запустите Claude Code** внутри tmux и войдите в аккаунт. См. [Работа с Claude Code](/ru/guide/claude-code).
3. **Откройте рабочий стол** любым RDP-клиентом. См. [Удалённый рабочий стол](/ru/guide/remote-desktop).

## Как войти в Claude Code на сервере

1. Запустите `claude`.
2. Нажмите `c`, чтобы скопировать ссылку для входа.
3. Откройте её в браузере на своём компьютере или телефоне и войдите в аккаунт.
4. Если браузер покажет код, вставьте его в терминал.

Войти можно с платным тарифом Claude или с аккаунтом Claude Console, где оплата идёт за API. Вместо входа подойдёт и ключ: `export ANTHROPIC_API_KEY=sk-ant-...`.

## Как дать Claude Code полный доступ

Запустите его без запросов на подтверждение:

```bash
claude --dangerously-skip-permissions
```

Claude будет сам выполнять команды и менять файлы. Делайте так только на отдельном сервере, где нет важных данных и чужих ключей: ошибку Claude никто не остановит. Anthropic советует этот режим только для изолированных контейнеров и виртуальных машин.

Под root и через sudo команда не сработает, Claude Code откажется запускаться. Войдите под обычным пользователем, например `dev`, которого создаёт установщик.

Полный доступ нужен не всегда. Можно разрешить только отдельные команды в `~/.claude/settings.json`:

```json
{
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(git status)", "Bash(git diff *)"]
  }
}
```

## Свои настройки

По умолчанию сервер получает мои настройки KDE и Claude из `dotfiles/home`. Чтобы использовать свои, сделайте форк репозитория, запустите `claude-vps capture` на своём компьютере, сделайте push и укажите установщику адрес форка:

```bash
curl -fsSL https://raw.githubusercontent.com/<you>/claude-code-vps/main/install.sh \
  | sudo CLAUDE_VPS_REPO=https://github.com/<you>/claude-code-vps.git bash
```

Весь процесс описан в разделе [Синхронизация настроек](/ru/guide/sync).
