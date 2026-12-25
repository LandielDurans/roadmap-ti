# Auditoria: conteúdo da área Cibersegurança

## 1. Escopo auditado
Li por inteiro, em `src/content/areas/ciber/`: `blueprint`, `phases`, `tracks`, `domains`, `categories`, `projects`, `questions`, `glossary`, `roles`, `checklist` e `topics/cs-fase-00` a `10`. Usei como regra `docs/pipeline/09-guia-conteudo-areas.md` e a parte CS de `10-tarefas-executores.md`.

**Limites:** não achei payload, exploit, implante, C2, kit de phishing nem passo a passo contra ICS ou rádio. Os tópicos ofensivos têm detecção ou correção.

## 2. Achados
Caminhos relativos à pasta `ciber/`. Nenhum 🔴.

### Confirmados na fonte

| # | Sev. | Onde | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|---|
| 1 | 🟡 | `topics/cs-fase-07.ts:251` | Associa execução remota por WMI (T1047) aos eventos 19 a 21 do Sysmon. Esses eventos registram filtro, consumidor e vínculo, ou seja, persistência por assinatura WMI (T1546.003, citada na linha 255). Quem seguir isso procura movimento lateral no evento errado. É o erro mais próximo de 🔴. | [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon), eventos 19, 20 e 21. O STIX do ATT&CK lista, para T1047, Sysmon 1, 3 e 22 e o log WMI 5857, 5858, 5860 e 5861. | Linha 251: "…e WMI (T1047: processo filho de `WmiPrvSE.exe` no evento 1 do Sysmon ou 4688, e log WMI-Activity); relação entre processo pai e filho no destino". Linha 255: "assinatura de evento WMI (T1546.003, eventos 19 a 21 do Sysmon)". |
| 2 | 🟡 | `topics/cs-fase-05.ts:514` | `windows.malfind` é nome obsoleto no Volatility 3, com remoção marcada para 07/06/2026, já vencida. | [Código do plugin](https://raw.githubusercontent.com/volatilityfoundation/volatility3/develop/volatility3/framework/plugins/windows/malfind.py): `PluginRenameClass`, `removal_date="2026-06-07"`. | Trocar por `windows.malware.malfind`, com a nota "em versões antigas, `windows.malfind`". |
| 3 | 🟡 | `topics/cs-fase-09.ts:509` | "Mecanismo permanente em discussão na ONU" está defasado: o mecanismo já existe e se reúne desde 2026. | [UNODA](https://meetings.unoda.org/meeting/76825): endossado pela resolução A/RES/80/16, com reuniões a partir de 2026. | "…e o Mecanismo Global sobre segurança das TIC, criado na ONU e em funcionamento desde 2026". |
| 4 | 🟡 | `topics/cs-fase-08.ts:278` | Lista MTE em "Integridade de fluxo". MTE marca a memória e detecta estouro e uso após liberação; não protege o fluxo de controle. | [Android/ARM MTE](https://source.android.com/docs/security/test/memory-safety/arm-mte). | Tirar MTE da lista e acrescentar: "Marcação de memória (MTE no ARM): detecta estouro e uso após liberação, com alguma probabilidade de falha". |
| 5 | 🟡 | `phases.ts:134` | O nível 8 (binários) tem `milestoneProjectIds: []`, mas `area.ts:68` promete que o plano "fecha cada nível com uma missão". Em `roles.ts:176`, o pesquisador de vulnerabilidades aponta para p01 e p07, que não provam a função. | Leitura do código. | Criar uma missão de fuzzing em alvo próprio (achar, corrigir, teste de regressão, relato) e ligá-la aos dois pontos. Se não couber agora, ajustar a frase do plano. |
| 6 | 🟡 | `glossary.ts:264-270` | EDR só existe no glossário. Nenhum tópico cita EDR ou XDR, e o verbete manda o leitor a dois tópicos que não ensinam isso. É ferramenta diária de SOC. | `grep "EDR\|XDR"`: única ocorrência na área. | Subtópico em `cs-logs-e-siem` ou `cs-soc-e-triagem`: o que o agente coleta, como triar, isolar a máquina, ponto cego e limites. |
| 7 | 🟡 | `projects.ts:74,77` | Oferece OpenVAS/Greenbone como scanner e diz que duas VMs "de 1 a 2 GB bastam". | [Greenbone](https://greenbone.github.io/docs/latest/22.4/container/index.html): mínimo de 4 GB de RAM (8 GB recomendados) e 20 GB de disco. | "…bastam com Trivy ou Lynis; o Greenbone pede uma máquina com pelo menos 4 GB, melhor 8". |
| 8 | 🟡 | `projects.ts:289` | "Cerca de 16 GB para o domínio e o coletor juntos" é apertado: duas estações de 4 GB, coletor de 6 a 8 GB (linha 234) e o controlador já somam 16 GB ou mais, sem o computador hospedeiro. | [Windows 11](https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements): mínimo de 4 GB. A soma é minha. | "…cerca de 16 a 18 GB só para as máquinas virtuais; um computador com 24 a 32 GB roda com folga". |
| 9 | 🟡 | `topics/cs-fase-10.ts:150,154` | Só o CISSP aparece com "exige experiência". CISM, CISA, CRISC e CCSP também exigem, e o CKS exige ter passado no CKA. O leitor pode pagar uma prova sem poder obter o título. | [CISM](https://www.isaca.org/credentialing/cism/get-cism-certified) e [CISA](https://www.isaca.org/credentialing/cisa/get-cisa-certified): 5 anos; [CRISC](https://www.isaca.org/credentialing/crisc/get-crisc-certified): 3; [CCSP](https://www.isc2.org/certifications/ccsp/ccsp-experience-requirements): 5 em TI; [CKS](https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/). | "CISSP (ISC2), CISM, CISA e CRISC (ISACA), todas com exigência de experiência" e "Kubernetes (CKS, que exige o CKA antes)". |
| 10 | 🟡 | `topics/cs-fase-09.ts:501`; `topics/cs-fase-00.ts:28`; `glossary.ts` | ANPD, GSI e ComDCiber nunca são ligados ao nome por extenso, o que o guia exige (`09-guia-conteudo-areas.md:42`). A ANPD também mudou de nome em 2026. | `grep` na área. [LGPD, art. 55-A](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm), redação da Lei 15.352/2026: "Agência Nacional de Proteção de Dados". | Expandir na primeira menção: "ANPD (Agência Nacional de Proteção de Dados)", "GSI (Gabinete de Segurança Institucional)", "ComDCiber (Comando de Defesa Cibernética)". |
| 11 | ⚪ | `projects.ts:393`; `domains.ts:4,62` x `topics/cs-fase-07.ts:160` | Um lado diz "MITRE Caldera", o outro "Apache Caldera". | [Incubadora Apache](https://incubator.apache.org/projects/caldera.html): projeto em incubação desde 19/12/2025. O tópico está certo. | Unificar: "Apache Caldera (em incubação; antes, MITRE Caldera)". |
| 12 | ⚪ | `topics/cs-fase-09.ts:754`; `topics/cs-fase-06.ts:399` | Diz que transmitir sem autorização "pode ser crime" sem citar a norma. | [Lei 9.472/1997, art. 183](https://www.planalto.gov.br/ccivil_03/leis/l9472.htm): atividade clandestina de telecomunicação, detenção de 2 a 4 anos. | Acrescentar "(Lei 9.472/1997, art. 183)". |
| 13 | ⚪ | `topics/cs-fase-10.ts:150` | A prova AWS Security Specialty em português será encerrada após 31/12/2026. | [AWS](https://aws.amazon.com/certification/certified-security-specialty/). | "Confira os idiomas disponíveis antes de marcar a prova". |
| 14 | ⚪ | `topics/cs-fase-09.ts:287` | A SP 800-82 Rev. 3 está vigente, mas a Rev. 4 já tem rascunho público. | [NIST](https://csrc.nist.gov/pubs/sp/800/82/r3/final), nota de 21/09/2026. | Opcional: "(Rev. 4 em rascunho)". |

### Juízo de leitura (sem fonte externa)

| # | Sev. | Onde | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|---|
| 15 | 🟡 | `topics/cs-fase-05.ts:335`, item 4 do prompt | Pede à IA "como um adversário mudaria o procedimento de modo a não casar com a regra". Fica no nível conceitual, mas roça a proibição de receita de evasão. | Limites em `10-tarefas-executores.md:85-93`. | "Diga que variações do comportamento esta regra não cobre e que fonte de dados as mostraria". |
| 16 | ⚪ | `topics/cs-fase-03.ts:457-491` | O resumo e o "por quê" de escalação de privilégios não dizem "só em laboratório ou com autorização"; ferramentas, prompt e desafio dizem. | Leitura. | Incluir no resumo: "em máquinas suas ou de treino". |
| 17 | ⚪ | `glossary.ts:316` | "Usá-lo fora de laboratório ou de autorização é crime" é mais categórico que o resto do texto, que usa "pode ser". | O art. 154-A tem requisitos próprios, como a finalidade. | "…pode ser crime (art. 154-A do Código Penal)". |
| 18 | ⚪ | toda a área | Negação de serviço e estratégia de backup (3-2-1, cópia imutável, teste de restauração) só aparecem de passagem. | `grep` na área. | Um subtópico de cada, em redes e em resposta a incidentes. |
| 19 | ⚪ | `blueprint.ts:311,354` | Pré-requisitos frouxos: SIEM não exige redes; Active Directory não exige identidade e acesso. | Leitura. | Acrescentar `cs-redes-tcp-ip` e `cs-identidade-e-acesso`. |
| 20 | ⚪ | `questions.ts:502` | A pergunta de injeção de prompt está em "AD, nuvem e contêineres". | `categories.ts:11`. | Mover de categoria ou renomear o rótulo. |
| 21 | ⚪ | `topics/cs-fase-01.ts:273` e `topics/cs-fase-05.ts:16` | A mesma lista de eventos do Windows, quase igual. | Leitura. | Na segunda, avançar para correlação entre eventos. |

## 3. Veredito
🟡 **Aprovado com ressalvas.** Corrigir antes de publicar: 1, 2, 3, 4, 9 e 15 (são trocas de frase). Os itens 5 a 8 e 10 vêm logo depois. Os ⚪ podem esperar.

**Suspeitas que caíram ao conferir (não mexer):**
- IR 8547 já é final (outubro de 2026) e sustenta a frase sobre 2030 e 2035 em `topics/cs-fase-09.ts:638`.
- A RFC 9846 substituiu mesmo a 8446.
- OWASP Top 10:2025: nomes e ordem de A01 a A10 batem.
- ATT&CK: os ids citados batem com os nomes no STIX atual, incluindo a divisão de Defense Evasion e a campanha da Polônia.

**Leis conferidas no Planalto, sem erro:**
- art. 154-A (caput e §1º), art. 266 §1º, art. 171 §2º-A, art. 10 da Lei 9.296 e art. 48 da LGPD;
- Decretos 9.573, 10.569, 10.748, 11.491, 11.856 e 12.573 (este revogou o 10.222/2020).
- A Lei 15.397/2026 aumentou penas dos arts. 171 e 266. O conteúdo não cita penas, então continua correto.
- O prazo de três dias úteis foi confirmado na página da ANPD.

**Casos conferidos:** Ucrânia 2015, NotPetya, SolarWinds, atribuição do WannaCry, Triton, Polônia 2025 e Guardião Cibernético 8.0.

## 4. Não conferido
- **Texto da Resolução CD/ANPD nº 15/2024:** a página do ato deu 404. Não verifiquei o marco inicial do prazo nem se há prazo diferente para agente de pequeno porte.
- **Só por conhecimento próprio, sem abrir a fonte:** demais ids de evento do Windows, convenções de chamada, CWEs, FIPS 203 a 205, RFC 3227, CVSS 4.0, EPSS, TLP, ISO 27001, PTES, SP 800-61r3 e CSF 2.0, relatório A/70/174, Stuxnet, Industroyer 2016 e a data do WannaCry.
- **Volt e Salt Typhoon:** abri os avisos da CISA, mas só conferi trechos.
- **Certificações:** não conferi GIAC, CompTIA nem o CC da ISC2.
- **Marco legal da cibersegurança (PL 4.752/2025):** a busca indica que seguia no Senado em setembro de 2026; não achei sanção, mas não consultei a tramitação.
- **Não executei** nenhum projeto, desafio, comando ou prompt do conteúdo; as contas de memória são estimativa.
- `index.ts` e `topics/index.ts` não foram abertos. Links, tipos e testes ficaram de fora, por já terem sido verificados pela equipe.
