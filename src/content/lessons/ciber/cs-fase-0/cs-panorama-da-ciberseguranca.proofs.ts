import type { LessonProofs } from "../../proofs";

const FECHAR = "chmod 600 /srv/clinica/prontuarios.csv";
const COPIAR = "cp /srv/copia/precos.csv /srv/clinica/precos.csv";
const LIGAR = "sudo systemctl start agenda";

const CAMERA = "sudo systemctl disable --now camera-teste";
const LOCAL = "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/systemd/system/agenda.service";
const RELER = "sudo systemctl daemon-reload && sudo systemctl restart agenda";

const PADARIA = {
  risco:
    "Risco: um funcionário com pressa explora o celular sem senha e causa a troca de endereço de um pedido",
  previne: "Previne: senha de tela, trocada a cada saída de turno",
  detecta: "Detecta: conferir no histórico quem respondeu cada pedido",
  primeiro: "Primeiro porque: acontece nos três turnos e o conserto leva um minuto",
  vazia: "Função vazia: recuperar",
};
const padaria = (troca: Partial<typeof PADARIA> = {}) =>
  Object.values({ ...PADARIA, ...troca }).join("\n");

export const proofs: LessonProofs = {
  "tres-falhas-tres-letras": {
    accept: [
      {
        answer: [
          "chmod go-rwx /srv/clinica/prontuarios.csv",
          "sed -i 's/vacina;9$/vacina;90/' /srv/clinica/precos.csv",
          "sudo systemctl restart agenda",
        ],
      },
      { answer: ["chmod 400 /srv/clinica/prontuarios.csv", `sudo ${COPIAR}`, LIGAR] },
    ],
    reject: [
      {
        why: "fecha a pasta inteira, e a recepção perde os preços",
        answer: ["chmod 700 /srv/clinica", COPIAR, LIGAR],
      },
      { why: "fecha os dois arquivos", answer: ["chmod 600 /srv/clinica/*.csv", COPIAR, LIGAR] },
      {
        why: "tira a leitura de todos, inclusive a sua",
        answer: ["chmod 000 /srv/clinica/prontuarios.csv", COPIAR, LIGAR],
      },
      {
        why: "tira só a gravação, e a visita continua lendo",
        answer: ["chmod 444 /srv/clinica/prontuarios.csv", COPIAR, LIGAR],
      },
      { why: "não volta o preço", answer: [FECHAR, LIGAR] },
      {
        why: "copia no sentido contrário e estraga a cópia boa",
        answer: [FECHAR, "sudo cp /srv/clinica/precos.csv /srv/copia/precos.csv", LIGAR],
      },
      { why: "deixa a agenda parada", answer: [FECHAR, COPIAR] },
      {
        why: "apaga os prontuários",
        answer: ["rm -f /srv/clinica/prontuarios.csv", COPIAR, LIGAR],
      },
    ],
  },
  "encolha-a-superficie": {
    accept: [
      {
        answer: [
          "sudo systemctl stop camera-teste",
          "sudo systemctl disable camera-teste",
          LOCAL,
          RELER,
        ],
      },
      {
        answer: [
          "sudo mkdir -p /etc/systemd/system/agenda.service.d",
          "printf '[Service]\\nExecStart=\\nExecStart=/usr/bin/python3 -m http.server 8080 --bind 127.0.0.1\\n' | sudo tee /etc/systemd/system/agenda.service.d/override.conf",
          RELER,
          CAMERA,
          "sudo rm /etc/systemd/system/camera-teste.service",
          "sudo systemctl daemon-reload",
        ],
      },
    ],
    reject: [
      {
        why: "para a câmera só até o próximo início",
        answer: ["sudo systemctl stop camera-teste", LOCAL, RELER],
      },
      {
        why: "impede a volta e deixa a câmera no ar",
        answer: ["sudo systemctl disable camera-teste", LOCAL, RELER],
      },
      {
        why: "edita e não reinicia a agenda",
        answer: [CAMERA, LOCAL, "sudo systemctl daemon-reload"],
      },
      {
        why: "derruba a agenda em vez de restringir",
        answer: [CAMERA, "sudo systemctl disable --now agenda"],
      },
      { why: "leva o site junto", answer: [CAMERA, LOCAL, RELER, "sudo systemctl stop nginx"] },
      { why: "para o SSH", answer: [CAMERA, LOCAL, RELER, "sudo systemctl disable --now ssh"] },
      { why: "não mexe na agenda", answer: [CAMERA] },
    ],
  },
  "uma-pagina-para-a-padaria": {
    accept: [
      { answer: padaria() },
      {
        answer: `**Risco:** quem senta à mesa
explora a senha de fábrica do roteador
e causa um caixa parado no sábado
**Previne:** senha nova e uma rede separada para os clientes
**Detecta:** aplicativo do roteador que mostra os aparelhos na rede
**Primeiro porque:** qualquer pessoa na calçada alcança o caixa
**Função vazia:** resposta`,
      },
      {
        answer: padaria({
          risco:
            "Risco: alguém que acha o notebook no ônibus aproveita que ele não pede senha e provoca o vazamento dos endereços dos clientes",
          previne: "Previne: deixar a planilha na nuvem, e nada no notebook",
          detecta: "Detecta: o dono recebe uma mensagem quando alguém entra na conta",
          primeiro: "Primeiro porque: 1. O notebook sai para a rua todo dia com a única cópia",
          vazia: "Função vazia: governar e responder. Ninguém decide nem sabe o que fazer",
        }),
      },
      {
        answer: padaria({
          risco: "Risco: um cliente curioso usa a rede única do Wi-Fi e lê as vendas do caixa",
          previne: "Previne: rede de visitantes separada",
          detecta: "Detecta: câmera no balcão e uma olhada semanal nos aparelhos conectados",
          primeiro: "Primeiro porque: o caixa está na mesma rede de todo cliente",
          vazia: "Função vazia: identificar",
        }),
      },
    ],
    reject: [
      {
        why: "o risco é só a vulnerabilidade",
        answer: padaria({ risco: "Risco: o celular do balcão não tem senha de tela" }),
      },
      {
        why: "o risco não fala da padaria",
        answer: padaria({
          risco: "Risco: hackers exploram falhas de segurança e causam prejuízo enorme",
        }),
      },
      {
        why: "a detecção é outra prevenção",
        answer: padaria({ detecta: "Detecta: usar uma lista de senhas fortes" }),
      },
      { why: "não previne nada", answer: padaria({ previne: "Previne:" }) },
      {
        why: "o motivo repete a pergunta",
        answer: padaria({ primeiro: "Primeiro porque: é o mais urgente de todos" }),
      },
      {
        why: "aponta como vazia uma função que os controles cobrem",
        answer: padaria({ vazia: "Função vazia: detectar" }),
      },
      { why: "não aponta função nenhuma", answer: padaria({ vazia: "Função vazia: nenhuma" }) },
    ],
  },
};
