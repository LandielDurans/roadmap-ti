import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_04: Topic[] = [
  defineTopic("ia-python-para-ia", {
    summary:
      "O Python necessário para construir com IA: ambiente isolado, tipos, arquivos e JSON, chamadas de rede com erro tratado, concorrência básica, segredos fora do código e testes que rodam sem gastar chamada.",
    why: "A maioria dos exemplos de IA está em Python, e a maior parte dos problemas de quem começa não é de IA: é ambiente quebrado, chave de API no repositório, texto com acento corrompido e exceção engolida. Um conjunto pequeno de Python bem aprendido basta para as próximas fases e evita depurar dois mundos ao mesmo tempo. Se você já programa em outra linguagem, passe rápido e faça o desafio.",
    subtopics: [
      {
        id: "ia-python-para-ia--ambiente-e-dependencias",
        text: "Ambiente e dependências: um ambiente virtual por projeto (com `uv` ou `python -m venv`), versões travadas em arquivo e instalação reproduzível num clone limpo",
      },
      {
        id: "ia-python-para-ia--estruturas-e-funcoes",
        text: 'O essencial da linguagem: listas, dicionários, compreensões, funções pequenas com nome claro, módulos e o bloco `if __name__ == "__main__"`',
      },
      {
        id: "ia-python-para-ia--tipos-e-pydantic",
        text: "Tipos e validação: anotações de tipo, `dataclass` e modelos Pydantic para transformar JSON de fora em objeto conferido, com erro claro quando o dado vem torto",
      },
      {
        id: "ia-python-para-ia--arquivos-texto-e-json",
        text: 'Arquivos, texto e JSON: `pathlib`, `encoding="utf-8"` sempre explícito, `json` com `ensure_ascii=False` para manter acentos e JSONL (um objeto por linha) para guardar resultados que crescem',
      },
      {
        id: "ia-python-para-ia--erros-e-rede",
        text: "Erros e rede: tratar exceção específica em vez de `except Exception` mudo, tempo limite em toda chamada, nova tentativa com espera crescente e mensagem que diz o que falhou",
      },
      {
        id: "ia-python-para-ia--segredos",
        text: "Segredos: chave em variável de ambiente ou cofre, `.env` no `.gitignore`, nunca em código, notebook, print ou log; se vazou, revogue e crie outra, porque apagar o commit não basta",
      },
      {
        id: "ia-python-para-ia--concorrencia",
        text: "Concorrência básica: `asyncio` ou um grupo de threads para várias chamadas de rede ao mesmo tempo, com limite de simultaneidade para respeitar a cota do serviço",
      },
      {
        id: "ia-python-para-ia--testes-sem-rede",
        text: "Testes sem rede: isolar a chamada à IA numa função, trocar por uma resposta gravada no `pytest` e testar de verdade o que é seu (montagem do prompt, leitura da resposta, regras)",
      },
    ],
    tools: [
      "Python em versão com suporte vigente",
      "`uv` para ambiente e dependências (ou `venv` com `pip`)",
      "`pytest`, Ruff e um verificador de tipos",
      "Jupyter para explorar dados; módulo `.py` para o que vai ficar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Tutorial oficial do Python em português",
        url: "https://docs.python.org/pt-br/3/tutorial/index.html",
        free: true,
        lang: "pt-BR",
        note: "Capítulos 3 a 9 e 12 cobrem quase tudo deste tópico.",
      },
      {
        kind: "documentacao",
        title: "uv: gerenciador de projetos e pacotes Python",
        url: "https://docs.astral.sh/uv/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Documentação do Pydantic",
        url: "https://docs.pydantic.dev/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "asyncio: E/S assíncrona",
        url: "https://docs.python.org/pt-br/3/library/asyncio.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Documentação do pytest",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro, mesmo feio, e peça revisão. Se você está aprendendo Python, código pronto tira justamente o exercício que ensina. Peça pistas e um teste que falha em vez da solução, e rode tudo: Python aceita calado muita coisa que só quebra na execução.",
      prompt: `Você é meu tutor de Python. Escrevi a função abaixo e quero melhorá-la sem que você a reescreva por mim.

<meu_codigo>
[cole a função ou o módulo, até 80 linhas]
</meu_codigo>

<contexto>
O que ela deve fazer: [descreva em 2 linhas]
Exemplo de entrada e saída esperada: [exemplo]
Meu nível: [ex.: sei laço e função, nunca usei tipos nem testes]
</contexto>

<tarefa>
1. Diga se a função faz o que descrevi. Se não, mostre uma entrada que a quebra, sem dar a correção.
2. Aponte até 3 problemas, na ordem: erro de comportamento, falha silenciosa, legibilidade. Para cada um, faça uma pergunta que me leve à solução.
3. Escreva 3 testes em pytest: um comum, um de borda (vazio, acento, valor ausente) e um que hoje falha.
4. Espere eu mandar a nova versão e repita.
</tarefa>

<regras>
- Só mostre a solução se eu pedir "mostra", e então explique cada linha nova.
- Use apenas a biblioteca padrão, a menos que eu diga o contrário.
- Se algo depender da versão do Python, diga qual recurso e onde conferir em docs.python.org.
</regras>

Pronto quando: os 3 testes rodam no pytest com o meu código atual, pelo menos um falha, e a correção ainda não foi mostrada.`,
    },
    challenge:
      "Escreva um programa de linha de comando que lê uma pasta de arquivos `.txt` com acentos, monta um registro validado por Pydantic para cada um (nome, tamanho, primeiras 200 letras, idioma informado por parâmetro) e grava um JSONL. Trate arquivo vazio, codificação errada e pasta inexistente com mensagem clara. Cubra com pelo menos 5 testes. Entregue o repositório com instruções que funcionem num clone limpo.",
    mastery: [
      "Cria um projeto reproduzível com ambiente isolado e dependências travadas.",
      "Valida dado externo com Pydantic e explica a mensagem de erro gerada.",
      "Mantém segredo fora do código e descreve o que fazer se uma chave vazar.",
      "Testa código que usa IA sem fazer chamada de rede.",
    ],
    selfCheck: [
      {
        question: "Subi a chave da API para o Git e apaguei no commit seguinte. Resolvido?",
        answer:
          "Não. O commit anterior continua no histórico e pode ter sido copiado em segundos por robôs que varrem repositórios. O passo que resolve é revogar a chave no painel do fornecedor e gerar outra. Depois limpe o histórico se fizer sentido, mova o segredo para variável de ambiente, inclua `.env` no `.gitignore` e veja o consumo do período em busca de uso estranho.",
      },
      {
        question: "Por que não testar chamando a IA de verdade em todo teste?",
        answer:
          "Porque fica lento, custa por uso, depende de rede e varia de uma execução para outra, então o teste falha sem defeito no seu código. Isole a chamada e use uma resposta gravada para testar o que é determinístico: montagem do pedido, leitura, validação, tratamento de erro. A qualidade da resposta do modelo se mede em outro lugar, com um conjunto de avaliação rodado quando algo muda.",
      },
      {
        question: "Quando usar `asyncio` com uma API de IA?",
        answer:
          "Quando há muitas chamadas independentes e o programa passa o tempo esperando a rede, como classificar 500 mensagens. O ganho vem de esperar várias ao mesmo tempo. É preciso limitar a simultaneidade para não estourar a cota e tratar falha por item. Para uma chamada só não muda nada, e para volume sem pressa a API de lotes costuma ser mais simples e barata.",
      },
    ],
  }),

  defineTopic("ia-api-de-mensagens", {
    summary:
      "Conversar com o Claude pelo seu programa: anatomia da requisição, papéis das mensagens, histórico, streaming, motivo de parada, erros e novas tentativas, com o SDK oficial em Python.",
    why: "No app, alguém já cuidou do histórico, das falhas e dos limites. Na API isso passa a ser seu. Quem pula os fundamentos descobre em produção que a resposta veio cortada, que o modelo esqueceu a conversa, que um pico derrubou o serviço ou que o usuário ficou trinta segundos olhando a tela parada. Todos os recursos seguintes desta fase são acréscimos a esta mesma chamada.",
    subtopics: [
      {
        id: "ia-api-de-mensagens--primeira-chamada",
        text: "Primeira chamada: `client.messages.create` com `model`, `max_tokens` e `messages`; o cliente `anthropic.Anthropic()` lê a credencial do ambiente (`ANTHROPIC_API_KEY`), e o nome do modelo fica em configuração, copiado da página oficial",
      },
      {
        id: "ia-api-de-mensagens--papeis-e-system",
        text: "Papéis: `system` para função, regras e contexto estável; `user` para o pedido e os dados; `assistant` para o que o modelo respondeu; dado do usuário nunca entra colado no `system`",
      },
      {
        id: "ia-api-de-mensagens--sem-estado",
        text: "API sem estado por padrão: cada chamada precisa levar o histórico que importa; guarde e reenvie o `content` completo da resposta, não só o texto, e só acrescente no fim (o porquê está em `Blocos de raciocínio no histórico`, no tópico de raciocínio e cache). As threads de mensagens, em beta, guardam a conversa no servidor por alguns minutos e ainda pedem a sua cópia",
      },
      {
        id: "ia-api-de-mensagens--blocos-de-conteudo",
        text: "Blocos de conteúdo: `response.content` é uma lista com tipos diferentes (`text`, `thinking`, `tool_use`); filtrar por `block.type` em vez de assumir que o primeiro item é o texto",
      },
      {
        id: "ia-api-de-mensagens--stop-reason",
        text: "Motivo de parada (`stop_reason`): `end_turn` terminou; `max_tokens` cortou; `tool_use` quer uma ferramenta; `refusal` recusou; `model_context_window_exceeded` encheu a janela; `pause_turn` pausou uma ferramenta do servidor (devolva o conteúdo e chame de novo); `stop_sequence` bateu na sequência que você definiu; `schema_enforcement_failed` não cumpriu o esquema (descarte a resposta e não execute as ferramentas dela). Ler isso antes de usar a resposta",
      },
      {
        id: "ia-api-de-mensagens--streaming",
        text: "Streaming: `client.messages.stream` entrega o texto enquanto é gerado, por eventos SSE (Server-Sent Events, o servidor envia atualizações numa conexão aberta), e `get_final_message()` devolve a mensagem completa; recomendado para saída longa",
      },
      {
        id: "ia-api-de-mensagens--erros-e-retentativa",
        text: "Erros: 400 é pedido inválido (corrigir, não repetir), 401 credencial, 413 tamanho, 429 limite (respeitar `retry-after`), 500 e 529 falha ou sobrecarga (tentar de novo com espera crescente); o SDK já repete alguns casos por padrão",
      },
      {
        id: "ia-api-de-mensagens--erro-no-meio-do-stream",
        text: "Erro no meio do stream: ele chega depois de um HTTP 200 e o SDK não repete a chamada; a sua aplicação precisa decidir entre recomeçar, continuar ou mostrar a parte recebida com aviso",
      },
      {
        id: "ia-api-de-mensagens--registro-e-privacidade",
        text: "Registro útil e seguro: guardar id da requisição, modelo, tokens de `usage`, `stop_reason`, tempo e versão do prompt; mascarar dado pessoal antes de gravar o conteúdo",
      },
    ],
    tools: [
      "SDK oficial `anthropic` para Python (há também para TypeScript, Java, Go e outras)",
      "Claude Console para chaves, limites de gasto e testes de prompt",
      "`pytest` com respostas gravadas",
      "Variáveis de ambiente para credencial e nome do modelo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Primeiros passos com a API do Claude",
        url: "https://platform.claude.com/docs/pt-BR/get-started",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Working with the Messages API (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/working-with-messages",
        free: true,
        lang: "en",
        note: "Histórico, múltiplos turnos e imagens com exemplos.",
      },
      {
        kind: "documentacao",
        title: "Motivos de parada (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/handling-stop-reasons",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Erros da API (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/api/errors",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Versões da API (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/api/versioning",
        free: true,
        lang: "pt-BR",
        note: "O que cada versão mudou, como a retirada de temperatura, top-p e top-k.",
      },
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (Building with the Claude API)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "APIs mudam mais rápido que o treino dos modelos. Cole a página atual da documentação ou mande o assistente lê-la antes de escrever código, e desconfie de parâmetro que não aparece nela. A prova é a chamada rodando e o tratamento de cada motivo de parada testado.",
      prompt: `Escreva um cliente de chat de terminal em Python com o SDK oficial da Anthropic. Antes do código, leia a documentação que indiquei e use só o que está nela.

<documentacao>
[cole ou anexe as páginas atuais: Messages API, streaming, stop reasons, errors]
</documentacao>

<requisitos>
1. Nome do modelo e credencial vêm do ambiente. Se faltarem, o programa encerra com mensagem clara.
2. Conversa de vários turnos, reenviando o conteúdo completo das respostas anteriores.
3. Resposta em streaming na tela, com a mensagem final guardada no histórico.
4. Tratamento separado para: resposta cortada por max_tokens, recusa, limite de uso, sobrecarga, falha de conexão e erro no meio do stream.
5. Um registro em JSONL por chamada: id da requisição, modelo, tokens de entrada e saída, motivo de parada e duração. Sem o texto da conversa.
</requisitos>

<regras>
- Liste antes quais parâmetros e classes você vai usar e em que página cada um aparece. Se não achar algo na documentação, pare e me diga.
- Não envie temperature, top_p nem top_k: a versão atual da API recusa a requisição. Diga qual versão da API o SDK instalado usa e em que página conferiu.
- Separe em funções a montagem do pedido, a chamada e a leitura da resposta, para eu testar sem rede.
</regras>

<pronto_quando>
Há testes com respostas gravadas para cada caso do item 4, todos passando, e uma instrução de uma linha para rodar de verdade.
</pronto_quando>`,
    },
    challenge:
      "Construa o cliente de chat de terminal com histórico, streaming e registro por chamada. Force e trate pelo menos quatro situações: `max_tokens` baixo de propósito, credencial inválida, pedido malformado e queda de conexão no meio. Sem crédito de API, faça tudo contra respostas gravadas dos exemplos da documentação. Entregue o código, os testes e uma tabela com situação, o que a API devolve e o que o seu programa faz.",
    mastery: [
      "Monta uma chamada com `system`, histórico e limite de saída e explica cada campo.",
      "Trata cada `stop_reason` relevante antes de usar a resposta.",
      "Decide quais erros repetir, quais corrigir e como esperar.",
      "Entrega texto em streaming e lida com falha depois do início.",
    ],
    selfCheck: [
      {
        question: "Mandei a segunda pergunta e o modelo não lembra da primeira. Por quê?",
        answer:
          "Porque, no uso padrão, a API não guarda a conversa. Cada requisição é avaliada só com o que vai nela. Para continuar, envie a lista com a primeira pergunta, a resposta completa do modelo e a nova pergunta. Isso faz a entrada crescer a cada turno, o que afeta custo e atenção; daí a importância de cache, de resumo e de saber encerrar uma conversa.",
      },
      {
        question: "A resposta veio cortada no meio de uma frase. Onde olhar?",
        answer:
          "No `stop_reason`. Se for `max_tokens`, o limite de saída foi atingido; em modelos que raciocinam, o raciocínio também conta nesse limite. Aumente `max_tokens`, peça uma saída mais curta ou divida a tarefa, e use streaming em respostas longas. Se for `model_context_window_exceeded`, o problema é a entrada mais a saída excederem a janela, e o conserto é reduzir o contexto.",
      },
      {
        question: "Recebi 429 e 400 na mesma hora. Trato igual?",
        answer:
          "Não. O 429 diz que você passou de um limite: espere o tempo indicado em `retry-after`, quando vier, e tente de novo com menos simultaneidade. O 400 diz que o pedido está errado, por exemplo com `temperature`, que a versão atual da API não aceita, ou com uma mensagem antiga alterada; repetir dá o mesmo erro. Leia a mensagem, corrija e cubra com teste. Um 429 por teto de gasto também não se resolve repetindo.",
      },
    ],
  }),

  defineTopic("ia-saidas-estruturadas", {
    summary:
      "Fazer o modelo devolver dados que o seu programa consegue usar: esquema JSON, `messages.parse` com Pydantic, desenho de campos que admitem ausência e validação do que o esquema não garante.",
    why: "Pedir `responda em JSON` funciona na demonstração e falha na terça-feira: vem um comentário antes, falta um campo, o número chega como texto. Saída estruturada limita a geração ao formato que você definiu. Só que formato certo não é conteúdo certo. Este tópico ensina as duas metades: garantir a forma e conferir a verdade.",
    subtopics: [
      {
        id: "ia-saidas-estruturadas--json-schema",
        text: "JSON Schema: o padrão que descreve tipos, campos obrigatórios, listas e valores permitidos; na API do Claude vai em `output_config.format` com `additionalProperties: false` nos objetos",
      },
      {
        id: "ia-saidas-estruturadas--parse-com-pydantic",
        text: "Pydantic com `client.messages.parse`: você passa a classe em `output_format` e recebe `response.parsed_output` já validado; o SDK cuida de converter o modelo em esquema",
      },
      {
        id: "ia-saidas-estruturadas--desenho-do-esquema",
        text: "Desenho do esquema: nome de campo que se explica, descrição com unidade e exemplo, `enum` para categorias, data em formato fixo e o menor número de campos; o esquema também é instrução para o modelo",
      },
      {
        id: "ia-saidas-estruturadas--ausencia-e-evidencia",
        text: "Ausência e evidência: permitir `null` (ou `não consta`) e pedir o trecho de origem ao lado de cada valor; campo obrigatório sem saída para a ausência é convite a inventar",
      },
      {
        id: "ia-saidas-estruturadas--limites-do-suporte",
        text: "Limites do suporte: recursão e algumas palavras-chave do JSON Schema não são aceitas, e limites como mínimo, máximo e tamanho precisam ser validados por você; confira a lista na documentação",
      },
      {
        id: "ia-saidas-estruturadas--casos-de-falha",
        text: "Casos de falha: resposta cortada por `max_tokens`, recusa e `schema_enforcement_failed` não trazem um objeto confiável; olhar `stop_reason` antes de ler os dados e definir o que o sistema faz em cada um",
      },
      {
        id: "ia-saidas-estruturadas--validacao-semantica",
        text: "Validação semântica no seu código: soma das parcelas igual ao total, data final depois da inicial, CPF com dígito válido, trecho citado realmente presente no documento; o que falha vai para revisão humana",
      },
    ],
    tools: [
      "SDK `anthropic` com `messages.parse`",
      "Pydantic para modelos e validadores",
      "Um conjunto de 20 a 30 documentos com gabarito",
      "`pytest` para as regras de negócio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Saídas estruturadas (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/structured-outputs",
        free: true,
        lang: "pt-BR",
        note: "Inclui as regras de esquema e o guia de problemas.",
      },
      {
        kind: "documentacao",
        title: "Modelos do Pydantic",
        url: "https://docs.pydantic.dev/latest/concepts/models/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Understanding JSON Schema",
        url: "https://json-schema.org/understanding-json-schema/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Cookbooks (exemplos oficiais)",
        url: "https://github.com/anthropics/claude-cookbooks",
        free: true,
        lang: "en",
        note: "Notebooks de extração, classificação e outros usos.",
      },
    ],
    ai: {
      strategy:
        "Peça que a IA critique o esquema contra documentos reais e difíceis, não que o invente do zero. Ela aponta bem os casos que não cabem. As regras de negócio e o gabarito são seus, e a métrica por campo mostra onde investir.",
      prompt: `Revise o esquema de extração abaixo antes que eu o coloque em produção. Não escreva o extrator ainda.

<esquema>
[cole a classe Pydantic ou o JSON Schema]
</esquema>

<documentos>
<documento id="1">[cole um caso comum, com dados fictícios]</documento>
<documento id="2">[cole um caso com campo ausente]</documento>
<documento id="3">[cole um caso confuso: dois valores, data por extenso, outra moeda]</documento>
</documentos>

<uso_dos_dados>
Quem consome: [sistema ou pessoa]
Campo errado que causa mais prejuízo: [campo]
</uso_dos_dados>

<tarefa>
1. Preencha o esquema à mão para cada documento e aponte onde ele obriga a inventar, perder informação ou escolher sem critério.
2. Para cada campo, diga: é necessário? aceita ausência? precisa de trecho de origem? o nome e a descrição bastam para duas pessoas preencherem igual?
3. Separe as regras em duas listas: o que o esquema garante e o que só o código pode conferir. Para a segunda, escreva a regra em uma frase testável.
4. Proponha o esquema revisado, com a menor mudança que resolve os problemas do item 1.
</tarefa>

<regras>
- Confira na documentação que colei quais recursos de JSON Schema são aceitos. Se não colei, avise e não presuma.
- Não acrescente campo "para o futuro".
</regras>

Pronto quando: os 3 documentos foram preenchidos campo a campo, e cada mudança no esquema aponta o problema do item 1 que ela resolve.`,
    },
    challenge:
      "Monte um extrator de dados para um tipo de documento (nota, currículo fictício, anúncio de imóvel). Crie 20 exemplos com gabarito, incluindo campos ausentes e dois casos contraditórios. Implemente o esquema com Pydantic, o trecho de origem por campo e pelo menos 4 regras semânticas. Meça o acerto por campo e a taxa de invenção (valor preenchido quando o gabarito diz ausente). Entregue código, gabarito e tabela de resultados.",
    mastery: [
      "Escreve um esquema que admite ausência e guarda a evidência de cada valor.",
      "Verifica o `stop_reason` antes de usar o objeto e trata cada falha.",
      "Diferencia o que o esquema garante do que precisa de validação em código.",
      "Mede acerto por campo e taxa de invenção contra um gabarito.",
    ],
    selfCheck: [
      {
        question: "A saída respeita o esquema. Posso gravar no banco?",
        answer:
          "Ainda não. O esquema garante forma: o campo existe e tem o tipo certo. O valor pode estar trocado, inventado ou vir da linha errada do documento. Antes de gravar, confira o motivo de parada, rode as regras de negócio, verifique se o trecho citado existe no original e mande para revisão o que falhar ou tiver alto impacto.",
      },
      {
        question:
          "Todos os campos são obrigatórios e o modelo inventou um telefone. De quem é a culpa?",
        answer:
          "Do esquema, em grande parte. Se o telefone é obrigatório e não há forma de dizer que não consta, a única saída válida é produzir um. Torne o campo anulável, descreva quando usar `null`, peça o trecho de origem e meça os casos em que o gabarito diz ausente. Um campo a menos no esquema também é uma boa solução.",
      },
      {
        question: "Por que não só pedir JSON no prompt e usar `json.loads`?",
        answer:
          "Porque o modelo pode acrescentar texto, esquecer uma vírgula ou mudar um nome de campo, e você passa a escrever remendos para consertar a saída. Com saída estruturada, a própria geração segue o esquema. Pedir no prompt ainda serve para rascunho e para modelos sem esse recurso, sempre com validação e uma nova tentativa que informe o erro.",
      },
    ],
  }),

  defineTopic("ia-tool-use", {
    summary:
      "Dar ferramentas ao modelo: descrever uma função, receber o pedido de uso, executar no seu código, devolver o resultado e repetir até a resposta. Com validação, erro bem explicado e limite para ações de risco.",
    why: "Sozinho, o modelo só escreve texto. Com ferramentas ele consulta estoque, calcula, busca e age, e aí nascem os agentes. Também é onde o erro passa a ter consequência: um argumento inventado pode cancelar o pedido errado. O modelo apenas pede; quem executa é o seu programa, e é nele que ficam a autorização, a validação e o freio.",
    subtopics: [
      {
        id: "ia-tool-use--o-ciclo",
        text: "O ciclo: você envia a lista `tools`; o modelo para com `stop_reason` igual a `tool_use`; seu código executa; o resultado volta como `tool_result` numa mensagem `user`; repete até a resposta final",
      },
      {
        id: "ia-tool-use--definir-ferramenta",
        text: "Definir uma ferramenta: `name`, `description` e `input_schema`; a descrição é o que mais pesa: diga o que faz, quando usar, quando não usar, o que cada parâmetro significa e o que ela não devolve",
      },
      {
        id: "ia-tool-use--poucas-e-distintas",
        text: "Poucas ferramentas e bem distintas: se uma pessoa não sabe qual das duas usar, o modelo também não; juntar operações parecidas e usar prefixo por serviço quando houver muitas",
      },
      {
        id: "ia-tool-use--resultados-e-paralelismo",
        text: "Devolver resultados: cada `tool_result` leva o `tool_use_id` do pedido; se o modelo pediu várias ferramentas de uma vez, todos os resultados voltam juntos na mesma mensagem, antes de qualquer texto",
      },
      {
        id: "ia-tool-use--erro-que-ensina",
        text: "Erro que ensina: em falha, devolver `is_error: true` com o que houve e como corrigir (`cidade não encontrada; use nome e sigla do estado`), nunca silêncio nem o rastro inteiro da exceção",
      },
      {
        id: "ia-tool-use--validar-e-autorizar",
        text: "Validar e autorizar no código: conferir tipo, faixa e se aquele usuário pode fazer aquilo; `strict: true` ajuda na forma do argumento e não substitui permissão; ação que envia, paga ou apaga pede confirmação humana",
      },
      {
        id: "ia-tool-use--limites-do-laco",
        text: "Limites do laço: máximo de voltas, tempo, gasto e repetição do mesmo pedido; e registro de cada chamada com argumento e resultado, para depurar depois",
      },
      {
        id: "ia-tool-use--runner-e-servidor",
        text: "Laço pronto e ferramentas do servidor: o tool runner do SDK executa o ciclo para você (em beta) e é trocado pelo laço manual quando há aprovação no meio; busca na web e execução de código podem rodar do lado da Anthropic",
      },
    ],
    tools: [
      "SDK `anthropic` com `tools` e, se fizer sentido, o tool runner",
      "Pydantic para validar argumentos",
      "Uma base de brinquedo (SQLite ou JSON) para as ferramentas consultarem",
      "Registro em JSONL de cada volta do ciclo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Visão geral do uso de ferramentas (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/overview",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Tutorial: construir um agente que usa ferramentas (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/build-a-tool-using-agent",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Definir ferramentas (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/agents-and-tools/tool-use/define-tools",
        free: true,
        lang: "pt-BR",
        note: "Exemplos lado a lado de descrição boa e ruim.",
      },
      {
        kind: "documentacao",
        title: "Writing effective tools for agents (Anthropic)",
        url: "https://www.anthropic.com/engineering/writing-tools-for-agents",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva você a lista do que a ferramenta pode causar de ruim e peça que a IA procure o que faltou. Teste a descrição como se testa um prompt: pedidos que devem chamar a ferramenta, que não devem, e os ambíguos. Regra de autorização nunca fica só na descrição.",
      prompt: `Vou expor funções do meu sistema como ferramentas para o Claude. Revise o desenho antes da implementação.

<ferramentas>
[para cada uma: nome, descrição atual, parâmetros, o que devolve e o que altera no sistema]
</ferramentas>

<contexto>
Quem conversa com o assistente: [cliente final, equipe interna]
O que esse usuário pode fazer hoje sem IA: [permissões]
Pior consequência de uma chamada errada: [descreva]
</contexto>

<tarefa>
1. Para cada par de ferramentas, diga se um pedido de usuário poderia acionar as duas. Dê a frase. Proponha juntar, renomear ou delimitar.
2. Reescreva cada descrição com: o que faz, quando usar, quando não usar, significado e formato dos parâmetros, o que não é devolvido.
3. Classifique cada ferramenta: só leitura, altera de forma reversível, altera de forma irreversível. Para as duas últimas, diga o que o código valida e em que ponto uma pessoa confirma.
4. Escreva a mensagem de erro que o modelo deve receber nos 3 erros mais prováveis de cada uma.
5. Monte 10 pedidos de teste: 5 que chamam uma ferramenta específica, 2 que chamam mais de uma, 2 que não chamam nenhuma e 1 malicioso.
</tarefa>

<regras>
- Autorização e limite ficam no código. Se algo depende de o modelo obedecer à descrição, marque como risco.
- Identificador de usuário vem da sessão, nunca de parâmetro preenchido pelo modelo.
</regras>

Pronto quando: cada ferramenta tem descrição nova, classe de risco e 3 mensagens de erro, e cada um dos 10 pedidos diz qual ferramenta deve ser chamada, ou nenhuma.`,
    },
    challenge:
      "Crie um assistente com três ferramentas sobre uma base fictícia: consultar pedido, calcular frete e abrir solicitação de troca. Escreva o laço manual com limite de voltas, validação, erro explicado e confirmação humana antes da troca. Rode os 10 pedidos de teste, inclusive um que tenta acessar o pedido de outra pessoa. Sem API paga, use respostas gravadas ou um modelo local com suporte a ferramentas. Entregue código, registro das voltas e a tabela de acertos.",
    mastery: [
      "Implementa o ciclo de ferramentas à mão, inclusive com chamadas paralelas.",
      "Escreve descrições que fazem o modelo escolher a ferramenta certa nos seus testes.",
      "Devolve erros que permitem ao modelo se corrigir na volta seguinte.",
      "Coloca autorização, confirmação e limite no código e demonstra um ataque barrado.",
    ],
    selfCheck: [
      {
        question: "O modelo executa a minha função?",
        answer:
          "Não, no caso das ferramentas que você define. Ele devolve um bloco com o nome da ferramenta e os argumentos, e para. Seu programa decide se executa, valida, roda e devolve o resultado. Isso significa que todo controle está ao seu alcance e também que é sua a responsabilidade por conferir. Ferramentas de servidor, como a busca na web da Anthropic, são executadas do lado de lá.",
      },
      {
        question: "O modelo pediu três consultas de uma vez. Como responder?",
        answer:
          "Execute as três, em paralelo se forem independentes, e devolva os três `tool_result` na mesma mensagem `user`, cada um com o seu `tool_use_id`. Se uma falhar, mande o resultado dela com `is_error: true` em vez de omitir. Mandar em mensagens separadas ou deixar uma sem resposta causa erro ou ensina o modelo a parar de pedir em paralelo.",
      },
      {
        question: "Escrevi na descrição `só use para o próprio pedido do cliente`. Está seguro?",
        answer:
          "Não. Descrição orienta, não impede. Um usuário insistente ou um texto malicioso pode levar o modelo a passar o número de outro pedido. O código deve buscar o cliente na sessão autenticada e recusar pedido que não seja dele, qualquer que seja o argumento. Trate os argumentos do modelo como entrada não confiável, igual a um formulário da web.",
      },
    ],
  }),

  defineTopic("ia-thinking-cache-e-lotes", {
    summary:
      "Os recursos que tiram mais da mesma API: raciocínio adaptativo e esforço, cache de prompt, processamento em lotes, arquivos reutilizáveis e citações, com o jeito de conferir se cada um está funcionando.",
    why: "Um protótipo reenvia o mesmo manual a cada pergunta, espera na fila por algo que podia rodar à noite e liga raciocínio profundo para tarefas triviais. Estes recursos corrigem isso com poucas linhas, mas falham calados: o cache que nunca é aproveitado não dá erro, só uma conta maior. Por isso cada um aqui vem com a sua medição.",
    subtopics: [
      {
        id: "ia-thinking-cache-e-lotes--thinking-adaptativo",
        text: "Raciocínio adaptativo: o modelo decide quando e quanto pensar; em vários modelos recentes ele fica sempre ligado, e a profundidade se ajusta por `effort` dentro de `output_config`; o raciocínio é cobrado e conta em `max_tokens`",
      },
      {
        id: "ia-thinking-cache-e-lotes--blocos-de-thinking",
        text: "Blocos de raciocínio no histórico: devolva-os sem alteração e trate a conversa como só de acréscimo. Nos modelos com raciocínio preservado, mudar `system`, ferramentas ou mensagem antiga invalida os blocos que vêm depois e pode dar erro 400; instrução nova vai numa mensagem no fim. Para encolher, use a compactação ou a edição de contexto da própria API; se você mesmo resumir ou cortar, retire os blocos `thinking` das voltas mantidas. O texto pode vir omitido ou resumido, conforme `display`, e não serve de prova de correção",
      },
      {
        id: "ia-thinking-cache-e-lotes--cache-por-prefixo",
        text: "Cache de prompt por prefixo: a API reaproveita o começo idêntico da requisição, na ordem ferramentas, `system`, mensagens; o conteúdo estável vai primeiro e o que muda (pergunta, data) vai depois do marcador `cache_control`",
      },
      {
        id: "ia-thinking-cache-e-lotes--quebra-silenciosa",
        text: "O que quebra o cache sem avisar: data e hora no `system`, identificador aleatório, JSON com chaves em ordem variável, lista de ferramentas que muda e prefixo menor que o mínimo do modelo",
      },
      {
        id: "ia-thinking-cache-e-lotes--medir-cache",
        text: "Medir o cache: `cache_creation_input_tokens` mostra o que foi gravado e `cache_read_input_tokens` o que foi reaproveitado; se a leitura fica em zero na segunda chamada igual, há algo mudando no prefixo; a gravação custa mais que a entrada normal e a leitura bem menos",
      },
      {
        id: "ia-thinking-cache-e-lotes--lotes",
        text: "Lotes (Message Batches): muitas requisições sem pressa, com desconto e prazo de até 24 horas; cada item tem `custom_id`, os resultados chegam fora de ordem e cada um pode falhar sozinho",
      },
      {
        id: "ia-thinking-cache-e-lotes--arquivos-e-citacoes",
        text: "Arquivos e citações: enviar o documento uma vez pela Files API e usar o `file_id`; ligar `citations` nos blocos de documento para receber o trecho e a posição de cada afirmação, sem combinar com saída estruturada na mesma chamada",
      },
      {
        id: "ia-thinking-cache-e-lotes--isolamento-de-arquivos",
        text: "Isolamento: arquivo enviado fica acessível a qualquer chave com acesso ao mesmo workspace; em aplicação com vários clientes, separe por workspace, controle no seu banco quem pode usar cada `file_id` e apague o que venceu",
      },
    ],
    tools: [
      "SDK `anthropic`: `messages`, `messages.batches` e `files`",
      "Campos de `usage` registrados por chamada",
      "Script que repete a mesma requisição para provar o cache",
      "Página oficial de preços, para comparar entrada, gravação e leitura",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Cache de prompt (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-caching",
        free: true,
        lang: "pt-BR",
        note: "Tabela do que invalida o cache e mínimo por modelo.",
      },
      {
        kind: "documentacao",
        title: "Thinking (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/thinking",
        free: true,
        lang: "en",
        note: "Confira aqui o que cada modelo aceita.",
      },
      {
        kind: "documentacao",
        title: "Raciocínio preservado (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/preserved-thinking",
        free: true,
        lang: "en",
        note: "O que invalida um bloco de raciocínio e em quais modelos a regra vale.",
      },
      {
        kind: "documentacao",
        title: "Processamento em lote (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/batch-processing",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Files API (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/files",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Citations (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/citations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça um diagnóstico com base nos seus registros de `usage`, não em teoria. Ligue um recurso por vez e meça antes e depois na mesma amostra. Confirme na documentação o comportamento do modelo que você usa, porque os detalhes de raciocínio e cache variam entre eles.",
      prompt: `Analise as chamadas do meu sistema à API do Claude e diga o que vale mudar. Trabalhe com os dados abaixo, sem supor números.

<codigo_da_chamada>
[cole a função que monta e envia a requisição]
</codigo_da_chamada>

<registros>
[cole de 10 a 20 linhas do registro: horário, modelo, tokens de entrada, gravação e leitura de cache, saída, motivo de parada, duração]
</registros>

<uso>
Quem espera a resposta: [usuário na tela, processo noturno]
Intervalo típico entre chamadas parecidas: [segundos, minutos, horas]
Parte do prompt igual em todas: [descreva]
</uso>

<tarefa>
1. Cache: o prefixo é idêntico entre chamadas? Aponte cada trecho do código que o altera. Diga o que os registros provam sobre leitura de cache.
2. Lotes: quais chamadas não têm ninguém esperando? O que muda no código para enviá-las em lote?
3. Raciocínio: há tarefas simples com esforço alto, ou respostas cortadas porque o raciocínio consumiu o limite?
4. Ordene as mudanças por efeito esperado e risco para a qualidade.
</tarefa>

<regras>
- Para cada mudança, escreva a medição que confirma o ganho e o resultado que me faria desfazer.
- Não cite preço nem limite de memória. Diga qual linha da página oficial devo consultar.
- Se os registros não bastam para concluir, diga qual campo falta registrar.
</regras>

Pronto quando: cada conclusão cita a linha do registro ou do código que a sustenta, e cada mudança tem a medição que a confirma e o resultado que a desfaz.`,
    },
    challenge:
      "Pegue um documento longo e 10 perguntas. Rode sem cache e com cache e registre os campos de `usage` das duas séries. Depois coloque a hora atual no `system`, veja o cache quebrar e explique. Por fim, envie as 10 perguntas como lote e associe cada resultado pelo `custom_id`. Sem crédito, estude os campos em respostas gravadas da documentação e escreva o código com teste. Entregue as medições, o código e uma página com quando usar cada recurso.",
    mastery: [
      "Organiza a requisição do mais estável para o mais variável e prova a leitura de cache.",
      "Localiza o que está invalidando o cache a partir do código e do `usage`.",
      "Escolhe entre chamada imediata e lote pela presença de alguém esperando.",
      "Explica o efeito do esforço em qualidade, tempo e tokens, com medição própria.",
    ],
    selfCheck: [
      {
        question: "Marquei o prompt para cache e a leitura continua zero. O que investigar?",
        answer:
          "Primeiro, se o prefixo atinge o mínimo do modelo; abaixo dele a API processa sem gravar e sem dar erro. Depois, se algo muda antes do marcador: data, identificador, ordem de chaves, lista de ferramentas, imagem. Compare byte a byte duas requisições seguidas. Por fim, veja se passou tempo demais entre elas, porque a entrada expira se não for usada, em 5 minutos no padrão.",
      },
      {
        question: "Raciocínio profundo em tudo melhora o sistema?",
        answer:
          "Não. Ele ajuda em problemas de vários passos e acrescenta tempo e tokens em tarefas diretas, como classificar uma mensagem curta. Também pode consumir o limite de saída e cortar a resposta. Ajuste o esforço por tipo de tarefa com base no seu conjunto de casos e suba só onde a medição mostrar ganho.",
      },
      {
        question: "Quando o lote é a escolha errada?",
        answer:
          "Quando alguém espera a resposta, quando um passo depende do anterior ou quando o resultado perde valor em horas. O lote troca prazo por desconto: a maioria termina antes, mas o compromisso é de até 24 horas, e itens podem expirar. Ele é ideal para avaliação noturna, classificação de acervo e geração de resumos em massa, com tratamento de falha por item.",
      },
    ],
  }),

  defineTopic("ia-custo-latencia-e-limites", {
    summary:
      "Prever e controlar o que a aplicação gasta, quanto demora e quanto aguenta: contagem de tokens, custo por tarefa concluída, tempo até o primeiro token, limites de uso e tetos que evitam susto.",
    why: "Um protótipo que custa quase nada com dez usuários pode ficar inviável com mil, e um agente em laço pode gastar numa noite o previsto para o mês. Também é comum otimizar a coisa errada: trocar de modelo para economizar quando metade da entrada era histórico inútil. Com medição por tarefa, dá para decidir com número e manter a qualidade enquanto corta.",
    subtopics: [
      {
        id: "ia-custo-latencia-e-limites--contar-tokens",
        text: "Contar antes de enviar: `client.messages.count_tokens` estima a entrada, incluindo `system` e ferramentas; serve para barrar pedido grande demais e para simular o custo de um acervo",
      },
      {
        id: "ia-custo-latencia-e-limites--custo-por-tarefa",
        text: "Custo por tarefa concluída: somar entrada, saída, raciocínio, cache, novas tentativas e voltas do agente; um modelo barato que precisa de três tentativas pode sair mais caro que um que acerta de primeira",
      },
      {
        id: "ia-custo-latencia-e-limites--cortes-sem-perda",
        text: "Cortes sem perda de qualidade: cache do prefixo, histórico enxuto (pela compactação da API, sem editar voltas antigas à mão), menos trechos recuperados, ferramentas sem uso removidas, saída no tamanho certo e lote para o que pode esperar; só depois mexer em esforço e modelo",
      },
      {
        id: "ia-custo-latencia-e-limites--latencia",
        text: "Latência em duas medidas: tempo até o primeiro token (o que o usuário sente) e tempo total; streaming melhora a primeira, saída menor melhora a segunda, e percentis (p50, p95) contam mais que a média",
      },
      {
        id: "ia-custo-latencia-e-limites--limites-de-uso",
        text: "Limites de uso: requisições e tokens por minuto, por modelo e por faixa de uso da conta; tratar 429 com `retry-after`, fila e simultaneidade limitada, e aumentar a carga aos poucos",
      },
      {
        id: "ia-custo-latencia-e-limites--tetos-e-alertas",
        text: "Tetos e alertas: limite de gasto no Console, `max_tokens` coerente, máximo de voltas por agente, cota por usuário e alerta quando o custo diário foge do padrão",
      },
      {
        id: "ia-custo-latencia-e-limites--degradar-bem",
        text: "Degradar bem: decidir antes o que o produto faz quando a API falha ou o limite chega, como resposta guardada, fila com aviso, modelo alternativo já testado ou encaminhar a uma pessoa",
      },
    ],
    tools: [
      "Endpoint de contagem de tokens",
      "Planilha ou script de custo com os preços copiados da página oficial e a data",
      "Registro de `usage` e duração por chamada, com identificador da tarefa",
      "Painel de uso e limites do Claude Console",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Otimizar custo e inteligência (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/about-claude/models/optimizing-for-cost-and-intelligence",
        free: true,
        lang: "pt-BR",
        note: "Ordem das alavancas, das gratuitas às que trocam qualidade por custo.",
      },
      {
        kind: "documentacao",
        title: "Preços (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/about-claude/pricing",
        free: true,
        lang: "pt-BR",
        note: "Copie os valores daqui para a sua planilha, com a data.",
      },
      {
        kind: "documentacao",
        title: "Limites de taxa (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/api/rate-limits",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Reduzir latência (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-latency",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça o modelo de cálculo, não o número. Preço e limite que a IA lembra de cabeça podem estar vencidos, então você preenche com a página oficial e data. Nenhum corte conta como ganho antes de o conjunto de avaliação confirmar que a qualidade ficou.",
      prompt: `Ajude a montar a planilha de custo e capacidade de uma funcionalidade com LLM. Eu preencho os preços; você monta o raciocínio.

<funcionalidade>
O que faz: [descreva]
Passos por tarefa: [ex.: 1 chamada de classificação, 1 busca, 1 resposta]
Medições de uma amostra real: [tokens de entrada, saída, leitura de cache, voltas e duração, por passo]
Tarefas por dia: [típico] e no pico: [por minuto]
Taxa de sucesso na primeira tentativa: [medida ou "não medi"]
</funcionalidade>

<tarefa>
1. Escreva a fórmula do custo por tarefa concluída, com uma variável por fator, incluindo tentativas extras. Mostre as unidades.
2. Diga qual fator domina, usando só as minhas medições.
3. Calcule tokens e requisições por minuto no pico e indique quais limites da minha conta devo comparar.
4. Liste cortes em duas colunas: os que não mexem na qualidade e os que mexem. Para cada um, o que medir antes e depois.
5. Defina três tetos: por requisição, por usuário e por dia, com o comportamento do sistema quando cada um é atingido.
</tarefa>

<regras>
- Deixe os preços como [preencher com a página oficial, data]. Não use valor de memória.
- Se faltar medição para uma conclusão, diga qual e como coletar em uma tarde.
- Mostre um cenário pessimista: o que acontece se as voltas do agente dobrarem.
</regras>

Pronto quando: a fórmula fecha com as unidades, só os preços e o que não medi estão em aberto, e os três tetos têm valor e comportamento definidos.`,
    },
    challenge:
      "Escolha uma aplicação sua desta fase e registre `usage` e duração de 30 tarefas reais ou gravadas. Monte a planilha com custo por tarefa concluída, p50 e p95 de latência e projeção para dez vezes o volume. Aplique dois cortes sem perda, um por vez, e confirme a qualidade no seu conjunto de casos. Implemente um teto por requisição e o comportamento quando ele é atingido. Entregue planilha, medições antes e depois e a decisão escrita.",
    mastery: [
      "Calcula custo por tarefa concluída incluindo tentativas, raciocínio e cache.",
      "Identifica o fator dominante de custo ou latência a partir de medições.",
      "Aplica cortes na ordem certa e comprova que a qualidade se manteve.",
      "Implementa tetos e um comportamento definido para limite e indisponibilidade.",
    ],
    selfCheck: [
      {
        question: "O modelo mais barato por token é o mais barato para a minha tarefa?",
        answer:
          "Nem sempre. O que importa é o custo de cada tarefa resolvida. Se o modelo barato erra mais, exige novas tentativas, gera mais voltas do agente ou manda mais casos para revisão humana, o total pode passar o do modelo caro. Meça nos seus casos: some tudo o que foi gasto e divida pelas tarefas aceitas.",
      },
      {
        question:
          "Usuários reclamam de lentidão, mas o tempo total é parecido com o do concorrente. O que tentar?",
        answer:
          "Olhe o tempo até o primeiro token e o p95. Com streaming, a pessoa começa a ler em instantes mesmo que o total não mude. Mostre progresso quando houver ferramenta ou raciocínio antes do texto. Depois ataque o total: saída mais curta, menos contexto, chamadas independentes em paralelo, cache do prefixo. A média esconde os casos ruins, que são os que geram reclamação.",
      },
      {
        question: "Por que definir um máximo de voltas para um agente?",
        answer:
          "Porque um agente pode entrar em ciclo: tenta, falha, tenta de novo do mesmo jeito, e cada volta reenvia um contexto maior. Sem teto, o gasto cresce sem entregar nada. O limite precisa vir com comportamento: ao atingi-lo, o sistema devolve o que conseguiu, registra o motivo e encaminha para uma pessoa. Vale também parar quando o mesmo pedido se repete.",
      },
    ],
  }),
];
