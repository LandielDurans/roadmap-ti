import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS_AMPLIACAO: Project[] = [
  defineProject("ia-p09-skill-cirurgica-medida", {
    summary:
      "Escolher um procedimento que se repete no seu Claude Code, escrever uma skill com um trabalho só e provar com números próprios o que mudou em acerto, tokens, voltas e tempo. Vale terminar com `não compensa`, desde que a medida mostre isso.",
    extraTopicIds: ["ia-skill-gatilho-e-descricao", "ia-skill-scripts-e-referencias"],
    components: [
      "Claude Code com acesso à sua conta e `claude -p` funcionando no terminal",
      "Repositório de teste pequeno e fictício, com o cenário que a skill resolve e pelo menos uma armadilha",
      "Pasta da skill com `SKILL.md`, um script para o passo determinístico e uma referência lida sob condição",
      "De 6 a 10 casos em arquivo de texto, com 2 reservados que só rodam no fim",
      "Roteiro em Python, só com a biblioteca padrão, que roda os braços, guarda as saídas e soma as medidas",
    ],
    withoutHardware:
      "Basta um computador com terminal, Git, Python e o Claude Code. As execuções consomem o seu uso, então calcule antes. Conta completa: casos x rodadas x 3 braços (sem, com, cortada) + frases x 3. A linha de base já é o braço sem skill: não rode duas vezes. Comece com 3 casos e 3 rodadas em um modelo menor e só amplie quando o roteiro estiver certo. Sem o Claude Code, faça à mão no app: conversas novas, com a skill ligada e desligada, anotando acerto e tempo; tokens e voltas ficam de fora, e o relatório diz isso.",
    architecture: [
      "Linha de base antes da skill: os casos rodam sem ela, e as falhas observadas viram a lista do que a skill precisa ensinar.",
      `Skill em camadas: descrição testada, corpo que cabe numa tela, script com ajuda e códigos de saída, referência com condição de leitura. No Claude Code, chame o script por \`python3 "\${CLAUDE_SKILL_DIR}/scripts/nome.py"\` e repita o comando em \`allowed-tools\`, como \`Bash(python3 "\${CLAUDE_SKILL_DIR}/scripts/nome.py" *)\`: cada cópia do repositório fica num caminho diferente, e regra com caminho fixo não casa.`,
      "Medição em braços iguais: sessão nova, cópia limpa do repositório, mesmo modelo, esforço e permissões, liberando o que a tarefa pediria sem a skill; `skillOverrides` desliga a skill no segundo braço e a ordem alterna a cada rodada.",
      "Correção em duas partes: critérios que código decide, com evidência gravada, e leitura humana de textos embaralhados.",
      "Relatório gerado a partir dos arquivos de medida, caso a caso, com mediana, faixa, taxa de acionamento, negações de permissão e custo estimado por rodada aprovada.",
    ],
    deliverables: [
      {
        id: "linha-de-base",
        text: "Relatório da linha de base: casos, critérios escritos antes de rodar, resultado sem a skill e a lista de falhas que justifica criá-la.",
      },
      {
        id: "pasta-da-skill",
        text: "Pasta da skill validada com `claude plugin validate --strict` e com os nomes dos campos conferidos na tabela oficial, mais uma tabela que liga cada linha do corpo à falha que ela evita.",
      },
      {
        id: "teste-de-acionamento",
        text: "Teste de acionamento com pelo menos 16 frases, metade delas quase acertos que não devem acionar, três rodadas cada, com as outras skills ligadas.",
      },
      {
        id: "medidas-antes-e-depois",
        text: "Medidas brutas em JSON e tabela com e sem a skill: aprovadas, tokens de entrada nova, de cache e de saída, voltas e tempo, com mediana e faixa de pelo menos três rodadas por caso.",
      },
      {
        id: "versao-cortada",
        text: "Segunda versão da skill, com pelo menos um terço do corpo removido ou movido para script ou referência, medida contra a primeira nos mesmos casos.",
      },
      {
        id: "decisao-e-regressao",
        text: "Página de decisão (manter, cortar ou apagar) com o resultado dos casos reservados e o comando único que repete toda a avaliação quando o modelo mudar.",
      },
    ],
    proves:
      "Que você sabe transformar um erro repetido em instrução curta, isolar o efeito dela com um experimento honesto e decidir por medida, inclusive contra a própria ideia. É a diferença entre dizer que usa IA bem e mostrar.",
    stretchGoals: [
      "Repetir a avaliação em dois modelos e em dois níveis de esforço, e escolher a combinação pelo custo estimado por tarefa aprovada.",
      "Rodar os casos em integração contínua a cada mudança na pasta da skill, com limite de execuções.",
      "Empacotar como plugin, converter os casos para `claude plugin eval` e comparar o relatório dele com o seu.",
      "Entregar a skill a um colega sem explicação e medir se ele chega ao mesmo resultado.",
    ],
    safety:
      "Use dados fictícios no repositório de teste e a menor lista de ferramentas liberadas que a tarefa exige. Rode com `--permission-mode dontAsk`, numa cópia descartável, e nunca com acesso a produção. Leia por inteiro qualquer skill de terceiros antes de colocá-la na comparação.",
  }),
];
