import type { LessonProofs } from "../../proofs";

const FECHAR = "sudo usermod -L --expiredate 1 caio";
const SESSOES = "sudo pkill -u caio";
const SUDO = "sudo rm /etc/sudoers.d/caio";
const CHAVE = "sudo sed -i '/caio@/d' /home/implanta/.ssh/authorized_keys";
const AGENDA = ["sudo crontab -l -u caio | sudo crontab -u copia -", "sudo crontab -r -u caio"];
const REGRA_DO_PAPEL =
  'any((tipo, acao) in PAPEIS.get(papel, set()) for papel in pessoa["papeis"])';

export const proofs: LessonProofs = {
  "o-codigo-uma-vez-so": {
    accept: [
      {
        answer: `import hmac


def conferir(segredo, codigo, agora, ultimo):
    atual = int(agora / 30)
    if atual > ultimo and hmac.compare_digest(totp(segredo, atual), codigo):
        return atual
    if atual - 1 > ultimo and hmac.compare_digest(totp(segredo, atual - 1), codigo):
        return atual - 1
`,
      },
      {
        answer: `def conferir(segredo, codigo, agora, ultimo):
    passo = agora // 30
    validos = {totp(segredo, p): p for p in range(max(ultimo + 1, passo - 1), passo + 1)}
    return validos.get(codigo)
`,
      },
    ],
    reject: [
      { why: "aceita o mesmo código outra vez", swap: [["candidato > ultimo and ", ""]] },
      {
        why: "aceita de novo o passo já usado",
        swap: [["candidato > ultimo", "candidato >= ultimo"]],
      },
      { why: "não tolera o relógio atrasado", swap: [["(passo, passo - 1)", "(passo,)"]] },
      {
        why: "aceita código do futuro",
        swap: [["(passo, passo - 1)", "(passo, passo - 1, passo + 1)"]],
      },
      {
        why: "tolerância larga demais",
        swap: [["(passo, passo - 1)", "(passo, passo - 1, passo - 2)"]],
      },
      {
        why: "devolve o passo atual quando o anterior combinou",
        swap: [["return candidato", "return passo"]],
      },
      { why: "devolve verdadeiro em vez do passo", swap: [["return candidato", "return True"]] },
      {
        why: "compara como número e aceita sem o zero da frente",
        swap: [
          [
            "totp(segredo, candidato) == codigo",
            'int(totp(segredo, candidato)) == int(codigo or "0")',
          ],
        ],
      },
      {
        why: "só confere a repetição no passo atual",
        swap: [["candidato > ultimo and", "(candidato != passo or candidato > ultimo) and"]],
      },
    ],
  },
  "a-regra-da-clinica": {
    accept: [
      {
        swap: [
          [
            `    if not pessoa["ativa"]:
        return False
    tipo = recurso["tipo"]
    if not ${REGRA_DO_PAPEL}:
        return False
    if tipo == "prontuario":
        return recurso["paciente"] in pessoa["atende"]
    if tipo == "fatura" and acao == "aprovar":
        return pessoa["id"] != recurso["criada_por"]
    return True
`,
            `    if pessoa["ativa"]:
        permitido = set()
        for papel in pessoa["papeis"]:
            if papel in PAPEIS:
                permitido |= PAPEIS[papel]
        par = (recurso["tipo"], acao)
        if par in permitido:
            if par[0] == "prontuario" and recurso["paciente"] not in pessoa["atende"]:
                return False
            if par == ("fatura", "aprovar") and recurso["criada_por"] == pessoa["id"]:
                return False
            return True
    return False
`,
          ],
        ],
      },
    ],
    reject: [
      {
        why: "conta desativada continua entrando",
        swap: [['    if not pessoa["ativa"]:\n        return False\n', ""]],
      },
      {
        why: "a médica vê qualquer paciente",
        swap: [['return recurso["paciente"] in pessoa["atende"]', "return True"]],
      },
      {
        why: "a lista de atendidos vale sem o papel",
        swap: [
          [
            `    if not ${REGRA_DO_PAPEL}:\n        return False\n    if tipo == "prontuario":\n        return recurso["paciente"] in pessoa["atende"]\n`,
            `    if tipo == "prontuario":\n        return recurso["paciente"] in pessoa["atende"]\n    if not ${REGRA_DO_PAPEL}:\n        return False\n`,
          ],
        ],
      },
      {
        why: "quem criou a fatura aprova",
        swap: [['return pessoa["id"] != recurso["criada_por"]', "return True"]],
      },
      {
        why: "quem criou a fatura nem consegue ver",
        swap: [['tipo == "fatura" and acao == "aprovar"', 'tipo == "fatura"']],
      },
      { why: "papel desconhecido quebra", swap: [["PAPEIS.get(papel, set())", "PAPEIS[papel]"]] },
      { why: "exige que todos os papéis permitam", swap: [["not any(", "not all("]] },
      {
        why: "olha só o primeiro papel",
        swap: [['for papel in pessoa["papeis"])', 'for papel in pessoa["papeis"][:1])']],
      },
      {
        why: "proíbe só o que lembrou",
        swap: [
          [
            `    if not ${REGRA_DO_PAPEL}:\n        return False\n`,
            '    if "recepcao" in pessoa["papeis"] and tipo != "agenda":\n        return False\n',
          ],
        ],
      },
      { why: "nega tudo", swap: [["    return True\n", "    return False\n"]] },
    ],
  },
  "o-ultimo-dia-do-caio": {
    accept: [
      {
        // Senha travada e chave retirada, sem vencer a conta.
        answer: [
          "sudo passwd -l caio",
          "sudo rm /home/caio/.ssh/authorized_keys",
          "sudo kill -9 2410 2411",
          "sudo rm /etc/sudoers.d/caio",
          CHAVE,
          ...AGENDA,
        ],
      },
      {
        answer: [
          "sudo chage -E 2026-03-09 caio",
          "sudo killall -u caio",
          "echo '# caio saiu em 10/03' | sudo tee /etc/sudoers.d/caio",
          "sudo grep -v caio@ /home/implanta/.ssh/authorized_keys > /tmp/chaves",
          "sudo cp /tmp/chaves /home/implanta/.ssh/authorized_keys",
          "sudo crontab -r -u caio",
          "echo '0 2 * * * copia /srv/clinica/copiar.sh' | sudo tee /etc/cron.d/copia-da-agenda",
        ],
      },
    ],
    reject: [
      {
        why: "travou só a senha, e a chave SSH continua abrindo a conta",
        answer: ["sudo usermod -L caio", SESSOES, SUDO, CHAVE, ...AGENDA],
      },
      {
        why: "trocou o shell e deixou senha e chave",
        answer: ["sudo usermod -s /usr/sbin/nologin caio", SESSOES, SUDO, CHAVE, ...AGENDA],
      },
      {
        why: "apagou a conta e os arquivos",
        answer: [
          SESSOES,
          "sudo crontab -l -u caio | sudo crontab -u copia -",
          "sudo userdel -r caio",
          SUDO,
          CHAVE,
        ],
      },
      { why: "a sessão aberta continua", answer: [FECHAR, SUDO, CHAVE, ...AGENDA] },
      { why: "o `sudo` irrestrito ficou", answer: [FECHAR, SESSOES, CHAVE, ...AGENDA] },
      {
        why: "o `sudo` passou a pedir senha, e a regra ficou",
        answer: [
          FECHAR,
          SESSOES,
          "echo 'caio ALL=(ALL) ALL' | sudo tee /etc/sudoers.d/caio",
          CHAVE,
          ...AGENDA,
        ],
      },
      {
        why: "trocou o arquivo de chaves por um de outra conta, e a Bia ficou de fora",
        answer: [
          FECHAR,
          SESSOES,
          SUDO,
          "sudo grep -v caio@ /home/implanta/.ssh/authorized_keys > /tmp/chaves",
          "sudo mv /tmp/chaves /home/implanta/.ssh/authorized_keys",
          ...AGENDA,
        ],
      },
      {
        why: "ele ainda entra pela conta compartilhada",
        answer: [FECHAR, SESSOES, SUDO, ...AGENDA],
      },
      {
        why: "a Bia perdeu o acesso junto",
        answer: [FECHAR, SESSOES, SUDO, "sudo rm /home/implanta/.ssh/authorized_keys", ...AGENDA],
      },
      {
        why: "a cópia diária morreu com a agenda dele",
        answer: [FECHAR, SESSOES, SUDO, CHAVE, "sudo crontab -r -u caio"],
      },
      {
        why: "a cópia foi para outra conta e continua também na do Caio",
        answer: [FECHAR, SESSOES, SUDO, CHAVE, "sudo crontab -l -u caio | sudo crontab -u copia -"],
      },
    ],
  },
};
