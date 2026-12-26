# ADR 0011 — Aula completa por tópico, carregada sob demanda, com prática corrigida no navegador

- Status: aceito (rascunho até a validação humana) · Data: 2026-12-25 · Substitui em parte: ADR 0006 e o item "Pacote único" do ADR 0010

## Contexto
O roadmap guiava bem, mas mandava a pessoa estudar em outro lugar: o tópico era um painel lateral com subtópicos e links. O pedido é aula de verdade dentro da plataforma, com página própria por tópico, desafios corrigidos pelo sistema e mapas mais limpos. São centenas de aulas: no pacote único (1,27 MB comprimido, 10 s até responder em 4G lento) não cabem.

## Decisão
- **Página dedicada.** `#topico-<id>` abre uma página inteira, não um painel. O endereço não muda, então link antigo continua valendo.
- **`import()` está liberado para aulas e motores.** Testado em 2026-12-25 no export real: chunks dinâmicos carregam em subcaminho e em iframe sandbox sem CORS, porque `relativize-lib` já troca a base dos chunks. Continua proibido usar `next/dynamic`, `next/link` e afins.
- **Aula é dado tipado** (`src/domain/lesson.ts`), um arquivo por tópico em `src/content/lessons/<área>/<fase>/`. Um chunk por fase. Índices gerados por `npm run lessons:index`.
- **Todo exercício executável é provado.** `src/content/lessons/testing.ts` roda, no motor de verdade, a solução (tem de passar), o ponto de partida (tem de falhar) e a saída mostrada nos exemplos.
- **E provado dos dois lados.** Três auditorias independentes de 31 aulas (122 achados, 19 graves) deram o mesmo diagnóstico: a explicação era boa, e a correção aprovava quem ignorava parte do enunciado ou reprovava quem acertou de outro jeito. Desde 2026-12-26, exercício de código, web, texto ou terminal traz `<id>.proofs.ts` ao lado da aula: respostas certas diferentes do gabarito, que passam, e erros de gente de verdade, que reprovam. As provas não vão para o site.
- **Motores** em `src/engines/`, baixados no primeiro uso:

  | Motor | Como | Por quê |
  |---|---|---|
  | Java | Interpretador próprio de um subconjunto, conferido contra o JDK | O `javac` para navegador que existe não declara licença |
  | Python | Pyodide (CPython em WebAssembly) | MicroPython recusa código Python válido (`[::-1]`, `Counter`, `dataclass`) |
  | SQL | sql.js (SQLite) | Banco real, pequeno |
  | JS e Web | O próprio navegador, em iframe isolado | É o ambiente real |
  | C | Interpretador próprio com placa simulada (GPIO, tempo virtual, ADC, UART) | Compilador em WebAssembly pesa dezenas de MB e não simula a placa |
  | Terminal | Shell e utilitários próprios sobre arquivos em memória | Determinístico, começa na hora, confere o estado final |
  | Bancada | Contas de circuito, sinal e registrador | Fórmula exata e conferível |

- **"Não suportado" nunca é "errado".** Se o código usa algo que o motor não simula, a tela diz isso e a pessoa não perde nada.
- **Estado continua `version: 2`**, com o campo opcional `lessons` (exercícios resolvidos por tópico). Ao gravar e ao exportar, cada aula vai também copiada em `orphaned.topics["aula:<tópico>"]`: uma versão antiga do site descarta `lessons`, mas preserva `orphaned`, e a versão nova devolve tudo ao lugar. Rascunho de código fica em outra chave, com limite, fora da exportação. Id de exercício é id salvo: nunca muda (ADR 0004).
- **Mapa por área.** Cada área desenha a rota do seu jeito, com um personagem próprio. Em repouso o mapa mostra só número, título e estado; o resto aparece ao abrir a fase.

## Consequências
- O texto da aula e o do tópico precisam concordar: a aula cobre cada subtópico em exatamente um capítulo, e o teste cobra.
- CSP do host precisa aceitar `wasm-unsafe-eval` para Python e SQL. Sem isso, esses exercícios aparecem como indisponíveis e o resto da aula funciona.
- Interpretador próprio pode divergir do real. Java é comparado com o JDK 21, C com o gcc e o terminal com o `bash`, por scripts do repositório; o que não dá para comparar aqui (`systemctl`, `apt`, `ufw`) está dito em `docs/motores/terminal.md`.
- Num iframe sandbox sem CORS, o Python não carrega (o arquivo `.wasm` exige CORS). Mesma regra: indisponível, não errado.
