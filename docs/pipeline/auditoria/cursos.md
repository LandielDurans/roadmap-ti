# Auditoria: catálogo de cursos e certificações (2026-12-25)

**Resumo.** Li os 94 itens; 89 foram conferidos na página de quem oferece e 5 só em parte. Nenhum link morto e nenhum item inventado. O padrão de erro é a ressalva que omite o limite principal: prazo de acesso, modalidade, pré-requisito ou prova que vai mudar. Há 1 🔴, 18 🟡 e 1 ⚪, todos corrigíveis em texto, `topicIds`, `level` ou URL.

## 1. Escopo auditado

- Arquivos lidos por inteiro:
  - `src/content/areas/ia/courses.ts` (34)
  - `src/content/areas/frontend/courses.ts` (20)
  - `src/content/areas/ciber/courses.ts` (26)
  - `src/content/areas/backend/courses.ts` (14)
- Contra o contrato `Course`, `linkPolicy.ts` e a seção CUR de `docs/pipeline/11-ampliacao.md`.
- **Links:** 92 dos 94 responderam 200. O TryHackMe deu 429 e abriu no navegador. O W3C bloqueia robô (403).
- **`topicIds`:** todos existem nos blueprints.
- **URLs repetidas entre áreas:** duas, `claude-platform-101` e `build-an-mcp-server`.
- **Preço no texto:** nenhum.
- Nada foi alterado no repositório.

## 2. Itens conferidos

"#n" remete ao achado da seção 3. "Parcial" está explicado na seção 5.

### IA

| id | Veredito | Link |
|---|---|---|
| ia-curso-ai-fluency | Ajustar #3 | https://academy.claude.com/courses/ai-fluency-framework-foundations |
| ia-curso-capacidades-e-limites | Ajustar #3 | https://academy.claude.com/courses/ai-capabilities-and-limitations |
| ia-curso-claude-no-dia-a-dia | Ajustar #3 | https://academy.claude.com/courses/claude-101 |
| ia-curso-claude-code-101 | Ajustar #3 | https://academy.claude.com/courses/claude-code-101 |
| ia-curso-agent-skills | Ajustar #3 | https://academy.claude.com/courses/introduction-to-agent-skills |
| ia-curso-claude-platform-101 | Ajustar #3, #17 | https://academy.claude.com/courses/claude-platform-101 |
| ia-curso-microsoft-ia-generativa | OK | https://github.com/microsoft/generative-ai-for-beginners/blob/main/translations/pt-BR/README.md |
| ia-curso-servidor-mcp | OK (só em inglês mesmo) | https://academy.claude.com/courses/build-an-mcp-server |
| ia-curso-microsoft-mcp | OK | https://github.com/microsoft/mcp-for-beginners/blob/main/translations/pt-BR/README.md |
| ia-curso-hf-agentes | OK, certificado gratuito | https://huggingface.co/learn/agents-course/unit0/introduction |
| ia-curso-hf-contexto | OK | https://huggingface.co/learn/context-course/unit0/introduction |
| ia-curso-langgraph | OK | https://academy.langchain.com/courses/intro-to-langgraph |
| ia-curso-agentic-ai | OK | https://www.deeplearning.ai/courses/agentic-ai |
| ia-curso-llm-zoomcamp | OK (turma de 2026 já encerrou; a ressalva cobre) | https://datatalks.club/courses/llm-zoomcamp |
| ia-curso-neo4j-genai | OK (pré-requisito e chave OpenAI confirmados) | https://graphacademy.neo4j.com/courses/genai-fundamentals |
| ia-curso-evals | Ajustar #3 | https://academy.claude.com/courses/introduction-to-evals |
| ia-curso-python-dsa | OK, certificado gratuito | https://www.datascienceacademy.com.br/course/fundamentos-de-linguagem-python-do-basico-a-aplicacoes-de-ia |
| ia-curso-google-ml | OK | https://developers.google.com/machine-learning/crash-course?hl=pt-br |
| ia-curso-cs50-ai | Ajustar #18 | https://cs50.harvard.edu/ai/faqs/ |
| ia-curso-ml-specialization | OK | https://www.deeplearning.ai/specializations/machine-learning |
| ia-curso-fastai | OK | https://course.fast.ai/ |
| ia-curso-karpathy | OK | https://karpathy.ai/zero-to-hero.html |
| ia-curso-hf-llm | Ajustar #20 | https://huggingface.co/learn/llm-course/chapter1/1 |
| ia-curso-hf-treinar-agentes | Ajustar #12 | https://huggingface.co/learn/training-agents-course/unit0/introduction |
| ia-curso-nanochat | OK | https://github.com/karpathy/nanochat |
| ia-curso-cs336 | OK | https://cs336.stanford.edu/ |
| ia-curso-mit-ia-eficiente | **Errado** #2 | https://hanlab.mit.edu/courses/2026-fall-65940 |
| ia-cert-azure-ai-901 | OK (roteiros gratuitos e pt-BR confirmados) | https://learn.microsoft.com/pt-br/credentials/certifications/azure-ai-fundamentals/ |
| ia-cert-aws-ai-practitioner | OK | https://aws.amazon.com/pt/certification/certified-ai-practitioner/ |
| ia-cert-claude | OK (só parceiros, 12 meses, inglês e japonês) | https://anthropic-partners.skilljar.com/page/faq-certifications |
| ia-formacao-alura-agentes | OK | https://www.alura.com.br/carreiras/engenharia-de-ia |
| ia-formacao-utfpr-ia-generativa | Ajustar #10 | https://www.utfpr.edu.br/cursos/especializacao/ct/inteligencia-artificial-generativa-aplicada |
| ia-formacao-fiap-ia-para-devs | Ajustar #10 | https://postech.fiap.com.br/curso/ia-para-devs |
| ia-formacao-ufg-bacharelado | OK ("sem mensalidade" é inferência correta: a universidade é federal, mas a página não diz) | https://inf.ufg.br/p/44958-inteligencia-artificial |

### Front-end

| id | Veredito | Link |
|---|---|---|
| fe-curso-html-css-curso-em-video | OK | https://www.cursoemvideo.com/curso/html5-css3-modulo1/ |
| fe-curso-mdn-curriculum | OK | https://developer.mozilla.org/en-US/curriculum/ |
| fe-curso-freecodecamp-web-design | OK (cursos antigos estão mesmo no arquivo) | https://www.freecodecamp.org/learn/archive |
| fe-curso-css-web-dev | Parcial | https://web.dev/learn/css?hl=pt-br |
| fe-curso-javascript-curso-em-video | OK | https://www.cursoemvideo.com/curso/javascript/ |
| fe-curso-odin-javascript | OK (o FAQ confirma: gratuito e sem certificado) | https://www.theodinproject.com/paths/full-stack-javascript |
| fe-curso-react-rocketseat | OK | https://www.rocketseat.com.br/produtos/desenvolvimento/react-2025 |
| fe-formacao-react-alura | OK | https://www.alura.com.br/carreiras/desenvolvimento-frontend-react |
| fe-curso-full-stack-open | OK, certificado gratuito | https://fullstackopen.com/en/ |
| fe-curso-nextjs-foundations | OK (a página diz "free") | https://nextjs.org/learn/dashboard-app |
| fe-curso-epic-react | OK | https://www.epicreact.dev/ |
| fe-curso-desempenho-web-dev | OK (`hl=pt-br` devolve o curso em inglês) | https://web.dev/learn/performance |
| fe-curso-ai-sdk-vercel | OK (a aula abre sem login; a página não escreve "gratuito") | https://vercel.com/academy/ai-sdk |
| fe-curso-claude-code-em-acao | Ajustar #3 | https://academy.claude.com/courses/claude-code-in-action |
| fe-curso-ia-no-trabalho-criativo | Ajustar #3 | https://academy.claude.com/courses/ai-fluency-for-creative-work |
| fe-curso-acessibilidade-w3c | Parcial, sem erro visto | https://www.edx.org/learn/web-accessibility/the-world-wide-web-consortium-w3c-introduction-to-web-accessibility |
| fe-curso-figma-iniciantes | OK | https://help.figma.com/hc/en-us/articles/30848209492887-Course-overview-Figma-Design-for-beginners-2025 |
| fe-curso-ui-design-origamid | Parcial ("aulas de 2022" não confirmado) | https://www.origamid.com/curso/ui-design-para-iniciantes/ |
| fe-curso-ux-google | OK | https://grow.google/certificates/ux-design/ |
| fe-curso-threejs-journey | Ajustar #13 | https://threejs-journey.com/ |

### Cibersegurança

| id | Veredito | Link |
|---|---|---|
| cs-curso-portswigger-web-security-academy | Parcial | https://portswigger.net/web-security |
| cs-cert-burp-suite-certified-practitioner | Ajustar #20 | https://portswigger.net/web-security/certification |
| cs-curso-pwn-college | OK | https://pwn.college/ |
| cs-curso-opensecuritytraining2 | Parcial | https://p.ost2.fyi/ |
| cs-curso-cryptohack | OK | https://cryptohack.org/courses/ |
| cs-formacao-hackers-do-bem | **Bloquear** #1 | https://hackersdobem.org.br/formacao |
| cs-curso-solyd-introducao-ao-hacking-e-pentest | OK, gratuito com certificado | https://solyd.com.br/p/introducao-ao-hacking-e-pentest-3/ |
| cs-formacao-evg-privacidade-e-seguranca-da-informacao | OK | https://www.escolavirtual.gov.br/programa/246 |
| cs-curso-openssf-desenvolvimento-seguro | OK, certificado gratuito | https://openssf.org/training/courses/ |
| cs-curso-mitre-attack-training | OK | https://attack.mitre.org/resources/learn-more-about-attack/training/ |
| cs-curso-microsoft-ai-red-teaming-101 | OK | https://learn.microsoft.com/en-us/security/ai-red-team/training |
| cs-curso-cisa-ics-ot | OK (regra do e-mail confirmada) | https://www.cisa.gov/resources-tools/programs/industrial-control-systems-and-operational-technology-cybersecurity-training |
| cs-curso-pwned-labs | OK | https://pwnedlabs.io/ |
| cs-curso-tryhackme-soc-level-1 | OK | https://tryhackme.com/path/outline/soclevel1 |
| cs-cert-htb-cpts | Ajustar #5 | https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist |
| cs-cert-htb-cdsa | Ajustar #5 | https://academy.hackthebox.com/preview/certifications/htb-certified-defensive-security-analyst |
| cs-cert-htb-coae | Ajustar #5 | https://academy.hackthebox.com/preview/certifications/htb-certified-offensive-ai-expert |
| cs-cert-offsec-oscp | Ajustar #4 | https://www.offsec.com/courses/pen-200/ |
| cs-cert-tcm-pnpt | OK | https://certifications.tcm-sec.com/pnpt/ |
| cs-cert-altered-security-crtp | Ajustar #6 | https://www.alteredsecurity.com/adlab |
| cs-curso-zero-point-red-team-ops | OK | https://www.zeropointsecurity.co.uk/course/red-team-ops |
| cs-cert-comptia-security-plus | Ajustar #7 | https://www.comptia.org/en-us/certifications/security/ |
| cs-cert-isc2-cissp | Ajustar #8 | https://www.isc2.org/certifications/cissp |
| cs-cert-microsoft-sc-200 | Ajustar #8 | https://learn.microsoft.com/pt-br/credentials/certifications/security-operations-analyst/ |
| cs-cert-cks-kubernetes | Ajustar #9 | https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/ |
| cs-curso-esr-analise-forense | Ajustar #11 | https://esr.rnp.br/curso/analise-forense-seg3/ |

### Back-end

| id | Veredito | Link |
|---|---|---|
| be-curso-mooc-fi-java-programming | OK (marcado como "legacy", como diz a ressalva) | https://java-programming.mooc.fi/ |
| be-curso-curso-em-video-java-basico | Ajustar #15 | https://www.cursoemvideo.com/curso/java-basico/ |
| be-curso-devdojo-maratona-java | OK no texto; ver #19 | https://devdojo.academy/certification.html |
| be-curso-dev-java-tutoriais | OK | https://dev.java/learn/ |
| be-curso-spring-academy | Ajustar #16 | https://spring.academy/courses |
| be-curso-devsuperior-java-spring-professional | Ajustar #14 | https://devsuperior.com.br/curso-java-spring-professional |
| be-cert-oracle-java-se-developer-professional | OK (50 questões, 120 min, 68%); ver #20 | https://dev.java/learn/validate/java-cert-overview/ |
| be-curso-crunchy-data-postgres | OK (abre sem cadastro) | https://www.crunchydata.com/developers/tutorials |
| be-curso-confluent-developer-kafka | OK | https://developer.confluent.io/courses/ |
| be-curso-docker-primeiros-conteineres | OK no texto; URL redireciona, #20 | https://docs.docker.com/learn/paths/get-started-with-docker-containers/ |
| be-curso-linux-foundation-introducao-a-kubernetes | Ajustar #18 | https://training.linuxfoundation.org/training/introduction-to-kubernetes/ |
| be-curso-claude-platform-101 | Ajustar #3, #17 | https://academy.claude.com/courses/claude-platform-101 |
| be-curso-claude-build-an-mcp-server | OK | https://academy.claude.com/courses/build-an-mcp-server |
| be-curso-microsoft-langchain4j-para-iniciantes | OK | https://github.com/microsoft/LangChain4j-for-Beginners |

## 3. Achados

Os caminhos são relativos a `src/content/areas/`.

| # | Sev. | Onde | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|---|
| 1 | 🔴 | `ciber/courses.ts:144` (e focus 140) | O item apresenta a trilha completa, mas as duas etapas avançadas estão encerradas hoje. "As turmas abrem em ciclos" esconde isso de quem vai investir 144 horas para chegar nelas. | https://hackersdobem.org.br/formacao mostra "Fundamental - Turmas finalizadas" e "Especializado - Turmas finalizadas"; só Nivelamento e Básico estão "em andamento". A última onda começou em fevereiro e maio de 2026. Não achei data de nova turma. | caveat: "Hoje só o Nivelamento e o Básico aparecem em andamento, no seu ritmo. O portal marca as turmas do Fundamental e do Especializado como finalizadas: conte com as duas primeiras etapas e trate as outras como possibilidade. Elas têm poucas vagas, aulas ao vivo e exigem aprovação e pontuação, conforme o manual do programa. Confira no portal se a inscrição está aberta." |
| 2 | 🟡 | `ia/courses.ts:579, 581, 590` | Fato falso: diz que a turma de 2024 é "a mais recente publicada". | A turma de 2026 está no ar, com slides, vídeos e cinco laboratórios: https://hanlab.mit.edu/courses/2026-fall-65940 | title: "6.5940: TinyML and Efficient AI Computing". url: `https://hanlab.mit.edu/courses/2026-fall-65940`. caveat: "Slides e vídeos são da turma do segundo semestre de 2026. É disciplina de doutorado: pede arquitetura de computadores e aprendizado de máquina antes. Em inglês, sem correção nem certificado para quem é de fora." |
| 3 | 🟡 | `ia/courses.ts:35, 58, 80, 102, 124, 149, 369`; `frontend/courses.ts:314, 331`; `backend/courses.ts:266` | "Só em inglês" é falso nos cursos da Claude Academy. Para quem lê português, a versão em espanhol muda a decisão. | Há versões oficiais em espanhol e outros idiomas, com aula e transcrição traduzidas: https://academy.claude.com/es/courses/claude-101/what-is-claude . pt-BR dá 404. | Nas 10 linhas, trocar "Só em inglês" (ou "Em inglês") por "Sem versão em português (há em espanhol)". Não mexer em `ia:197` e `backend:288`: esse curso só existe em inglês. |
| 4 | 🟡 | `ciber/courses.ts:422` | Omite o limite que decide a compra: prazo de acesso e número de tentativas. | https://www.offsec.com/courses/pen-200/ : o pacote do curso dá 90 dias e uma tentativa; o plano anual, um ano e duas; a prova também é vendida sozinha. | Inserir após "Só em inglês.": "Antes de comprar, compare os pacotes: o do curso dá 90 dias de acesso e uma tentativa; o anual, um ano e duas; e dá para comprar só a prova." |
| 5 | 🟡 | `ciber/courses.ts:349, 374, 399` | "Duas tentativas" esconde como se perde a segunda. O COAE nem cita voucher nem trilha obrigatória. | Nas três páginas: sem relatório no prazo, o voucher expira e não há segunda tentativa; depois do retorno, há 14 dias para recomeçar. Ex.: https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist | Acrescentar nas três: "Sem entregar o relatório no prazo, você perde também a segunda tentativa; depois do retorno do avaliador, há 14 dias para recomeçar. O acesso à trilha é pago à parte do voucher, e um plano anual pode incluí-lo." No COAE, antes disso: "É preciso concluir a trilha AI Red Teamer; o voucher dá duas tentativas e expira em um ano." |
| 6 | 🟡 | `ciber/courses.ts:470` | Omite o prazo do laboratório e que só uma tentativa está incluída. | https://www.alteredsecurity.com/adlab : acesso de 30, 60 ou 90 dias, uma tentativa; nova tentativa é comprada. | Acrescentar: "O acesso ao laboratório é vendido por 30, 60 ou 90 dias, com uma tentativa de prova; repetir é pago à parte. Só ative quando tiver tempo livre." |
| 7 | 🟡 | `ciber/courses.ts:516` | Correto, mas vago: não diz qual versão está em português nem até quando. | V8 (SY0-801), de novembro de 2026, só em inglês: https://www.comptia.org/en-us/certifications/security/v8/ . V7 (SY0-701) em português até 13/08/2027: https://www.comptia.org/en-us/certifications/security/v7/ | Trocar a primeira frase por: "Há duas versões no ar: a nova (SY0-801) só em inglês, e a anterior (SY0-701), que segue em português até 13 de agosto de 2027. Escolha a versão antes de comprar material, porque o conteúdo muda." |
| 8 | 🟡 | `ciber/courses.ts:539, 562` | Duas provas têm mudança com data marcada, e a ressalva não avisa. | CISSP, novo conteúdo em 15/04/2027: https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline . SC-200, em inglês, em 19/01/2027: https://learn.microsoft.com/pt-br/credentials/certifications/security-operations-analyst/ | CISSP, acrescentar: "O conteúdo da prova muda em 15 de abril de 2027: confira se o seu material segue a versão da data em que vai fazer." SC-200, acrescentar: "A prova em inglês muda em 19 de janeiro de 2027, e a em português, cerca de oito semanas depois." |
| 9 | 🟡 | `ciber/courses.ts:586` | "Só em inglês" é falso, e falta a validade curta. | Inglês, chinês simplificado e japonês: https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks . A certificação vale 2 anos. | Início: "Sem versão em português e com pré-requisito formal: é preciso ter sido aprovado antes no exame de administrador (CKA). A certificação vale só dois anos." Manter o resto. |
| 10 | 🟡 | `ia/courses.ts:727, 702` | FIAP: manda "perguntar sobre requisitos", mas o principal está publicado e elimina muita gente. UTFPR: especialização não dá diploma. | "É necessário ter graduação completa, com colação de grau… Cursos de formação específica ou sequenciais não habilitam": https://postech.fiap.com.br/curso/ia-para-devs | FIAP: "É paga, cobre muita ferramenta em pouco tempo e exige graduação completa, com colação de grau: curso sequencial ou de formação específica não serve. Abre por turma: compare o programa com o roadmap e pergunte sobre suporte, reajuste do parcelamento longo e cancelamento antes de se inscrever." UTFPR: trocar "professor e diploma" por "professor e certificado de especialista". |
| 11 | 🟡 | `ciber/courses.ts:609` | Diz "modalidade definida no calendário", mas o curso é presencial e está sem turma. | https://esr.rnp.br/curso/analise-forense-seg3/ : "Modalidade: Presencial"; no formulário só há "Sem turma específica". | Trocar a primeira frase por: "É pago e presencial, e a página hoje só registra interesse, sem turma aberta: confirme cidade e data antes de planejar." |
| 12 | 🟡 | `ia/courses.ts:523` | "Com certificado próprio" ao lado de `gratuito` sugere certificado de graça. | O certificado exige enviar um modelo que você treinou, e o curso avisa que isso gasta créditos: https://huggingface.co/learn/training-agents-course/unit0/introduction | Trocar da segunda à penúltima frase por: "O que existe forma um bloco completo. Ler é gratuito, mas o certificado exige treinar e enviar um modelo, e o treino gasta créditos na plataforma." |
| 13 | 🟡 | `frontend/courses.ts:434, 438` | "Com uma trilha separada de WebGPU" parece incluída. É outro curso, vendido à parte ou em pacote. | https://threejs-journey.com/ | focus: terminar em "shaders e otimização." caveat, acrescentar: "O curso de WebGPU e TSL é vendido à parte ou em pacote." |
| 14 | 🟡 | `backend/courses.ts:147` | Omite que o acesso dura 1 ano e que renovar é pago. | "Prazo: 1 ano (renovação…)": https://devsuperior.com.br/curso-java-spring-professional | Trocar o início por: "É pago e o acesso dura um ano, com renovação paga: planeje o ritmo antes de comprar. As aulas seguem uma versão específica do Java e do Spring Boot, então confirme a API na documentação oficial." |
| 15 | 🟡 | `backend/courses.ts:55` | Ordem didática errada: manda ir do básico direto para coleções, Streams e Spring, pulando orientação a objetos, que o curso não ensina. | O programa termina em métodos. A mesma plataforma tem Java POO gratuito, com 30 aulas: https://www.cursoemvideo.com/curso/java-poo/ | Trocar o final por: "depois dele, faça o Java POO, gratuito na mesma plataforma, e só então vá para coleções, Streams e Spring." |
| 16 | 🟡 | `backend/courses.ts:120, 124, 125-131` | Falta o curso oficial e gratuito de Spring AI, justo na área "Java e IA". Falta avisar que a prova é antiga. A exigência de e-mail de trabalho ou escola não foi confirmada, e a regra CUR manda tirar. | "Spring AI Introduction" em https://spring.academy/courses . Prova sobre Boot 2.7 e Framework 5.3: https://spring.academy/faq | focus: terminar com "…versões do Boot e uma introdução ao Spring AI com RAG, ferramentas e MCP." topicIds: incluir `"be-spring-ai-e-langchain4j"`. caveat: "Só em inglês. O voucher do exame de certificação não está incluído, e a prova ainda cobra Spring Boot 2.7 e Spring Framework 5.3, bem atrás do que se usa hoje. O recorte é o ecossistema Spring: banco de dados, mensageria e infraestrutura aparecem só no que o framework toca." |
| 17 | 🟡 | `backend/courses.ts:260` × `ia/courses.ts:143` | O mesmo curso é `base` no back-end e `intermediario` na IA. | A página pede familiaridade com código, e o próprio `bestFor` do back-end diz "quem já escreve código". | `backend:260`: `level: "intermediario"`. A repetição dos dois cursos entre áreas é aceitável, porque o texto muda por público. |
| 18 | 🟡 | `ia/courses.ts:427`; `backend/courses.ts:249` | Prazos conhecidos e não ditos. | CS50 AI: a edição atual vai até 30/06/2027, e o FAQ manda tratar como final: https://cs50.harvard.edu/ai/faqs/ . LFS158: "90 Days of Access". | CS50 AI, acrescentar: "A edição atual vai até 30 de junho de 2027: planeje entregar os projetos antes." LFS158: trocar "que informa o prazo de acesso ao conteúdo" por "com 90 dias de acesso ao conteúdo". |
| 19 | 🟡 | `ia/courses.ts:20-132`; `frontend/courses.ts:153-265`; `backend/courses.ts:77-84` | Lacunas em português gratuito. IA: ninguém que não programa tem opção; os cursos de uso são todos em inglês. Front-end: React em português só pago. Back-end: o DevDojo tem curso gratuito de banco de dados, mas o item não aponta para SQL. | Leitura do catálogo; "Banco de Dados Boladão" em https://devdojo.academy/ | Back-end: incluir `"be-sql-e-modelagem"` nos `topicIds` do DevDojo. IA e front-end: buscar um curso gratuito em português para cada um. Não indico nome porque não conferi candidatos. |
| 20 | ⚪ | `ciber/courses.ts:55`; `ia/courses.ts:500`; `backend/courses.ts:171, 223` | Detalhes úteis que faltam. | BSCP vale cinco anos. O curso da HF não dá certificado. Provas Java atuais: 1Z0-831 (Java 25) e 1Z0-830 (Java 21). A URL do Docker redireciona. | BSCP: trocar a última frase por "A certificação vale cinco anos, e a prova é comprada à parte da assinatura." HF: acrescentar "Não dá certificado." Oracle: acrescentar "Hoje as opções mais novas são 1Z0-831 (Java 25) e 1Z0-830 (Java 21): escolha a do seu material de estudo." Docker: usar `https://docs.docker.com/learn/paths/get-started-with-docker-containers/`. |

## 4. Veredito

🔴 **Bloqueado até corrigir**, só pelo achado #1, que se resolve trocando uma ressalva. A severidade dele é julgamento meu: o texto atual avisa de vagas e ciclos, mas não que as etapas estão encerradas. Se você achar o aviso suficiente, o veredito vira 🟡.

Corrigido o #1, fica 🟡 **Aprovado com ressalvas**. Eu aplicaria antes de publicar os que têm fato errado (#2, #3, #9, #10, #15, #17) e os que afetam compra (#4 a #8, #11 a #14).

## 5. Não conferido

- **W3C (fe-curso-acessibilidade-w3c):** a página bloqueia robô. Conferi pela busca e pelo edX, que mostra a opção de auditar e o certificado pago. Lá o curso se chama "Introduction to Web Accessibility", e a edição atual termina em 31/03/2027.
- **Parciais:** Web Security Academy, OST2 e Aprenda CSS foram abertos, mas não comparei o programa inteiro. No Origamid, não achei a data das aulas.
- **Hackers do Bem:** não testei o cadastro, então não sei se a inscrição para Nivelamento e Básico está aberta hoje.
- **Claude Academy em espanhol:** abri aulas de dois cursos (Claude 101 e Agent Skills). Nos demais vi só a página do curso. Não conferi áudio nem legenda.
- **BSCP:** não confirmei a duração de quatro horas.
- **Security+:** não confirmei a validade nem a renovação.
- **Prova Java:** não confirmei o idioma. O item aponta para o dev.java, da Oracle, e não para a página de venda do exame.
- **HTB COAE:** a página se contradiz sobre qual plano anual inclui o voucher (Silver ou Gold). Por isso o texto do #5 não cita o plano.
- **ESR:** cidade das turmas.
- **Conteúdo pago:** nada atrás de login ou pagamento foi visto; vale o que a página pública declara.
- **Testes, build e aparência na tela:** fora do escopo; não rodei.
