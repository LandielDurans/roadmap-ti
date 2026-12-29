# Como contribuir

Obrigado por querer ajudar o Roadmap TI. Não precisa ser especialista: corrigir uma frase confusa ou avisar que um
link caiu já ajuda quem está estudando.

Ao participar deste projeto, você concorda com o nosso [Código de Conduta](CODE_OF_CONDUCT.md).

## O que você pode enviar

- **Correções** de conteúdo: erro técnico, exemplo que não funciona, exercício com gabarito errado.
- **Bugs** do site, dos exercícios ou do progresso salvo.
- **Melhorias de acessibilidade:** teclado, leitor de tela, contraste, foco, textos alternativos.
- **Links quebrados** ou que mudaram de endereço.
- **Ajustes de texto:** português, clareza, termos mal explicados.
- **Novos tópicos** que façam falta em um roadmap.
- **Referências gratuitas**, de preferência a documentação oficial.

Se não quiser mexer no código, abra uma [issue](https://github.com/LandielDurans/roadmap-ti/issues) contando o que
encontrou.

## O que não é aceito

**Cópia literal de conteúdo de terceiros.** Não envie trechos copiados de cursos, livros, blogs, apostilas ou outros
sites, nem com crédito. Explique com as suas palavras e indique a fonte como referência.

**Sem abrir uma issue antes**, também não são aceitos:

- **Links de sites que o projeto ainda não usa.** Os domínios permitidos ficam em `src/content/linkPolicy.ts` e no
  `domains.ts` de cada roadmap. Trocar um link quebrado por outro de um domínio já permitido não precisa de issue.
- **Mudanças drásticas de identidade visual:** cores, fontes, ilustrações, layout ou navegação.

Na issue, explique a ideia e o motivo e espere a resposta antes de começar. Assim ninguém perde trabalho.

## Como relatar um bug

Na issue, diga:

1. o que você fez, passo a passo;
2. o que esperava e o que aconteceu;
3. a página ou o tópico, o navegador e o sistema.

Uma captura de tela ajuda. **Não anexe o JSON do Backup:** ele contém as suas anotações pessoais.

## Como enviar um pull request

Você precisa de Git, Node.js `>= 20.9.0` e npm.

1. Faça um **fork** do repositório no GitHub.

2. Clone o seu fork e crie uma branch a partir da `develop`:

   ```bash
   git clone https://github.com/SEU-USUARIO/roadmap-ti.git
   cd roadmap-ti
   git switch develop
   git switch -c fix/link-quebrado-linux
   ```

   Use `fix/` para correções e `feature/` para novidades.

3. Instale as dependências e abra o site em `http://localhost:3210`:

   ```bash
   npm ci
   npm run dev
   ```

4. Faça a mudança. Se for de conteúdo, veja antes onde fica cada coisa e as regras em
   [Contribuir com conteúdo](README.md#contribuir-com-conteúdo).

5. Confira se está tudo certo:

   ```bash
   npm run lint
   npm run typecheck
   npm test
   ```

   Se mexeu em código, telas ou exercícios, rode também a verificação completa, `npm run check`. Na primeira vez, ela
   pode pedir `npx playwright install chromium`. Se algo falhar e você não souber resolver, envie mesmo assim e conte
   no pull request.

6. Salve e envie para o seu fork:

   ```bash
   git add caminho/do/arquivo
   git commit -m "fix(linux): corrige link da página de permissões"
   git push -u origin fix/link-quebrado-linux
   ```

7. No GitHub, abra o pull request **para a branch `develop`**, não para a `main`.

Prefira pull requests pequenos, com um assunto só.

## O que escrever no pull request

Explique **tudo o que mudou e por quê**, inclusive as mudanças pequenas. Para correção técnica, inclua a fonte que
confirma. Para mudança visual, inclua imagens de antes e depois. Você pode copiar este modelo:

```markdown
## O que mudou

-

## Por que mudou

-

## Como conferi

-

Issue relacionada: #

- [ ] O conteúdo é meu, sem cópia literal de terceiros.
- [ ] Li o CONTRIBUTING.md e concordo em licenciar esta contribuição sob a AGPL-3.0.
```

## Licença e consentimento

O projeto usa a [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE).

Ao enviar uma contribuição, você declara que:

- ela é de sua autoria, ou você tem o direito de enviá-la;
- concorda que ela seja distribuída sob a AGPL-3.0, a mesma licença do projeto;
- entende que ela ficará pública, junto com o nome e o e-mail registrados nos seus commits.

Você continua sendo o autor do que enviou. Se não concordar com esses termos, não envie a contribuição.
