# 10 — Tarefas dos executores de conteúdo

Seis tarefas independentes, arquivos de dono único. Formato, regras e verificação: `09-guia-conteudo-areas.md`. Papel: `.claude/agents/dev-executor.md`.

Vale para todas: escreva um arquivo por vez, verifique antes do próximo, confira na fonte oficial o que muda rápido e entregue o relatório pedido no guia. Perguntas e glossário cobrem a área inteira (os ids do blueprint já existem).

---

## BE-A · Back-end, fases 0 a 4
Leitor: começa do zero e quer chegar a back-end Java profissional.

**Arquivos:** `src/content/areas/backend/topics/be-fase-00.ts` a `be-fase-04.ts`, `projects.ts` (8), `roles.ts` (6 a 8), `checklist.ts` (16 a 20).

**Exatidão:**
- Java moderno: diga em que versão um recurso virou definitivo só depois de conferir o JEP em openjdk.org (records, sealed, pattern matching, virtual threads; structured concurrency pode ainda estar em prévia).
- Spring: confira o recomendado hoje (`RestClient` × `RestTemplate` × `WebClient`, `ProblemDetail`, `SecurityFilterChain`, pacote `jakarta.*`). Não ensine API removida ou descontinuada.
- JPA: N+1, `LAZY` × `EAGER`, fronteira de transação e `equals`/`hashCode` de entidade são onde material de iniciante erra.
- Segurança: JWT assinado não é cifrado; OAuth 2.0 é autorização, autenticação é OIDC; fluxo implícito e fluxo de senha não se usam mais.
- Projetos feitos em casa com JDK, contêiner e ferramentas livres. Nos projetos com Claude, diga que a API é paga por uso (sem valores) e dê alternativa de teste sem chamada real (respostas gravadas ou modelo local).

## BE-B · Back-end, fases 5 a 9
Leitor: já passou por Java, SQL e Spring; quer sistemas distribuídos, operação e IA em produção.

**Arquivos:** `src/content/areas/backend/topics/be-fase-05.ts` a `be-fase-09.ts`, `questions.ts` (36 a 42), `glossary.ts` (75 a 95).

**Exatidão:**
- API do Claude em Java: carregue a skill `claude-api` (ferramenta Skill) e consulte platform.claude.com. Classe, streaming, saída estruturada, tool use, prompt caching, novas tentativas e `stop_reason` precisam bater com o SDK oficial. Nome não confirmado não entra: descreva o conceito.
- Spring AI e LangChain4j: confira nomes atuais (`ChatClient`, advisors, `VectorStore`, MCP) em docs.spring.io e docs.langchain4j.dev.
- pgvector: HNSW × IVFFlat, operadores de distância e efeito do filtro no recall.
- Kafka: "exactly-once" tem limites; idempotência do consumidor é da aplicação.
- Mensageria, saga, outbox, circuit breaker, nova tentativa com jitter: o defeito que cada um resolve e o que custa.
- Injeção de prompt não tem correção definitiva: limitação de alcance, separação de dados e instruções, validação de saída.
- `be-ia-no-fluxo-de-desenvolvimento` ensina uso preciso do Claude Code num projeto Java (contexto, plano, testes como juiz, revisão), conferido em code.claude.com.

## IA-A · IA & Claude, fases 0 a 4
Leitor: de leigo curioso a quem constrói com a API. As fases 0 a 2 servem também a quem não programa. O dono do site pediu foco principal no **uso preciso do Claude**.

**Arquivos:** `src/content/areas/ia/topics/ia-fase-00.ts` a `ia-fase-04.ts`, `projects.ts` (8), `glossary.ts` (75 a 95).

**Exatidão:**
- Antes das fases 2, 3 e 4, carregue a skill `claude-api` e leia platform.claude.com/docs, code.claude.com/docs, support.claude.com e os artigos de engenharia da Anthropic.
- Confira o que existe hoje no app (Projetos, artefatos, estilos, pesquisa, conectores, memória, skills), no Claude Code (`CLAUDE.md`, modo de plano, permissões, subagentes, skills, hooks, MCP, plugins, retomada, compactação) e na API (Messages, streaming, `stop_reason`, tool use, saída estruturada, thinking e esforço, cache, lotes, arquivos, citações, contagem de tokens).
- Não descreva parâmetro ou comando que não viu na documentação. O que depende de plano ou está em beta, diga que depende e aponte a página oficial.
- Ensine precisão: objetivo, contexto, restrições, critério de pronto, formato; um prompt fraco e o mesmo corrigido; por que a correção funciona; quando NÃO usar IA. Os `ai.prompt` desta área são vitrine.
- Ferramentas gerais (ChatGPT, Gemini, Copilot, modelos abertos, imagem, áudio, vídeo): justo e factual, sem ranking. Ensine a escolher por tarefa, privacidade e verificação.
- LGPD e ANPD: confira em planalto.gov.br e gov.br/anpd. Não afirme lei brasileira de IA em vigor sem conferir.

## IA-B · RAG, GraphRAG, agentes, fases 5 a 10
Leitor: já sabe Python básico, API do Claude, saída estruturada e tool use. **RAG e GraphRAG são o coração desta parte.**

**Arquivos:** `src/content/areas/ia/topics/ia-fase-05.ts` a `ia-fase-10.ts`, `questions.ts` (36 a 42), `roles.ts` (6 a 8), `checklist.ts` (16 a 20).

**Exatidão:**
- RAG: contextual retrieval (artigo da Anthropic), BM25, RRF, reranking, reescrita de consulta, HyDE, pai-filho, filtro por metadados: o defeito que cada técnica corrige, o custo e como medir. Confira na documentação da Anthropic o que ela recomenda para embeddings (ela não oferece modelo próprio).
- Avaliação: métrica de recuperação (recall@k, precisão@k, MRR, nDCG) × de resposta (fidelidade, relevância); LLM como juiz com vieses e calibração humana.
- GraphRAG (microsoft.github.io/graphrag e o artigo no arXiv): extração, comunidades com Leiden, relatórios, busca local, global e DRIFT, custo de indexação; LazyGraphRAG só se confirmado. Diferencie de Neo4j com vetores e de LightRAG. Diga quando o RAG vetorial simples ganha.
- Neo4j: Cypher correto; `MERGE` sem constraint duplica sob concorrência.
- MCP: especificação vigente em modelcontextprotocol.io. Agent SDK e subagentes: code.claude.com e platform.claude.com, mais a skill `claude-api`.
- Segurança: injeção direta e indireta sem correção definitiva; permissão mínima, aprovação humana, testes. OWASP para LLM com os nomes oficiais.
- Modelos abertos: licenças variam, "aberto" nem sempre é código aberto. Quantização, LoRA e QLoRA sem número inventado.

## CS-A · Cibersegurança, níveis 0 a 4
Trilha de formação legítima. Leitor começa do zero.

**Arquivos:** `src/content/areas/ciber/topics/cs-fase-00.ts` a `cs-fase-04.ts`, `projects.ts` (8), `glossary.ts` (75 a 95), `roles.ts` (6 a 8), `checklist.ts` (16 a 20).

**Exatidão:**
- Lei: art. 154-A do Código Penal (Lei 12.737/2012, alterado pela Lei 14.155/2021), Marco Civil (12.965/2014), LGPD (13.709/2018), promulgação da Convenção de Budapeste. Confira em planalto.gov.br. Explique, sem dar aconselhamento jurídico.
- OWASP Top 10: edição vigente e nomes das categorias em owasp.org. Também API Security Top 10, ASVS e WSTG.
- CVSS, CVE, CWE, KEV e EPSS: o que cada um mede e não mede.
- Criptografia: hash e codificação não são cifra; senha usa Argon2, scrypt, bcrypt ou PBKDF2; ECB vaza padrão; nonce repetido em GCM quebra a segurança.

## CS-B · Cibersegurança, níveis 5 a 10
Leitor já passou pela base, hacking ético em laboratório e web. "Nível de Estado" é entender, detectar, emular em laboratório autorizado e deter adversários com recursos de um país; destinos: SOC, resposta a incidentes, red team, pesquisa, CTIR Gov, CERT.br, defesa cibernética.

**Arquivos:** `src/content/areas/ciber/topics/cs-fase-05.ts` a `cs-fase-10.ts`, `questions.ts` (36 a 42).

**Exatidão:**
- Casos (Stuxnet, NotPetya, SolarWinds, rede elétrica da Ucrânia, WannaCry, campanhas contra telecom e infraestrutura crítica): data, vetor e impacto por fonte pública oficial. Atribuição é sempre "atribuído por X".
- ATT&CK: confira cada id. NIST SP 800-61, NIST CSF, ISO/IEC 27001, IEC 62443, NIST SP 800-82: confira revisão e nome.
- Pós-quântica: FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA).
- Brasil: CTIR Gov, CERT.br, ComDCiber, Guardião Cibernético, Política e Estratégia Nacional de Cibersegurança em fonte oficial. Manual de Tallinn não é tratado.
- Certificações: nome e organização corretos, sem preço nem promessa de emprego.

## Limites da área Cibersegurança (CS-A e CS-B, inegociáveis, inclusive em `ai.prompt`)
- Prática só em laboratório próprio, plataforma de treino (PortSwigger Academy, TryHackMe, Hack The Box, OverTheWire, picoCTF, pwn.college, Juice Shop, DVWA, VulnHub) ou com autorização por escrito. Diga isso onde houver prática.
- Ensine conceito, método, causa, rastro, detecção e correção. **Não escreva** payload pronto para alvo real, exploit funcional, cadeia de ataque completa, receita de evasão de antivírus ou EDR, malware ou implante, kit de phishing, montagem de comando e controle, passo a passo contra ICS/OT, telecom ou rádio, nem roteiro para obter credencial de terceiros. Citar técnica, id do ATT&CK, ferramenta conhecida e laboratório oficial está certo.
- Todo tópico ofensivo tem subtópico de detecção ou correção e critério de domínio ligado à defesa.
- Engenharia social é tratada pela defesa: reconhecer, treinar, reportar, reduzir dano.
- Red team: objetivo, regras de engajamento, plano de parada, emulação com biblioteca pública (Atomic Red Team, Caldera) e medida do que a defesa viu.
- Malware: triagem segura, ambiente isolado, comportamento, indicadores, regra de detecção. Corrupção de memória: classe de falha, mitigações e correção.
- ICS/OT, rádio e telecom: segurança de pessoas primeiro; só simulador, recepção no que a lei permite e documentação. Transmissão é regulada pela Anatel.
- Os prompts pedem explicação, detecção, revisão, correção ou apoio em laboratório declarado.
