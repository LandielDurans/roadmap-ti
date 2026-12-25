import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_03: Topic[] = [
  defineTopic("ia-claude-code-fundamentos", {
    summary:
      "Instalar o Claude Code, entender o ciclo em que ele trabalha (ler, agir, verificar), escolher o modo de permissão e pedir de um jeito que ele mesmo consiga provar que terminou.",
    why: "O Claude Code lê o projeto, edita arquivos e roda comandos na sua máquina. Isso acelera muito quando o pedido tem critério de pronto e assusta quando não tem: mudanças em vinte arquivos, um teste apagado para passar, um comando que você não esperava. E ele pode fazer tudo isso sem pedir licença, porque a sessão costuma abrir no modo automático. Dominar o ciclo, as permissões e as formas de interromper e desfazer é o que permite dar autonomia sem perder o controle.",
    subtopics: [
      {
        id: "ia-claude-code-fundamentos--instalar-e-entrar",
        text: "Instalar e entrar: instalador nativo da página oficial (`curl -fsSL https://claude.ai/install.sh | bash` no macOS, Linux e WSL, ou o equivalente em PowerShell), conferir com `claude --version`, abrir a pasta do projeto e rodar `claude`; exige assinatura compatível, conta do Console ou um provedor de nuvem suportado",
      },
      {
        id: "ia-claude-code-fundamentos--ciclo-de-trabalho",
        text: "O ciclo do agente: reunir contexto (buscar e ler arquivos), agir (editar, rodar comando) e verificar (teste, build, saída), repetindo até concluir; você pode interromper com `Esc` a qualquer momento e redirecionar",
      },
      {
        id: "ia-claude-code-fundamentos--explorar-planejar-codar",
        text: "Explorar, planejar, codar, registrar: primeiro perguntas sobre o código, depois um plano revisado por você, então a mudança com teste e, por fim, o commit; para um ajuste de uma linha, pule o plano",
      },
      {
        id: "ia-claude-code-fundamentos--pedido-com-prova",
        text: "Pedido com prova: fraco é `conserte o login`; forte é `usuários com sessão expirada caem em erro 500; olhe src/auth, escreva um teste que reproduza a falha, corrija a causa e mostre o comando e a saída do teste passando`; o segundo traz sintoma, lugar, critério e evidência",
      },
      {
        id: "ia-claude-code-fundamentos--modos-de-permissao",
        text: "Modos de permissão: hoje a sessão no terminal costuma começar em `auto`, em que um classificador avalia as ações e o Claude não pergunta a você; no manual (valor `default` na configuração) ele pergunta antes de agir; `acceptEdits` aceita edições, `plan` pesquisa e propõe, `dontAsk` nega o que não foi liberado e `bypassPermissions` só cabe em ambiente isolado. Veja o modo na barra de status, alterne com `Shift+Tab` (`dontAsk` só entra por `--permission-mode`) e fixe o inicial em `permissions.defaultMode`",
      },
      {
        id: "ia-claude-code-fundamentos--regras-allow-ask-deny",
        text: "Regras `allow`, `ask` e `deny` em `.claude/settings.json`: liberar o que é seguro e repetido, como rodar testes, perguntar antes de `git push` e negar leitura de `.env`; `ask` pergunta até no modo `auto` e `deny` vale em todos os modos, mas não impede um script de abrir o arquivo, papel que cabe ao sandbox",
      },
      {
        id: "ia-claude-code-fundamentos--desfazer",
        text: "Desfazer: `/rewind` (ou `Esc` duas vezes) volta código e conversa a um ponto anterior, mas só cobre edições feitas pelas ferramentas de arquivo; o que um comando do terminal alterou não volta por ali, e o que um subagente editou, em geral, também não; faça commit antes de tarefas grandes",
      },
      {
        id: "ia-claude-code-fundamentos--entradas-ricas",
        text: 'Dar contexto rápido: `@caminho/arquivo` para apontar um arquivo, colar imagem de um erro ou de um layout, enviar log por pipe (`cat erro.log | claude -p "explique a causa"`) e citar um arquivo do projeto como padrão a seguir',
      },
    ],
    tools: [
      "Claude Code no terminal, no app de computador ou na extensão do editor",
      "Git com a árvore limpa antes de cada tarefa",
      "Suíte de testes, linter e verificador de tipos do projeto",
      "Comando `/permissions` para ver e ajustar as regras",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Início rápido do Claude Code",
        url: "https://code.claude.com/docs/pt/quickstart",
        free: true,
        lang: "pt-BR",
        note: "Instalação, primeiro uso e requisitos de conta.",
      },
      {
        kind: "documentacao",
        title: "Melhores práticas do Claude Code",
        url: "https://code.claude.com/docs/pt/best-practices",
        free: true,
        lang: "pt-BR",
        note: "Leitura obrigatória da fase: verificação, contexto e pedidos específicos.",
      },
      {
        kind: "documentacao",
        title: "Modos de permissão",
        url: "https://code.claude.com/docs/pt/permission-modes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Configurar permissões",
        url: "https://code.claude.com/docs/pt/permissions",
        free: true,
        lang: "pt-BR",
        note: "Sintaxe das regras e o que elas não cobrem.",
      },
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (Claude Code 101)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê sintoma, lugar, restrição e prova. Peça para reproduzir antes de corrigir e para mostrar a saída do comando, não um relato de que funcionou. Leia o diff inteiro: se você não consegue explicar uma linha, ela ainda não está pronta para entrar.",
      prompt: `Corrija um defeito neste repositório. Trabalhe em duas etapas e pare entre elas.

<defeito>
Sintoma: [o que acontece, com a mensagem de erro literal]
Esperado: [o que deveria acontecer]
Como reproduzir: [passos ou comando]
Onde eu começaria a olhar: [pasta ou arquivo, ou "não sei"]
</defeito>

<etapa_1>
Leia o código envolvido sem alterar nada. Depois me diga: a causa provável, com arquivo e linha; a evidência que sustenta essa causa; o que mais usa esse código e pode quebrar; e o teste que você vai escrever para reproduzir a falha. Pare e espere meu ok.
</etapa_1>

<etapa_2>
Escreva o teste e mostre que ele falha pelo motivo certo. Corrija a causa. Rode o teste novo e a suíte [comando de teste].
</etapa_2>

<limites>
- Mude só o necessário para este defeito. Melhorias que você notar vão para uma lista no fim, sem implementar.
- Não altere nem remova teste existente para fazê-lo passar. Se um teste parecer errado, explique e pare.
- Não instale dependência, não faça commit e não toque em [arquivos ou pastas proibidos].
</limites>

<pronto_quando>
O teste novo falhava antes e passa agora, a suíte inteira passa e você colou os comandos com a saída. Se algo não pôde ser verificado, diga o quê.
</pronto_quando>`,
    },
    challenge:
      "Num projeto seu ou num repositório aberto pequeno, instale o Claude Code, anote em que modo de permissão a sessão abriu e faça três tarefas: uma pergunta sobre como uma parte funciona, uma correção com teste que reproduz a falha e uma mudança pequena de comportamento. Configure pelo menos duas regras `allow`, uma `ask` e uma `deny`, e verifique que a de negar bloqueia. Entregue os três pedidos, os diffs, a saída dos testes e uma nota sobre cada vez que você precisou interromper.",
    mastery: [
      "Descreve o ciclo de reunir contexto, agir e verificar e aponta em que etapa uma tarefa falhou.",
      "Escreve pedidos com sintoma, lugar, limites e prova, e recebe de volta comando e saída.",
      "Diz em que modo de permissão a sessão começou, troca conforme o risco e configura regras `allow`, `ask` e `deny`.",
      "Interrompe, volta a um ponto anterior e explica o que o `/rewind` não desfaz.",
    ],
    selfCheck: [
      {
        question: "O Claude Code diz que corrigiu e que tudo passa. O que você ainda precisa ver?",
        answer:
          "O comando executado e a saída, o teste que antes falhava e agora passa, e o diff. Um relato não é evidência. No diff, procure teste alterado ou removido, tratamento de erro que esconde a falha, caso especial escrito só para o teste e arquivos fora do escopo. Pedir a prova já no enunciado faz o próprio agente rodar a verificação antes de encerrar.",
      },
      {
        question: "Neguei a leitura de `.env` nas permissões. O segredo está protegido?",
        answer:
          "Em parte. A regra bloqueia as ferramentas de leitura e comandos reconhecidos como `cat .env`, em qualquer modo. Um script do projeto que abre o arquivo por conta própria não passa por ela. Para uma barreira de sistema operacional existe o sandbox, que limita arquivos e rede dos comandos. O melhor ainda é não ter segredo de produção na máquina de desenvolvimento.",
      },
      {
        question: "Quando usar `bypassPermissions`, o modo que pula as checagens?",
        answer:
          "Só em ambiente isolado e descartável, como um contêiner ou uma máquina virtual, sem credenciais e com rede restrita. Fora disso, um erro de interpretação ou uma instrução maliciosa num arquivo lido tem caminho livre. Ele não é o `auto`, que hoje costuma ser o modo inicial: no `auto` o Claude também não pergunta, mas um classificador checa as ações. Se você quer aprovar cada passo, mude para o manual e use `allow` só para os comandos repetidos e seguros.",
      },
    ],
  }),

  defineTopic("ia-claude-code-contexto-do-projeto", {
    summary:
      "Ensinar o projeto ao Claude Code e manter a sessão limpa: `CLAUDE.md` curto e útil, memória automática, modo de plano para decidir antes de editar e gestão da janela de contexto.",
    why: "Sem contexto, cada sessão recomeça do zero: o agente usa o comando de teste errado, ignora a convenção da equipe e repete o erro de ontem. Com contexto demais, ele lê trezentas linhas de regras e segue metade. O ponto certo é escrever pouco, só o que o código não conta, e limpar a sessão antes que ela se encha de tentativas velhas.",
    subtopics: [
      {
        id: "ia-claude-code-contexto-do-projeto--claude-md",
        text: "`CLAUDE.md`: arquivo lido em toda sessão; coloque comandos de build e teste, decisões que não aparecem no código, armadilhas e o que você já corrigiu duas vezes; deixe fora o que o agente descobre lendo o projeto; a documentação sugere ficar abaixo de 200 linhas; se o repositório só tem `AGENTS.md`, o Claude Code pode ler esse arquivo no lugar",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--niveis",
        text: "Níveis do arquivo: `./CLAUDE.md` (equipe, no Git), `CLAUDE.local.md` (seu, fora do Git), `~/.claude/CLAUDE.md` (todos os seus projetos) e os de subpastas, carregados quando o agente trabalha nelas; `/init` gera um primeiro rascunho a podar",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--regras-por-caminho",
        text: "Regras por caminho em `.claude/rules/`: arquivos com `paths` no cabeçalho só entram quando o agente mexe nos arquivos correspondentes, o que tira do `CLAUDE.md` a regra que só vale para testes ou para o banco",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--contexto-nao-e-garantia",
        text: "Contexto não é garantia: `CLAUDE.md` orienta e pode ser ignorado; o que precisa acontecer sempre vira hook, regra de permissão, linter ou teste",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--memoria-automatica",
        text: "Memória automática: o próprio Claude anota o que aprendeu sobre o projeto numa pasta em `~/.claude/projects/`; `/memory` mostra, edita e desliga; revise de vez em quando, porque anotação errada também é lida",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--modo-de-plano",
        text: "Modo de plano (`claude --permission-mode plan` ou `Shift+Tab`): para mudança de vários arquivos ou terreno desconhecido; as ferramentas de edição costumam ficar bloqueadas até você aprovar, mas um comando de terminal ainda pode alterar arquivo. Em tela cheia e terminal largo, `/plan` pode abrir só um painel lateral e manter o modo atual, inclusive `auto`: confira a barra de status, edite o plano e recuse o que estiver vago",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--gestao-da-janela",
        text: "Gestão da janela: `/context` mostra o que ocupa espaço, `/clear` separa tarefas, `/compact` resume com o foco que você indicar, `/btw` faz pergunta lateral sem entrar no histórico, e uma exploração grande vai para um subagente",
      },
      {
        id: "ia-claude-code-contexto-do-projeto--retomar-sessoes",
        text: "Retomar e recomeçar: `/rename` dá nome, `claude --continue` volta à última e `claude --resume` escolhe; após duas correções sem sucesso, `/clear` e um pedido novo com o que você aprendeu costuma vencer a insistência",
      },
    ],
    tools: [
      "Comandos `/init`, `/memory`, `/context`, `/clear` e `/compact`; modo de plano com `claude --permission-mode plan`",
      "Git para versionar `CLAUDE.md` e `.claude/` como código",
      "Comando `/doctor` para diagnosticar instalação e instruções",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Como o Claude lembra do seu projeto",
        url: "https://code.claude.com/docs/pt/memory",
        free: true,
        lang: "pt-BR",
        note: "Onde cada arquivo fica, ordem de carga, regras por caminho e memória automática.",
      },
      {
        kind: "documentacao",
        title: "Explore a janela de contexto",
        url: "https://code.claude.com/docs/pt/context-window",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Melhores práticas do Claude Code",
        url: "https://code.claude.com/docs/pt/best-practices",
        free: true,
        lang: "pt-BR",
        note: "Veja o que incluir e excluir do `CLAUDE.md`.",
      },
      {
        kind: "documentacao",
        title: "Fluxos de trabalho comuns",
        url: "https://code.claude.com/docs/pt/common-workflows",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça ao Claude Code que audite o próprio `CLAUDE.md` contra o repositório: o que está errado, repetido ou dedutível. Aprove linha a linha. Trate o arquivo como código: muda com motivo, passa por revisão e diminui com frequência.",
      prompt: `Audite o CLAUDE.md deste repositório. Não edite nada até eu aprovar.

<objetivo>
Cada linha deve evitar um erro que você cometeria sem ela. O resto custa atenção em toda sessão.
</objetivo>

<como_auditar>
Para cada linha ou bloco, confira no repositório e classifique:
- ERRADA: contradiz o código, o package.json, o CI ou outra regra. Mostre a prova com arquivo e linha.
- DEDUTÍVEL: você descobriria lendo o projeto. Diga onde.
- VAGA: não dá para saber se foi cumprida. Proponha uma versão verificável ou o corte.
- LUGAR ERRADO: só vale para parte do código (regra por caminho), é um procedimento (skill) ou precisa de garantia (hook, permissão, lint).
- MANTER: diga em uma linha qual erro ela evita.
</como_auditar>

<tambem_quero>
1. Rode os comandos de build, teste e lint citados e diga se funcionam como descrito.
2. Aponte o que falta: comandos ou armadilhas que você só descobriu tentando. Máximo de 5 itens.
3. Proponha a versão final com, no máximo, [80] linhas, em forma de diff.
</tambem_quero>

<regras>
- Se não encontrar prova de que uma linha é inútil, deixe em MANTER com dúvida e me pergunte.
- Não acrescente conselhos gerais de boas práticas.
</regras>

Pronto quando: cada linha do arquivo tem uma classificação, toda linha ERRADA cita arquivo e linha, os comandos foram executados com a saída colada, e o CLAUDE.md continua intacto até eu aprovar.`,
    },
    challenge:
      "Num projeto real, gere o `CLAUDE.md` com `/init`, corte até sobrar só o que evita erro e mova ao menos uma regra para `.claude/rules/` com caminho. Escolha uma tarefa de vários arquivos, abra a sessão com `claude --permission-mode plan`, confirme o modo na barra de status e edite o plano antes de aprovar. Durante a execução, registre duas leituras de `/context` e use `/compact` com foco. Entregue o arquivo antes e depois do corte, o plano com as suas edições e o que cada leitura mostrou.",
    mastery: [
      "Mantém um `CLAUDE.md` em que cada linha tem um erro associado.",
      "Decide entre `CLAUDE.md`, regra por caminho, skill e hook para uma orientação nova.",
      "Revisa e altera um plano antes de autorizar edições.",
      "Lê o `/context`, escolhe entre limpar, compactar e delegar, e justifica.",
    ],
    selfCheck: [
      {
        question:
          "Está no `CLAUDE.md` que nunca se edita a pasta de migrações, e o agente editou. O que fazer?",
        answer:
          "Entender que o arquivo é contexto, não trava. Para uma regra que não admite exceção, use um mecanismo que a execute: regra `deny` para edição naquele caminho ou um hook antes do uso da ferramenta que bloqueia e explica o motivo. No `CLAUDE.md` pode ficar a razão da regra. Veja também se o arquivo está longo demais ou contraditório, o que enfraquece todas as linhas.",
      },
      {
        question: "Quando usar `/clear` e quando usar `/compact`?",
        answer:
          "`/clear` quando a próxima tarefa não depende da anterior: começa vazio e barato, e a conversa antiga ainda pode ser retomada. `/compact` quando você continua a mesma tarefa e precisa de espaço: ele resume o histórico, e convém dizer o que preservar, como a lista de arquivos alterados e as decisões. Se a sessão está cheia de tentativas erradas, prefira limpar e escrever um pedido melhor.",
      },
      {
        question: "Para que serve planejar se o agente é capaz de sair fazendo?",
        answer:
          "Para corrigir a direção quando ainda custa pouco. No plano aparecem as suposições: qual arquivo será o ponto de mudança, que caso ficou de fora, que dependência ele pretende trazer. Corrigir uma frase é mais rápido que revisar um diff grande na direção errada. Em tarefa pequena e clara, o plano só acrescenta etapa.",
      },
    ],
  }),

  defineTopic("ia-claude-code-extensoes", {
    summary:
      "Estender o Claude Code com a peça certa: skill para procedimento, hook para garantia, MCP para sistemas externos, subagente para isolar trabalho e plugin para distribuir tudo isso.",
    why: "É tentador instalar dez servidores MCP e criar quinze agentes no primeiro dia. O resultado é uma janela cheia, comportamento difícil de prever e risco de segurança que ninguém revisou. Cada extensão resolve um problema específico. Acrescentar uma por vez, quando a falta dela aparece, deixa o ambiente mais capaz sem deixá-lo misterioso.",
    subtopics: [
      {
        id: "ia-claude-code-extensoes--qual-peca-usar",
        text: "Qual peça usar: errou a mesma coisa duas vezes, `CLAUDE.md`; você cola sempre o mesmo pedido, skill; copia dados de outra aba, MCP; a saída polui a conversa, subagente; tem de acontecer sempre, hook; um segundo repositório precisa, plugin",
      },
      {
        id: "ia-claude-code-extensoes--skills",
        text: "Skills em `.claude/skills/nome/SKILL.md`: acionadas pelo Claude ou por `/nome`; `disable-model-invocation: true` reserva para você as que têm efeito colateral, como publicar; dá para injetar a saída de um comando no texto da skill",
      },
      {
        id: "ia-claude-code-extensoes--subagentes",
        text: "Subagentes em `.claude/agents/nome.md`: contexto próprio, ferramentas restritas e só o resumo de volta; servem para pesquisa ampla, saída barulhenta, trabalho paralelo e revisão sem o viés de quem escreveu; gastam tokens e começam sem o histórico, com o briefing e, em geral, o `CLAUDE.md`; a exceção é a bifurcação (fork), que herda a conversa inteira",
      },
      {
        id: "ia-claude-code-extensoes--hooks",
        text: "Hooks: comandos que o Claude Code executa em eventos como `PreToolUse`, `PostToolUse`, `Stop` e `SessionStart`; em `PreToolUse`, sair com código 2 bloqueia a ação e devolve o motivo ao agente; exemplos são formatar após editar e barrar escrita em pasta protegida",
      },
      {
        id: "ia-claude-code-extensoes--mcp",
        text: "MCP (Model Context Protocol): conecta banco, rastreador de tarefas, navegador e outros; `claude mcp add` com escopo local, de projeto (`.mcp.json`, versionado) ou de usuário; se já existe uma CLI boa, como a `gh`, ela costuma ocupar menos contexto",
      },
      {
        id: "ia-claude-code-extensoes--plugins",
        text: "Plugins: pacote com skills, agentes, hooks e MCP instalado por `/plugin` a partir de um marketplace; roda com as suas permissões, então leia o conteúdo e a origem antes de instalar",
      },
      {
        id: "ia-claude-code-extensoes--custo-e-seguranca",
        text: "Custo e segurança: cada extensão ocupa contexto ou executa código; revise com `/context`, `/hooks` e `/mcp`, remova o que não usa e trate todo texto vindo de fora (issue, página, e-mail) como possível injeção de prompt",
      },
      {
        id: "ia-claude-code-extensoes--sem-interacao",
        text: "Uso sem interação: `claude -p` em script e CI, com ferramentas liberadas por `--allowedTools`, `--permission-mode dontAsk` e saída em JSON; acrescente `--bare`, porque sem ele o `claude -p` executa os hooks e conecta os servidores MCP do repositório sem pedir confiança (com ele, é preciso chave de API, e o `CLAUDE.md` não é lido; a lista de skills também fica de fora, então não o use para testar uma skill: rode numa cópia descartável, sem ele); antes de deixar rodar sozinho, defina o que é pronto, o que ele pode tocar, o que o faz parar e quem revisa",
      },
    ],
    tools: [
      "Pasta `.claude/` versionada: `settings.json`, `skills/`, `agents/`, `rules/`",
      "`jq` para ler no hook o JSON que o Claude Code envia pela entrada padrão",
      "Comandos `/hooks`, `/mcp`, `/plugin` e `/context` para inspeção",
      "Um repositório de teste para experimentar antes de levar à equipe",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Estender o Claude Code (visão geral dos recursos)",
        url: "https://code.claude.com/docs/pt/features-overview",
        free: true,
        lang: "pt-BR",
        note: "Tabela de quando usar cada extensão e quanto contexto ela custa.",
      },
      {
        kind: "documentacao",
        title: "Subagentes personalizados",
        url: "https://code.claude.com/docs/pt/sub-agents",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Skills no Claude Code",
        url: "https://code.claude.com/docs/pt/skills",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Guia de hooks",
        url: "https://code.claude.com/docs/pt/hooks-guide",
        free: true,
        lang: "pt-BR",
        note: "Exemplos prontos de formatação, bloqueio e notificação.",
      },
      {
        kind: "documentacao",
        title: "Conectar o Claude Code a ferramentas via MCP",
        url: "https://code.claude.com/docs/pt/mcp",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Conte o problema e peça a menor extensão que o resolve, inclusive nenhuma. Leia todo script de hook antes de ativar: ele roda na sua máquina sem perguntar. Teste o bloqueio de verdade, tentando fazer o que deveria ser barrado.",
      prompt: `Quero melhorar meu ambiente do Claude Code com o mínimo de peças. Antes de propor, leia o CLAUDE.md, a pasta .claude/ e o histórico recente do Git.

<problemas_observados>
1. [ex.: esqueço de rodar o formatador e o CI reclama] | quantas vezes: [n]
2. [ex.: a revisão de segurança depende de eu lembrar] | quantas vezes: [n]
3. [ex.: copio dados do rastreador de tarefas à mão] | quantas vezes: [n]
</problemas_observados>

<tarefa>
Para cada problema, escolha uma opção: nada, linha no CLAUDE.md, regra por caminho, permissão, skill, hook, subagente, MCP ou plugin. Justifique por que a opção mais simples antes dela não basta.
Depois implemente só a de maior retorno.
</tarefa>

<regras>
1. O que precisa acontecer sempre vira hook ou permissão, não texto.
2. Subagente só quando isolar contexto, restringir ferramentas ou trabalhar em paralelo ajuda. Diga qual dos três.
3. Hook: mostre o script completo, o evento, o filtro e o que acontece se ele falhar ou demorar. Sem baixar nada da rede.
4. Confira nomes de evento, campo e opção em code.claude.com/docs antes de escrever. Se não conseguir conferir, diga.
5. Não mexa em configuração global minha, só na do projeto.
</regras>

<pronto_quando>
Você demonstrou dois casos: um em que a extensão age e um parecido em que ela não deve agir, com a saída de cada um. E explicou como desligar.
</pronto_quando>`,
    },
    challenge:
      "Implemente quatro extensões num projeto seu, uma por vez: um hook que formata após edição, um hook ou permissão que bloqueia uma pasta, uma skill para um procedimento que você repete e um subagente revisor com ferramentas só de leitura. Para cada uma, demonstre um caso em que age e um em que não age. Meça `/context` antes e depois. Entregue a pasta `.claude/`, as evidências e a lista do que você decidiu não instalar, com o motivo.",
    mastery: [
      "Escolhe entre skill, hook, MCP, subagente e plugin e explica por que a opção mais simples não basta.",
      "Escreve um hook que bloqueia uma ação e prova o bloqueio.",
      "Cria um subagente com ferramentas mínimas e um briefing completo.",
      "Revisa uma extensão de terceiros e aponta o que ela executa e acessa.",
      "Lista as condições para rodar o Claude Code sem supervisão num CI.",
    ],
    selfCheck: [
      {
        question: "Quero que o formatador rode depois de toda edição. Instrução ou hook?",
        answer:
          "Hook. Uma instrução depende de o modelo lembrar em cada passo; um hook em `PostToolUse`, filtrado para edição e escrita, é executado pelo próprio Claude Code toda vez. A instrução serve para o que exige julgamento, como quando criar um teste. O que é mecânico e obrigatório fica fora do julgamento do modelo.",
      },
      {
        question: "Um subagente dá resposta mais inteligente que a conversa principal?",
        answer:
          "Não por ser subagente. O ganho é estrutural: ele começa limpo, lê muito sem encher a sua janela e devolve só a conclusão. Isso ajuda em pesquisa ampla e em revisão independente. O preço é que ele começa sem o histórico: recebe o briefing e, em geral, o `CLAUDE.md`. O briefing precisa trazer objetivo, caminhos, o que já foi descartado e o formato da resposta. A exceção é a bifurcação (fork), que herda a conversa inteira; para revisão independente, peça um subagente comum.",
      },
      {
        question: "O que pode dar errado ao conectar um servidor MCP desconhecido?",
        answer:
          "Ele pode executar código com as suas permissões, receber dados do seu projeto e devolver texto com instruções maliciosas que o modelo talvez siga. Prefira servidores de quem mantém o serviço, leia o código ou a documentação, use credencial de leitura com escopo mínimo, crie regra `ask` para as ferramentas que alteram algo (no modo `auto` o resto pode rodar sem perguntar) e remova quando não precisar mais.",
      },
    ],
  }),

  defineTopic("ia-desenvolvimento-com-agentes", {
    summary:
      "Construir software com agentes de código sem abrir mão da engenharia: especificação curta com critérios de aceite, testes que decidem, tarefas pequenas, revisão em camadas e responsabilidade humana pelo que entra.",
    why: "Gerar código ficou rápido; saber se ele está certo continua difícil. Sem especificação, o agente resolve o problema que imaginou. Sem teste, ele declara vitória cedo. Sem revisão, a base acumula código que ninguém entende. Este tópico junta práticas antigas da engenharia, que ficaram mais importantes, num processo que funciona com agentes.",
    subtopics: [
      {
        id: "ia-desenvolvimento-com-agentes--especificacao-por-entrevista",
        text: "Especificação por entrevista: pedir que o agente pergunte até conseguir escrever um `SPEC.md` com objetivo, fora do escopo, casos de borda e critérios de aceite; depois começar a implementação em sessão nova, com o arquivo como fonte",
      },
      {
        id: "ia-desenvolvimento-com-agentes--criterios-de-aceite",
        text: "Critérios de aceite verificáveis: cada um vira um teste, um comando ou uma captura de tela; `rápido e seguro` não é critério, `responde 401 sem token e a consulta usa o índice` é",
      },
      {
        id: "ia-desenvolvimento-com-agentes--testes-como-juiz",
        text: "Testes como juiz: escrever o teste antes, ver falhar pelo motivo certo, implementar e ver passar; proteger os testes contra alteração sem justificativa e incluir casos que o agente não viu",
      },
      {
        id: "ia-desenvolvimento-com-agentes--fatias-verticais",
        text: "Fatias verticais: entregar um caminho completo e pequeno (da tela ao banco) antes de ampliar; diff que cabe numa leitura de 15 minutos é diff que será lido de verdade",
      },
      {
        id: "ia-desenvolvimento-com-agentes--revisao-em-camadas",
        text: "Revisão em camadas: ferramentas primeiro (tipos, lint, testes), depois um revisor em contexto novo que compara o diff com o `SPEC.md`, e por fim você, com foco em regra de negócio, segurança e no que não foi pedido",
      },
      {
        id: "ia-desenvolvimento-com-agentes--sinais-de-alerta",
        text: "Sinais de alerta no diff: teste enfraquecido, exceção engolida, valor fixo que só serve ao teste, dependência nova sem motivo, abstração para um futuro imaginado, código duplicado e comentário que descreve o que o código não faz",
      },
      {
        id: "ia-desenvolvimento-com-agentes--trabalho-paralelo",
        text: "Trabalho paralelo: sessões em worktrees do Git (`claude --worktree`) com arquivos que não se cruzam; o gargalo passa a ser a sua revisão, então paralelize só até onde você consegue ler",
      },
      {
        id: "ia-desenvolvimento-com-agentes--entender-o-que-entra",
        text: "Entender o que entra: explicar cada módulo sem olhar, fazer à mão as partes que você quer aprender e registrar decisões de arquitetura; quem faz o merge responde pelo código",
      },
    ],
    tools: [
      "Claude Code com modo de plano, `/code-review` e subagente revisor",
      "Suíte de testes, verificador de tipos e linter rodando também no CI",
      "Git com commits pequenos, branches e worktrees",
      "Arquivo `SPEC.md` por entrega e registros de decisão (ADR)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Melhores práticas do Claude Code",
        url: "https://code.claude.com/docs/pt/best-practices",
        free: true,
        lang: "pt-BR",
        note: "Entrevista para especificação, verificação e padrões de falha.",
      },
      {
        kind: "documentacao",
        title: "Fluxos de trabalho comuns",
        url: "https://code.claude.com/docs/pt/common-workflows",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Effective harnesses for long-running agents (Anthropic)",
        url: "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents",
        free: true,
        lang: "en",
        note: "Como manter progresso e verificação em trabalhos de várias sessões.",
      },
      {
        kind: "documentacao",
        title: "Documentação do pytest",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Pro Git em português",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Separe os papéis: uma sessão especifica, outra implementa, outra revisa. Cada uma recebe só o necessário. O revisor recebe o diff e a especificação, nunca a justificativa de quem escreveu. Peça defeito que muda comportamento, senão você recebe uma lista de gostos.",
      prompt: `Você vai revisar uma mudança que não escreveu. Trabalhe só com leitura: não edite, não faça commit.

<fontes>
Especificação: SPEC.md
Mudança: o diff entre [branch base] e a branch atual
Comando de testes: [comando]
</fontes>

<procure_nesta_ordem>
1. Critério de aceite do SPEC.md sem implementação ou sem teste. Monte uma tabela: critério, onde foi implementado, qual teste prova.
2. Comportamento errado: caso de borda, erro engolido, corrida, autorização ausente, dado de entrada sem validação.
3. Teste enfraquecido, removido ou que passaria mesmo com o código quebrado.
4. O que foi feito e ninguém pediu.
</procure_nesta_ordem>

<como_relatar>
Para cada achado: arquivo e linha, a entrada ou situação concreta que causa o problema, o resultado errado e a gravidade (bloqueia, corrigir depois). Se você não consegue descrever uma situação que falha, não é um achado: deixe em uma lista separada de dúvidas.
</como_relatar>

<regras>
- Verifique cada suspeita lendo o código chamado ou rodando um teste antes de relatar.
- Não comente estilo, nome nem formatação.
- Se não houver achado que bloqueie, diga isso com clareza. Não complete lista por completar.
</regras>

Termine com uma recomendação: aprovar, aprovar com ajustes ou devolver, em uma frase.

Pronto quando: todo critério do SPEC.md tem uma linha na tabela, com implementação e teste ou a palavra ausente, e cada achado descreve uma entrada que falha.`,
    },
    challenge:
      "Construa uma funcionalidade pequena de ponta a ponta com o processo inteiro: entrevista que gera o `SPEC.md`, sessão nova para implementar em pelo menos duas fatias com teste antes, revisão por subagente e a sua revisão final. Plante de propósito um defeito num dos diffs e veja se a revisão acha. Entregue o `SPEC.md`, os commits, a tabela critério por teste, os achados das duas revisões e meia página sobre o que o agente errou e qual camada pegou.",
    mastery: [
      "Conduz uma entrevista que vira especificação com critérios de aceite testáveis.",
      "Demonstra o teste falhando antes e passando depois da mudança.",
      "Revisa um diff gerado e aponta teste enfraquecido, escopo extra e caso de borda ausente.",
      "Explica cada módulo que entrou no projeto e por que a solução foi escolhida.",
    ],
    selfCheck: [
      {
        question: "Por que implementar em sessão nova depois de escrever a especificação?",
        answer:
          "Porque a conversa da entrevista está cheia de ideias descartadas, dúvidas e idas e vindas que competem por atenção. O `SPEC.md` traz só o que foi decidido. A sessão nova também funciona como teste do documento: se o agente precisa perguntar algo essencial, a especificação estava incompleta, e outra pessoa da equipe teria a mesma dúvida.",
      },
      {
        question: "Os testes passam. O que ainda pode estar errado?",
        answer:
          "Os testes podem não cobrir o critério, podem ter sido ajustados à implementação ou verificar só o caminho feliz. Pode haver falha de autorização, consulta lenta, dado sensível no log ou comportamento extra que ninguém pediu. Teste responde ao que você perguntou. A revisão serve para achar a pergunta que faltou, por isso começa pela especificação e não pelo código.",
      },
      {
        question: "Vale rodar cinco agentes ao mesmo tempo?",
        answer:
          "Só se as tarefas forem independentes, com arquivos que não se cruzam, e se você consegue revisar cinco entregas. O custo escondido é a integração e a leitura. Um bom teste é olhar a fila: se há diffs esperando revisão há mais de um dia, acrescentar agentes aumenta o estoque, não a entrega.",
      },
    ],
  }),
];
