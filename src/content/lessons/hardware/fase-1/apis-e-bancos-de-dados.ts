import type { Lesson } from "@/domain/lesson";

// Conferido em: RFC 9110 (HTTP), especificação do MQTT 5.0 (curingas e QoS), guia do proto3 e OWASP API
// Security Top 10 de 2023. A API foi executada com FastAPI 0.169, as mensagens foram codificadas com o
// `protoc`, os planos de consulta saíram do SQLite 3.55 e o vazamento do exercício de revisão foi reproduzido.
export const lesson: Lesson = {
  topicId: "apis-e-bancos-de-dados",
  opening:
    "Faltou luz na estufa de madrugada. De manhã o gráfico mostra três coisas estranhas: leituras de 1º de janeiro de 1970, leituras repetidas e um sensor que não aparece em lugar nenhum. Os sensores estão bons, e o Wi-Fi voltou sozinho. O que o firmware e o servidor deixaram de combinar?",
  goal: "No fim você decide o que o firmware faz com cada resposta, calcula a espera entre tentativas, escreve filtros de MQTT, muda um formato sem quebrar placas antigas, cria uma tabela que recusa leitura ruim, acha o sensor mudo, revisa uma API insegura e tira de uma tabela suja a média por hora.",
  chapters: [
    {
      id: "pedido-resposta-e-numero",
      title: "Pedido, resposta e um número",
      covers: ["apis-e-bancos-de-dados--http-e-rest", "apis-e-bancos-de-dados--api-de-telemetria"],
      blocks: [
        {
          k: "texto",
          text: "Numa API HTTP, o aparelho pede e o servidor responde. O pedido tem um método e um caminho: `GET` busca, `POST` cria, `PUT` substitui, `DELETE` apaga. No estilo REST, o caminho nomeia a coisa: `/v1/aparelhos/7/leituras`. A resposta traz um número. Na faixa dos 200, deu certo. Nos 400, o pedido está errado. Nos 500, o servidor falhou.",
        },
        {
          k: "texto",
          text: "Junto vão os cabeçalhos: `Content-Type` diz em que formato está o corpo, e `Authorization` leva a chave de quem pede. Dos números, estes você vai encontrar toda semana: 201, criei; 400, não entendi; 401, não sei quem você é; 403, sei quem é, e não pode; 404, isso não existe; 409, conflita com o que já tenho; 422, entendi, mas os valores não servem; 429, devagar; 503, volte depois. Nos dois últimos, o cabeçalho `Retry-After` pode dizer em quantos segundos.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Receber uma leitura, com FastAPI",
          code: `class Leitura(BaseModel):
    numero: int = Field(ge=0)
    quando: AwareDatetime = Field(ge=datetime(2026, 1, 1, tzinfo=UTC))
    temp: float = Field(ge=-40, le=85)

@app.post("/v1/aparelhos/{aparelho}/leituras")
async def recebe(aparelho: int, leitura: Leitura, resposta: Response):
    quando = leitura.quando.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
    with banco:
        novas = banco.execute(
            "INSERT INTO leitura (aparelho, numero, quando, temp) VALUES (?, ?, ?, ?)"
            " ON CONFLICT (aparelho, numero) DO NOTHING",
            (aparelho, leitura.numero, quando, leitura.temp),
        ).rowcount
    resposta.status_code = 201 if novas else 200
    return {"nova": novas == 1}`,
          notes: [
            { from: 1, to: 4, text: "O contrato: o que não cabe aqui é recusado antes da função." },
            {
              from: 8,
              text: "Tudo em UTC e no mesmo formato, para a ordem do texto ser a do tempo.",
            },
            {
              from: 12,
              text: "Leitura repetida não vira linha nova. É o assunto do próximo capítulo.",
            },
          ],
        },
        {
          k: "terminal",
          title: "Uma leitura, a mesma de novo e uma de 1970",
          lines: [
            { cmd: "U=http://127.0.0.1:8000/v1/aparelhos/7/leituras" },
            {
              cmd: 'curl -s -w \' %{http_code}\\n\' --json \'{"numero":1042,"quando":"2026-03-10T11:32:00-03:00","temp":24.5}\' $U',
            },
            { out: '{"nova":true} 201' },
            {
              cmd: 'curl -s -w \' %{http_code}\\n\' --json \'{"numero":1042,"quando":"2026-03-10T14:32:00Z","temp":24.5}\' $U',
            },
            { out: '{"nova":false} 200' },
            {
              cmd: 'curl -s -o /dev/null -w \'%{http_code}\\n\' --json \'{"numero":3,"quando":"1970-01-01T00:00:09Z","temp":24.5}\' $U',
            },
            { out: "422" },
          ],
        },
        {
          k: "texto",
          text: "Eis a primeira estranheza. O ESP32 não tem bateria para o relógio: quando a luz volta, ele acorda em 1970 até acertar a hora pela rede. A API de cima recusa com 422. E agora é a vez do firmware, que precisa fazer algo diferente com cada número.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-que-fazer-com-a-resposta",
            title: "O que fazer com a resposta",
            level: "pratica",
            prompt:
              'O aparelho guarda cada leitura na memória até resolver o destino dela. Escreva `decide(status)`, que devolve:\n- `"apaga"` para qualquer resposta na faixa dos 200;\n- `"repete"` se mandar de novo pode dar certo: sem resposta (`None`), 408 (demorou), 429 (pedidos demais) e toda a faixa dos 500;\n- `"separa"` para o resto. Repetir o mesmo pedido errado daria o mesmo erro.',
            starter: `def decide(status):
    if status == 200:
        return "apaga"
    return "repete"
`,
            solution: `def decide(status):
    if status is None or status in (408, 429) or status >= 500:
        return "repete"
    if 200 <= status < 300:
        return "apaga"
    return "separa"
`,
            tests: [
              {
                name: "criada, repetida e aceita sem corpo",
                hint: "A API responde 201 quando a leitura é nova. Seu código aceita?",
                expr: "[decide(s) for s in (200, 201, 204)]",
                expect: "['apaga', 'apaga', 'apaga']",
              },
              {
                name: "sem resposta",
                hint: "`None` não pode ser comparado com número. Trate antes.",
                expr: "decide(None)",
                expect: "'repete'",
              },
              {
                name: "o servidor caiu ou está cheio",
                expr: "[decide(s) for s in (500, 502, 503, 429, 408)]",
                expect: "['repete', 'repete', 'repete', 'repete', 'repete']",
              },
              {
                name: "o pedido está errado",
                hint: "Leitura de 1970 dá 422 hoje e amanhã.",
                expr: "[decide(s) for s in (400, 401, 404, 422)]",
                expect: "['separa', 'separa', 'separa', 'separa']",
              },
              {
                name: "desvio não é sucesso, e a faixa dos 500 vai até 599",
                hint: "302 é a tela de login do Wi-Fi de visitantes: a leitura não chegou ao servidor. E 504 também é servidor que falhou.",
                expr: "[decide(s) for s in (302, 304, 504, 599)]",
                expect: "['separa', 'separa', 'repete', 'repete']",
              },
            ],
            hints: [
              "Comece pelo caso sem número e pelos dois da faixa dos 400 que valem nova tentativa.",
              "Depois a faixa dos 200, com `200 <= status < 300`. O que sobra é `separa`.",
            ],
            explain:
              "Repetir tudo parece prudente e entope o aparelho: uma leitura de 1970 na frente da fila bloqueia as boas para sempre. Separe, conte quantas são e avise. No caso do 401, o problema é a chave, e não a leitura, então vale guardar as separadas para reenviar depois do conserto.",
          },
        },
      ],
    },
    {
      id: "mandar-de-novo-sem-duplicar",
      title: "Mandar de novo sem duplicar",
      covers: ["apis-e-bancos-de-dados--idempotencia-e-reenvio"],
      blocks: [
        {
          k: "diagrama",
          caption: "De onde vêm as repetidas",
          diagram: {
            type: "sequencia",
            actors: ["ESP32", "Servidor"],
            messages: [
              { from: 0, to: 1, label: "leitura 1042" },
              { from: 1, to: 0, label: "201: gravei. Não chega", dashed: true },
              { from: 0, to: 1, label: "leitura 1042, de novo" },
              { from: 1, to: 0, label: "200: essa eu já tinha" },
            ],
          },
        },
        {
          k: "texto",
          text: "O aparelho não tem como saber o que se perdeu: o pedido ou a resposta. Repetir é o certo, e daí vem a segunda estranheza, a das leituras em dobro. Quem precisa aguentar é o servidor. Uma operação que dá no mesmo feita uma ou dez vezes se chama idempotente. `GET`, `PUT` e `DELETE` são assim por definição. O `POST` não é, e você o torna seguro com um número que só aquela leitura tem.",
        },
        {
          k: "texto",
          text: "Dê um prazo a cada pedido. Sem ele, uma resposta que nunca chega prende o firmware naquela linha, com o sensor parado. Prazo vencido conta como falha, e a leitura volta para a fila com o mesmo número. Esse número precisa nascer junto com a leitura, e não com o envio. Também precisa sobreviver a um reinício, então vai para a memória permanente. E falta o ritmo. Quando a luz volta, 200 sensores chamam ao mesmo tempo e derrubam o servidor que acabou de subir. A saída é dobrar a espera a cada falha, com um teto, e somar um sorteio, para que não voltem todos juntos: backoff exponencial com jitter.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-tempo-esperando",
            title: "Quanto tempo esperando",
            level: "pratica",
            prompt:
              "O firmware espera 2 s depois da primeira falha e dobra a espera a cada nova falha, até o teto de 60 s. Sem contar o sorteio nem a duração de cada envio, quantos segundos ele passa esperando em 8 falhas seguidas?",
            answer: 242,
            tolerance: 0,
            unit: "s",
            hints: [
              "2, 4, 8, 16, 32… e a próxima seria 64. O teto deixa?",
              "São oito parcelas, e as três últimas são iguais.",
            ],
            explain:
              "2 + 4 + 8 + 16 + 32 + 60 + 60 + 60 = 242 s, uns quatro minutos. Com uma leitura a cada 10 s, são 24 guardadas esperando. Sem o teto, a oitava espera sozinha passaria de quatro minutos, e o aparelho dormiria com o servidor já no ar.",
          },
        },
      ],
    },
    {
      id: "a-linha-que-fica-aberta",
      title: "A linha que fica aberta",
      covers: ["apis-e-bancos-de-dados--websockets-e-mqtt"],
      blocks: [
        {
          k: "texto",
          text: "Abrir uma conexão por leitura custa caro, e o servidor não consegue chamar o aparelho. O MQTT mantém uma conexão aberta com um intermediário, o broker. Quem mede publica num tópico, como `estufa/norte/temp`. Quem quer saber assina. Um não conhece o outro. O WebSocket também mantém a linha aberta, mas entre uma página e um servidor: começa como um pedido HTTP, muda de protocolo e passa a levar mensagens nos dois sentidos. Serve para o painel ao vivo.",
        },
        {
          k: "texto",
          text: "Quem assina pode usar curingas. O `+` vale por um nível inteiro, e só um. O `#` vale por todos os que vierem depois e só pode ficar no fim. Outras três peças ajudam. O QoS diz a garantia da entrega: 0 é no máximo uma vez, 1 é pelo menos uma, 2 é exatamente uma, com mais mensagens de ida e volta. A mensagem retida fica guardada para quem assinar depois. E o Last Will é o recado que o broker publica se você sumir.",
        },
        {
          k: "texto",
          text: "Para experimentar, rode um broker na sua máquina, como o Mosquitto. Os públicos servem para teste sem dado de verdade, porque qualquer pessoa pode assinar `#` e ler tudo. Em produção, cada aparelho tem usuário próprio, a conexão é cifrada e o broker só deixa cada um publicar nos seus tópicos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "assine-so-o-que-precisa",
            title: "Assine só o que precisa",
            level: "pratica",
            prompt: "Olhe os cinco tópicos publicados e complete. A última resposta é um número.",
            lang: "texto",
            template: `estufa/norte/temp
estufa/norte/umidade
estufa/norte/bomba/estado
estufa/sul/temp
oficina/sul/temp

A temperatura de todas as estufas, e só delas:
  estufa/{{1}}/temp

Tudo da estufa norte, inclusive a bomba:
  estufa/norte/{{2}}

Quantos dos cinco chegam a quem assina estufa/+/estado: {{3}}`,
            blanks: [
              { accept: ["+"] },
              { accept: ["#"] },
              { accept: ["0", "zero", "nenhum"], ignoreCase: true },
            ],
            hints: [
              "O estado da bomba fica um nível abaixo dos outros.",
              "Em `estufa/+/estado`, conte os níveis: são três. E em `estufa/norte/bomba/estado`?",
            ],
            explain:
              "O `+` não pula níveis: o tópico da bomba tem quatro, e o filtro tem três. Por isso, desenhe os tópicos antes de escrever o firmware, com o mesmo número de níveis para coisas parecidas. Assinar `#` num broker grande traz tudo de todos, e o seu aparelho não dá conta.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-peca-certa",
            title: "A peça certa",
            level: "aquecimento",
            prompt: "Ligue cada necessidade ao recurso que a resolve.",
            pairs: [
              { left: "Uma medida por segundo, e perder uma não faz falta", right: "QoS 0" },
              {
                left: "Leitura que não pode sumir, com servidor que ignora repetidas",
                right: "QoS 1",
              },
              {
                left: "O painel abre e já mostra o último valor conhecido",
                right: "Mensagem retida",
              },
              { left: "Avisar que um aparelho caiu sem se despedir", right: "Last Will" },
              { left: "O navegador recebe os valores sem ficar perguntando", right: "WebSocket" },
            ],
            hints: [
              "Pelo menos uma vez quer dizer que pode vir duas.",
              "Quem caiu não consegue avisar. Quem avisa por ele?",
            ],
            explain:
              "QoS 1 com o número único da leitura dá, na prática, o resultado do QoS 2 com menos conversa. A garantia vale em cada trecho: do aparelho ao broker e do broker a quem assina. O broker confirmar não quer dizer que o banco gravou.",
          },
        },
      ],
    },
    {
      id: "o-formato-e-uma-promessa",
      title: "O formato é uma promessa",
      covers: ["apis-e-bancos-de-dados--serializacao-json-e-protobuf"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "JSON: 66 bytes",
            verdict: "neutro",
            code: {
              lang: "json",
              code: '{"aparelho":7,"numero":1042,\n "quando":1773153120,\n "temp_centi":2450}',
            },
            text: "Dá para ler com os olhos e mudar com qualquer ferramenta. Os nomes viajam em toda mensagem. A conta não inclui as quebras de linha.",
          },
          right: {
            title: "Protobuf: 13 bytes",
            verdict: "neutro",
            code: { lang: "texto", code: "08 07 10 92 08 1d 60 2b\nb0 69 20 a4 26" },
            text: "Só viajam números de campo e valores. Sem o arquivo `.proto`, são bytes sem sentido.",
          },
        },
        {
          k: "texto",
          text: "O contrato do Protobuf fica num arquivo, com um número por campo: `sint32 temp_centi = 4;`. É esse número que vai na mensagem, e nunca o nome. Quem recebe um campo que não conhece ignora e segue. Isso permite acrescentar. O que não permite é mudar o sentido de um número que já está em uso.",
        },
        {
          k: "texto",
          text: "Uma frota nunca se atualiza de uma vez. Haverá placas de três versões falando com o mesmo servidor, por meses. Em JSON vale o mesmo cuidado: acrescente campos, não mude os que existem, e aceite os que não conhece. Quando a mudança quebra mesmo, ela ganha outro caminho, `/v2/`, e o `/v1/` continua de pé.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mais-uma-casa-decimal",
            title: "Mais uma casa decimal",
            level: "pratica",
            prompt:
              "O campo 4 leva a temperatura em centésimos de grau: 2450 é 24,50 °C. O sensor novo mede milésimos, e há 200 placas antigas em campo. Que mudança no `.proto` não quebra ninguém?",
            options: [
              {
                text: "Criar `temp_mili = 5` e manter o campo 4 enquanto houver placa antiga",
                correct: true,
                feedback:
                  "A placa antiga continua mandando o 4, a nova manda o 5, e o servidor usa o que vier. Um programa antigo que receba o 5 só ignora.",
              },
              {
                text: "Trocar o nome do campo 4 para `temp_mili` e avisar a equipe do servidor",
                correct: false,
                feedback:
                  "O nome não viaja. A placa antiga manda 2450 no campo 4, e o servidor lê 2450 milésimos: 2,45 °C, sem erro nenhum.",
              },
              {
                text: "Apagar `temp_centi` e dar o número 4, que ficou livre, ao campo novo",
                correct: false,
                feedback:
                  "É o mesmo defeito com outro nome. Ao apagar um campo, reserve o número com `reserved 4;` para ninguém usar de novo.",
              },
              {
                text: "Pôr o campo novo no começo e somar 1 ao número de todos os outros",
                correct: false,
                feedback:
                  "Para as placas antigas, cada valor cairia no campo do vizinho. A ordem no arquivo não importa, e os números não mudam nunca.",
              },
            ],
            hints: ["O que viaja na mensagem: o nome do campo ou o número?"],
            explain:
              "O pior defeito de formato é o que não dá erro: 2,45 °C é um valor possível, e o gráfico só fica estranho. Trate o número do campo como um pino de conector. Pode sobrar pino, pode entrar pino novo, e nenhum troca de função.",
          },
        },
      ],
    },
    {
      id: "a-tabela-que-recusa",
      title: "A tabela que recusa",
      covers: [
        "apis-e-bancos-de-dados--contratos-e-validacao",
        "apis-e-bancos-de-dados--transacoes-e-sql-injection",
      ],
      blocks: [
        {
          k: "texto",
          text: "O contrato da API diz o que ela aceita e o que responde. O FastAPI escreve esse contrato sozinho, no formato OpenAPI, a partir da classe do primeiro capítulo, e a página de teste vem junto, em `/docs`. Os erros também fazem parte: sempre no mesmo formato, dizendo que campo está errado, para o firmware poder registrar algo útil. Mas a API não é a única porta. Um script de importação, um colega com pressa ou uma versão antiga também gravam. As regras que nunca podem ser quebradas ficam no banco.",
        },
        {
          k: "lista",
          items: [
            "`PRIMARY KEY` identifica a linha. `UNIQUE` proíbe repetição, até de uma combinação: `UNIQUE (a, b)`.",
            "`NOT NULL` exige valor. `CHECK (condição)` exige que a conta feche.",
            "`REFERENCES` só aceita quem existe na outra tabela.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "a-tabela-de-leituras",
            title: "A tabela de leituras",
            level: "pratica",
            prompt:
              "Complete a tabela `leitura` para que o banco recuse o que estragou o gráfico:\n- as quatro colunas são obrigatórias;\n- `aparelho` aponta para a tabela `aparelho`;\n- o mesmo `numero` não se repete no mesmo aparelho, mas pode existir em outro;\n- `quando` é de 2026 em diante. É um texto como `2026-03-10T14:32:00Z`;\n- `temp` vai de -40 a 85, com os dois incluídos.",
            setup: `CREATE TABLE aparelho (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
INSERT INTO aparelho VALUES (7, 'estufa norte'), (8, 'estufa sul');`,
            starter: `CREATE TABLE leitura (
  aparelho INTEGER,
  numero INTEGER,
  quando TEXT,
  temp REAL
);
`,
            solution: `CREATE TABLE leitura (
  aparelho INTEGER NOT NULL REFERENCES aparelho(id),
  numero INTEGER NOT NULL,
  quando TEXT NOT NULL CHECK (quando >= '2026-01-01'),
  temp REAL NOT NULL CHECK (temp BETWEEN -40 AND 85),
  UNIQUE (aparelho, numero)
);
`,
            tests: [
              {
                name: "leituras boas entram, até as dos limites",
                hint: "-40 e 85 são válidos, e o primeiro segundo de 2026 também.",
                expr: "INSERT OR IGNORE INTO leitura (aparelho, numero, quando, temp) VALUES (7, 1, '2026-01-01T00:00:00Z', -40), (7, 2, '2026-03-10T14:32:00Z', 85); SELECT COUNT(*) FROM leitura",
                rows: [[2]],
              },
              {
                name: "a repetida não entra, e o mesmo número em outro aparelho entra",
                hint: "`UNIQUE` em `numero` sozinho proibiria o aparelho 8 de usar o número 1.",
                expr: "INSERT OR IGNORE INTO leitura (aparelho, numero, quando, temp) VALUES (7, 1, '2026-03-10T14:32:00Z', 24.5), (7, 1, '2026-03-10T14:32:09Z', 24.5), (8, 1, '2026-03-10T14:32:00Z', 22.0); SELECT aparelho, numero FROM leitura",
                rows: [
                  [7, 1],
                  [8, 1],
                ],
              },
              {
                name: "1970 não entra",
                expr: "INSERT OR IGNORE INTO leitura (aparelho, numero, quando, temp) VALUES (7, 3, '1970-01-01T00:00:09Z', 24.5), (7, 4, '2025-12-31T23:59:59Z', 24.5); SELECT COUNT(*) FROM leitura",
                rows: [[0]],
              },
              {
                name: "o ano que vem também entra",
                hint: "De 2026 em diante, e não só em 2026.",
                expr: "INSERT OR IGNORE INTO leitura (aparelho, numero, quando, temp) VALUES (7, 9, '2027-01-01T00:00:00Z', 20); SELECT COUNT(*) FROM leitura",
                rows: [[1]],
              },
              {
                name: "temperatura impossível não entra",
                expr: "INSERT OR IGNORE INTO leitura (aparelho, numero, quando, temp) VALUES (7, 5, '2026-03-10T14:32:00Z', -127), (7, 6, '2026-03-10T14:32:00Z', 85.5); SELECT COUNT(*) FROM leitura",
                rows: [[0]],
              },
              {
                name: "nenhuma coluna fica vazia",
                hint: "Um `CHECK` com valor vazio passa. Quem exige valor é o `NOT NULL`.",
                expr: "INSERT OR IGNORE INTO leitura (aparelho, numero, quando, temp) VALUES (NULL, 1, '2026-03-10T14:32:00Z', 24.5), (7, NULL, '2026-03-10T14:32:00Z', 24.5), (7, 2, NULL, 24.5), (7, 3, '2026-03-10T14:32:00Z', NULL); SELECT COUNT(*) FROM leitura",
                rows: [[0]],
              },
              {
                name: "`aparelho` aponta para a tabela certa",
                expr: 'SELECT "table", "from", COALESCE("to", \'id\') FROM pragma_foreign_key_list(\'leitura\')',
                rows: [["aparelho", "aparelho", "id"]],
              },
            ],
            hints: [
              "As regras de uma coluna vão na linha dela. A que envolve duas vai numa linha só, no fim.",
              "Textos nesse formato se comparam como datas: `CHECK (quando >= '2026-01-01')`.",
              "`temp REAL NOT NULL CHECK (temp BETWEEN -40 AND 85)`",
            ],
            explain:
              "Agora o reenvio é inofensivo, venha de onde vier. No PostgreSQL, use `timestamptz` para o tempo, que já recusa texto torto. Mudou a tabela com o sistema no ar? Escreva a mudança num arquivo numerado e guarde no Git: é a migração, e ela roda igual no seu computador e no servidor.",
          },
        },
        {
          k: "texto",
          text: "Várias gravações que só fazem sentido juntas vão numa transação: ou entram todas, ou nenhuma, e o que foi confirmado sobrevive à queda de energia. As garantias têm uma sigla, ACID: tudo ou nada, regras sempre respeitadas, uma transação não vê a outra pela metade, e o que foi gravado fica. Pense numa placa trocada: encerrar a antiga e cadastrar a nova. Se a luz cai entre os dois comandos, sem transação sobram duas ativas, ou nenhuma. É o que faz o `with banco:` da API, e também o que torna rápido gravar 60 leituras de uma vez, com uma ida ao disco só. E repare nos `?` daquele `INSERT`. O valor segue separado do comando, e o banco nunca o lê como SQL. Montar o comando colando texto abre a porta para a injeção, que você vai ver no capítulo 7.",
        },
      ],
    },
    {
      id: "pergunte-ao-banco",
      title: "Pergunte ao banco",
      covers: ["apis-e-bancos-de-dados--sql-essencial", "apis-e-bancos-de-dados--series-temporais"],
      blocks: [
        {
          k: "texto",
          text: "O `JOIN` junta tabelas pela chave: a leitura guarda só o número do aparelho, e o nome vem da outra. O `GROUP BY` faz um monte para cada valor, e `AVG`, `MAX` e `COUNT` resumem cada monte. O `WHERE` filtra linhas antes de agrupar, e o `HAVING` filtra os montes prontos. Um detalhe importa aqui: o `JOIN` comum esconde quem não tem par. O `LEFT JOIN` mantém todos da esquerda, com `NULL` no que falta.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Aparelhos com três leituras ou mais no dia, e a maior temperatura de cada um",
          code: `SELECT a.nome, COUNT(*) AS quantas, MAX(l.temp) AS maior
FROM leitura l
JOIN aparelho a ON a.id = l.aparelho
WHERE l.quando >= '2026-03-10'
GROUP BY a.id
HAVING COUNT(*) >= 3;`,
          notes: [
            { from: 4, text: "Antes de agrupar: escolhe as linhas." },
            {
              from: 5,
              text: "Um monte por aparelho. Pelo `id`, porque dois podem ter o mesmo nome.",
            },
            { from: 6, text: "Depois de agrupar: escolhe os montes." },
          ],
          output: "nome|quantas|maior\nestufa norte|3|21.0",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "quem-ficou-mudo",
            title: "Quem ficou mudo?",
            level: "pratica",
            prompt:
              "Liste o nome de cada aparelho sem leitura desde `2026-03-10T06:00:00Z` e o instante da última que ele mandou. Quem nunca mandou nada também entra, com `NULL`. Uma leitura exatamente às 6h conta como sinal de vida.",
            setup: `CREATE TABLE aparelho (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE leitura (
  aparelho INTEGER NOT NULL REFERENCES aparelho(id),
  numero INTEGER NOT NULL,
  quando TEXT NOT NULL,
  temp REAL NOT NULL,
  UNIQUE (aparelho, numero)
);
INSERT INTO aparelho VALUES (7, 'estufa norte'), (8, 'estufa sul'), (9, 'viveiro');
INSERT INTO leitura VALUES
  (7, 1, '2026-03-10T02:50:00Z', 18.5),
  (7, 2, '2026-03-10T06:20:00Z', 19.0),
  (8, 1, '2026-03-10T02:40:00Z', 17.5),
  (8, 2, '2026-03-10T03:10:00Z', 17.0);`,
            starter: `SELECT a.nome, MAX(l.quando) AS ultima
FROM aparelho a
JOIN leitura l ON l.aparelho = a.id
WHERE l.quando < '2026-03-10T06:00:00Z'
GROUP BY a.id;
`,
            solution: `SELECT a.nome, MAX(l.quando) AS ultima
FROM aparelho a
LEFT JOIN leitura l ON l.aparelho = a.id
GROUP BY a.id
HAVING MAX(l.quando) IS NULL OR MAX(l.quando) < '2026-03-10T06:00:00Z';
`,
            tests: [
              {
                name: "estufa sul parou às 3h10, e o viveiro nunca falou",
                hint: "A estufa norte tem leitura velha e leitura nova. Olhe a última, e não qualquer uma.",
                rows: [
                  ["estufa sul", "2026-03-10T03:10:00Z"],
                  ["viveiro", null],
                ],
              },
              {
                name: "o viveiro manda a primeira leitura, às 6h em ponto",
                stdin:
                  "INSERT INTO leitura VALUES (9, 1, '2026-03-10T06:00:00Z', 20.0); INSERT INTO aparelho VALUES (10, 'estufa sul')",
                rows: [
                  ["estufa sul", "2026-03-10T03:10:00Z"],
                  ["estufa sul", null],
                ],
              },
            ],
            hints: [
              "Para manter quem não tem leitura, troque o `JOIN` por `LEFT JOIN`.",
              "A condição é sobre a última de cada monte, então vai no `HAVING`, e não no `WHERE`.",
            ],
            explain:
              "Eis a terceira estranheza: o sensor que não aparece. Um relatório feito com `JOIN` comum só fala de quem falou, e o defeito mais grave fica invisível. Agende essa consulta e receba um aviso. É a diferença entre descobrir de manhã e descobrir na colheita.",
          },
        },
        {
          k: "texto",
          text: "Leituras formam uma série temporal: só crescem, e quase toda pergunta é um aparelho e um intervalo. O índice segue a pergunta: primeiro a coluna da igualdade, depois a do intervalo.",
        },
        {
          k: "terminal",
          title: "O plano da consulta, antes e depois do índice",
          lines: [
            {
              cmd: "sqlite3 estufa.db \"EXPLAIN QUERY PLAN SELECT * FROM leitura WHERE aparelho = 7 AND quando >= '2026-03-10' ORDER BY quando\"",
            },
            {
              out: "QUERY PLAN\n|--SEARCH leitura USING INDEX sqlite_autoindex_leitura_1 (aparelho=?)\n`--USE TEMP B-TREE FOR ORDER BY",
            },
            { cmd: 'sqlite3 estufa.db "CREATE INDEX leitura_hist ON leitura (aparelho, quando)"' },
            {
              cmd: "sqlite3 estufa.db \"EXPLAIN QUERY PLAN SELECT * FROM leitura WHERE aparelho = 7 AND quando >= '2026-03-10' ORDER BY quando\"",
            },
            {
              out: "QUERY PLAN\n`--SEARCH leitura USING INDEX leitura_hist (aparelho=? AND quando>?)",
            },
          ],
        },
        {
          k: "texto",
          text: "Antes, o banco pegava tudo do aparelho e ordenava. Depois, vai direto ao trecho. Cada índice cobra um pouco em toda gravação, então crie os que as suas perguntas usam. Com os meses, ninguém olha segundo a segundo: guarde a média por hora para sempre e apague o detalhe antigo. Se nem assim couber, aí sim olhe um banco especializado em séries. Um SQLite no Pi ou um PostgreSQL no servidor vai muito mais longe do que se imagina.",
        },
        {
          k: "texto",
          text: "Esse resumo por período usa quatro peças. O `WITH` dá nome ao resultado de uma consulta, e a de baixo o usa como tabela. O `SELECT DISTINCT` junta as linhas iguais em tudo. O `strftime` escreve o instante no formato que você pedir: `%Y` ano, `%m` mês, `%d` dia, `%H` hora. E o `ROUND(x, 1)` devolve um número com uma casa. A tabela `bruta` do exemplo tem 20,0 no dia 9 e, no dia 10, 21,0 (a gravada duas vezes), 22,0 e 23,0.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A média de cada dia, numa tabela em que a leitura 2 foi gravada duas vezes",
          code: `WITH limpa AS (
  SELECT DISTINCT numero, quando, temp
  FROM bruta
)
SELECT strftime('%d/%m', quando) AS dia, ROUND(AVG(temp), 1) AS media, COUNT(*) AS quantas
FROM limpa
GROUP BY dia;`,
          notes: [
            { from: 1, to: 4, text: "Primeiro a limpeza, com um nome." },
            { from: 5, text: "Depois a conta. Sem a limpeza, a média do dia 10 daria 21,8." },
          ],
          output: "dia|media|quantas\n09/03|20.0|1\n10/03|22.0|3",
        },
      ],
    },
    {
      id: "a-chave-de-cada-aparelho",
      title: "A chave de cada aparelho",
      covers: ["apis-e-bancos-de-dados--seguranca-de-api"],
      blocks: [
        {
          k: "texto",
          text: "Uma API aberta na internet é achada por robôs em pouco tempo. O mínimo é HTTPS sempre, com o certificado conferido pelo firmware, e uma chave por aparelho, nunca uma para a frota toda. Assim, a placa roubada perde o acesso sozinha. No banco, guarde só o resumo da chave. E limite quantos pedidos cada uma pode fazer: um firmware com defeito, num laço sem espera, derruba o servidor igual a um ataque.",
        },
        {
          k: "texto",
          text: "Provar quem é não basta. O primeiro item da lista de riscos de API da OWASP é outro: a chave vale, mas o servidor não confere se aquele dado é dela. A placa 7 pede as leituras da 8 e recebe. O defeito não aparece em teste, porque nos testes cada um pede o que é seu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-api-que-fala-demais",
            title: "A API que fala demais",
            level: "desafio",
            prompt:
              "Esta rota devolve as últimas leituras de um aparelho. O dono dela só testou com a própria chave, e funcionou. Marque a linha de cada defeito:\n- um segredo vai parar no log;\n- a conferência deixa passar a chave de outro aparelho;\n- um valor que vem de fora vira parte do comando SQL.",
            lang: "python",
            code: `@app.get("/v1/aparelhos/{aparelho}/leituras")
async def lista(aparelho: str, x_token: Annotated[str, Header()]):
    log.info("aparelho %s, token %s", aparelho, x_token)
    linha = banco.execute(
        "SELECT aparelho FROM token WHERE resumo = ?", (resumo(x_token),)
    ).fetchone()
    if linha is None:
        raise HTTPException(401)
    sql = f"SELECT quando, temp FROM leitura WHERE aparelho = '{aparelho}' LIMIT 100"
    return banco.execute(sql).fetchall()`,
            lines: [3, 7, 9],
            hints: [
              "A consulta do token está certa: usa `?` e procura pelo resumo.",
              "O `linha` traz o aparelho dono da chave. Alguém compara com o que foi pedido?",
            ],
            explain:
              "Rodando esta rota num banco de teste, a chave da placa 7 lê a 8. E um `aparelho` com o texto `x' OR 1=1 --` devolve as leituras de todas. Os consertos: tirar o token do log, comparar `linha[0]` com `aparelho` e responder 403, e passar o valor com `?`. Declarar `aparelho: int` também ajuda, mas não substitui o `?`.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "a-madrugada-por-hora",
    title: "A madrugada, hora a hora",
    level: "desafio",
    prompt:
      "Esta tabela é a antiga, sem regra nenhuma, e guarda a noite da abertura. Produza o relatório: nome do aparelho, hora no formato `2026-03-10 02:00`, média da temperatura, um número arredondado a uma casa com `ROUND`, e quantas leituras entraram na conta. Ordene por nome e hora.\n- Leitura repetida, com o mesmo `aparelho` e o mesmo `numero`, conta uma vez só. As cópias são idênticas.\n- Leitura anterior a 2026 fica de fora: a hora dela é desconhecida.\n- Temperatura -127 é o aviso de sensor solto, e não uma medida.\n- Hora sem leitura boa não aparece.",
    setup: `CREATE TABLE aparelho (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
CREATE TABLE leitura (aparelho INTEGER, numero INTEGER, quando TEXT, temp REAL);
INSERT INTO aparelho VALUES (7, 'estufa norte'), (8, 'estufa sul');
INSERT INTO leitura VALUES
  (7, 1, '2026-03-10T02:10:00Z', 18.0),
  (7, 2, '2026-03-10T02:40:00Z', 21.0),
  (7, 2, '2026-03-10T02:40:00Z', 21.0),
  (7, 2, '2026-03-10T02:40:00Z', 21.0),
  (7, 3, '1970-01-01T00:00:09Z', 30.0),
  (7, 4, '2026-03-10T03:05:00Z', 17.0),
  (7, 5, '2026-03-10T03:35:00Z', 17.4),
  (8, 1, '2026-03-10T02:15:00Z', -127.0),
  (8, 2, '2026-03-10T02:45:00Z', 16.5),
  (8, 3, '2026-03-10T03:15:00Z', -127.0);`,
    starter: `SELECT a.nome, l.quando AS hora, AVG(l.temp) AS media, COUNT(*) AS quantas
FROM leitura l
JOIN aparelho a ON a.id = l.aparelho
GROUP BY a.id, l.quando
ORDER BY a.nome, hora;
`,
    solution: `WITH boa AS (
  SELECT DISTINCT aparelho, numero, quando, temp
  FROM leitura
  WHERE quando >= '2026-01-01' AND temp <> -127
)
SELECT
  a.nome,
  strftime('%Y-%m-%d %H:00', b.quando) AS hora,
  ROUND(AVG(b.temp), 1) AS media,
  COUNT(*) AS quantas
FROM boa b
JOIN aparelho a ON a.id = b.aparelho
GROUP BY a.id, hora
ORDER BY a.nome, hora;
`,
    tests: [
      {
        name: "a noite da abertura",
        hint: "Na estufa norte, às 2h, a média é de 18 e 21, e não de 18, 21, 21 e 21.",
        rows: [
          ["estufa norte", "2026-03-10 02:00", 19.5, 2],
          ["estufa norte", "2026-03-10 03:00", 17.2, 2],
          ["estufa sul", "2026-03-10 02:00", 16.5, 1],
        ],
        ordered: true,
      },
      {
        name: "duas leituras diferentes com a mesma temperatura contam duas vezes",
        hint: "Tire as repetidas pelo número da leitura, e não pelo valor.",
        stdin:
          "DELETE FROM leitura; INSERT INTO leitura VALUES (8, 1, '2026-03-10T05:00:00Z', 20.0), (8, 2, '2026-03-10T05:10:00Z', 20.0), (8, 3, '2026-03-10T05:20:00Z', 23.0)",
        rows: [["estufa sul", "2026-03-10 05:00", 21, 3]],
        ordered: true,
      },
      {
        name: "a mesma hora em dois dias dá duas linhas, e o número 1 existe nos dois aparelhos",
        stdin:
          "DELETE FROM leitura; INSERT INTO leitura VALUES (8, 1, '2026-03-11T02:59:59Z', 10.0), (8, 1, '2026-03-11T02:59:59Z', 10.0), (7, 1, '2026-03-11T02:59:59Z', 10.0), (7, 9, '2026-03-10T02:00:00Z', 0.0), (7, 10, '1970-01-01T02:00:00Z', 50.0)",
        rows: [
          ["estufa norte", "2026-03-10 02:00", 0, 1],
          ["estufa norte", "2026-03-11 02:00", 10, 1],
          ["estufa sul", "2026-03-11 02:00", 10, 1],
        ],
        ordered: true,
      },
      {
        name: "abaixo de zero é medida, 2025 fica de fora, e o nome manda na ordem",
        hint: "O `viveiro` tem o menor número de aparelho e sai por último. A média de 20, 20 e 22 é 20,7, e a leitura de 2027 também conta.",
        stdin:
          "DELETE FROM leitura; INSERT INTO aparelho VALUES (6, 'viveiro'); INSERT INTO leitura VALUES (6, 1, '2026-03-10T05:00:00Z', -1.5), (7, 1, '2025-12-31T23:59:59Z', 9.0), (7, 2, '2026-03-10T05:00:00Z', 20.0), (7, 3, '2026-03-10T05:10:00Z', 20.0), (7, 4, '2026-03-10T05:20:00Z', 22.0), (7, 5, '2027-01-01T00:00:00Z', 8.0)",
        rows: [
          ["estufa norte", "2026-03-10 05:00", 20.7, 3],
          ["estufa norte", "2027-01-01 00:00", 8, 1],
          ["viveiro", "2026-03-10 05:00", -1.5, 1],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Resolva em duas etapas: primeiro uma lista limpa, com `WITH boa AS (…)`, depois o resumo.",
      "`SELECT DISTINCT aparelho, numero, quando, temp` junta as cópias idênticas.",
      "`strftime('%Y-%m-%d %H:00', quando)` corta os minutos. Agrupe por aparelho e por essa hora.",
    ],
    explain:
      "Limpar antes de resumir é a regra: depois do `AVG`, a leitura repetida já pesou três vezes, e ninguém percebe. No PostgreSQL, a hora sai com `date_trunc('hour', quando)`. A conta fecha a noite, mas o conserto de verdade é o dos capítulos 2 e 5: número único na leitura e tabela que recusa. Aí esta limpeza deixa de ser necessária.",
  },
  recap: [
    "Faixa dos 200 apaga, faixa dos 500 repete, pedido errado separa. Repetir tudo trava a fila.",
    "O aparelho repete sem medo quando cada leitura nasce com um número único.",
    "Espere dobrando, com teto e sorteio, para a frota não voltar toda junta.",
    "Acrescente campos, nunca mude o sentido dos que existem: sempre haverá placa antiga.",
    "Regra que não pode ser quebrada fica no banco. Valor que vem de fora vai com `?`.",
    "Uma chave por aparelho, e a conferência de que aquele dado é dele.",
  ],
};
