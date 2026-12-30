import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-sql-para-tabelas-de-treino",
  opening:
    "Um modelo de previsão de geada da Rede Serra Clara atingiu pontuação excelente no laboratório, mas falhou na primeira madrugada fria em produção. A auditoria encontrou dois defeitos na consulta SQL que gerou a tabela de treino: uma junção com sensores de solo multiplicou cada noite por quatro, e a média móvel de temperatura incluiu a própria noite alvo na janela. Construir tabelas de modelagem em SQL exige três disciplinas rígidas: unidade única por linha, corte temporal estrito e janelas voltadas apenas para o passado.",
  goal: "No fim você monta tabelas de treino a partir de uma espinha dorsal sem multiplicar linhas, aplica cortes temporais estritos entre entradas e alvo, escreve janelas passadas com `ROWS BETWEEN` e `LAG`, preserva nulos sem mascará-los como zero e garante desempate determinístico em SQLite.",
  chapters: [
    {
      id: "espinha-dorsal-e-juncao",
      title: "Espinha dorsal (spine) e blindagem contra explosão de linhas",
      covers: [
        "dt-sql-para-tabelas-de-treino--espinha-dorsal-da-unidade",
        "dt-sql-para-tabelas-de-treino--juncao-sem-multiplicar-linhas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Antes de calcular qualquer atributo, toda tabela de treino precisa fixar qual é a unidade de previsão. Na Rede Serra Clara, queremos prever geada uma vez por talhão e por noite, sempre no instante de corte das 18h. Traduzindo para SQL, começamos criando uma CTE (Common Table Expression, bloco nomeado com `WITH`) chamada espinha dorsal (`spine`), contendo exatamente uma linha por par `(talhao_id, data_noite)`. Todos os exemplos e exercícios desta aula rodam em SQLite, que suporta CTEs e funções de janela completas.",
        },
        {
          k: "texto",
          text: "A partir da espinha dorsal, cada nova fonte de atributos deve ser anexada com `LEFT JOIN`, nunca com `INNER JOIN`. Um `INNER JOIN` descarta silenciosamente noites em que um sensor auxiliar falhou, treinando o modelo apenas em cenários sem falhas de telemetria. Com `LEFT JOIN`, toda unidade de previsão permanece na tabela e a ausência de leitura aparece explicitamente como `NULL`.",
        },
        {
          k: "texto",
          text: "O segundo cuidado é evitar a explosão de linhas. Se a espinha dorsal tem 1 linha por `(talhao_id, data_noite)` e você faz `LEFT JOIN` direto com uma tabela de sensores de solo que registra 6 leituras por noite, aquela noite passa a aparecer 6 vezes no conjunto de treino. Isso distorce pesos, repete o alvo e contamina a validação. A regra de ouro é pré-agregar a tabela auxiliar em uma CTE separada no exato grão da espinha dorsal (`GROUP BY talhao_id, data_noite`) antes do `LEFT JOIN`, e conferir se `COUNT(*)` antes e depois da junção permanece idêntico.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Pré-agregação antes do LEFT JOIN preserva o grão da espinha dorsal",
          code: `WITH spine AS (
  SELECT talhao_id, data_noite, temp_18h
  FROM noites_corte
),
solo_por_noite AS (
  SELECT talhao_id, data_noite, ROUND(AVG(umidade_pct), 2) AS umidade_media
  FROM leituras_solo
  GROUP BY talhao_id, data_noite
)
SELECT
  s.talhao_id,
  s.data_noite,
  s.temp_18h,
  u.umidade_media
FROM spine s
LEFT JOIN solo_por_noite u
  ON u.talhao_id = s.talhao_id AND u.data_noite = s.data_noite
ORDER BY s.talhao_id, s.data_noite;`,
          notes: [
            {
              from: 1,
              to: 4,
              text: "A CTE `spine` fixa o contrato de 1 linha por `(talhao_id, data_noite)`.",
            },
            {
              from: 5,
              to: 9,
              text: "Pré-agregar `leituras_solo` reduz várias medições da noite a 1 linha por chave.",
            },
            {
              from: 16,
              to: 17,
              text: "`LEFT JOIN` preserva noites sem sensor de solo como `NULL` em vez de removê-las.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Auditoria obrigatória de cardinalidade após cada junção",
          text: "Antes de exportar a tabela de treino para o Python, execute uma consulta curta de conferência comparando `COUNT(*)` da CTE final com `COUNT(*)` da espinha dorsal e verificando se `COUNT(*) = COUNT(DISTINCT talhao_id || '-' || data_noite)`. Se o número aumentou em apenas 1 linha, alguma junção duplicou uma chave; se diminuiu, algum filtro no `WHERE` eliminou linhas que deveriam ter permanecido via `LEFT JOIN`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-sql-quiz-spine",
            title: "Como evitar que um JOIN multiplique linhas do treino?",
            level: "aquecimento",
            prompt:
              "Sua espinha dorsal tem 500 linhas (1 por talhão e noite). Você precisa anexar a umidade média de `leituras_solo`, que possui entre 0 e 8 leituras por talhão e noite. Qual estratégia mantém exatamente 500 linhas na saída?",
            options: [
              {
                text: "Pré-agregar `leituras_solo` por `(talhao_id, data_noite)` numa CTE e usar `LEFT JOIN`.",
                correct: true,
                feedback:
                  "Correto. Pré-agregar garante no máximo 1 linha por chave na tabela auxiliar, e `LEFT JOIN` mantém as noites que tiveram 0 leituras.",
              },
              {
                text: "Fazer `INNER JOIN` direto com `leituras_solo` e aplicar `SELECT DISTINCT` no final da consulta.",
                correct: false,
                feedback:
                  "`INNER JOIN` elimina noites com 0 leituras e `DISTINCT` não agrega as 8 leituras em uma média, mantendo linhas repetidas.",
              },
              {
                text: "Fazer `LEFT JOIN` direto com `leituras_solo` e filtrar apenas `WHERE umidade_pct IS NOT NULL`.",
                correct: false,
                feedback:
                  "Sem pré-agregação, noites com 8 leituras continuam multiplicadas por 8, e o `WHERE` ainda transforma o `LEFT JOIN` em `INNER JOIN`.",
              },
              {
                text: "Fazer `CROSS JOIN` entre as duas tabelas e limitar a saída com `LIMIT 500` no final.",
                correct: false,
                feedback:
                  "`CROSS JOIN` gera o produto cartesiano de todas as combinações, e `LIMIT 500` apenas corta linhas arbitrariamente.",
              },
            ],
            hints: [
              "Pense em duas garantias separadas: não perder noites sem leitura e não duplicar noites com várias leituras.",
            ],
            explain:
              "Pré-agregar no grão da espinha dorsal impede duplicação, enquanto `LEFT JOIN` preserva noites com zero leituras na tabela auxiliar.",
          },
        },
      ],
    },
    {
      id: "corte-temporal-e-alvo",
      title: "Corte temporal estrito e separação entre entradas e alvo",
      covers: [
        "dt-sql-para-tabelas-de-treino--corte-temporal-estrito",
        "dt-sql-para-tabelas-de-treino--construcao-do-alvo-no-futuro",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma tabela de treino simula uma decisão no momento exato em que o modelo vai rodar em produção. Se o alerta de geada da Rede Serra Clara é disparado às 18h (`t_ref`), nenhuma coluna de entrada pode usar eventos registrados depois das 18h. Esse princípio se chama corte temporal (ou junção point-in-time): toda condição que cruza a espinha dorsal com eventos históricos precisa exigir `evento.ts <= t_ref`.",
        },
        {
          k: "texto",
          text: "O alvo (`label`), por outro lado, mora estritamente no futuro em relação ao corte: por exemplo, se houve temperatura abaixo de `0.0` grau no intervalo `(t_ref, t_ref + 12 horas]` (das 18h01 até 06h da manhã seguinte). Manter entradas e alvo em CTEs ou condições separadas deixa auditável qual lado olha o passado (`<= t_ref`) e qual lado observa o desfecho futuro (`> t_ref`).",
        },
        {
          k: "texto",
          text: "Há ainda uma borda fácil de esquecer no fim do calendário: as noites mais recentes que ainda não completaram o horizonte de 12 horas têm alvo desconhecido (`NULL`). Essas linhas servem para fazer inferência agora, mas precisam ficar fora do conjunto de treino (`WHERE houve_geada IS NOT NULL`). Tratar alvo desconhecido como `0` ensinaria ao modelo que nunca ocorre geada na última noite da tabela.",
        },
        {
          k: "texto",
          text: "Um cuidado adicional envolve distinguir o instante em que o fenômeno ocorreu (`evento_ts`) do instante em que o dado chegou ao banco (`ingerido_em`). Em estações rurais da Serra Clara, um pacote de rádio pode atrasar duas horas até sincronizar. Se às 18h uma medição das 17h30 só estiver disponível no servidor às 19h30, usá-la no treino para o corte das 18h cria uma discrepância entre treino e produção: o modelo aprende a depender de um número que nunca estará lá no momento da decisão.",
        },
        {
          k: "tabela",
          caption: "Fronteira temporal para previsão às 18h (t_ref) com horizonte de 12h",
          head: ["Componente", "Janela temporal", "Regra no SQL"],
          rows: [
            [
              "Atributos históricos",
              "`ts <= t_ref`",
              "Somente leituras já disponíveis até o corte das 18h.",
            ],
            [
              "Alvo (`houve_geada`)",
              "`(t_ref, t_ref + 12h]`",
              "Observado apenas na madrugada seguinte, nunca usado como entrada.",
            ],
            [
              "Horizonte aberto",
              "Madrugada ainda em curso",
              "Mantido para inferência, removido do treino com `IS NOT NULL`.",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-sql-associar-corte",
            title: "Classifique cada regra quanto ao tempo do evento",
            level: "aquecimento",
            prompt:
              "Para um corte de previsão às 18h (`t_ref`) com alvo de geada na madrugada seguinte (até 06h), associe cada cláusula SQL ao seu papel correto.",
            pairs: [
              {
                left: "Filtrar medições históricas de sensores com `leitura_ts <= t_ref`",
                right: "Construção segura de atributos (entradas)",
              },
              {
                left: "Verificar ocorrência de geada no intervalo `(t_ref, t_ref + 12h]`",
                right: "Definição do desfecho futuro (alvo)",
              },
              {
                left: "Descartar do treino as linhas com `houve_geada IS NULL`",
                right: "Remoção de horizontes ainda incompletos",
              },
              {
                left: "Incluir na entrada a temperatura mínima registrada às 03h da madrugada seguinte",
                right: "Vazamento temporal (proibido)",
              },
            ],
            hints: [
              "Entradas olham sempre até `t_ref`; o alvo olha estritamente depois de `t_ref`.",
            ],
            explain:
              "Separar `<= t_ref` para atributos e `(t_ref, t_ref + horizonte]` para o alvo, descartando linhas sem horizonte fechado, bloqueia o vazamento temporal já na camada SQL.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-sql-achar-vazamento",
            title: "Ache a linha que vaza o futuro na consulta",
            level: "pratica",
            lang: "sql",
            prompt:
              "A consulta abaixo tenta calcular a temperatura média observada antes do corte `s.corte_ts` para cada talhão, mas vaza medições futuras. Marque exatamente a linha com a condição temporal invertida.",
            code: `SELECT
  s.talhao_id,
  s.corte_ts,
  ROUND(AVG(l.temp_c), 2) AS media_historica
FROM spine s
LEFT JOIN leituras l
  ON l.talhao_id = s.talhao_id
  AND l.leitura_ts >= s.corte_ts
GROUP BY s.talhao_id, s.corte_ts
ORDER BY s.talhao_id, s.corte_ts;`,
            lines: [8],
            hints: [
              "Compare o operador de desigualdade entre `l.leitura_ts` e `s.corte_ts`.",
              "Leituras históricas acontecem antes ou no momento do corte, nunca depois.",
            ],
            explain:
              "Na linha 8, `l.leitura_ts >= s.corte_ts` agrega apenas medições posteriores ao corte, vazando o futuro. O correto para atributos históricos é `l.leitura_ts <= s.corte_ts`.",
          },
        },
      ],
    },
    {
      id: "janelas-passadas-e-rows-range",
      title: "Janelas passadas: ROWS BETWEEN, LAG e a diferença para RANGE",
      covers: [
        "dt-sql-para-tabelas-de-treino--funcoes-de-janela-passadas",
        "dt-sql-para-tabelas-de-treino--rows-versus-range",
      ],
      blocks: [
        {
          k: "texto",
          text: "Funções de janela (`OVER (PARTITION BY ... ORDER BY ...)`) calculam médias móveis e defasagens preservando uma linha por unidade. Para séries da Rede Serra Clara, `PARTITION BY talhao_id` garante que as leituras de um talhão nunca se misturem com as de outro, e `ORDER BY data_noite` fixa a linha do tempo dentro de cada talhão.",
        },
        {
          k: "texto",
          text: "Quando você quer a média das 3 noites estritamente anteriores à noite atual, a moldura correta é `ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING`. Note o limite superior `1 PRECEDING`: se você escrever `AND CURRENT ROW`, a temperatura da própria noite atual entra na média. Se a coluna for o alvo ou uma medição pós-corte, isso cria vazamento imediato. Da mesma forma, use `LAG(col, 1)` para olhar a linha anterior e evite `LEAD(col, 1)` em colunas de entrada, pois `LEAD` espia a linha futura.",
        },
        {
          k: "texto",
          text: "Outro detalhe importante é a diferença entre `ROWS` e `RANGE`. `ROWS` conta linhas físicas na partição ordenada: `3 PRECEDING` pega as 3 linhas anteriores, mesmo que falte um dia no calendário (por exemplo, se dia 04 não foi medido, dia 05 olha os dias 01, 02 e 03). Já `RANGE` opera sobre valores da coluna de ordenação e inclui todos os empates da mesma chave de uma vez. Sem moldura explícita, escrever `AVG(x) OVER (PARTITION BY talhao_id ORDER BY data_noite)` usa o padrão SQL `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, acumulando desde o início da história até a linha atual e misturando empates da mesma data.",
        },
        {
          k: "texto",
          text: "Quando uma estação da Serra Clara fica 5 dias sem enviar sinal, contar 3 linhas físicas anteriores com `ROWS` acaba puxando temperaturas de mais de uma semana atrás como se fossem de ontem. Se o problema exige janela estritamente de calendário (últimos 3 dias corridos), construa a espinha dorsal a partir de uma grade completa de datas por talhão (deixando dias sem leitura como `NULL`) ou use um intervalo temporal explícito em motores que suportam `RANGE BETWEEN INTERVAL '3 days' PRECEDING`.",
        },
        {
          k: "comparacao",
          left: {
            title: "Moldura explícita estritamente passada",
            verdict: "prefira",
            text: "`ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING` olha exatamente as 3 linhas anteriores e devolve `NULL` na primeira linha da partição, sem incluir a linha atual nem o futuro.",
          },
          right: {
            title: "Moldura omitida ou com CURRENT ROW / FOLLOWING",
            verdict: "evite",
            text: "Omitir a moldura acumula desde o início (`UNBOUNDED PRECEDING`) incluindo a linha atual e empates; usar `FOLLOWING` ou `LEAD` em atributos injeta informação do futuro no treino.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-sql-lacunas-janela",
            title: "Complete a moldura estritamente passada de 3 noites",
            level: "pratica",
            prompt:
              "Preencha as três lacunas para calcular a média de `temp_min_c` nas 3 noites estritamente anteriores de cada talhão, sem incluir a noite atual.",
            lang: "sql",
            template: `AVG(temp_min_c) OVER (
  PARTITION BY talhao_id
  ORDER BY data_noite
  {{1}} BETWEEN {{2}} PRECEDING AND {{3}} PRECEDING
)`,
            blanks: [{ accept: ["ROWS", "rows"] }, { accept: ["3"] }, { accept: ["1"] }],
            hints: [
              "Para contar linhas físicas anteriores, use `ROWS`.",
              "O início da janela fica 3 linhas atrás e o fim fica 1 linha atrás (excluindo `CURRENT ROW`).",
            ],
            explain:
              "`ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING` exclui a linha atual e limita o cálculo às três noites imediatamente anteriores do mesmo talhão.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "dt-sql-codigo-media-passada",
            title: "Média móvel estritamente passada e defasagem com LAG",
            level: "pratica",
            prompt:
              "Sobre `noites_temp`, devolva `(talhao_id, data_noite, temp_min_c, media_3_ant, temp_ontem)` ordenado por `talhao_id, data_noite`:\n- `media_3_ant`: média arredondada em 2 casas (`ROUND(..., 2)`) de `temp_min_c` nas 3 noites estritamente anteriores do mesmo talhão (`ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING`).\n- `temp_ontem`: `temp_min_c` da noite imediatamente anterior do mesmo talhão usando `LAG`.\n- Na primeira noite de cada talhão, ambas as colunas devem ser `NULL`.",
            setup: `CREATE TABLE noites_temp (
  talhao_id TEXT NOT NULL,
  data_noite TEXT NOT NULL,
  temp_min_c REAL NOT NULL
);
INSERT INTO noites_temp VALUES
  ('T1', '2026-06-01', 4.0),
  ('T1', '2026-06-02', 2.0),
  ('T1', '2026-06-03', 0.0),
  ('T1', '2026-06-04', 6.0),
  ('T1', '2026-06-05', 3.0),
  ('T2', '2026-06-01', 8.0),
  ('T2', '2026-06-02', 5.0);`,
            starter: `SELECT
  talhao_id,
  data_noite,
  temp_min_c,
  ROUND(AVG(temp_min_c) OVER (PARTITION BY talhao_id ORDER BY data_noite), 2) AS media_3_ant,
  LAG(temp_min_c) OVER (ORDER BY data_noite) AS temp_ontem
FROM noites_temp
ORDER BY talhao_id, data_noite;
`,
            solution: `SELECT
  talhao_id,
  data_noite,
  temp_min_c,
  ROUND(
    AVG(temp_min_c) OVER (
      PARTITION BY talhao_id
      ORDER BY data_noite
      ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING
    ),
    2
  ) AS media_3_ant,
  LAG(temp_min_c, 1) OVER (
    PARTITION BY talhao_id
    ORDER BY data_noite
  ) AS temp_ontem
FROM noites_temp
ORDER BY talhao_id, data_noite;
`,
            tests: [
              {
                name: "calcula média das 3 noites anteriores sem incluir o dia atual nem misturar talhões",
                hint: "Em `T1` dia `2026-06-04`, a média olha `4.0, 2.0, 0.0` (média `2.0`), sem incluir `6.0`.",
                rows: [
                  ["T1", "2026-06-01", 4.0, null, null],
                  ["T1", "2026-06-02", 2.0, 4.0, 4.0],
                  ["T1", "2026-06-03", 0.0, 3.0, 2.0],
                  ["T1", "2026-06-04", 6.0, 2.0, 0.0],
                  ["T1", "2026-06-05", 3.0, 2.67, 6.0],
                  ["T2", "2026-06-01", 8.0, null, null],
                  ["T2", "2026-06-02", 5.0, 8.0, 8.0],
                ],
                ordered: true,
              },
              {
                name: "funciona com novas noites inseridas dinamicamente",
                stdin:
                  "INSERT INTO noites_temp VALUES ('T2', '2026-06-03', 2.0), ('T2', '2026-06-04', -1.0);",
                rows: [
                  ["T1", "2026-06-01", 4.0, null, null],
                  ["T1", "2026-06-02", 2.0, 4.0, 4.0],
                  ["T1", "2026-06-03", 0.0, 3.0, 2.0],
                  ["T1", "2026-06-04", 6.0, 2.0, 0.0],
                  ["T1", "2026-06-05", 3.0, 2.67, 6.0],
                  ["T2", "2026-06-01", 8.0, null, null],
                  ["T2", "2026-06-02", 5.0, 8.0, 8.0],
                  ["T2", "2026-06-03", 2.0, 6.5, 5.0],
                  ["T2", "2026-06-04", -1.0, 5.0, 2.0],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Adicione `ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING` na janela do `AVG`.",
              "Inclua `PARTITION BY talhao_id` também na janela do `LAG` para não puxar `T1` para dentro de `T2`.",
            ],
            explain:
              "Com `ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING` e `PARTITION BY talhao_id`, cada linha enxerga apenas o histórico do seu próprio talhão e nunca inclui o próprio dia.",
          },
        },
      ],
    },
    {
      id: "nulos-e-coalesce",
      title: "Tratamento consciente de NULL e o perigo do COALESCE para zero",
      covers: ["dt-sql-para-tabelas-de-treino--nulos-e-coalesce-consciente"],
      blocks: [
        {
          k: "texto",
          text: "No SQL, `NULL` significa valor ausente ou desconhecido, não zero. Funções agregadas respeitam essa diferença de maneiras específicas: `AVG(temp_c)` soma apenas os valores não nulos e divide pela contagem de não nulos, ignorando `NULL`; `COUNT(*)` conta todas as linhas do grupo (inclusive as com `NULL`), enquanto `COUNT(temp_c)` conta apenas as linhas em que `temp_c` não é `NULL`.",
        },
        {
          k: "texto",
          text: "Um hábito perigoso ao montar tabelas de treino é aplicar `COALESCE(temp_c, 0)` em todas as colunas numéricas para eliminar nulos. Na Rede Serra Clara, `0.0` grau é uma leitura física crítica de congelamento: trocar um sensor desligado (`NULL`) por `0.0` fabrica falsas noites de geada na tabela de treino e confunde completamente o modelo. Só substitua `NULL` por `0` quando o domínio garante que ausência equivale a zero (como contagem de eventos registrados numa tabela completa de ocorrências). Para medições físicas, preserve o `NULL` no SQL e, quando a própria falha carregar sinal útil, crie um indicador explícito como `CASE WHEN temp_c IS NULL THEN 1 ELSE 0 END AS sem_leitura_solo`.",
        },
        {
          k: "tabela",
          caption: "Como funções agregadas do SQL tratam a lista [12.0, 14.0, NULL, NULL]",
          head: ["Expressão SQL", "Resultado", "Comportamento"],
          rows: [
            ["`COUNT(*)`", "`4`", "Conta todas as linhas do grupo, inclusive nulas."],
            ["`COUNT(temp_c)`", "`2`", "Conta apenas as linhas com valor não nulo."],
            ["`AVG(temp_c)`", "`13.0`", "Ignora os nulos no numerador e no denominador."],
            [
              "`AVG(COALESCE(temp_c, 0))`",
              "`6.5`",
              "Converte falhas em zero grau e derruba a média pela metade.",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-sql-quiz-null-coalesce",
            title: "O que acontece ao trocar NULL por 0 em leituras de temperatura?",
            level: "pratica",
            prompt:
              "Em um talhão com 4 leituras noturnas (`12.0`, `14.0`, `NULL`, `NULL`), alguém calcula `AVG(COALESCE(temp_c, 0))` em vez de `AVG(temp_c)`. Qual é o efeito no resultado?",
            options: [
              {
                text: "A média cai artificialmente de `13.0` para `6.5`, tratando falhas do sensor como zero grau.",
                correct: true,
                feedback:
                  "Exato. `AVG(temp_c)` ignora os dois nulos e devolve `(12 + 14) / 2 = 13.0`. Com `COALESCE`, os nulos viram `0` e a média vira `(12 + 14 + 0 + 0) / 4 = 6.5`.",
              },
              {
                text: "As duas expressões devolvem `13.0`, porque `AVG` ignora tanto `NULL` quanto zeros explícitos.",
                correct: false,
                feedback: "`AVG` ignora `NULL`, mas inclui `0` no numerador e no denominador.",
              },
              {
                text: "A consulta com `AVG(temp_c)` falha com erro de divisão por zero sempre que existe um `NULL`.",
                correct: false,
                feedback:
                  "`AVG(temp_c)` só devolve `NULL` quando todos os valores do grupo são `NULL`; ela não gera erro.",
              },
              {
                text: "A média sobe para `26.0`, porque `COALESCE` soma os valores nulos como peso dobrado.",
                correct: false,
                feedback:
                  "`COALESCE(temp_c, 0)` substitui cada `NULL` por `0`, reduzindo a média de leituras positivas.",
              },
            ],
            hints: ["Calcule `(12 + 14) / 2` versus `(12 + 14 + 0 + 0) / 4`."],
            explain:
              "Em medições contínuas como temperatura, `0` tem significado físico real. Manter `NULL` no SQL preserva a semântica de dado ausente e impede médias artificialmente baixas.",
          },
        },
      ],
    },
    {
      id: "ordenacao-deterministica",
      title: "Empates em janelas e ordenação determinística",
      covers: ["dt-sql-para-tabelas-de-treino--ordenacao-deterministica"],
      blocks: [
        {
          k: "texto",
          text: "Quando duas leituras do mesmo talhão chegam com exatamente o mesmo carimbo de tempo (`hora_leitura`), ordenar uma janela apenas por `ORDER BY hora_leitura DESC` deixa o banco livre para escolher qualquer uma das duas linhas primeiro. Hoje o SQLite pode devolver a leitura `101`; após uma recarga de dados, pode devolver a leitura `102`. A tabela de treino muda sem que ninguém tenha alterado uma linha de código.",
        },
        {
          k: "texto",
          text: "A correção é simples e obrigatória em pipelines reproduzíveis: inclua sempre uma chave única de desempate no `ORDER BY` de `ROW_NUMBER()`, `LAG()` e molduras `ROWS`, como `ORDER BY hora_leitura DESC, leitura_id DESC`. Assim, qualquer empate de horário é resolvido de forma idêntica em toda execução.",
        },
        {
          k: "pense",
          question:
            "Por que uma consulta que funcionou com resultado idêntico três vezes seguidas no seu computador pode devolver linhas diferentes na semana seguinte se faltar uma chave de desempate no `ORDER BY`?",
          answer:
            "Porque o padrão SQL não garante ordem de leitura quando há empate na chave de ordenação. Uma recarga de dados, uma compactação do banco (`VACUUM`), um novo índice ou leitura paralela em outro motor altera a ordem física em que as linhas empatadas chegam à janela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "dt-sql-codigo-ultima-leitura",
            title: "Última leitura antes do corte com desempate determinístico",
            level: "pratica",
            prompt:
              "A partir de `spine_noites` (1 linha por talhão e noite com `hora_corte`) e `leituras_sensor`, devolva `(talhao_id, data_noite, temp_c)` ordenado por `talhao_id, data_noite`:\n- Considere apenas leituras com `hora_leitura <= hora_corte`.\n- Para cada `(talhao_id, data_noite)`, escolha a leitura mais recente (`hora_leitura DESC`), desempatando pelo maior `leitura_id` (`leitura_id DESC`).\n- Preserve todas as linhas de `spine_noites` com `LEFT JOIN` (noites sem leitura válida ficam com `temp_c` igual a `NULL`).",
            setup: `CREATE TABLE spine_noites (
  talhao_id TEXT NOT NULL,
  data_noite TEXT NOT NULL,
  hora_corte TEXT NOT NULL
);
CREATE TABLE leituras_sensor (
  leitura_id INTEGER PRIMARY KEY,
  talhao_id TEXT NOT NULL,
  data_noite TEXT NOT NULL,
  hora_leitura TEXT NOT NULL,
  temp_c REAL NOT NULL
);
INSERT INTO spine_noites VALUES
  ('T1', '2026-06-01', '18:00'),
  ('T1', '2026-06-02', '18:00'),
  ('T2', '2026-06-01', '18:00');
INSERT INTO leituras_sensor VALUES
  (1, 'T1', '2026-06-01', '17:00', 7.5),
  (2, 'T1', '2026-06-01', '18:00', 6.2),
  (3, 'T1', '2026-06-01', '18:00', 5.8),
  (4, 'T1', '2026-06-01', '19:30', 1.0),
  (5, 'T1', '2026-06-02', '20:00', 0.5);`,
            starter: `SELECT
  s.talhao_id,
  s.data_noite,
  l.temp_c
FROM spine_noites s
LEFT JOIN leituras_sensor l
  ON l.talhao_id = s.talhao_id AND l.data_noite = s.data_noite
ORDER BY s.talhao_id, s.data_noite;
`,
            solution: `WITH validas AS (
  SELECT
    s.talhao_id,
    s.data_noite,
    l.temp_c,
    ROW_NUMBER() OVER (
      PARTITION BY s.talhao_id, s.data_noite
      ORDER BY l.hora_leitura DESC, l.leitura_id DESC
    ) AS rn
  FROM spine_noites s
  JOIN leituras_sensor l
    ON l.talhao_id = s.talhao_id
   AND l.data_noite = s.data_noite
   AND l.hora_leitura <= s.hora_corte
)
SELECT
  s.talhao_id,
  s.data_noite,
  v.temp_c
FROM spine_noites s
LEFT JOIN validas v
  ON v.talhao_id = s.talhao_id
 AND v.data_noite = s.data_noite
 AND v.rn = 1
ORDER BY s.talhao_id, s.data_noite;
`,
            tests: [
              {
                name: "ignora leitura pós-corte, desempata por leitura_id DESC e preserva nulos",
                hint: "Em `T1 2026-06-01`, `19:30` passa do corte e `leitura_id = 3` vence o empate às `18:00`; `T1 2026-06-02` e `T2` ficam `NULL`.",
                rows: [
                  ["T1", "2026-06-01", 5.8],
                  ["T1", "2026-06-02", null],
                  ["T2", "2026-06-01", null],
                ],
                ordered: true,
              },
              {
                name: "funciona com novas leituras e empates adicionais",
                stdin:
                  "INSERT INTO leituras_sensor VALUES (6, 'T2', '2026-06-01', '17:45', 9.1), (7, 'T2', '2026-06-01', '17:45', 8.9), (8, 'T2', '2026-06-01', '18:05', 3.0);",
                rows: [
                  ["T1", "2026-06-01", 5.8],
                  ["T1", "2026-06-02", null],
                  ["T2", "2026-06-01", 8.9],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Numa CTE, junte `spine_noites` com `leituras_sensor` exigindo `l.hora_leitura <= s.hora_corte` e numere com `ROW_NUMBER() OVER (PARTITION BY s.talhao_id, s.data_noite ORDER BY l.hora_leitura DESC, l.leitura_id DESC)`.",
              "No `SELECT` final, faça `LEFT JOIN` de `spine_noites` com a CTE filtrando `rn = 1`.",
            ],
            explain:
              "Filtrar `hora_leitura <= hora_corte` bloqueia vazamento da noite; `leitura_id DESC` torna o desempate determinístico; e o `LEFT JOIN` a partir de `spine_noites` garante que noites sem leitura válida continuem na tabela com `NULL`.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "dt-sql-desafio-tabela-treino",
    title: "Monte a tabela de treino completa da Rede Serra Clara",
    level: "desafio",
    prompt:
      "Construa a tabela de treino a partir de `noites_alvo` (espinha dorsal com `temp_18h` e alvo `houve_geada`) e `leituras_solo` (múltiplas leituras de umidade por noite). Devolva `(talhao_id, data_noite, temp_18h, media_3_ant, umidade_media, houve_geada)` ordenado por `talhao_id, data_noite`:\n- Calcule `media_3_ant` como `ROUND(AVG(temp_18h), 2)` das 3 noites estritamente anteriores do mesmo talhão (`ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING`), antes de descartar linhas sem alvo.\n- Pré-agregue `leituras_solo` por `(talhao_id, data_noite)` como `ROUND(AVG(umidade_pct), 2)` e anexe com `LEFT JOIN` (preservando `NULL` quando não houver leitura).\n- Na saída final, mantenha apenas noites com horizonte fechado (`houve_geada IS NOT NULL`).",
    setup: `CREATE TABLE noites_alvo (
  talhao_id TEXT NOT NULL,
  data_noite TEXT NOT NULL,
  temp_18h REAL NOT NULL,
  houve_geada INTEGER
);
CREATE TABLE leituras_solo (
  talhao_id TEXT NOT NULL,
  data_noite TEXT NOT NULL,
  umidade_pct REAL NOT NULL
);
INSERT INTO noites_alvo VALUES
  ('T1', '2026-06-01', 6.0, 0),
  ('T1', '2026-06-02', 4.0, 0),
  ('T1', '2026-06-03', 2.0, 1),
  ('T1', '2026-06-04', 5.0, 0),
  ('T1', '2026-06-05', 3.0, NULL),
  ('T2', '2026-06-01', 9.0, 0),
  ('T2', '2026-06-02', 7.0, 0);
INSERT INTO leituras_solo VALUES
  ('T1', '2026-06-01', 70.0),
  ('T1', '2026-06-01', 80.0),
  ('T1', '2026-06-03', 85.0),
  ('T2', '2026-06-02', 60.0),
  ('T2', '2026-06-02', 64.0);`,
    starter: `SELECT
  n.talhao_id,
  n.data_noite,
  n.temp_18h,
  ROUND(AVG(n.temp_18h) OVER (PARTITION BY n.talhao_id ORDER BY n.data_noite), 2) AS media_3_ant,
  s.umidade_pct AS umidade_media,
  n.houve_geada
FROM noites_alvo n
LEFT JOIN leituras_solo s
  ON s.talhao_id = n.talhao_id AND s.data_noite = n.data_noite
ORDER BY n.talhao_id, n.data_noite;
`,
    solution: `WITH janelas AS (
  SELECT
    talhao_id,
    data_noite,
    temp_18h,
    ROUND(
      AVG(temp_18h) OVER (
        PARTITION BY talhao_id
        ORDER BY data_noite
        ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING
      ),
      2
    ) AS media_3_ant,
    houve_geada
  FROM noites_alvo
),
solo_agg AS (
  SELECT
    talhao_id,
    data_noite,
    ROUND(AVG(umidade_pct), 2) AS umidade_media
  FROM leituras_solo
  GROUP BY talhao_id, data_noite
)
SELECT
  j.talhao_id,
  j.data_noite,
  j.temp_18h,
  j.media_3_ant,
  s.umidade_media,
  j.houve_geada
FROM janelas j
LEFT JOIN solo_agg s
  ON s.talhao_id = j.talhao_id AND s.data_noite = j.data_noite
WHERE j.houve_geada IS NOT NULL
ORDER BY j.talhao_id, j.data_noite;
`,
    tests: [
      {
        name: "gera 1 linha por noite rotulada, com média passada e umidade pré-agregada",
        hint: "Verifique: `T1 2026-06-01` não duplica apesar de 2 leituras de solo, `T1 2026-06-05` sai por ter alvo `NULL`, e `T1 2026-06-04` tem `media_3_ant = 4.0`.",
        rows: [
          ["T1", "2026-06-01", 6.0, null, 75.0, 0],
          ["T1", "2026-06-02", 4.0, 6.0, null, 0],
          ["T1", "2026-06-03", 2.0, 5.0, 85.0, 1],
          ["T1", "2026-06-04", 5.0, 4.0, null, 0],
          ["T2", "2026-06-01", 9.0, null, null, 0],
          ["T2", "2026-06-02", 7.0, 9.0, 62.0, 0],
        ],
        ordered: true,
      },
      {
        name: "funciona com novas noites rotuladas e novas leituras de solo",
        stdin:
          "UPDATE noites_alvo SET houve_geada = 1 WHERE talhao_id = 'T1' AND data_noite = '2026-06-05'; INSERT INTO leituras_solo VALUES ('T1', '2026-06-05', 90.0), ('T1', '2026-06-05', 92.0);",
        rows: [
          ["T1", "2026-06-01", 6.0, null, 75.0, 0],
          ["T1", "2026-06-02", 4.0, 6.0, null, 0],
          ["T1", "2026-06-03", 2.0, 5.0, 85.0, 1],
          ["T1", "2026-06-04", 5.0, 4.0, null, 0],
          ["T1", "2026-06-05", 3.0, 3.67, 91.0, 1],
          ["T2", "2026-06-01", 9.0, null, null, 0],
          ["T2", "2026-06-02", 7.0, 9.0, 62.0, 0],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Crie uma CTE `janelas` calculando `media_3_ant` com `ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING`.",
      "Crie outra CTE `solo_agg` agrupando `leituras_solo` por `(talhao_id, data_noite)`.",
      "Junte as duas com `LEFT JOIN` e filtre `WHERE j.houve_geada IS NOT NULL` no `SELECT` final.",
    ],
    explain:
      "Separar o cálculo das janelas temporais, a pré-agregação do solo e o filtro final de horizonte fechado garante 1 linha por unidade, zero vazamento da noite atual e preservação explícita de sensores ausentes.",
  },
  recap: [
    "Comece toda tabela de treino por uma espinha dorsal (`spine`) com exatamente 1 linha por unidade de previsão e anexe fontes via `LEFT JOIN`.",
    "Pré-agregue tabelas auxiliares no grão da espinha dorsal antes do `JOIN` e confira `COUNT(*)` para impedir explosão de linhas.",
    "Exija `evento.ts <= t_ref` para entradas, defina o alvo no intervalo futuro `(t_ref, t_ref + horizonte]` e descarte do treino linhas com alvo `NULL`.",
    "Use `ROWS BETWEEN k PRECEDING AND 1 PRECEDING` e `LAG` para atributos históricos; evite moldura omitida, `CURRENT ROW` indevido e `LEAD`.",
    "Preserve `NULL` em sensores físicos sem mascarar como zero e inclua sempre uma chave única de desempate no `ORDER BY` de janelas.",
  ],
};
