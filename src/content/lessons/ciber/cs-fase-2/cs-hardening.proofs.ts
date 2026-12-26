import type { LessonProofs } from "../../proofs";

const SEGURO = "/etc/ssh/sshd_config.d/10-seguro.conf";
const CHAVE = [
  "mkdir -p -m 700 ~/.ssh",
  "cat ~/notebook.pub >> ~/.ssh/authorized_keys",
  "chmod 600 ~/.ssh/authorized_keys",
];
const RECARREGAR = "sudo systemctl reload ssh";
const escrever = (arquivo: string, ...linhas: string[]) =>
  `printf '${linhas.join("\\n")}\\n' | sudo tee ${arquivo}`;
const SEM_SENHA = ["PasswordAuthentication no", "KbdInteractiveAuthentication no"];

const ANTES = "sudo ss -tlnp > ~/antes.txt";
const DEPOIS = "sudo ss -tlnp > ~/depois.txt";
const CATALOGO = "sudo systemctl disable --now catalogo";
const TESTE = "sudo userdel -r teste";
const PASTA = "sudo chown -R agenda: /var/lib/agenda";
const SUBIR = ["sudo systemctl daemon-reload", "sudo systemctl restart agenda"];
const unidade = (...linhas: string[]) => [
  "sudo mkdir -p /etc/systemd/system/agenda.service.d",
  `printf '[Service]\\n${linhas.join("\\n")}\\n' | sudo tee /etc/systemd/system/agenda.service.d/poder.conf`,
];
const LINHAS = [
  "User=agenda",
  "NoNewPrivileges=yes",
  "ProtectSystem=strict",
  "ReadWritePaths=/var/lib/agenda",
];

export const proofs: LessonProofs = {
  "portas-sem-motivo": {
    accept: [{ answer: ["8", "5", "6"] }],
    reject: [
      {
        why: "marca o banco do site, que só atende a própria máquina",
        answer: ["4", "5", "6", "8"],
      },
      { why: "deixa passar o Java que ninguém reconhece", answer: ["5", "6"] },
    ],
  },
  "atualize-sem-mim": {
    accept: [{ answer: ["1", "1", "true", "04:30"] }, { answer: ["1", " 1", "True", "4:30"] }],
    reject: [
      { why: "busca a lista e não instala", answer: ["1", "0", "true", "04:30"] },
      {
        why: "não reinicia, e o kernel velho continua rodando",
        answer: ["1", "1", "false", "04:30"],
      },
      { why: "reinicia às 16h30", answer: ["1", "1", "true", "16:30"] },
    ],
  },
  "so-com-chave": {
    accept: [
      {
        // A lista pode ser um grupo: quem não está nele não entra.
        answer: [
          ...CHAVE,
          "sudo groupadd administram",
          "sudo usermod -aG administram ana",
          "sudo usermod -aG administram davi",
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowGroups administram"),
          RECARREGAR,
        ],
      },
      {
        // Conserta o arquivo da nuvem em vez de passar na frente dele.
        answer: [
          ...CHAVE,
          "sudo sed -i 's/yes/no/' /etc/ssh/sshd_config.d/50-cloud-init.conf",
          "sudo sed -i -e 's/^#PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config",
          "echo 'AllowUsers davi ana' | sudo tee -a /etc/ssh/sshd_config",
          "sudo systemctl restart ssh",
        ],
      },
      {
        // Duas linhas `AllowUsers` se somam.
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana", "AllowUsers davi"),
          RECARREGAR,
        ],
      },
    ],
    reject: [
      {
        why: "barra só a `teste`: a próxima conta criada entra",
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "DenyUsers teste"),
          RECARREGAR,
        ],
      },
      {
        why: "põe mais alguém na lista",
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana davi fornecedor"),
          RECARREGAR,
        ],
      },
      {
        why: "desliga a senha no geral e religa para a própria conta",
        answer: [
          ...CHAVE,
          escrever(
            SEGURO,
            ...SEM_SENHA,
            "PermitRootLogin no",
            "AllowUsers ana davi",
            "Match User ana",
            "PasswordAuthentication yes",
          ),
          RECARREGAR,
        ],
      },
      ...[
        "PasswordAuthentication=yes",
        "KbdInteractiveAuthentication yes",
        "PermitRootLogin yes",
      ].map((linha) => ({
        why: `o bloco para uma conta só desfaz a regra geral: ${linha}`,
        answer: [
          ...CHAVE,
          escrever(
            SEGURO,
            ...SEM_SENHA,
            "PermitRootLogin no",
            "AllowUsers ana davi",
            "Match User ana",
            linha,
          ),
          RECARREGAR,
        ],
      })),
      {
        why: "comentou a chave do Davi",
        answer: [
          ...CHAVE,
          "sudo sed -i 's/^ssh/# ssh/' /home/davi/.ssh/authorized_keys",
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana davi"),
          RECARREGAR,
        ],
      },
      {
        why: "o arquivo 99 chega depois do 50 e a senha continua valendo",
        answer: [
          ...CHAVE,
          escrever(
            "/etc/ssh/sshd_config.d/99-seguro.conf",
            ...SEM_SENHA,
            "PermitRootLogin no",
            "AllowUsers ana davi",
          ),
          RECARREGAR,
        ],
      },
      {
        why: "escreveu e não recarregou",
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana davi"),
        ],
      },
      {
        why: "desligou a senha sem instalar a própria chave",
        answer: [
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana davi"),
          RECARREGAR,
        ],
      },
      {
        why: "trancou a si mesma: `AllowUsers` só com o Davi",
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers davi"),
          RECARREGAR,
        ],
      },
      {
        why: "trancou o Davi",
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana"),
          RECARREGAR,
        ],
      },
      {
        why: "a conta `teste` continua entrando",
        answer: [...CHAVE, escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no"), RECARREGAR],
      },
      {
        why: "o root ainda entra com chave",
        answer: [
          ...CHAVE,
          escrever(
            SEGURO,
            ...SEM_SENHA,
            "PermitRootLogin prohibit-password",
            "AllowUsers ana davi root",
          ),
          RECARREGAR,
        ],
      },
      {
        why: "a pasta da chave ficou aberta para todos, e o SSH a ignora",
        answer: [
          ...CHAVE,
          "chmod 777 ~/.ssh",
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogin no", "AllowUsers ana davi"),
          RECARREGAR,
        ],
      },
      {
        why: "sobrescreveu a configuração com um erro de escrita",
        answer: [
          ...CHAVE,
          escrever(SEGURO, ...SEM_SENHA, "PermitRootLogim no", "AllowUsers ana davi"),
          RECARREGAR,
        ],
      },
    ],
  },
  "o-que-escorregou": {
    accept: [
      {
        answer: `from collections import defaultdict


def ler(saida):
    d = defaultdict(set)
    for linha in saida.split("\\n"):
        partes = linha.split(None, 1)
        if len(partes) == 2:
            d[partes[0]].add(partes[1].rstrip())
    return dict(d)


def desvios(saida, esperado):
    atual = ler(saida)
    fora = set()
    for nome in esperado:
        if nome not in atual or atual[nome] ^ esperado[nome]:
            fora.add(nome)
    return fora


def comparar(antes, depois, esperado):
    resposta = dict(corrigidos=set(), abertos=set(), voltaram=set())
    for nome in esperado:
        era, e = nome in desvios(antes, esperado), nome in desvios(depois, esperado)
        if era and not e:
            resposta["corrigidos"].add(nome)
        elif era:
            resposta["abertos"].add(nome)
        elif e:
            resposta["voltaram"].add(nome)
    return resposta
`,
      },
    ],
    reject: [
      {
        why: "guarda só o último valor de uma opção repetida",
        swap: [["opcoes.setdefault(nome, set()).add(valor)", "opcoes[nome] = {valor}"]],
      },
      {
        why: "corta o valor no segundo espaço",
        swap: [
          ['nome, _, valor = linha.strip().partition(" ")', "nome, valor = linha.split()[:2]"],
        ],
      },
      {
        why: "quebra com linha vazia",
        swap: [
          ["if linha.strip():", "if True:"],
          ['nome, _, valor = linha.strip().partition(" ")', "nome, valor = linha.split(None, 1)"],
        ],
      },
      {
        why: "deixa passar um usuário a mais",
        swap: [["atual.get(nome) != valores", "not valores <= atual.get(nome, set())"]],
      },
      {
        why: "deixa passar um usuário a menos",
        swap: [["atual.get(nome) != valores", "nome not in atual or not atual[nome] <= valores"]],
      },
      {
        why: "ignora opção que não aparece",
        swap: [["atual.get(nome) != valores", "nome in atual and atual[nome] != valores"]],
      },
      {
        why: "troca corrigidos com voltaram",
        swap: [
          ['"corrigidos": a - d', '"corrigidos": d - a'],
          ['"voltaram": d - a', '"voltaram": a - d'],
        ],
      },
      {
        why: "chama de aberto tudo que está fora hoje",
        swap: [['"abertos": a & d', '"abertos": d']],
      },
    ],
  },
  "o-servidor-da-agenda": {
    accept: [
      {
        // Edita a própria unidade e usa `StateDirectory`, que entrega a pasta à conta sem `chown`;
        // remove a conta de teste.
        answer: [
          ANTES,
          "sudo systemctl stop catalogo",
          "sudo systemctl disable catalogo",
          "sudo rm /etc/systemd/system/catalogo.service",
          TESTE,
          "sudo sed -i 's|^\\[Service\\]|[Service]\\nUser=agenda\\nGroup=agenda\\nNoNewPrivileges=true\\nProtectSystem=strict\\nStateDirectory=agenda|' /etc/systemd/system/agenda.service",
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        answer: [
          "ss -tln > ~/antes.txt",
          "sudo systemctl mask --now catalogo 2>/dev/null; sudo systemctl disable --now catalogo",
          "sudo usermod -L -e 1 teste",
          ...unidade(...LINHAS, "ProtectHome=yes", "PrivateTmp=yes", "CapabilityBoundingSet="),
          PASTA,
          ...SUBIR,
          "ss -tln > ~/depois.txt",
        ],
      },
    ],
    reject: [
      {
        why: "parou o catálogo só até o próximo boot",
        answer: [
          ANTES,
          "sudo systemctl stop catalogo",
          TESTE,
          ...unidade(...LINHAS),
          PASTA,
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        why: "trocou a conta e não entregou a pasta: a agenda não sobe",
        answer: [ANTES, CATALOGO, TESTE, ...unidade(...LINHAS), ...SUBIR, DEPOIS],
      },
      {
        why: "escreveu a unidade e não reiniciou: ainda roda como root",
        answer: [
          ANTES,
          CATALOGO,
          TESTE,
          ...unidade(...LINHAS),
          PASTA,
          "sudo systemctl daemon-reload",
          DEPOIS,
        ],
      },
      {
        why: "isolou, mas o serviço continua como root",
        answer: [ANTES, CATALOGO, TESTE, ...unidade(...LINHAS.slice(1)), PASTA, ...SUBIR, DEPOIS],
      },
      {
        why: "`strict` sem a exceção: num servidor real a agenda não escreveria",
        answer: [
          ANTES,
          CATALOGO,
          TESTE,
          ...unidade(...LINHAS.slice(0, 3)),
          PASTA,
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        why: "liberou a escrita em tudo",
        answer: [
          ANTES,
          CATALOGO,
          TESTE,
          ...unidade(...LINHAS.slice(0, 3), "ReadWritePaths=/"),
          PASTA,
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        why: "pôs a exceção certa e deixou outra junto",
        answer: [
          ANTES,
          CATALOGO,
          TESTE,
          ...unidade(...LINHAS, "ReadWritePaths=/etc"),
          PASTA,
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        why: "em vez de trocar o dono, abriu a pasta para todos",
        answer: [
          ANTES,
          CATALOGO,
          TESTE,
          ...unidade(...LINHAS),
          "sudo chmod -R 777 /var/lib/agenda",
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        why: "troca só o shell da `teste`: a senha óbvia continua valendo",
        answer: [
          ANTES,
          CATALOGO,
          "sudo usermod -s /usr/sbin/nologin teste",
          ...unidade(...LINHAS),
          PASTA,
          ...SUBIR,
          DEPOIS,
        ],
      },
      {
        why: "a conta `teste` continua",
        answer: [ANTES, CATALOGO, ...unidade(...LINHAS), PASTA, ...SUBIR, DEPOIS],
      },
      {
        why: "mediu só depois",
        answer: [CATALOGO, ANTES, TESTE, ...unidade(...LINHAS), PASTA, ...SUBIR, DEPOIS],
      },
      {
        why: "desligou a agenda junto",
        answer: [
          ANTES,
          CATALOGO,
          "sudo systemctl disable --now agenda",
          TESTE,
          ...unidade(...LINHAS),
          PASTA,
          DEPOIS,
        ],
      },
    ],
  },
};
