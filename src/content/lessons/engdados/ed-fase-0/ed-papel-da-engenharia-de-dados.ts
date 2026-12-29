import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-papel-da-engenharia-de-dados",
  opening:
    "Às 7h15 da manhã, a diretoria da Rota Verde Fluvial abre o painel de fechamento de frete e vê metade do peso esperado para o porto PRT-SAN. A equipe de análise garante que a fórmula do painel não mudou. O servidor do sistema de despachos não registrou erro nenhum durante a noite. O dado sumiu no caminho entre a operação e o relatório, e ninguém sabe dizer de quem é a tarefa de impedir que isso volte a acontecer.",
  goal: "No fim você diferencia cargas OLTP de OLAP e as fronteiras entre papéis de dados, escreve consultas SQL para achar duplicatas e divergências entre origem e tabela publicada, calcula completude e redige uma ficha de SLA para uma tabela.",
  chapters: [
    {
      id: "do-porto-ao-painel",
      title: "Do porto ao painel: o ciclo de vida do dado",
      covers: ["ed-papel-da-engenharia-de-dados--ciclo-de-vida"],
      blocks: [
        {
          k: "texto",
          text: "Na Rota Verde Fluvial, uma cooperativa fictícia de transporte fluvial de cargas, cada embarcação como `EMB-014` sai de um porto parceiro (`PRT-MAN` em Manaus, `PRT-SAN` em Santarém) com um manifesto de despacho. Esse registro nasce no sistema que libera a saída do barco, mas o caminho até um indicador confiável de frete passa por cinco estágios distintos.",
        },
        {
          k: "diagrama",
          caption: "Ciclo de vida de um manifesto na plataforma da Rota Verde Fluvial",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "orig", label: "Geração", hint: "Sistema de despacho e arquivos de portos" },
              { id: "ing", label: "Ingestão", hint: "Coleta agendada e registro de chegada" },
              { id: "arm", label: "Armazenamento", hint: "Cópia bruta durável e imutável" },
              {
                id: "tr",
                label: "Transformação",
                hint: "Limpeza, tipagem e modelagem",
                accent: true,
              },
              { id: "serv", label: "Serviço", hint: "Tabelas publicadas para BI e modelos" },
            ],
            edges: [
              { from: "orig", to: "ing" },
              { from: "ing", to: "arm" },
              { from: "arm", to: "tr" },
              { from: "tr", to: "serv" },
            ],
          },
        },
        {
          k: "texto",
          text: "Cada seta desse fluxo tem um trabalho específico. Na geração, o sistema operacional grava o evento no momento em que ele acontece. Na ingestão, um processo busca esse dado com frequência combinada sem atrapalhar quem opera o porto. O armazenamento durável guarda o dado bruto exatamente como chegou, para que qualquer erro de regra possa ser refeito depois.",
        },
        {
          k: "texto",
          text: "Só então entra a transformação, que limpa campos, converte unidades, remove duplicatas e organiza tabelas consistentes. Por fim, a camada de serviço expõe tabelas documentadas e estáveis para painéis, planilhas de fechamento ou modelos preditivos. Pular o armazenamento bruto ou misturar tudo num único script frágil é o caminho mais curto para perder histórico quando uma regra muda.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed01-ordem-ciclo",
            title: "Coloque o ciclo de vida na ordem certa",
            level: "aquecimento",
            prompt:
              "Um manifesto de carga da embarcação `EMB-014` precisa sair do terminal portuário e chegar ao painel das 7h. Ordene as cinco etapas do ciclo de vida do dado, da origem até o consumo.",
            items: [
              "Geração do manifesto no sistema operacional do porto",
              "Ingestão automática dos registros novos e arquivos de parceiros",
              "Armazenamento durável da cópia bruta sem alterações",
              "Transformação em camadas com limpeza, tipagem e deduplicação",
              "Entrega da tabela publicada para o painel de fechamento",
            ],
            hints: [
              "O dado primeiro nasce na operação e precisa ser coletado antes de ser guardado na plataforma analítica.",
              "Guardar a cópia bruta vem antes de transformar, para que você consiga reprocessar se uma regra mudar.",
            ],
            explain:
              "Preservar o dado bruto antes de transformar separa a coleta da regra de negócio. Se o cálculo de frete mudar no mês seguinte, você reconstrói a camada publicada sem precisar pedir arquivos antigos aos portos.",
          },
        },
      ],
    },
    {
      id: "transacional-e-analitico",
      title: "OLTP, OLAP e a fronteira entre os papéis",
      covers: [
        "ed-papel-da-engenharia-de-dados--oltp-vs-analitico",
        "ed-papel-da-engenharia-de-dados--fronteira-papeis",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma tentação comum no começo de uma empresa é apontar a ferramenta de gráficos direto para o banco de dados da aplicação. O banco da aplicação é um sistema OLTP (Online Transaction Processing, processamento transacional online): ele foi desenhado para gravar e consultar poucos registros por vez, em milissegundos, mantendo consistência enquanto dezenas de operadores registram embarques.",
        },
        {
          k: "texto",
          text: "Relatórios de fechamento e históricos de dois anos pertencem a outro perfil de carga, chamado OLAP (Online Analytical Processing, processamento analítico online). Uma única consulta analítica varre milhões de linhas, faz somas por porto e cruza tabelas grandes. Quando roda no banco OLTP, disputa CPU, memória e disco com a gravação de novos despachos e pode travar o embarque real no cais.",
        },
        {
          k: "comparacao",
          left: {
            title: "Carga OLTP (sistema operacional)",
            verdict: "neutro",
            text: "Muitas leituras e escritas curtas por chave primária (ex.: atualizar o status do despacho 8412). Prioriza baixa latência, integridade transacional e guarda apenas o estado atual.",
          },
          right: {
            title: "Carga OLAP (plataforma analítica)",
            verdict: "neutro",
            text: "Leituras extensas com agregações e séries históricas (ex.: peso transportado por rota nos últimos 24 meses). Prioriza vazão de leitura e preserva histórico.",
          },
        },
        {
          k: "texto",
          text: "Separar OLTP e OLAP também esclarece quem faz o quê na equipe. Quando os papéis se misturam, a pessoa de análise passa metade da semana consertando scripts de carga, e quem administra o banco de produção precisa apagar incêndio causado por relatório pesado.",
        },
        {
          k: "tabela",
          caption: "Fronteira prática entre papéis de dados na operação",
          head: ["Papel", "Foco principal", "Entrega típica"],
          rows: [
            [
              "Engenharia de dados",
              "Construir e operar coleta, armazenamento, transformação e qualidade",
              "Pipelines confiáveis e tabelas modeladas no prazo",
            ],
            [
              "Administração de banco (DBA / OLTP)",
              "Saúde, desempenho, backup e disponibilidade do motor transacional",
              "Banco da aplicação rápido e recuperável em falhas",
            ],
            [
              "Análise de dados",
              "Responder perguntas de negócio, montar indicadores e avaliar experimentos",
              "Relatórios, painéis e recomendações para decisão",
            ],
            [
              "Ciência de dados",
              "Modelagem estatística e aprendizado de máquina sobre dados preparados",
              "Previsão de demanda, atraso ou risco de câmara fria",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed01-fronteira-papeis",
            title: "De quem é cada tarefa?",
            level: "aquecimento",
            prompt:
              "Quatro demandas chegaram na segunda-feira na Rota Verde Fluvial. Ligue cada demanda ao papel que responde por ela.",
            pairs: [
              {
                left: "Garantir que os arquivos de cinco portos cheguem limpos e sem duplicatas até 6h30",
                right: "Engenharia de dados",
              },
              {
                left: "Ajustar índices e plano de backup do PostgreSQL que registra embarques no cais",
                right: "Administração de banco (OLTP)",
              },
              {
                left: "Investigar por que a taxa de atraso subiu no trecho Manaus-Santarém em abril",
                right: "Análise de dados",
              },
              {
                left: "Treinar um modelo para estimar risco de falha térmica em lotes refrigerados",
                right: "Ciência de dados",
              },
            ],
            hints: [
              "Quem cuida do fluxo repetível de coleta e limpeza entre origens e tabelas analíticas é a engenharia de dados.",
              "Estimar risco futuro com modelo estatístico pertence à ciência de dados; explicar a queda de um indicador pertence à análise.",
            ],
            explain:
              "Em equipes pequenas uma mesma pessoa acumula mais de um chapéu, mas separar mentalmente cada responsabilidade evita misturar manutenção do banco operacional com exploração de negócio.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed01-oltp-no-painel",
            title: "Painel direto na produção",
            level: "aquecimento",
            prompt:
              "Um gerente pede para conectar o novo painel de histórico de dois anos direto no banco principal de despachos, para economizar uma etapa de carga. Qual é o principal risco operacional dessa escolha?",
            options: [
              {
                text: "As consultas pesadas de histórico podem disputar recursos e lentificar o registro de despachos no cais.",
                correct: true,
                feedback:
                  "Exato. Cargas OLAP varrem grandes volumes e fazem agregações longas; rodar isso no motor OLTP coloca a operação diária em risco.",
              },
              {
                text: "Bancos relacionais transacionais não aceitam cláusulas GROUP BY nem funções de soma como SUM.",
                correct: false,
                feedback:
                  "Bancos relacionais aceitam GROUP BY e SUM normalmente. O problema não é falta de sintaxe, e sim competição por CPU, memória e disco com a operação.",
              },
              {
                text: "O painel deixará de mostrar os dados do dia anterior porque bancos OLTP apagam registros a cada meia-noite.",
                correct: false,
                feedback:
                  "Bancos OLTP não apagam tudo à meia-noite, embora costumem manter só o estado atual de cada registro alterado e não versões históricas completas.",
              },
              {
                text: "Ferramentas de painel só conseguem ler arquivos CSV e recusam conexão com bancos relacionais.",
                correct: false,
                feedback:
                  "Ferramentas de BI costumam conectar direto em bancos relacionais; justamente por ser fácil de ligar, o risco precisa ser barrado por arquitetura.",
              },
            ],
            hints: [
              "Pense no que acontece com quem está liberando uma embarcação quando outra consulta lê 10 milhões de linhas no mesmo servidor.",
            ],
            explain:
              "Isolar o ambiente analítico protege a aplicação e ainda permite modelar tabelas com histórico preservado, sem precisar dobrar o tamanho do servidor transacional.",
          },
        },
      ],
    },
    {
      id: "falha-silenciosa-na-carga",
      title: "Falha barulhenta versus falha silenciosa",
      covers: ["ed-papel-da-engenharia-de-dados--custo-da-falha-silenciosa"],
      blocks: [
        {
          k: "texto",
          text: "Quando um processo de carga perde conexão com o servidor e encerra com código de erro, o alarme toca na hora. Essa é uma falha barulhenta: incomoda, mas ninguém toma decisão baseada em número quebrado porque todos sabem que a atualização não terminou.",
        },
        {
          k: "texto",
          text: "O perigo maior em engenharia de dados é a falha silenciosa. O script roda até o final, devolve código zero e marca a execução como concluída, mas o porto `PRT-SAN` mandou um arquivo vazio, ou uma reexecução inseriu os manifestos de `PRT-MAN` duas vezes. O painel abre normalmente às 7h com o faturamento inflado ou pela metade.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Código de saída zero não prova qualidade",
          text: "Um processo sem exceção só prova que o programa chegou à última linha. Sem conferências automáticas de contagem, unicidade e soma, dados duplicados ou incompletos passam direto para o consumo.",
        },
        {
          k: "texto",
          text: "No motor SQL desta plataforma (que roda SQLite no navegador), você já pode escrever conferências objetivas contra falhas silenciosas. Para achar duplicatas de chave numa tabela publicada, agrupa-se pelo identificador do manifesto e filtra-se quem apareceu mais de uma vez com `HAVING COUNT(*) > 1`.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Conferência rápida de chaves repetidas",
          code: `SELECT manifesto_id, COUNT(*) AS vezes
FROM despachos_publicados
GROUP BY manifesto_id
HAVING COUNT(*) > 1;`,
          notes: [
            { from: 3, text: "Agrupa todas as linhas que compartilham o mesmo `manifesto_id`." },
            {
              from: 4,
              text: "Mantém apenas os identificadores que entraram mais de uma vez na tabela.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed01-sql-duplicatas",
            title: "Ache os manifestos duplicados",
            level: "pratica",
            prompt:
              "A carga noturna terminou sem erro, mas a equipe desconfia que alguns manifestos entraram repetidos em `despachos_publicados`.\n- Liste `manifesto_id` e a quantidade de ocorrências (`COUNT(*)`) apenas dos manifestos que aparecem mais de uma vez.\n- Ordene o resultado por `manifesto_id` em ordem crescente.",
            setup: `CREATE TABLE despachos_publicados (
  manifesto_id TEXT NOT NULL,
  porto_id TEXT NOT NULL,
  peso_kg INTEGER NOT NULL
);
INSERT INTO despachos_publicados VALUES
  ('M-101', 'PRT-MAN', 1200),
  ('M-102', 'PRT-MAN', 850),
  ('M-102', 'PRT-MAN', 850),
  ('M-103', 'PRT-SAN', 940),
  ('M-104', 'PRT-SAN', 610),
  ('M-104', 'PRT-SAN', 610),
  ('M-104', 'PRT-SAN', 610);`,
            starter: `SELECT manifesto_id, COUNT(*) AS ocorrencias
FROM despachos_publicados
GROUP BY manifesto_id;
`,
            solution: `SELECT manifesto_id, COUNT(*) AS ocorrencias
FROM despachos_publicados
GROUP BY manifesto_id
HAVING COUNT(*) > 1
ORDER BY manifesto_id;
`,
            tests: [
              {
                name: "retorna apenas os manifestos repetidos em ordem crescente",
                hint: "Use `HAVING COUNT(*) > 1` depois do `GROUP BY` e ordene por `manifesto_id`.",
                rows: [
                  ["M-102", 2],
                  ["M-104", 3],
                ],
                ordered: true,
              },
              {
                name: "detecta novas duplicatas inseridas depois",
                hint: "A consulta precisa ler a tabela dinamicamente, sem fixar valores.",
                stdin:
                  "INSERT INTO despachos_publicados VALUES ('M-101', 'PRT-MAN', 1200), ('M-105', 'PRT-BEL', 500);",
                rows: [
                  ["M-101", 2],
                  ["M-102", 2],
                  ["M-104", 3],
                ],
                ordered: true,
              },
            ],
            hints: [
              "O `WHERE` filtra linhas antes de agrupar; para filtrar pela contagem do grupo, use `HAVING`.",
              "Acrescente `HAVING COUNT(*) > 1` e `ORDER BY manifesto_id`.",
            ],
            explain:
              "Uma consulta de três linhas transforma uma suspeita vaga em alerta objetivo. Numa plataforma real, se essa consulta devolver qualquer linha, a publicação é bloqueada antes de atualizar o painel.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed01-achar-erro-reconciliacao",
            title: "Onde a falha silenciosa ficou escondida?",
            level: "pratica",
            prompt:
              "Leia o resumo automático da madrugada abaixo. Marque apenas as linhas que indicam uma possível falha silenciosa, mesmo com o status geral marcado como sucesso.",
            lang: "texto",
            code: `04:00:01 job=carga_diaria status=INICIADO
04:00:14 origem=PRT-MAN linhas_lidas=412
04:00:15 origem=PRT-SAN linhas_lidas=0
04:00:19 origem=PRT-BEL linhas_lidas=285
04:00:22 destino=despachos_publicados linhas_gravadas=982
04:00:23 job=carga_diaria codigo_saida=0 status=CONCLUIDO`,
            lines: [3, 5],
            hints: [
              "Some quantas linhas foram lidas no total das três origens e compare com quantas foram gravadas no destino.",
              "Olhe para o volume de cada porto: algum parceiro obrigatório chegou vazio?",
            ],
            explain:
              "A linha 3 mostra `PRT-SAN` com zero registros sem disparar erro, e a linha 5 mostra 982 linhas gravadas quando só 697 foram lidas (412 + 0 + 285), forte indício de duplicação. Mesmo assim a linha 6 reportou saída zero.",
          },
        },
      ],
    },
    {
      id: "conciliar-origem-e-destino",
      title: "Tabela como produto e conciliação entre camadas",
      covers: ["ed-papel-da-engenharia-de-dados--dado-como-produto"],
      blocks: [
        {
          k: "texto",
          text: "Tratar uma tabela publicada como produto muda a postura da equipe. Em vez de despejar colunas num banco e torcer para ninguém reclamar, quem publica declara cinco coisas: quem é o dono da tabela, qual é o grão (o que representa exatamente uma linha, por exemplo um manifesto único de despacho), o significado e o tipo de cada coluna, o histórico de mudanças e a regra de aviso prévio antes de alterar ou remover campos.",
        },
        {
          k: "texto",
          text: "Sem aviso prévio, renomear `peso_kg` para `peso_bruto_kg` quebra silenciosamente cinco painéis e duas planilhas financeiras na manhã seguinte. Com postura de produto, mudanças incompatíveis passam por período de convivência (mantendo a coluna antiga temporariamente) ou comunicação combinada com quem consome.",
        },
        {
          k: "texto",
          text: "Outro hábito de produto é conciliar a camada publicada contra a camada bruta. Em vez de confiar apenas na contagem total, você compara porto a porto quantos manifestos distintos (`COUNT(DISTINCT manifesto_id)`) entraram em `despachos_brutos` e quantas linhas foram parar em `despachos_publicados`. Como um porto pode sumir da publicada, um `LEFT JOIN` combinado com `COALESCE(qtd_publicada, 0)` transforma a ausência (`NULL`) em zero. Agregar cada tabela separadamente em uma CTE (`WITH`) antes de juntar evita multiplicar linhas quando o mesmo porto aparece várias vezes nos dois lados.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed01-sql-conciliacao",
            title: "Concilie origem bruta e tabela publicada",
            level: "pratica",
            prompt:
              "Compare `despachos_brutos` (que pode ter envios repetidos do mesmo manifesto) com `despachos_publicados`.\n- Para cada `porto_id` presente em `despachos_brutos`, calcule `qtd_bruta` (contagem de `manifesto_id` distintos na bruta) e `qtd_publicada` (total de linhas daquele porto em `despachos_publicados`, usando `0` se o porto não apareceu na publicada).\n- Retorne somente os portos onde `qtd_bruta` é diferente de `qtd_publicada`.\n- Ordene por `porto_id` em ordem crescente.",
            setup: `CREATE TABLE despachos_brutos (
  porto_id TEXT NOT NULL,
  manifesto_id TEXT NOT NULL
);
CREATE TABLE despachos_publicados (
  porto_id TEXT NOT NULL,
  manifesto_id TEXT NOT NULL
);
INSERT INTO despachos_brutos VALUES
  ('PRT-BEL', 'M-301'),
  ('PRT-BEL', 'M-302'),
  ('PRT-MAN', 'M-101'),
  ('PRT-MAN', 'M-101'),
  ('PRT-MAN', 'M-102'),
  ('PRT-SAN', 'M-201'),
  ('PRT-SAN', 'M-202');
INSERT INTO despachos_publicados VALUES
  ('PRT-BEL', 'M-301'),
  ('PRT-BEL', 'M-302'),
  ('PRT-MAN', 'M-101'),
  ('PRT-MAN', 'M-102'),
  ('PRT-MAN', 'M-102');`,
            starter: `SELECT
  b.porto_id,
  COUNT(DISTINCT b.manifesto_id) AS qtd_bruta,
  0 AS qtd_publicada
FROM despachos_brutos b
GROUP BY b.porto_id
ORDER BY b.porto_id;
`,
            solution: `WITH bruta AS (
  SELECT porto_id, COUNT(DISTINCT manifesto_id) AS qtd_bruta
  FROM despachos_brutos
  GROUP BY porto_id
),
pub AS (
  SELECT porto_id, COUNT(*) AS qtd_publicada
  FROM despachos_publicados
  GROUP BY porto_id
)
SELECT
  b.porto_id,
  b.qtd_bruta,
  COALESCE(p.qtd_publicada, 0) AS qtd_publicada
FROM bruta b
LEFT JOIN pub p ON p.porto_id = b.porto_id
WHERE b.qtd_bruta <> COALESCE(p.qtd_publicada, 0)
ORDER BY b.porto_id;
`,
            tests: [
              {
                name: "aponta PRT-MAN (duplicado) e PRT-SAN (ausente), deixando PRT-BEL de fora",
                hint: "Agregue cada tabela separadamente antes de fazer `LEFT JOIN`, senão o cruzamento multiplica as linhas.",
                rows: [
                  ["PRT-MAN", 2, 3],
                  ["PRT-SAN", 2, 0],
                ],
                ordered: true,
              },
              {
                name: "acompanha correções e novas divergências",
                hint: "Confira se `COALESCE(..., 0)` trata portos sem nenhuma linha na publicada.",
                stdin:
                  "INSERT INTO despachos_publicados VALUES ('PRT-SAN', 'M-201'), ('PRT-SAN', 'M-202'); INSERT INTO despachos_brutos VALUES ('PRT-BEL', 'M-303');",
                rows: [
                  ["PRT-BEL", 3, 2],
                  ["PRT-MAN", 2, 3],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Se você fizer JOIN direto entre `despachos_brutos` e `despachos_publicados` pelo porto, cada linha de um lado multiplica todas do outro.",
              "Use duas CTEs (`WITH bruta AS (...), pub AS (...)`) para contar cada tabela por `porto_id` primeiro.",
              "Depois faça `LEFT JOIN` de `bruta` com `pub`, use `COALESCE(p.qtd_publicada, 0)` e filtre `WHERE b.qtd_bruta <> COALESCE(p.qtd_publicada, 0)`.",
            ],
            explain:
              "Essa consulta mostra os dois lados da mesma moeda: `PRT-MAN` sofreu duplicação na publicada (3 contra 2 distintos) e `PRT-SAN` sofreu perda total (0 contra 2). Agregar antes de juntar evita multiplicar contagens, um padrão que volta em todo o SQL analítico.",
          },
        },
      ],
    },
    {
      id: "acordo-de-nivel-de-servico",
      title: "SLA de dados: frescor, completude e aviso de atraso",
      covers: ["ed-papel-da-engenharia-de-dados--sla-frescor-completude"],
      blocks: [
        {
          k: "texto",
          text: "Sem prazo combinado, todo atraso vira discussão informal. Um SLA (Service Level Agreement, acordo de nível de serviço) de dados transforma expectativas vagas em números verificáveis que tanto quem produz quanto quem consome conseguem checar.",
        },
        {
          k: "lista",
          items: [
            "Frescor: até que horas os dados do dia anterior precisam estar disponíveis na tabela publicada (ex.: 06h30 no horário de Brasília, antes do fechamento das 7h).",
            "Completude: qual proporção mínima de registros ou quais origens obrigatórias precisam estar presentes para considerar o lote válido (ex.: 100% dos portos ativos e pelo menos 99% dos manifestos sem erro de esquema).",
            "Dono: qual pessoa ou equipe responde pela manutenção, revisão de mudanças e atendimento de incidentes na tabela.",
            "Ação em caso de atraso ou falha: qual canal recebe o aviso, em quantos minutos, e se a tabela fica retida com o dia anterior até a correção.",
          ],
        },
        {
          k: "texto",
          text: "Medir completude é direto: divida os registros válidos entregues pelo total esperado e multiplique por 100. Se 185 de 200 manifestos passaram na validação e 15 foram para quarentena, a completude do lote foi de 92,5%. Se o acordo exige 98%, o lote não cumpre o SLA e dispara aviso automático antes da reunião das 7h.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ed01-calculo-completude",
            title: "Qual foi a completude do lote?",
            level: "pratica",
            prompt:
              "Na madrugada de terça, os portos enviaram 250 manifestos esperados para a Rota Verde Fluvial. 15 registros vieram sem código de embarcação e foram retidos na quarentena; os demais foram publicados normalmente. Qual foi o percentual de completude entregue?",
            answer: 94,
            tolerance: 0.05,
            unit: "%",
            hints: [
              "Primeiro descubra quantos manifestos foram publicados: subtraia os 15 retidos dos 250 esperados.",
              "Divida 235 por 250 e multiplique por 100.",
            ],
            explain:
              "Foram 235 válidos em 250 esperados, ou 94%. Se o SLA da tabela exigir 99% de completude, esse número já basta para acionar o aviso sem precisar abrir o arquivo na mão.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed01-sla-incompleto",
            title: "O SLA que não serve de acordo",
            level: "pratica",
            prompt:
              'Uma equipe escreveu no documento da tabela: "A tabela de despachos é atualizada toda manhã e quase nunca falha". Por que essa frase não funciona como SLA?',
            options: [
              {
                text: "Faltam prazo verificável, regra de completude, dono nomeado e ação de atraso.",
                correct: true,
                feedback:
                  "Correto. Sem horário exato e sem regra de completude ou ação de atraso, não existe critério objetivo para saber se o acordo foi cumprido ou violado.",
              },
              {
                text: "Todo SLA de dados precisa garantir 100% de disponibilidade sem nenhuma janela de atraso.",
                correct: false,
                feedback:
                  "Garantir 100% absoluto é caro e muitas vezes irreal. Um bom SLA define tolerância realista e o que fazer quando ela é ultrapassada.",
              },
              {
                text: "Um SLA só vale quando está escrito em linguagem jurídica de contrato externo.",
                correct: false,
                feedback:
                  "Entre equipes internas, o SLA pode ser uma ficha curta em texto simples, desde que tenha métricas objetivas e dono claro.",
              },
              {
                text: "O texto não citou qual ferramenta de banco de dados armazena a tabela.",
                correct: false,
                feedback:
                  "O acordo de serviço foca no que o consumidor recebe (prazo, completude e aviso), não na marca do banco usado por baixo.",
              },
            ],
            hints: [
              "Se a tabela atrasar até 11h30 e vier sem um porto inteiro, essa frase permite dizer que o acordo foi quebrado?",
            ],
            explain:
              '"Toda manhã" pode ser 6h15 ou 11h50; "quase nunca" não define limite. Acordo bom se testa com sim ou não.',
          },
        },
      ],
    },
    {
      id: "simples-antes-de-distribuido",
      title: "Confiabilidade antes de complexidade",
      covers: ["ed-papel-da-engenharia-de-dados--confiabilidade-vs-complexidade"],
      blocks: [
        {
          k: "texto",
          text: "Quando se lê sobre plataformas de grandes empresas de tecnologia, é fácil achar que engenharia de dados começa montando um cluster distribuído com dezenas de máquinas e mensageria em tempo real. Na prática, boa parte dos problemas iniciais de dados não é de volume: é de falta de padronização, conferência e disciplina operacional.",
        },
        {
          k: "texto",
          text: "A Rota Verde Fluvial gera cerca de 40 mil manifestos por dia, alguns megabytes em CSV e JSON. Um único servidor bem mantido com scripts Python versionados, SQL analítico e arquivos colunares processa esse volume em segundos, com custo baixo e manutenção simples. Montar um cluster distribuído para 40 mil linhas por dia adiciona dezenas de pontos de falha sem entregar um único dado mais confiável.",
        },
        {
          k: "pense",
          question:
            "A cooperativa dobrou de tamanho e agora processa 100 mil manifestos por dia (cerca de 25 MB diários). Um consultor sugere migrar tudo para um cluster Spark de cinco nós. Vale aceitar agora?",
          answer:
            "Não. 25 MB por dia cabem com folga na memória de um notebook comum e rodam em menos de um segundo em SQLite, PostgreSQL ou DuckDB. A complexidade de operar cinco máquinas só compensa quando o volume, a latência exigida ou a concorrência realmente passam do que uma máquina bem desenhada aguenta.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Critério para crescer a arquitetura",
          text: "Primeiro garanta dados corretos, idempotentes, testados e com SLA claro usando ferramentas simples. Só troque para arquitetura distribuída quando medições reais de tempo, memória ou latência provarem que a máquina única chegou ao limite.",
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "ed01-ficha-sla-despachos",
    title: "Redija a ficha de SLA da Rota Verde Fluvial",
    level: "desafio",
    prompt:
      "Depois do incidente das 7h15, você ficou responsável por publicar o acordo inicial da tabela `despachos_publicados`, usada no fechamento financeiro das 7h.\nEscreva a ficha de SLA em cinco linhas, começando cada uma exatamente por:\n- `Tabela:` nome da tabela e o grão (o que representa uma linha).\n- `Dono:` equipe ou papel responsável pela entrega e por avisar mudanças.\n- `Frescor:` horário limite numérico antes das 7h (com hora) para o lote do dia anterior estar disponível.\n- `Completude:` regra objetiva (percentual ou portos obrigatórios como `PRT-MAN` e `PRT-SAN`) para aceitar a carga.\n- `Atraso:` o que fazer e em qual canal avisar quando o prazo ou a completude falharem.",
    starter: "Tabela: despachos_publicados\nDono:\nFrescor:\nCompletude:\nAtraso:",
    rules: [
      {
        name: "Tabela declara o nome e o grão da linha",
        must: ["^[\\W\\d]{0,8}tabela[\\s*]*:.*despachos_publicados.*\\p{L}{4,}"],
        fix: "Na linha `Tabela:`, informe `despachos_publicados` e explique o que representa cada linha (o grão, por exemplo um manifesto único de despacho).",
      },
      {
        name: "Dono identifica quem responde pela tabela",
        must: ["^[\\W\\d]{0,8}dono[\\s*]*:.*\\p{L}.{8,}"],
        fix: "Na linha `Dono:`, diga qual equipe ou papel responde pela entrega e pela manutenção.",
      },
      {
        name: "Frescor traz um horário limite verificável",
        must: ["^[\\W\\d]{0,8}frescor[\\s*]*:.*\\b\\d{1,2}\\s*(h|:|hora)"],
        fix: "Na linha `Frescor:`, informe um horário limite numérico (por exemplo, até 06h30 ou 06:30).",
      },
      {
        name: "Completude define critério mensurável ou portos obrigatórios",
        must: [
          "^[\\W\\d]{0,8}completude[\\s*]*:.*(\\d+\\s*%|por\\s*cento|prt-man|prt-san|todos\\s+os\\s+portos|zero\\s+duplic|sem\\s+duplic)",
        ],
        fix: "Na linha `Completude:`, coloque uma meta conferível (percentual mínimo, portos obrigatórios como PRT-MAN e PRT-SAN ou ausência de duplicatas).",
      },
      {
        name: "Atraso define aviso e ação concreta",
        must: [
          "^[\\W\\d]{0,8}atraso[\\s*]*:.*(avisa|alerta|notifica|canal|bloque|ret[eé]m|segura|mant[eé]m|reprocess)",
        ],
        fix: "Na linha `Atraso:`, explique o que acontece quando falha (avisar em canal definido, segurar publicação ou reprocessar).",
      },
    ],
    model:
      "Tabela: despachos_publicados, grão de uma linha por manifesto único de despacho fluvial\nDono: Equipe de Engenharia de Dados da Rota Verde Fluvial\nFrescor: dados do dia anterior publicados até 06h30 no horário de Brasília\nCompletude: 100% dos portos ativos (incluindo PRT-MAN e PRT-SAN) presentes e 0 duplicatas de manifesto\nAtraso: reter a publicação parcial, avisar no canal de operações até 06h40 e reprocessar após corrigir a origem",
    hints: [
      "Comece cada linha exatamente com o rótulo pedido seguido de dois-pontos: `Tabela:`, `Dono:`, `Frescor:`, `Completude:` e `Atraso:`.",
      "Em `Frescor:`, escolha um horário com margem antes do fechamento das 7h, como `06h30`.",
      "Em `Atraso:`, diga tanto o canal de aviso quanto o que acontece com a tabela (por exemplo, não sobrescrever o fechamento com lote vazio).",
    ],
    explain:
      "Uma ficha de cinco linhas resolve metade das discussões entre engenharia e negócio. Quando `PRT-SAN` chegar vazio na próxima madrugada, ninguém improvisa: o alerta sai no horário combinado e o fechamento das 7h não usa um número pela metade.",
  },
  recap: [
    "O ciclo de vida do dado separa geração, ingestão, armazenamento bruto durável, transformação e entrega.",
    "Bancos OLTP atendem a operação em tempo real; cargas OLAP pesadas devem rodar separadas para não travar a aplicação.",
    "Falhas silenciosas (como arquivo vazio ou carga duplicada com código de saída zero) exigem conferências ativas em SQL.",
    "Tabela tratada como produto declara grão, dono, esquema e combina SLA com frescor, completude e ação de atraso.",
    "Comece com ferramentas simples e confiáveis; arquitetura distribuída só entra quando medições mostrarem limite real.",
  ],
};
