import type { Lesson } from "@/domain/lesson";

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** Falhas de logon de uma hora: uma origem testa nomes, outra testa senhas de uma conta só. */
function falhas(): string {
  const nomes = [
    "admin",
    "teste",
    "user1",
    "bia",
    "maria",
    "joao",
    "scanner",
    "backup",
    "sql",
    "loja",
    "caio",
    "visitante",
    "financeiro",
    "rh",
    "impressora",
    "camera",
    "suporte1",
    "root",
  ];
  const existem = new Set(["bia", "caio"]);
  const linhas = ["hora;id;conta;ip;substatus"];
  nomes.forEach((nome, i) => {
    const erro = existem.has(nome) ? "0xc000006a" : "0xc0000064";
    linhas.push(`20:${doisDigitos(i)}:04;4625;${nome};198.51.100.77;${erro}`);
    linhas.push(`20:${doisDigitos(i)}:31;4625;suporte;203.0.113.61;0xc000006a`);
    if (i % 3 === 0) linhas.push(`20:${doisDigitos(i)}:47;4625;suporte;203.0.113.61;0xc000006a`);
  });
  linhas.push("20:19:10;4625;ana;192.168.56.20;0xc000006a");
  linhas.push("20:19:40;4625;estagio;192.168.56.33;0xc0000072");
  return `${linhas.join("\n")}\n`;
}

/** O dia inteiro da SRV-LOJA, como saiu do coletor central. */
function eventos(): string {
  const l: string[] = [];
  const ev = (
    hora: string,
    id: number,
    conta: string,
    logon: string,
    tipo: string,
    ip: string,
    detalhe: string,
  ) => l.push([hora, id, conta, logon, tipo, ip, detalhe].join(";"));
  for (let h = 8; h < 21; h++) {
    ev(`${doisDigitos(h)}:00:01`, 4624, "SYSTEM", "0x3e7", "5", "-", "-");
    ev(`${doisDigitos(h)}:00:01`, 4672, "SYSTEM", "0x3e7", "-", "-", "privilégios especiais");
    ev(
      `${doisDigitos(h)}:12:40`,
      4624,
      "bia",
      `0x2${doisDigitos(h)}a4f`,
      "3",
      "192.168.56.31",
      "-",
    );
    if (h % 3 === 0)
      ev(
        `${doisDigitos(h)}:13:02`,
        4624,
        "caio",
        `0x2${doisDigitos(h)}b70`,
        "3",
        "192.168.56.35",
        "-",
      );
  }
  ev("08:55:10", 4625, "bia", "-", "3", "192.168.56.31", "0xc000006a");
  ev("14:05:12", 4624, "ana", "0x2c7710", "10", "192.168.56.20", "-");
  ev("14:05:12", 4672, "ana", "0x2c7710", "-", "-", "privilégios especiais");
  ev(
    "14:07:30",
    4688,
    "ana",
    "0x2c7710",
    "-",
    "-",
    "msiexec.exe /i BackupLoja.msi (pai: explorer.exe)",
  );
  ev(
    "14:07:58",
    7045,
    "-",
    "-",
    "-",
    "-",
    "serviço BackupLoja, C:\\Program Files\\BackupLoja\\agente.exe",
  );
  for (let i = 0; i < 14; i++)
    ev(
      `21:0${Math.floor(i / 3)}:${doisDigitos((i % 3) * 19 + 2)}`,
      4625,
      "suporte",
      "-",
      "3",
      "203.0.113.61",
      "0xc000006a",
    );
  ev("21:09:12", 4624, "suporte", "0x4a91c2", "10", "203.0.113.61", "-");
  ev("21:09:12", 4672, "suporte", "0x4a91c2", "-", "-", "privilégios especiais");
  ev("21:09:40", 4624, "bia", "0x4a9f03", "3", "192.168.56.31", "-");
  ev("21:10:03", 4688, "suporte", "0x4a91c2", "-", "-", "cmd.exe (pai: explorer.exe)");
  ev("21:10:40", 4688, "suporte", "0x4a91c2", "-", "-", "net user svc_print * /add (pai: cmd.exe)");
  ev("21:10:41", 4720, "suporte", "0x4a91c2", "-", "-", "conta criada: svc_print");
  ev("21:10:59", 4732, "suporte", "0x4a91c2", "-", "-", "svc_print entrou em Administradores");
  ev("21:11:05", 4624, "SYSTEM", "0x3e7", "5", "-", "-");
  ev(
    "21:12:20",
    4688,
    "suporte",
    "0x4a91c2",
    "-",
    "-",
    "sc.exe create PrintHelper binPath= C:\\ProgramData\\ph\\ph.exe (pai: cmd.exe)",
  );
  ev("21:12:21", 7045, "-", "-", "-", "-", "serviço PrintHelper, C:\\ProgramData\\ph\\ph.exe");
  ev("21:14:02", 1102, "suporte", "0x4a91c2", "-", "-", "log de auditoria limpo");
  l.sort();
  return `hora;id;conta;logon_id;tipo;ip;detalhe\n${l.join("\n")}\n`;
}

export const lesson: Lesson = {
  topicId: "cs-windows-para-seguranca",
  opening:
    'O alerta chega assim: "SRV-LOJA: 4625 x14, 4624 tipo 10, 4672, 7045, 1102". O plantão anterior anotou "verificar" e foi dormir. São cinco números, e juntos contam que alguém entrou, instalou alguma coisa e tentou apagar o rastro. Falta aprender a ler.',
  goal: "No fim você traduz eventos do Windows em frases com hora, conta e origem, junta todos os de uma mesma sessão e aponta a conta e o serviço que o invasor deixou.",
  chapters: [
    {
      id: "o-numero-por-tras-do-nome",
      title: "O número por trás do nome",
      covers: ["cs-windows-para-seguranca--contas-sid-e-grupos"],
      blocks: [
        {
          k: "texto",
          text: "O Windows não reconhece ninguém pelo nome. Cada conta e cada grupo nasce com um SID, um número que não muda quando o nome muda e que nunca é reaproveitado. Permissão, log e registro guardam o SID. O nome é só o que a tela mostra.",
        },
        {
          k: "tabela",
          caption: "SIDs que valem a pena reconhecer",
          head: ["SID", "Quem é", "Por que importa"],
          rows: [
            [
              "`S-1-5-21-…-500`",
              "O Administrador que nasce com o Windows",
              "O final 500 fica, mesmo com outro nome",
            ],
            ["`S-1-5-21-…-1001` em diante", "Contas criadas depois", "Pessoas e contas de serviço"],
            ["`S-1-5-32-544`", "O grupo Administradores", "Quem está aqui manda na máquina"],
            ["`S-1-5-18`", "SYSTEM, o próprio sistema", "Serviços rodam assim. Não tem senha"],
          ],
        },
        {
          k: "texto",
          text: "O miolo do número diz quem criou a conta. Se é a própria máquina, a conta é local e só vale ali. Se é o domínio, ela vale em todas. SYSTEM fica acima dos administradores: um serviço com essa conta alcança partes do sistema que a janela de administrador não alcança. É por isso que tanta coisa indesejada quer virar serviço.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-administrador-de-verdade",
            title: "Cadê o administrador?",
            level: "aquecimento",
            prompt:
              "Saída de `Get-LocalUser` na SRV-LOJA, com o SID encurtado. Marque duas linhas:\n- a conta de Administrador que nasceu com o Windows;\n- a conta comum que recebeu um nome para se passar por ela.",
            lang: "texto",
            code: "Name                Enabled  SID\nAdministrador       True     S-1-5-21-…-1006\nana                 True     S-1-5-21-…-1001\nbia                 True     S-1-5-21-…-1002\nConvidado           False    S-1-5-21-…-501\nDefaultAccount      False    S-1-5-21-…-503\nsuporte             True     S-1-5-21-…-500\nWDAGUtilityAccount  False    S-1-5-21-…-504",
            lines: [2, 7],
            hints: [
              "Ignore a primeira coluna e leia só o fim do SID.",
              "Contas criadas por alguém começam em 1000. Qual nome importante tem um número desses?",
            ],
            explain:
              "Renomear o Administrador atrasa quem chuta nomes e não esconde nada de quem consulta o SID. A linha 2 pede uma pergunta: quem criou a 1006, quando e em que grupo ela está? Num relatório, escreva sempre nome e SID.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Uma senha, cem máquinas",
          text: "Se a conta de final 500 tem a mesma senha em todas as estações, quem descobre uma entra em todas. O Windows LAPS troca essa senha sozinho, uma por máquina, e guarda a atual no diretório, com acesso controlado.",
        },
      ],
    },
    {
      id: "dois-crachas",
      title: "Dois crachás para a mesma pessoa",
      covers: ["cs-windows-para-seguranca--tokens-e-uac"],
      blocks: [
        {
          k: "texto",
          text: "Quando a ana entra, o Windows monta um token: o SID dela, os grupos e os privilégios. Todo programa que ela abre leva uma cópia desse crachá, e é ele que o sistema confere a cada arquivo. Se a ana é administradora, o Windows faz dois. O comum vai para a área de trabalho e para tudo o que sai dela. O completo fica guardado até ela confirmar a janela do UAC.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "whoami /groups resumido, em duas janelas da mesma pessoa",
          code: 'Janela comum\n  BUILTIN\\Administrators      S-1-5-32-544  Group used for deny only\n  Mandatory Label\\Medium Mandatory Level\n\nJanela aberta com "Executar como administrador"\n  BUILTIN\\Administrators      S-1-5-32-544  Enabled group, Group owner\n  Mandatory Label\\High Mandatory Level',
          notes: [
            {
              from: 2,
              text: "O grupo está no crachá, mas só conta para negar. Para permitir, é como se não estivesse.",
            },
            { from: 6, text: "Depois da confirmação, o mesmo grupo passa a abrir portas." },
          ],
        },
        {
          k: "texto",
          text: "O UAC serve para a ana notar que algo pede poder. A Microsoft não o trata como fronteira de segurança: os dois crachás são da mesma pessoa, na mesma sessão, e já houve muitos jeitos de passar de um para o outro sem a janela. A fronteira de verdade são contas separadas, uma para o dia e outra para administrar. O Windows 11 ganhou em 2026 a proteção de administrador, que vai nessa linha e usa uma conta à parte na hora de elevar. Ela ainda vem desligada, então confira antes de contar com isso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-uac-barrou",
            title: "O UAC barrou, e agora?",
            level: "pratica",
            prompt:
              'A ana é administradora da própria máquina e abriu um anexo falso. O programa tentou gravar em `C:\\Windows`, o UAC pediu confirmação e ela negou. O chamado foi fechado com "UAC bloqueou, sem impacto". O que está errado nessa conclusão?',
            options: [
              {
                text: "Nada. Sem elevação, o programa não chega a rodar e não toca em arquivo nenhum",
                correct: false,
                feedback:
                  "Ele rodou. Foi ele que pediu a elevação. O que faltou foi só o crachá completo.",
              },
              {
                text: "O programa segue com o crachá comum e alcança tudo o que é da ana",
                correct: true,
                feedback:
                  "Documentos, senhas salvas no navegador e e-mail não exigem administrador. O impacto ainda precisa ser apurado.",
              },
              {
                text: "O UAC só vale para contas comuns, então a negativa dela não teve efeito",
                correct: false,
                feedback:
                  "Vale para administradores também: é o caso em que ele pede confirmação em vez de senha.",
              },
              {
                text: "O programa já virou SYSTEM, porque a ana faz parte do grupo Administradores",
                correct: false,
                feedback:
                  "O grupo estava no token como `deny only`. Sem confirmar, ele não dá poder nenhum.",
              },
            ],
            hints: [
              "Que crachá o programa recebeu quando a ana deu dois cliques?",
              "Pense no que a ana consegue ler sem nenhuma janela de confirmação.",
            ],
            explain:
              "Negar a janela evitou o pior e não apagou o que já tinha acontecido. O próximo passo é ver que processos o anexo criou e com quem eles falaram, e os capítulos seguintes mostram onde isso fica.",
          },
        },
      ],
    },
    {
      id: "o-que-sobe-com-o-sistema",
      title: "O que sobe com o sistema, e quem pode trocar",
      covers: [
        "cs-windows-para-seguranca--servicos-tarefas-e-registro",
        "cs-windows-para-seguranca--permissoes-ntfs-e-acl",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um programa que precisa voltar depois do reinício se registra em algum lugar. Os três mais usados são serviço, tarefa agendada e as chaves `Run` do registro, em `HKLM` para todos e em `HKCU` para uma pessoa. O Autoruns, da Microsoft, lista esses e dezenas de outros. Ligue a verificação de assinatura, esconda o que é da própria Microsoft e leia o que sobrar: cada linha precisa de um dono.",
        },
        {
          k: "texto",
          text: "Serviço merece o olhar mais demorado, porque quase sempre roda como SYSTEM. Quatro perguntas resolvem: que arquivo ele executa, em que pasta, com que conta e quem assinou. Programa legítimo costuma morar em `Program Files`. Um serviço que roda de `C:\\ProgramData`, de `C:\\Users\\Public` ou de uma pasta temporária ainda pode ser honesto, mas alguém precisa explicar.",
        },
        {
          k: "texto",
          text: "A segunda pergunta é quem pode trocar aquele programa. Todo arquivo tem uma lista de entradas, cada uma dizendo quem pode o quê. O `icacls` mostra essa lista: `F` é controle total, `M` é modificar, `RX` é ler e executar. `(I)` diz que a entrada veio de herança, da pasta de cima.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: 'icacls "C:\\Program Files\\BackupLoja"',
          code: "C:\\Program Files\\BackupLoja NT AUTHORITY\\SYSTEM:(I)(OI)(CI)(F)\n                           BUILTIN\\Administrators:(I)(OI)(CI)(F)\n                           BUILTIN\\Users:(I)(OI)(CI)(RX)",
          notes: [
            { from: 1, text: "`(OI)(CI)`: vale também para os arquivos e as pastas de dentro." },
            { from: 3, text: "Pessoa comum lê e executa. Não grava, e é assim que deve ser." },
          ],
        },
        {
          k: "texto",
          text: "A ordem de leitura decide os empates: negação explícita, permissão explícita, negação herdada, permissão herdada. Vale a primeira que responde. Por isso uma permissão dada direto no arquivo ganha de uma negação que veio da pasta, o contrário do que quase todo mundo espera.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quem-troca-o-servico",
            title: "Quem consegue trocar o programa?",
            level: "pratica",
            prompt:
              "Cinco serviços rodam como SYSTEM. Abaixo está a pasta do programa e a entrada do `icacls` que interessa em cada uma. Marque as pastas em que uma pessoa comum consegue trocar o programa e esperar o próximo reinício.",
            options: [
              {
                text: "`C:\\Loja` com `NT AUTHORITY\\Authenticated Users:(I)(OI)(CI)(M)`",
                correct: true,
                feedback:
                  "`M` permite gravar e apagar, e `Authenticated Users` é qualquer conta que entrou. No Windows 10 e no 11, pasta criada direto em `C:\\` costuma herdar isso. No Server varia: confira.",
              },
              {
                text: "`C:\\Program Files\\Rel` com `BUILTIN\\Users:(I)(OI)(CI)(RX)`",
                correct: false,
                feedback: "Ler e executar não troca nada. É o padrão de `Program Files`.",
              },
              {
                text: "`D:\\Apps\\Fila` com `Everyone:(OI)(CI)(F)`",
                correct: true,
                feedback: "`Everyone` com controle total. Troca o programa e ainda muda a lista.",
              },
              {
                text: "`C:\\Program Files\\Pdv` com `BUILTIN\\Users:(OI)(CI)(M)`",
                correct: true,
                feedback:
                  "O lugar é bom e a permissão não é. Sem o `(I)`, alguém pôs essa entrada ali de propósito, talvez para calar um erro.",
              },
              {
                text: "`D:\\Apps\\Nota` com `BUILTIN\\Administrators:(F)`",
                correct: false,
                feedback: "Só administradores, e eles já mandam na máquina.",
              },
            ],
            hints: [
              "Para trocar um arquivo é preciso gravar. Quais letras permitem gravar?",
              "Depois veja a quem a entrada se aplica: um grupo de administradores ou qualquer pessoa?",
            ],
            explain:
              "É a mesma falha da pasta do roteiro, no Linux: quem escreve onde um programa privilegiado mora ganha o privilégio dele. A correção é instalar em `Program Files` ou tirar a entrada a mais. Se ela tem `(I)`, vem da pasta de cima: `icacls PASTA /inheritance:d` corta a herança e deixa uma cópia das entradas na própria pasta. Depois, `icacls PASTA /remove GRUPO` tira a que sobra. Teste antes se o serviço grava registro na própria pasta.",
          },
        },
      ],
    },
    {
      id: "segredos-na-memoria",
      title: "O segredo que mora na memória",
      covers: ["cs-windows-para-seguranca--autenticacao-ntlm-kerberos"],
      blocks: [
        {
          k: "texto",
          text: "Senha de conta local vira hash e fica no SAM, um arquivo da própria máquina. Num domínio, quem confere é o controlador, quase sempre com Kerberos: a estação prova quem é uma vez, recebe um tíquete e troca esse tíquete por outros, um para cada servidor. A senha não circula.",
        },
        {
          k: "diagrama",
          caption:
            "O primeiro tíquete, o TGT, vale por algumas horas e serve para pedir os outros. Quem o rouba pede no lugar da bia.",
          diagram: {
            type: "sequencia",
            actors: ["Estação da bia", "Controlador", "Servidor"],
            messages: [
              { from: 0, to: 1, label: "sou a bia" },
              { from: 1, to: 0, label: "seu TGT" },
              { from: 0, to: 1, label: "TGT, quero o SRV" },
              { from: 1, to: 0, label: "tíquete do SRV" },
              { from: 0, to: 2, label: "tíquete do SRV" },
            ],
          },
        },
        {
          k: "texto",
          text: "O NTLM é mais antigo e ainda aparece, principalmente quando se usa IP no lugar do nome ou a máquina está fora do domínio. Nele, o hash faz o papel da senha: quem tem o hash responde ao desafio sem saber a senha.",
        },
        {
          k: "texto",
          text: "Para a bia não digitar a senha a cada pasta, tíquetes e hashes ficam na memória de um processo, o LSASS. Quem vira administrador numa estação tenta ler essa memória, e o prêmio é a credencial de quem passou por ali. Duas defesas vêm do próprio Windows. A proteção de LSA só deixa processos protegidos lerem o LSASS. O Credential Guard guarda os hashes e o TGT de domínio num ambiente isolado, que nem o administrador da máquina lê. Os tíquetes de cada servidor ficam de fora.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "diminuir-o-estrago",
            title: "Diminuir o estrago",
            level: "pratica",
            prompt:
              "Suponha que alguém virou administrador na estação da bia. Marque as medidas, tomadas antes, que diminuem o que ele leva para as outras máquinas.",
            options: [
              {
                text: "Credential Guard ligado nas estações do domínio",
                correct: true,
                feedback:
                  "Os hashes e o TGT de domínio saem do alcance do administrador local. Os tíquetes de serviço que já estavam ali, não.",
              },
              {
                text: "Administrador do domínio nunca entra em estação comum",
                correct: true,
                feedback:
                  "O segredo que nunca passou por ali não está na memória. É regra de uso, e é a que mais rende.",
              },
              {
                text: "LAPS, com uma senha local diferente em cada máquina",
                correct: true,
                feedback: "O hash da conta local desta estação não abre a do lado.",
              },
              {
                text: "Conta Administrador renomeada em todas as estações",
                correct: false,
                feedback: "O final 500 continua lá, e com a mesma senha o hash serve em todas.",
              },
              {
                text: "Senha da bia com vinte caracteres",
                correct: false,
                feedback:
                  "Ajuda contra adivinhação. Hash e tíquete roubados funcionam com senha de qualquer tamanho.",
              },
            ],
            hints: [
              "Pergunte, para cada uma: o segredo ainda está na memória desta máquina?",
              "E depois: se ele levar o hash, em quantas máquinas esse hash serve?",
            ],
            explain:
              "Nenhuma das três impede a invasão da estação. Elas fazem a invasão parar ali. O Credential Guard já vem ligado em instalações corporativas recentes que cumprem os requisitos, mas não cobre o SAM nem a base do controlador, então confira em vez de supor.",
          },
        },
      ],
    },
    {
      id: "do-numero-a-frase",
      title: "Do número à frase",
      covers: [
        "cs-windows-para-seguranca--log-de-eventos",
        "cs-windows-para-seguranca--tipos-de-logon",
      ],
      blocks: [
        {
          k: "texto",
          text: "O evento é gravado na máquina que foi acessada, no log Segurança, com exceção do 7045, que fica no log Sistema. Cada um responde a uma pergunta pequena. A história aparece quando você enfileira.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "evento-e-frase",
            title: "Os números do alerta, e mais um",
            level: "aquecimento",
            prompt:
              "Ligue cada identificador à frase que você diria ao telefone para quem nunca abriu o Visualizador de Eventos.",
            pairs: [
              { left: "4625", right: "Alguém tentou entrar e não conseguiu" },
              { left: "4624", right: "Alguém entrou, e aqui está como e de onde" },
              { left: "4672", right: "Quem acabou de entrar chegou com poder de administrador" },
              { left: "4688", right: "Um programa foi aberto, por tal conta e tal programa pai" },
              { left: "7045", right: "Um serviço novo foi registrado na máquina" },
              { left: "1102", right: "O histórico foi apagado, por esta conta" },
            ],
            hints: [
              "4624 e 4625 são o par certo e errado. Um termina em 5, o da falha.",
              "O 7045 é gravado quando um serviço é instalado.",
            ],
            explain:
              "Faltam dois que você vai usar logo: 4720, conta criada, e 4732, alguém entrou num grupo local. O 1102 tem uma ironia: limpar o log pelo caminho normal grava um evento que diz quem limpou.",
          },
        },
        {
          k: "tabela",
          caption: "O tipo de logon muda a história do mesmo 4624",
          head: ["Tipo", "Como entrou", "Normal em", "Estranho em"],
          rows: [
            ["2", "No teclado da máquina", "Estação, de dia", "Servidor trancado, de madrugada"],
            [
              "3",
              "Pela rede: pasta, impressora",
              "Servidor de arquivos, o dia todo",
              "De uma estação para outra",
            ],
            ["5", "Um serviço que subiu", "Qualquer máquina", "Conta de pessoa rodando serviço"],
            [
              "10",
              "Área de trabalho remota",
              "Administrador, da rede interna",
              "Origem na internet",
            ],
          ],
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um 4624, só com os campos que decidem",
          code: "Security ID:            S-1-5-21-…-500\nAccount Name:           suporte\nLogon ID:               0x4A91C2\nLogon Type:             10\nElevated Token:         Yes\nSource Network Address: 203.0.113.61\nTime:                   21:09:12",
          notes: [
            {
              from: 3,
              text: "O número desta sessão. Tudo o que ela fizer traz o mesmo valor.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "traduza-o-4624",
            title: "Traduza para gente",
            level: "pratica",
            prompt:
              "Transforme o evento acima numa frase de relatório. Use só o que está nos campos.",
            lang: "texto",
            template:
              "Às {{1}}, a conta {{2}} entrou na SRV-LOJA por {{3}},\na partir do endereço {{4}}, já com poder de {{5}}.\nOs próximos passos dela trazem o Logon ID {{6}}.",
            blanks: [
              { accept: ["21:09:12", "21:09", "21h09"] },
              { accept: ["suporte"], ignoreCase: true },
              {
                accept: [
                  "área de trabalho remota",
                  "area de trabalho remota",
                  "RDP",
                  "área remota",
                  "area remota",
                  "acesso remoto",
                  "conexão remota",
                  "logon remoto",
                  "remote desktop",
                ],
                ignoreCase: true,
              },
              { accept: ["203.0.113.61"] },
              {
                accept: ["administrador", "administradora", "admin", "administração"],
                ignoreCase: true,
              },
              { accept: ["0x4A91C2", "4A91C2"], ignoreCase: true },
            ],
            hints: [
              "O tipo 10 está na tabela logo acima.",
              "`Elevated Token: Yes` responde a quinta lacuna.",
            ],
            explain:
              "A frase não diz quem é a pessoa, porque o evento também não diz: alguém com a senha da `suporte`. E repare no SID. É a conta de final 500, que por padrão roda sem a janela do UAC. Conta de administrador comum gera dois 4624 de uma vez, um para cada crachá, ligados pelo campo `Linked Logon ID`.",
          },
        },
        {
          k: "texto",
          text: "Duas leituras apressadas dão alarme falso ou silêncio. Muitos 4624 de tipo 3 por minuto num servidor de arquivos é só gente trabalhando. E numa invasão pela área de trabalho remota com a autenticação em nível de rede (NLA) ligada, as senhas erradas costumam aparecer como tipo 3, porque são conferidas antes de a tela abrir. Se você filtrar 4625 só por tipo 10, pode não ver a rajada.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O log que ninguém ligou",
          text: 'Criação de processo, o 4688, não é auditada por padrão, e a linha de comando precisa de uma segunda política. Tarefa agendada, o 4698, também não vem ligada. Se o evento não está lá, a resposta pode ser "não aconteceu" ou "ninguém mandou gravar". Descubra qual das duas antes de escrever o relatório.',
        },
      ],
    },
    {
      id: "perguntar-com-powershell",
      title: "Perguntar com PowerShell",
      covers: ["cs-windows-para-seguranca--powershell-para-defesa"],
      blocks: [
        {
          k: "texto",
          text: "No PowerShell cada comando devolve objetos, com campos que têm nome. Você não recorta colunas de texto: pede `TimeCreated` e recebe a hora. O PowerShell não roda nesta página, então leia aqui e repita na sua máquina virtual.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Falhas de logon da última hora, com conta e origem",
          code: "$filtro = @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-1) }\nGet-WinEvent -FilterHashtable $filtro | ForEach-Object {\n  $dados = @{}\n  ([xml]$_.ToXml()).Event.EventData.Data | ForEach-Object { $dados[$_.Name] = $_.'#text' }\n  [pscustomobject]@{\n    hora = $_.TimeCreated.ToString('HH:mm:ss'); id = $_.Id; conta = $dados.TargetUserName\n    ip = $dados.IpAddress; substatus = $dados.SubStatus\n  }\n} | Sort-Object hora | Export-Csv falhas.csv -Delimiter ';' -UseQuotes Never -Encoding utf8",
          notes: [
            {
              from: 1,
              text: "O filtro vai junto da pergunta. Buscar tudo e filtrar depois lê o log inteiro.",
            },
            { from: 2, text: "Ler o log Segurança exige a janela de administrador." },
            {
              from: 4,
              text: "Cada campo do evento tem um nome no XML. Aqui eles viram uma tabela.",
            },
            {
              from: 9,
              text: "O `-UseQuotes` é do PowerShell 7. No 5.1, que vem no Windows, troque por `-NoTypeInformation`: cada campo sai entre aspas, e o `tr -d` do Linux as tira.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-consulta-certa",
            title: "Serviços instalados na semana",
            level: "pratica",
            prompt:
              "Complete a consulta que lista os serviços instalados nos últimos 7 dias, do mais antigo para o mais novo. Lembre em que log mora esse evento, e escreva o nome dele em inglês, como no exemplo.",
            lang: "texto",
            template:
              "$filtro = @{\n  LogName   = '{{1}}'\n  Id        = {{2}}\n  StartTime = (Get-Date).{{3}}(-7)\n}\nGet-WinEvent -FilterHashtable $filtro -{{4}} |\n  Select-Object {{5}}, Message",
            blanks: [
              { accept: ["System"], ignoreCase: true },
              { accept: ["7045"] },
              { accept: ["AddDays"], ignoreCase: true },
              { accept: ["Oldest"], ignoreCase: true },
              { accept: ["TimeCreated"], ignoreCase: true },
            ],
            hints: [
              "O começo do capítulo anterior diz qual evento foge do log Segurança.",
              "No exemplo, a conta de horas usa `AddHours`. Para dias, o nome segue o mesmo jeito.",
              'Por padrão vem o mais novo primeiro. A opção que inverte significa "mais antigo", em inglês.',
            ],
            explain:
              "Com `LogName = 'Security'` a consulta não acha nada e avisa que nenhum evento combina, o que parece uma boa notícia. Teste toda consulta de caça com algo que você sabe que existe: instale um serviço de teste no laboratório e veja se ele aparece.",
          },
        },
        {
          k: "texto",
          text: "O `SubStatus` do 4625 separa dois ataques que a contagem mistura. `0xC0000064` diz que a conta não existe: alguém está descobrindo nomes. `0xC000006A` diz que a conta existe e a senha está errada. `0xC0000072` é conta desativada. O evento guarda esses códigos em minúsculas, então procure com `grep -i`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "nomes-ou-senhas",
            title: "Testando nomes ou senhas?",
            level: "pratica",
            prompt:
              "O script acima gerou `~/falhas.csv`, e você abriu o arquivo num Linux. Os campos são separados por ponto e vírgula: hora, id, conta, ip e substatus. Dois endereços de fora insistiram. Grave em `~/leitura.txt` três linhas:\n- `nomes:` o endereço que procurava contas que existem;\n- `senhas:` o endereço que insistia numa conta só;\n- `em risco:` as contas que existem e que o primeiro endereço acertou, separadas por espaço.\nO `awk -F';' '{print $4, $5}'` mostra o quarto e o quinto campos.",
            setup: { files: { "/home/ana/falhas.csv": falhas() } },
            goals: [
              {
                name: "Quem procurava nomes",
                check:
                  "f=/home/ana/leitura.txt; [ \"$(grep -ci '^ *nomes:' $f)\" = 1 ] && grep -Eqi '^ *nomes: *198\\.51\\.100\\.77 *$' $f",
                hint: "Conta que não existe devolve `0xC0000064`. Que endereço tem quase só esse código?",
              },
              {
                name: "Quem insistia numa conta",
                check:
                  "f=/home/ana/leitura.txt; [ \"$(grep -ci '^ *senhas:' $f)\" = 1 ] && grep -Eqi '^ *senhas: *203\\.0\\.113\\.61 *$' $f",
                hint: "Conte as contas diferentes por endereço. Um deles só tem uma.",
              },
              {
                name: "As contas que ele acertou",
                check:
                  "f=/home/ana/leitura.txt; [ \"$(grep -ci '^ *em risco:' $f)\" = 1 ] && [ \"$(grep -i '^ *em risco:' $f | cut -d: -f2 | tr -s ', ' '\\n\\n' | grep . | grep -vix e | tr A-Z a-z | sort | tr '\\n' ' ')\" = 'bia caio ' ]",
                hint: "No endereço que procurava nomes, veja as linhas em que o código é `0xC000006A`: senha errada de conta que existe.",
              },
            ],
            solution: [
              "awk -F';' '{print $4, $5}' ~/falhas.csv | sort | uniq -c",
              "grep -i '198.51.100.77;0xC000006A' ~/falhas.csv",
              "printf 'nomes: 198.51.100.77\\nsenhas: 203.0.113.61\\nem risco: bia caio\\n' > ~/leitura.txt",
            ],
            hints: [
              "Junte endereço e código e conte: `awk -F';' '{print $4, $5}' falhas.csv | sort | uniq -c`.",
              "Para as contas: `grep -i 'ENDEREÇO;0xC000006A' falhas.csv`.",
            ],
            explain:
              "Quem testou nomes não recebeu essa diferença na tela, só o seu log a guarda. Mesmo assim, bia e caio estão na lista dele. O outro endereço é mais urgente: já sabe o nome de uma conta poderosa e só falta a senha.",
          },
        },
        {
          k: "texto",
          text: "Outras duas perguntas de toda investigação: `Get-CimInstance Win32_Service | Select-Object Name, StartName, PathName` lista serviço, conta e programa. E o evento 4104 guarda o texto dos scripts que o PowerShell executou, mesmo os que chegaram embaralhados. Ele precisa ser ligado por política e grava também as senhas que alguém escreveu no script.",
        },
      ],
    },
    {
      id: "sysmon-e-a-arvore",
      title: "O Sysmon e a árvore de processos",
      covers: ["cs-windows-para-seguranca--sysmon-e-sysinternals"],
      blocks: [
        {
          k: "texto",
          text: "O Sysmon é um serviço da Microsoft que grava mais do que o Windows grava sozinho. O evento 1 traz o processo, a linha de comando dele e a do pai, e o hash do arquivo. O 3 traz conexões por processo, o 10 mostra quem abriu a memória de outro processo, o 22 traz perguntas de DNS. Ele não decide se algo é ruim. Quem decide é você, e por isso a configuração importa: sem filtro, um navegador aberto enterra o evento que interessa.",
        },
        {
          k: "texto",
          text: "Comece pequeno. O evento 1 inteiro, o 3 só para interpretadores como `powershell.exe` e `cmd.exe`, o 10 só quando o alvo é o `lsass.exe`. As regras ficam num XML. `sysmon64 -i config.xml` instala o serviço com elas, `sysmon64 -c config.xml` troca as regras depois, e exclusão ganha de inclusão: uma exceção larga demais, por exemplo para uma pasta inteira, vira o lugar onde se esconder.",
        },
        {
          k: "texto",
          text: "A pergunta que mais rende é quem é o pai. `powershell.exe` aberto pelo `explorer.exe` é uma pessoa clicando. Aberto por um documento do Word, é o documento executando comandos. A outra é o caminho: programa do Windows mora quase sempre em `C:\\Windows\\System32`. As versões de 32 bits ficam em `SysWOW64`, e o `explorer.exe`, direto em `C:\\Windows`. O mesmo nome fora dali é fantasia. O Process Explorer mostra essa árvore ao vivo, com a assinatura de cada arquivo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "pai-improvavel",
            title: "Pais improváveis",
            level: "pratica",
            prompt:
              "Evento 1 do Sysmon numa estação do financeiro, resumido em pai e filho. Marque as duas linhas que você investigaria primeiro.",
            lang: "texto",
            code: "09:01:12  explorer.exe  ->  C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE\n09:03:40  services.exe  ->  C:\\Windows\\System32\\svchost.exe -k netsvcs\n09:10:05  explorer.exe  ->  C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\n09:14:22  WINWORD.EXE   ->  C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe -w hidden\n09:14:29  powershell.exe -> C:\\Users\\Public\\svchost.exe\n09:20:00  svchost.exe   ->  C:\\Windows\\System32\\taskhostw.exe\n09:31:17  explorer.exe  ->  C:\\Windows\\System32\\notepad.exe",
            lines: [4, 5],
            hints: [
              "Um editor de texto tem motivo para abrir um interpretador de comandos numa janela escondida?",
              "`svchost.exe` aparece em duas linhas. Compare as pastas e quem o abriu.",
            ],
            explain:
              "A linha 3 pode ser alguém da informática, e basta perguntar. As linhas 4 e 5 formam uma corrente: documento, comando escondido, programa com nome do Windows na pasta pública. Agora você tem hora, caminho e hash para procurar nas outras estações.",
          },
        },
        {
          k: "texto",
          text: "Falta juntar. O fio que costura os eventos de uma pessoa é o Logon ID, e ele aparece no 4624, 4672, 4688, 4720, 4732 e 1102. O 7045 não traz esse campo, e você o liga pelo horário e pelo comando que veio logo antes. O 4697, do log Segurança, registra a mesma instalação com a conta e o Logon ID, mas só se a auditoria dele estiver ligada.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "a-noite-da-srv-loja",
    title: "A noite da SRV-LOJA",
    level: "desafio",
    prompt:
      "De volta ao alerta. `~/eventos.csv` é o dia inteiro da SRV-LOJA, tirado do coletor central, porque o log local foi limpo. Campos: hora, id, conta, logon_id, tipo, ip e detalhe, separados por ponto e vírgula. A coluna conta diz quem fez, e o 7045 chegou sem ela.\n1. Ache a entrada que veio depois da rajada de falhas.\n2. Grave em `~/sessao.csv` todas as linhas com o Logon ID dessa entrada.\n3. Escreva `~/caso.txt` com cinco linhas: `origem:` o endereço, `conta:` a conta usada, `logon:` o Logon ID, `criou:` a conta que ele criou e `servico:` o nome do serviço que ele instalou.",
    setup: { files: { "/home/ana/eventos.csv": eventos() } },
    goals: [
      {
        name: "De onde veio e com que conta",
        check:
          "f=/home/ana/caso.txt; [ \"$(grep -Eci '^ *origem:' $f)\" = 1 ] && grep -Eqi '^ *origem: *203\\.0\\.113\\.61 *$' $f && [ \"$(grep -Eci '^ *conta:' $f)\" = 1 ] && grep -Eqi '^ *conta: *suporte *$' $f",
        hint: "Filtre os 4625 e veja que endereço insiste. Depois procure o 4624 desse mesmo endereço.",
      },
      {
        name: "O Logon ID da sessão",
        check:
          "f=/home/ana/caso.txt; [ \"$(grep -Eci '^ *logon:' $f)\" = 1 ] && grep -Eqi '^ *logon: *0x4a91c2 *$' $f",
        hint: "É o quarto campo do 4624 que veio do endereço de fora.",
      },
      {
        name: "`sessao.csv` com a sessão inteira e mais nada",
        check:
          "[ \"$(grep -v '^hora;' /home/ana/sessao.csv | sort)\" = \"$(grep ';0x4a91c2;' /home/ana/eventos.csv | sort)\" ]",
        hint: "Um `grep` pelo Logon ID, gravado com `>`. O cabeçalho pode ficar. Linha repetida, linha a menos ou de outra sessão, não.",
      },
      {
        name: "A conta que ele criou",
        check:
          "f=/home/ana/caso.txt; [ \"$(grep -Eci '^ *criou:' $f)\" = 1 ] && grep -Eqi '^ *criou: *svc_print *$' $f",
        hint: "Conta criada é o 4720. Leia o detalhe dentro da sessão dele.",
      },
      {
        name: "O serviço que ele instalou",
        check:
          "f=/home/ana/caso.txt; [ \"$(grep -Eci '^ *servi[cç]o:' $f)\" = 1 ] && grep -Eqi '^ *servi[cç]o: *PrintHelper *$' $f",
        hint: "Há dois 7045 no dia, e nenhum tem Logon ID. Que comando da sessão veio um segundo antes de um deles?",
      },
    ],
    solution: [
      "grep ';4625;' ~/eventos.csv | cut -d';' -f3,6 | sort | uniq -c",
      "grep ';4624;' ~/eventos.csv | grep 203.0.113.61",
      "grep 0x4a91c2 ~/eventos.csv > ~/sessao.csv; cat ~/sessao.csv",
      "grep ';7045;' ~/eventos.csv",
      "printf 'origem: 203.0.113.61\\nconta: suporte\\nlogon: 0x4a91c2\\ncriou: svc_print\\nservico: PrintHelper\\n' > ~/caso.txt",
    ],
    hints: [
      "Comece pelas falhas: `grep ';4625;' eventos.csv | cut -d';' -f3,6 | sort | uniq -c`.",
      "Com o Logon ID na mão, um `grep` só mostra a história inteira, já em ordem.",
      "O outro serviço do dia foi instalado à tarde, na sessão da ana, a partir de um pacote conhecido.",
    ],
    explain:
      "Lida em voz alta, a sessão diz: às 21h09 alguém entrou como `suporte` pela área de trabalho remota, criou uma conta administradora, instalou um serviço em `C:\\ProgramData` e limpou o log. O coletor central é o motivo de você saber disso. A resposta também sai daqui: as duas portas de volta são a `svc_print` e o `PrintHelper`, e a senha da `suporte` é o de menos.",
  },
  recap: [
    "O SID identifica, o nome enfeita. Final 500 é o Administrador que nasceu com o Windows.",
    "O UAC avisa, e a fronteira de verdade é usar contas separadas.",
    "Quem grava na pasta de um serviço ganha o poder dele. Leia o `icacls` procurando `M` e `F`.",
    "O 4624 só faz sentido com o tipo e a origem: 2 no teclado, 3 pela rede, 10 pela área remota.",
    "O Logon ID costura os eventos de uma sessão. O 7045 não tem, e se liga pela hora e pelo comando.",
    "Evento ausente pode ser auditoria desligada. Confira a política antes de concluir.",
  ],
};
