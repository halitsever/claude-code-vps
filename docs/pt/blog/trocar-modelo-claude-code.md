---
title: "Como trocar o modelo no Claude Code (e quanto custa)"
titleTemplate: false
description: "Troque o modelo no Claude Code com /model, um atalho ou --model, só na sessão ou para sempre. Veja também quanto custa mudar no meio da conversa, medido."
date: 2026-12-28
faq:
  - q: "Como mudar o modelo no Claude Code?"
    a: "Digite /model, escolha o modelo com as setas e aperte Enter. A escolha vale para a sessão atual e para as próximas."
  - q: "Como trocar o modelo só nesta sessão?"
    a: "Abra o seletor com /model e aperte s em vez de Enter. Também dá para abrir uma sessão nova com claude --model sonnet."
  - q: "Perco a conversa se trocar de modelo?"
    a: "Não. O Claude Code envia a conversa inteira a cada mensagem, então o modelo novo lê tudo. Essa primeira leitura não vem do cache e por isso custa mais."
  - q: "Qual é o atalho para trocar o modelo?"
    a: "Option+P no Mac e Alt+P no Windows e no Linux. O seletor abre sem apagar o que você estava escrevendo."
  - q: "Como ver qual modelo estou usando?"
    a: "Rode /status dentro do Claude Code."
---

# Como trocar o modelo no Claude Code

<p class="post-meta">Halit Sever · 28 de dezembro de 2026</p>

Digite `/model` no Claude Code, escolha um modelo e aperte Enter. Funciona no meio da conversa e nada se perde. Para mudar só na sessão atual, aperte `s` no lugar do Enter.

Os passos vêm da [documentação da Anthropic](https://code.claude.com/docs/pt/model-config), lida em 28 de dezembro de 2026. Os custos são de testes meus, feitos na versão 2.1.355.

## Todas as formas de trocar

| O que fazer | Quanto dura |
| --- | --- |
| `/model` e Enter | Esta sessão e as próximas |
| `/model` e `s` | Só esta sessão |
| `/model sonnet` | Esta sessão e as próximas |
| `Option+P` ou `Alt+P` | Abre o mesmo seletor |
| `claude --model opus` | A sessão que você abrir |
| `"model": "opus"` nas configurações | Toda sessão nova |

Cuidado com `/model sonnet`. Escrito com o nome, ele também vira o seu padrão. Para uma pergunta rápida em um modelo menor, abra o seletor e aperte `s`.

No app para desktop, na aba Code, o seletor fica embaixo da caixa de texto. No chat comum do Claude, clique no nome do modelo dentro da caixa de mensagem.

### Nomes que você pode digitar

| Nome | Modelo hoje |
| --- | --- |
| `opus` | Opus 5.6 |
| `sonnet` | Sonnet 5.6 |
| `haiku` | Haiku 5.5 |
| `fable` | Fable 5.2 |
| `opusplan` | Opus planeja, Sonnet executa |
| `default` | O padrão da sua conta |

A tabela vale para login do Claude e para chave da API da Anthropic. No Bedrock, no Google Cloud e no Microsoft Foundry, o mesmo nome pode apontar para outra versão. Com o tempo, os nomes passam para modelos mais novos. Para ficar em uma versão fixa, use o ID completo, por exemplo `/model claude-opus-5-5`.

## Quanto custa trocar no meio da conversa

A cada mensagem, o Claude Code envia a conversa inteira. A maior parte é lida de um cache, que é barato. Só que cada modelo tem o seu próprio cache. Por isso, a primeira mensagem depois da troca paga para processar tudo de novo.

Eu medi. Uma sessão tinha lido um documento longo e estava com cerca de 177 mil tokens. Depois fiz perguntas de uma linha, trocando de modelo entre elas:

| Mensagem | Gravado no cache | Custo |
| --- | --- | --- |
| Opus, sem trocar | 7.082 tokens | US$ 0,09 |
| **Troca para Sonnet** | **175.667 tokens** | **US$ 0,70** |
| Sonnet de novo | 33 tokens | US$ 0,02 |
| Volta para Opus | 251 tokens | US$ 0,04 |

São preços de tabela da API, informados pelo próprio Claude Code. Quem tem assinatura não paga isso à parte, mas o consumo conta no limite do plano.

O que eu tiro desses números:

- **Ir para um modelo mais barato pode sair mais caro.** A troca custou US$ 0,70. Depois dela, cada mensagem curta no Sonnet economizou uns 2 centavos em relação ao Opus. Seriam necessárias umas 35 para compensar. Com respostas longas, compensa antes.
- **Voltar foi barato.** O Opus ainda tinha a conversa em cache, porque só tinham passado um ou dois minutos. O cache expira depois de uma pausa: uma hora na assinatura, dentro do uso do plano, e cinco minutos por padrão com chave da API.
- **No começo da sessão, trocar é quase de graça.** Em uma sessão vazia, a troca custou US$ 0,004.

### Como gastar menos na troca

1. Escolha o modelo no começo da sessão.
2. Para uma tarefa pequena, abra outro terminal com `claude --model haiku` e deixe a sessão longa como está.
3. Se precisar trocar em uma conversa longa, rode `/compact` antes. O resumo também custa alguma coisa, mas o modelo novo lê menos texto.
4. Se a conversa antiga não importa mais, use `/clear` e troque depois.

## "Modelo sobrecarregado": trocar ajuda?

Quando os servidores da Anthropic estão cheios, o Claude Code mostra uma destas mensagens:

```text
API Error: Repeated 529 Overloaded errors.
Opus is experiencing high load
```

Isso não é o seu limite de uso e não desconta do plano. Antes de mostrar o erro, o Claude Code já tentou várias vezes. Você pode esperar alguns minutos ou abrir o `/model` e seguir com outro modelo, porque às vezes só um deles está cheio. O estado do serviço aparece em [status.claude.com](https://status.claude.com).

## O modelo volta sozinho para outro

**Sessões novas abrem em outro modelo.** Procure a variável `ANTHROPIC_MODEL` no seu shell. Ela vale mais do que o padrão salvo com `/model`:

```bash
echo $ANTHROPIC_MODEL
grep -n ANTHROPIC_MODEL ~/.zshrc ~/.bashrc
```

Uma linha `model` no `.claude/settings.json` do projeto também volta a valer em cada sessão nova.

**A sessão retomada usa o modelo antigo.** É o comportamento normal. Para mudar, passe o modelo junto:

```bash
claude --resume --model opus
```

**O modelo novo não aparece na lista.** Rode `claude update`. O Opus 5.6 e o Sonnet 5.6 precisam da versão 2.1.354 ou mais nova. Em conta de empresa, o administrador pode ter limitado a lista.

## Perguntas frequentes

<Faq />

## Veja também

- [Como desinstalar o Claude Code](/pt/blog/desinstalar-claude-code): o comando certo para cada instalação
- [Usando o Claude Code no servidor](/pt/guide/claude-code): tmux e avisos no celular
